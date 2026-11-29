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
