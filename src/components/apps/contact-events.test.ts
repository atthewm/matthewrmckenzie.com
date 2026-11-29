import { expect, test } from "vitest";
import fs from "fs";
import path from "path";
import { classifyLink } from "@/lib/analytics";

const app = fs.readFileSync(path.join(process.cwd(), "src/components/apps/ContactApp.tsx"), "utf8");

// The contact goal is counted under one event name, contact_link_clicked with
// a kind. The Contact app used two older names, so its clicks were missing
// from that count.
test("the Contact app sends no older contact event names", () => {
  expect(app).not.toMatch(/contact_schedule_clicked|contact_email_copied/);
});

test("the Email button counts as an email contact link and passes no address", () => {
  expect(app).toMatch(/trackLink\("mailto:"\)/);
  expect(classifyLink("mailto:", "https://matthewrmckenzie.com")).toEqual({
    event: "contact_link_clicked",
    data: { kind: "email" },
  });
});

test("the Schedule button leaves its event to the Browser hand-off", () => {
  const button = app.slice(app.indexOf("{/* Action bar */}"));
  expect(button).toMatch(/onClick=\{\(\) => openInBrowser\(profile\.scheduleUrl, "Schedule"\)\}/);
});

// The hand-off to the in-OS Browser already counts the followed link. When the
// site refuses to be framed, the Browser shows an "Open in new tab" link for
// the same address; counting that click too would count one visit twice.
test("the Browser fallback link is not counted a second time", () => {
  const read = (file: string) => fs.readFileSync(path.join(process.cwd(), "src", file), "utf8");
  expect(read("components/apps/BrowserApp.tsx")).toMatch(/target="_blank"\s+data-handed-off/);
  expect(read("components/ui/LinkClickTracker.tsx")).toContain('closest("a[href]:not([data-handed-off])")');
});
