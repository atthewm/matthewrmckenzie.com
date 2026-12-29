"use client";

import React, { useState } from "react";
import { Send, Calendar, Mail, Link2 } from "lucide-react";
import { profile } from "@/config/profile";
import { useOpenInBrowser } from "@/lib/browserStore";
import { trackEvent, trackLink } from "@/lib/analytics";

// ============================================================================
// CONTACT APP (Mac OS X 10.3 Panther Style)
// ============================================================================
// Form + quick action buttons. Posts to /api/contact (Supabase).
// ============================================================================

const CATEGORIES = ["Investor or Advisor", "Sponsor or Operator", "Press or Speaking", "General"];

export default function ContactApp() {
  const openInBrowser = useOpenInBrowser();
  const [category, setCategory] = useState("General");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    setStatus("sending");
    setErrorMsg("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          website,
        }),
      });

      if (res.ok) {
        setStatus("sent");
        trackEvent("contact_form_submitted", { category });
        setName("");
        setEmail("");
        setMessage("");
      } else {
        const data = await res.json();
        setErrorMsg(data.error || "Couldn't send your message. Please try again.");
        setStatus("error");
      }
    } catch {
      setErrorMsg("Can't reach the server. Check your connection and try again.");
      setStatus("error");
    }
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText("matthew.mckenzie@mac.com");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div
        className="shrink-0 h-[28px] flex items-center px-3 border-b text-[10px]"
        style={{
          borderColor: "var(--desktop-border)",
          background: "var(--desktop-surface-raised)",
        }}
      >
        <span className="text-desktop-text-secondary font-medium uppercase tracking-wider">
          Contact
        </span>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto px-5 py-4">
        {status === "sent" ? (
          <div role="status" className="flex flex-col items-center justify-center h-full text-center">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center mb-3"
              style={{ background: "var(--desktop-accent)", color: "white" }}
            >
              <Send size={20} />
            </div>
            <p className="text-[14px] font-semibold text-desktop-text">Message sent</p>
            <p className="text-[11px] text-desktop-text-secondary mt-1">
              Thanks for reaching out. I&apos;ll get back to you soon.
            </p>
            <button
              onClick={() => setStatus("idle")}
              className="mt-4 text-[11px] font-medium"
              style={{ color: "var(--desktop-accent)" }}
            >
              Send another
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            {/* Honeypot - hidden from real users */}
            <input
              type="text"
              name="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              style={{ position: "absolute", left: "-9999px", opacity: 0 }}
            />
            {/* Category */}
            <div>
              <label htmlFor="contact-category" className="text-[10px] text-desktop-text-secondary font-medium uppercase tracking-wider mb-1 block">
                Category
              </label>
              <select
                id="contact-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded text-[12px] text-desktop-text
                           bg-desktop-surface border focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-desktop-accent
                           focus:border-desktop-accent transition-colors"
                style={{ borderColor: "var(--desktop-border)" }}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Name */}
            <div>
              <label htmlFor="contact-name" className="text-[10px] text-desktop-text-secondary font-medium uppercase tracking-wider mb-1 block">
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                maxLength={100}
                aria-required="true"
                className="w-full px-2.5 py-1.5 rounded text-[12px] text-desktop-text placeholder:text-gray-500 dark:placeholder:text-gray-400
                           bg-desktop-surface border focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-desktop-accent
                           focus:border-desktop-accent transition-colors"
                style={{ borderColor: "var(--desktop-border)" }}
              />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="contact-email" className="text-[10px] text-desktop-text-secondary font-medium uppercase tracking-wider mb-1 block">
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                maxLength={200}
                aria-required="true"
                className="w-full px-2.5 py-1.5 rounded text-[12px] text-desktop-text placeholder:text-gray-500 dark:placeholder:text-gray-400
                           bg-desktop-surface border focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-desktop-accent
                           focus:border-desktop-accent transition-colors"
                style={{ borderColor: "var(--desktop-border)" }}
              />
            </div>

            {/* Message */}
            <div>
              <label htmlFor="contact-message" className="text-[10px] text-desktop-text-secondary font-medium uppercase tracking-wider mb-1 block">
                Message
              </label>
              <textarea
                id="contact-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Your message..."
                maxLength={2000}
                aria-required="true"
                rows={4}
                className="w-full px-2.5 py-1.5 rounded text-[12px] text-desktop-text placeholder:text-gray-500 dark:placeholder:text-gray-400
                           bg-desktop-surface border focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-desktop-accent resize-none
                           focus:border-desktop-accent transition-colors"
                style={{ borderColor: "var(--desktop-border)" }}
              />
            </div>

            {errorMsg && (
              <p role="alert" className="text-[10px] text-red-500">{errorMsg}</p>
            )}

            <button
              type="submit"
              disabled={status === "sending" || !name.trim() || !email.trim() || !message.trim()}
              className="w-full py-2 rounded text-[12px] font-medium
                         bg-desktop-accent text-white hover:opacity-90
                         disabled:opacity-50 transition-opacity"
            >
              {status === "sending" ? "Sending..." : "Send Message"}
            </button>
          </form>
        )}
      </div>

      {/* Action bar */}
      <div
        className="shrink-0 border-t px-3 py-2 flex gap-2"
        style={{ borderColor: "var(--desktop-border)", background: "var(--desktop-surface-raised)" }}
      >
        <button
          onClick={() => openInBrowser(profile.scheduleUrl, "Schedule")}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded text-[10px] font-medium
                     text-desktop-text hover:bg-desktop-border/50 transition-colors"
          style={{ border: "1px solid var(--desktop-border)" }}
        >
          <Calendar size={11} />
          Schedule
        </button>
        <button
          onClick={() => {
            handleCopyEmail();
            trackLink("mailto:");
          }}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded text-[10px] font-medium
                     text-desktop-text hover:bg-desktop-border/50 transition-colors"
          style={{ border: "1px solid var(--desktop-border)" }}
        >
          <Mail size={11} />
          {copied ? "Copied!" : "Email"}
        </button>
        <button
          onClick={() => openInBrowser("https://mckm.at/", "Linktree")}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded text-[10px] font-medium
                     text-desktop-text hover:bg-desktop-border/50 transition-colors"
          style={{ border: "1px solid var(--desktop-border)" }}
        >
          <Link2 size={11} />
          Links
        </button>
      </div>
    </div>
  );
}
