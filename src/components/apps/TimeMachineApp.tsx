"use client";

import { useState } from "react";
import { PantherIcon } from "@/components/desktop/PantherIcons";
import { useEra, type Era } from "@/components/desktop/EraProvider";
import { useDesktop } from "@/hooks/useDesktopStore";
import { useIsMobile } from "@/hooks/useIsMobile";
import { followPhoneBack } from "@/components/desktop/phoneHistory";
import ToolArchive from "./ToolArchive";
import styles from "./ToolArchive.module.css";

const releases = {
  panther: { name: "Panther", version: "10.3", year: 2003 },
  leopard: { name: "Leopard", version: "10.5", year: 2007 },
};
const apps = ["about", "work", "contact", "photos", "stickies", "time-machine", "settings", "trash"];

function Snapshot({ era }: { era: Era }) {
  return (
    <div key={era} className="tm-snapshot" data-snapshot={era} aria-hidden="true">
      <div className="tm-menubar">McKenzie OS　 File　 Edit　 View</div>
      <div className="tm-files">
        {["recipes", "now", "photo-booth"].map(id => <PantherIcon key={id} era={era} itemId={id} size={21} alt="" />)}
      </div>
      <div className="tm-dock">
        {apps.map(id => <PantherIcon key={id} era={era} itemId={id} size={24} alt="" />)}
      </div>
    </div>
  );
}

export default function TimeMachineApp() {
  const { era, travel } = useEra();
  const { state, closeWindow } = useDesktop();
  const [destination, setDestination] = useState<Era>(era === "panther" ? "leopard" : "panther");
  const [archive, setArchive] = useState(false);
  const mobile = useIsMobile();
  const selected = releases[destination];

  function apply() {
    if (era !== destination) travel(destination);
    const app = state.windows.find(win => win.fsItemId === "time-machine");
    if (mobile && followPhoneBack("time-machine")) return;
    if (app) closeWindow(app.id);
  }

  return (
    <section className="tm" aria-label={archive ? "Tool archive" : "Choose a desktop"}>
      <div className={styles.modes} role="group" aria-label="Time Machine view">
        <button type="button" aria-pressed={!archive} onClick={() => setArchive(false)}>Desktops</button>
        <button type="button" aria-pressed={archive} onClick={() => setArchive(true)}>Tool archive</button>
      </div>
      {archive ? <ToolArchive /> : (
        <>
          <div className="tm-scene">
            <div className="tm-stack"><Snapshot era={destination} /></div>
            <div className="tm-timeline" role="group" aria-label="Mac OS X releases">
              {(["panther", "leopard"] as const).map(id => (
                <button key={id} onClick={() => setDestination(id)} aria-pressed={destination === id}>
                  <span>{releases[id].year}</span>
                  <strong>{releases[id].name}</strong>
                  {era === id && <small>Current</small>}
                </button>
              ))}
            </div>
          </div>
          <div className="tm-foot">
            <div aria-live="polite">
              <h2>Mac OS X {selected.version} {selected.name}</h2>
              <p>Your windows and notes stay in place.</p>
            </div>
            <button className="tm-travel" onClick={apply}>
              {destination === era ? "Keep " : "Switch to "}{selected.name}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
