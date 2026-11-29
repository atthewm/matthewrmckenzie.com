import { describe, expect, test, vi } from "vitest";

vi.mock("@vercel/analytics/react", () => ({ track: vi.fn() }));

import { classifyLink } from "./analytics";

const ORIGIN = "https://matthewrmckenzie.com";

describe("classifyLink", () => {
  test.each([
    ["mailto:someone@example.com", "contact_link_clicked", { kind: "email" }],
    ["mailto:someone@example.com?subject=Hello", "contact_link_clicked", { kind: "email" }],
    ["tel:+15125550100", "contact_link_clicked", { kind: "phone" }],
    ["https://cal.com/mattmck/site", "contact_link_clicked", { kind: "schedule" }],
    ["https://app.cal.com/mattmck/site", "contact_link_clicked", { kind: "schedule" }],
    ["/card/vcard", "vcard_downloaded", {}],
    ["https://matthewrmckenzie.com/card/vcard", "vcard_downloaded", {}],
    ["https://www.linkedin.com/in/mrmckenzie/", "profile_link_clicked", { site: "linkedin" }],
    ["https://github.com/atthewm", "profile_link_clicked", { site: "github" }],
    ["https://www.instagram.com/mrem/", "profile_link_clicked", { site: "instagram" }],
    ["https://www.menloequities.com", "profile_link_clicked", { site: "menlo" }],
    ["https://mckm.at", "profile_link_clicked", { site: "mckm" }],
  ])("%s is %s", (href, event, data) => {
    expect(classifyLink(href, ORIGIN)).toEqual({ event, data });
  });

  test("the event never carries the address or the number", () => {
    const email = classifyLink("mailto:someone@example.com?subject=Hello", ORIGIN);
    const phone = classifyLink("tel:+15125550100", ORIGIN);
    expect(JSON.stringify([email, phone])).not.toMatch(/someone|example\.com|5550100/);
  });

  test.each(["/about", "https://matthewrmckenzie.com/recipes", "#main-content", "https://example.com/", "https://notlinkedin.com/", "javascript:void(0)", "http://[", ""])(
    "%s is not a tracked link",
    (href) => {
      expect(classifyLink(href, ORIGIN)).toBeNull();
    },
  );
});
