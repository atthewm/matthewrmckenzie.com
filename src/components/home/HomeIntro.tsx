import { getRootItems } from "@/data/fs";
import PhoneHome from "./PhoneHome";

// ============================================================================
// HOME INTRO: the server-rendered first state of the home page
// ============================================================================
// The desktop and the phone launcher only exist after JavaScript runs. Until
// then (and for crawlers and readers without JavaScript) this is the page:
// who Matthew is, his role, and plain links into the reading pages.
// CSS picks the layout before React runs (src/styles/phone-home.css): a phone
// gets the launcher it is about to use, so nothing flashes; a wide screen
// gets the reading intro that the desktop then covers. DesktopShell sets
// data-desktop-ready on <html> once the interactive view exists, and
// globals.css hides this layer.
// ============================================================================

export default function HomeIntro() {
  return (
    <main id="home-intro" className="site home-intro phone-home">
      <PhoneHome items={getRootItems(false, false)} firstPaint />
    </main>
  );
}
