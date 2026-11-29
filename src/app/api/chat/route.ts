import { NextResponse } from "next/server";
import { takeChatBudget } from "@/lib/chat-budget";
import { createWindowLimiter, sameOrigin } from "@/lib/request-guard";
import { clientAddress } from "@/lib/sign-in-limit";

// ---------------------------------------------------------------------------
// iChat API: Rate-limited Claude-powered chatbot
//
// Three guards sit in front of the paid model: the request must come from our
// own pages, each client address gets 10 messages a minute (in memory, per
// instance), and all visitors together get a daily budget (src/lib/chat-budget.ts).
// Uses Anthropic Claude API with a system prompt about Matthew.
// Set ANTHROPIC_API_KEY in your Vercel env vars to enable.
// ---------------------------------------------------------------------------

const MAX_TOKENS = 300;
const BUDGET_SPENT_REPLY =
  "The assistant has reached its limit for today. Please try again tomorrow, or use the Contact app.";

const chatLimiter = createWindowLimiter({ limit: 10, windowMs: 60_000 });

const SYSTEM_PROMPT = `You are the McKenzie OS Assistant, an AI chatbot on Matthew McKenzie's personal website (matthewrmckenzie.com). The site is a Mac OS X Panther-style desktop environment built with Next.js, TypeScript, and Tailwind CSS.

About Matthew:
- Senior Vice President, Capital Formation at Menlo Equities, based in Austin, Texas
- Leads private wealth capital formation: family offices, RIAs, and high net worth investors
- Previously nearly a decade in investor relations at Civitas Capital Group
- Builds his own tools, including mckm.at (link shortener and data rooms) and this site
- Bakes sourdough weekly and develops high-protein dessert recipes; the Recipes folder and /recipes have the collection
- The site features apps like Recipes, Media, Music, Terminal, Guestbook, Photo Booth, and this chat
- Never give investment advice or discuss specific offerings; point investors to the Contact app

About the site:
- Retro Mac OS X 10.3 Panther aesthetic with Aqua UI
- Working dock, menu bar, draggable windows, keyboard shortcuts
- Screensavers (Flying Toasters from After Dark, Flurry from Mac OS X)
- Ambient video backgrounds with 17+ themes
- Built as a creative portfolio and personal space

Be friendly, concise, and helpful. Keep responses under 2-3 sentences unless more detail is needed. You can be playful and reference the retro Mac aesthetic. If asked something you don't know about Matthew, say so honestly. Never make up personal details.`;

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  // Check for API key
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { reply: "Chat is currently offline. The site owner needs to configure the API key." },
      { status: 200 }
    );
  }

  // Rate limiting
  const limit = chatLimiter.take(clientAddress(request));
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Rate limited" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json();
    const messages = body.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Invalid messages" }, { status: 400 });
    }

    // Sanitize and limit messages
    const sanitized = messages.slice(-10).map((m: { role: string; content: string }) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: String(m.content).slice(0, 500),
    }));

    if (!await takeChatBudget()) {
      return NextResponse.json({ reply: BUDGET_SPENT_REPLY }, { status: 200 });
    }

    // Call Anthropic API
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: MAX_TOKENS,
        system: SYSTEM_PROMPT,
        messages: sanitized,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Anthropic API error:", response.status, errText);
      return NextResponse.json(
        { reply: "I'm having trouble thinking right now. Try again in a moment!" },
        { status: 200 }
      );
    }

    const data = await response.json();
    const reply = data.content?.[0]?.text || "I'm not sure what to say to that.";

    return NextResponse.json({ reply });
  } catch (err) {
    console.error("Chat API error:", err);
    return NextResponse.json(
      { reply: "Something went wrong on my end. Try again?" },
      { status: 200 }
    );
  }
}
