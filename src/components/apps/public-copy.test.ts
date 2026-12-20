import { describe, expect, test } from "vitest";
import fs from "fs";
import path from "path";

const read = (file: string) => fs.readFileSync(path.join(process.cwd(), "src", file), "utf8");

// The site has no projects section and no side-project language. These two
// desktop apps are the public surfaces where that wording last appeared.
describe("Links and GitHub app copy", () => {
  test("the Links app has no section titled Projects", () => {
    const links = read("components/apps/LinktreeApp.tsx");
    expect(links).not.toMatch(/<LinkSection title="Projects"/);
    expect(links).toMatch(/<LinkSection title="Tools"/);
  });

  test("the GitHub app has no Projects filter and no side-project wording", () => {
    const github = read("components/apps/GitHubApp.tsx");
    expect(github).not.toMatch(/label: "Projects"/);
    expect(github).not.toMatch(/side[ -]projects?/i);
  });

  test("the app list does not describe GitHub as projects", () => {
    const github = read("data/fs.ts").split("\n").find((line) => line.includes('id: "github-projects"')) ?? "";
    expect(github).not.toMatch(/projects\./i);
  });
});

// The same decision for the last three places: the Work folder holds a resume
// and an overview, not projects or case studies, and the Resume app lists the
// same skill names as the resume page.
describe("Start Here, Work Overview and Resume app copy", () => {
  test("Start Here describes Work by what the folder holds", () => {
    const startHere = read("components/apps/StartHereApp.tsx");
    const descriptions = [...startHere.matchAll(/desc: "([^"]*)"/g)].map((m) => m[1]);
    expect(descriptions.join(" ")).not.toMatch(/projects|case studies/i);
    expect(startHere).toContain('{ id: "work", label: "Work", desc: "Resume and work overview" }');
  });

  test("the Work Overview description names what the page covers", () => {
    const overview = read("data/fs.ts").split("\n").find((line) => line.includes('id: "work-overview"')) ?? "";
    const description = overview.match(/description: "([^"]*)"/)?.[1] ?? "";
    expect(description).not.toMatch(/projects|case studies/i);
    expect(overview).toContain('description: "Capabilities and experience."');
    expect(read("content/work.md")).toMatch(/^## Capabilities$/m);
    expect(read("content/work.md")).toMatch(/^## Experience$/m);
  });

  test("the Resume app lists AI Tooling, as the resume page does", () => {
    expect(read("content/resume.md")).toContain("AI Tooling");
    expect(read("components/apps/ResumeApp.tsx")).toContain("AI Tooling");
    expect(read("components/apps/ResumeApp.tsx")).not.toContain("AI Operations");
  });
});

test("the public tools describe their actual destinations without swapping URLs", () => {
  const links = read("components/apps/LinktreeApp.tsx");
  const github = read("components/apps/GitHubApp.tsx");
  expect(links).toMatch(/href: "https:\/\/mckm\.at".*About and contact/);
  expect(links).toMatch(/eightsleep-consumer".*recent sleep/i);
  expect(github).toMatch(/"eightsleep-consumer",\s+description: ".*recent sleep/i);
  expect(github).toMatch(/"snowcraft",\s+description: "Empty repository\.",\s+url: "https:\/\/github.com\/atthewm\/snowcraft"/);
});
