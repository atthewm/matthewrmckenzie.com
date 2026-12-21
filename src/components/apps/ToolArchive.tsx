import { useState } from "react";
import styles from "./ToolArchive.module.css";

// Selected main-branch merges. Only public behavior and copy are retained.
// The archive never checks out past code or requests a remote preview.
export const toolHistory = [
  {
    tool: "Spotlight",
    title: "Searching for README",
    revisions: [
      { day: 17, sha: "1b4c978", title: "2 results", text: "Two documents appeared under the same name." },
      { day: 20, sha: "198d097", title: "1 result", text: "The welcome document is the only match." },
    ],
    why: "A single result makes it clear which document Return will open.",
  },
  {
    tool: "Recipe print",
    title: "Printing City Loaf",
    revisions: [
      { day: 17, sha: "1b4c978", title: "A scrolling window", text: "The reader confined a long recipe to the window on screen." },
      { day: 18, sha: "ae710c7", title: "A paper recipe", text: "The active recipe runs across pages. The window controls stay on screen." },
    ],
    why: "City Loaf takes two days. The printout needs to reach the baking steps on the second morning.",
  },
  {
    tool: "GitHub",
    title: "Introducing the apps",
    revisions: [
      { day: 15, sha: "3eee30d", title: "Repositories", text: "Health data pipelines, tools and games" },
      { day: 20, sha: "71859a0", title: "Apps and repositories", text: "I build apps for myself to make everyday life a little easier." },
    ],
    why: "The introduction explains why I build these apps. The filters now sit with the public repositories they control.",
  },
] as const;

export default function ToolArchive() {
  const [index, setIndex] = useState(0);
  const entry = toolHistory[index];
  return (
    <div className={styles.archive}>
      <div className={styles.choices} role="group" aria-label="Compare website tools">
        {toolHistory.map(({ tool }, i) => (
          <button key={tool} type="button" aria-pressed={index === i} onClick={() => setIndex(i)}>{tool}</button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <h2>{entry.title}</h2>
        <ol className={styles.revisions}>
          {entry.revisions.map(({ day, sha, title, text }) => (
            <li key={sha}>
              <div className={styles.stamp}>
                <time dateTime={`2026-12-${day}`}>Dec {day}, 2026</time>
                <code>{sha}</code>
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        <p className={styles.note}>{entry.why}</p>
      </div>
    </div>
  );
}
