import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { createWindowLimiter, sameOrigin } from "@/lib/request-guard";
import { clientAddress } from "@/lib/sign-in-limit";

// Five messages an hour per client address. In memory, per instance: it slows
// a flood down, it is not a guarantee.
const contactLimiter = createWindowLimiter({ limit: 5, windowMs: 60 * 60 * 1000 });

// ---------------------------------------------------------------------------
// POST: Submit a contact form
// ---------------------------------------------------------------------------
export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  if (!supabase) {
    return NextResponse.json({ error: "Service unavailable" }, { status: 503 });
  }

  try {
    const body = await request.json();
    const { category, name, email, message, website } = body;

    // Honeypot: people never see this field. Answer as if it worked.
    if (website) {
      return NextResponse.json({ success: true }, { status: 201 });
    }

    if (!category || !name || !email || !message) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    if (typeof name !== "string" || typeof email !== "string" || typeof message !== "string") {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    // Basic email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
    }

    if (name.length > 100 || email.length > 200 || message.length > 2000) {
      return NextResponse.json({ error: "Input too long" }, { status: 400 });
    }

    // The Contact app offers the first four. The last three are the older names,
    // still accepted so a page loaded before the change can send its message.
    const validCategories = [
      "Investor or Advisor", "Sponsor or Operator", "Press or Speaking", "General",
      "Investor or Allocator", "Founder or Operator", "AI and Operations",
    ];
    if (!validCategories.includes(category)) {
      return NextResponse.json({ error: "Invalid category" }, { status: 400 });
    }

    const limit = contactLimiter.take(clientAddress(request));
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many messages. Try again later." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
      );
    }

    const { error } = await supabase.from("contact_submissions").insert({
      category,
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
    });

    if (error) {
      return NextResponse.json({ error: "Failed to submit" }, { status: 500 });
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}
