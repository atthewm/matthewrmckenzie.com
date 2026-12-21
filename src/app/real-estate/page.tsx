import type { Metadata } from "next";
import { Fieldbook } from "@/components/fieldbook/Fieldbook";
import JsonLd, { breadcrumbSchema } from "@/components/ui/JsonLd";
import { Rent, Sensitivity, Value } from "./Calculations";
import { Downtime, Draws, RentRoll, Rollover } from "./Leases";
import { Compare } from "./Compare";
import { Photos, Tour } from "./Visit";

const url = "https://matthewrmckenzie.com/real-estate";
const description = "Walk a sample rent roll, see what changes a building’s value, compare assumptions and print a checklist for your next property tour.";

export const metadata: Metadata = {
  title: "Real estate",
  description,
  alternates: { canonical: url },
  twitter: { title: "Real estate | Matthew McKenzie", description, card: "summary_large_image", images: ["/opengraph-image"] },
  openGraph: {
    type: "website",
    url,
    images: ["/opengraph-image"],
    title: "Real estate | Matthew McKenzie",
    description,
  },
};

export default function RealEstatePage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([
        { name: "Home", url: "https://matthewrmckenzie.com" },
        { name: "Real estate", url },
      ])} />
      <Fieldbook
        title="Real estate"
        intro="Walk through a fictional four-story building, from the leases to the numbers behind its value. Your entries stay in this browser."
        tools={[
          { id: "value", title: "Change in value", content: <Value /> },
          { id: "rollover", title: "Lease rollover", content: <Rollover /> },
          { id: "rent-roll", title: "Walk the rent roll", content: <RentRoll /> },
          { id: "downtime", title: "Days between tenants", content: <Downtime /> },
          { id: "tour", title: "Property tour", content: <Tour /> },
          { id: "compare", title: "What changed in the model?", content: <Compare /> },
          { id: "draws", title: "Construction draws", content: <Draws /> },
          { id: "photos", title: "Three photographs", content: <Photos /> },
          { id: "rent", title: "The square foot test", content: <Rent /> },
          { id: "sensitivity", title: "Which assumptions matter most?", content: <Sensitivity /> },
        ]}
      />
    </>
  );
}
