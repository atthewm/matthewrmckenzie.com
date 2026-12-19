"use client";

import React from "react";
import Image from "next/image";
import {
  ExternalLink,
  Linkedin,
  Github,
  Calendar,
  Mail,
  Instagram,
  Globe,
  Link2,
  Moon,
} from "lucide-react";

// ============================================================================
// LINKTREE APP - Link Bio Page
// ============================================================================
// Full link bio with sections: social, tools, connect.
// ============================================================================

interface LinkItem {
  label: string;
  href: string;
  icon: React.ElementType;
  description: string;
}

const socialLinks: LinkItem[] = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/mrmckenzie/", icon: Linkedin, description: "Connect professionally" },
  { label: "GitHub", href: "https://github.com/atthewm", icon: Github, description: "Code and open source" },
  { label: "Instagram", href: "https://www.instagram.com/mrem/", icon: Instagram, description: "Photos and stories" },
];

const toolLinks: LinkItem[] = [
  { label: "mckm.at", href: "https://mckm.at", icon: Link2, description: "About and contact details" },
  { label: "Eight Sleep Consumer", href: "https://github.com/atthewm/eightsleep-consumer", icon: Moon, description: "View recent sleep records in the terminal" },
  { label: "Eight Sleep Client", href: "https://github.com/atthewm/eightsleep-client", icon: Moon, description: "TypeScript client for the Eight Sleep API" },
  { label: "Cosmos Collector", href: "https://github.com/atthewm/cosmos-collector", icon: Globe, description: "Download cosmos.so boards headlessly" },
];

const actionLinks: LinkItem[] = [
  { label: "Schedule a Call", href: "https://cal.com/mattmck/site", icon: Calendar, description: "Book a meeting with me" },
  { label: "Email", href: "mailto:matthew.mckenzie@mac.com", icon: Mail, description: "matthew.mckenzie@mac.com" },
];

function LinkSection({ title, links }: { title: string; links: LinkItem[] }) {
  return (
    <div className="mb-4">
      <h3
        className="text-[12px] font-semibold uppercase tracking-wider mb-1.5 px-1"
        style={{ color: "var(--desktop-text-secondary)" }}
      >
        {title}
      </h3>
      <div className="directory-list">
        {links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-3.5 py-2.5 group"
          >
            <link.icon
              size={15}
              className="text-desktop-text-secondary group-hover:text-desktop-accent transition-colors shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="text-[14px] font-semibold text-desktop-text">
                {link.label}
              </p>
              <p className="text-[13px] text-desktop-text-secondary leading-snug break-words">
                {link.description}
              </p>
            </div>
            <ExternalLink
              size={13}
              className="text-desktop-text-secondary shrink-0"
            />
          </a>
        ))}
      </div>
    </div>
  );
}

export default function LinktreeApp() {
  return (
    <div className="os-directory flex flex-col h-full">
      {/* Toolbar */}
      <div
        className="directory-bar shrink-0 flex items-center px-3 border-b"
        style={{
          borderColor: "var(--desktop-border)",
        }}
      >
        <span className="font-semibold">
          Link Bio
        </span>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto px-5 py-4">
        <div className="max-w-[380px] mx-auto">
          {/* Profile header */}
          <div className="text-center mb-5">
            <Image
              src="/headshot.jpg"
              alt="Matthew McKenzie"
              width={64}
              height={64}
              className="w-16 h-16 mx-auto rounded-full object-cover"
              style={{
                boxShadow: "0 3px 12px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.3)",
                border: "2px solid rgba(255,255,255,0.2)",
              }}
            />
            <h2
              className="text-[15px] font-semibold mt-2.5"
              style={{ color: "var(--desktop-text)" }}
            >
              Matthew McKenzie
            </h2>
            <p className="text-[13px] text-desktop-text-secondary mt-0.5 max-w-[280px] mx-auto leading-relaxed">
              Private wealth capital formation at Menlo Equities. Builder of small, useful tools.
            </p>
          </div>

          <LinkSection title="Social" links={socialLinks} />
          <LinkSection title="Tools" links={toolLinks} />
          <LinkSection title="Connect" links={actionLinks} />
        </div>
      </div>

      {/* Footer */}
      <div
        className="directory-footer shrink-0 flex items-center px-3 border-t"
        style={{ borderColor: "var(--desktop-border)" }}
      >
        mckm.at
      </div>
    </div>
  );
}
