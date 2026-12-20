// React hoists these hints into the head. The desktop and launcher use system fonts.
export default function ReadingFonts({ mono = false }: { mono?: boolean }) {
  return (
    <>
      <link rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" href="/fonts/inter-latin.c940764593d0.woff2" />
      <link rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" href="/fonts/marcellus-latin.be9d4883e7f4.woff2" />
      {mono && <link rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" href="/fonts/space-mono-regular-latin.e0c8e616bda2.woff2" />}
    </>
  );
}
