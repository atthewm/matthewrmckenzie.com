import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import StaticPageLayout from "@/components/ui/StaticPageLayout";
import JsonLd, { breadcrumbSchema } from "@/components/ui/JsonLd";
import CalEmbed from "@/components/ui/CalEmbed";
import EmptyContent from "@/components/ui/EmptyContent";

export const metadata: Metadata = {
  title: "Contact",
  description: "Reach Matthew McKenzie about capital formation, private wealth partnerships, and real estate investing. Schedule a call or send an email.",
  alternates: { canonical: "https://matthewrmckenzie.com/contact" },
  openGraph: {
    type: "website",
    url: "https://matthewrmckenzie.com/contact",
    images: ["/opengraph-image"],
    title: "Contact | Matthew McKenzie",
    description: "Reach Matthew McKenzie about capital formation, private wealth partnerships, and real estate investing. Schedule a call or send an email.",
  },
};

export default async function ContactPage() {
  const content = await getContent("contact");

  return (
    <StaticPageLayout section="/contact" hideCta>
      <JsonLd data={breadcrumbSchema([
        { name: "Home", url: "https://matthewrmckenzie.com" },
        { name: "Contact", url: "https://matthewrmckenzie.com/contact" },
      ])} />
      {content ? (
        <article
          className="site-prose"
          dangerouslySetInnerHTML={{ __html: content.html }}
        />
      ) : (
        <EmptyContent />
      )}
      {/* Inline Cal.com scheduling embed */}
      <div className="mt-10 pt-8 border-t" style={{ borderColor: "var(--site-rule)" }}>
        <p className="site-eyebrow mb-3">Book a time</p>
        <CalEmbed />
      </div>
    </StaticPageLayout>
  );
}
