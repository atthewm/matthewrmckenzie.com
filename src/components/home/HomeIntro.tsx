import { getRootItems, type FSItem } from "@/data/fs";
import PhoneHome from "./PhoneHome";

// Keep the profile, contact links and launcher mounted through hydration.
// Before JavaScript loads the same markup doubles as the wide reading intro.
export default function HomeIntro({ owner, onOpen }: { owner: boolean; onOpen?: (item: FSItem) => void }) {
  return (
    <main id="home-intro" className={onOpen ? "phone-home" : "site home-intro phone-home"}>
      <PhoneHome items={getRootItems(false, owner)} firstPaint={!onOpen} onOpen={onOpen} />
    </main>
  );
}
