import { describe, expect, test } from "vitest";
import fs from "fs";
import path from "path";

const read = (file: string) => fs.readFileSync(path.join(process.cwd(), "src/components/apps", file), "utf8");
const count = (source: string, pattern: RegExp) => (source.match(pattern) ?? []).length;

// A screen reader hears a failed send, and hears which fields must be filled.
describe("desktop form announcements", () => {
  test("the contact form announces errors and success and marks its required fields", () => {
    const contact = read("ContactApp.tsx");
    expect(contact).toMatch(/\{errorMsg && \(\s*<p role="alert"/);
    expect(contact).toMatch(/role="status"/);
    expect(count(contact, /aria-required="true"/g)).toBe(3);
  });

  test("the guestbook form announces errors and marks its required fields", () => {
    const guestbook = read("GuestbookApp.tsx");
    expect(guestbook).toMatch(/\{errorMsg && \(\s*<p role="alert"/);
    expect(count(guestbook, /aria-required="true"/g)).toBe(2);
  });
});

// WCAG 2.2, 2.4.7 Focus Visible: the fields drop the browser outline, so they
// must draw their own. A 1 px border color change alone is easy to miss.
describe("form fields show where the keyboard is", () => {
  test.each([
    ["components/apps/ContactApp.tsx", 4],
    ["components/apps/GuestbookApp.tsx", 2],
  ])("%s gives each field a visible focus outline", (file, fields) => {
    const source = fs.readFileSync(path.join(process.cwd(), "src", file), "utf8");
    const ring = /focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-desktop-accent/g;
    expect(source.match(/outline-none/g) ?? []).toHaveLength(0);
    expect(source.match(ring) ?? []).toHaveLength(fields);
    expect(source.match(/focus:border-desktop-accent/g) ?? []).toHaveLength(fields);
  });
});
