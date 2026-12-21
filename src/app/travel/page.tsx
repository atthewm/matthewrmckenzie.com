import type { Metadata } from "next";
import JsonLd, { breadcrumbSchema } from "@/components/ui/JsonLd";
import { Fieldbook } from "@/components/fieldbook/Fieldbook";
import { FreeHour, Dinner, TripClock } from "./TripPlanners";
import { Backpack, Runs, HomeList, Card } from "./Lists";
import { CityGuide, ContactSheet } from "./Photos";
import OfflineTrip from "./OfflineTrip";

const title = "Austin and travel";
const description = "Plan a free hour in Austin, compare local times, pack for three days or put together a walking guide with your own stops and photos.";
const url = "https://matthewrmckenzie.com/travel";
const preview = { title: title + " | Matthew McKenzie", description, images: ["/opengraph-image"] };

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { ...preview, type: "website", url },
  twitter: { ...preview, card: "summary_large_image" },
};

export default function TravelPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([
        { name: "Home", url: "https://matthewrmckenzie.com" },
        { name: title, url },
      ])} />
      <Fieldbook
        title={title}
        intro="Plan a short stop, pack for a long weekend or put a walk on paper."
        tools={[
          { id: "free-hour", title: "A free hour in Austin", content: <FreeHour /> },
          { id: "dinner", title: "Arrival night dinner", content: <Dinner /> },
          { id: "clock", title: "Trip clock", content: <TripClock /> },
          { id: "city-guide", title: "Personal city guide", content: <CityGuide /> },
          { id: "backpack", title: "One backpack, three days", content: <Backpack /> },
          { id: "offline", title: "A plane-mode folder", content: <OfflineTrip /> },
          { id: "contact-sheet", title: "Site visit contact sheet", content: <ContactSheet /> },
          { id: "runs", title: "Runs from a hotel door", content: <Runs /> },
          { id: "card", title: "Offline card QR", content: <Card /> },
          { id: "home", title: "Back home reminder", content: <HomeList /> },
        ]}
      />
    </>
  );
}
