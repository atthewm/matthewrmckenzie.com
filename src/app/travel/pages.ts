export type WalkStop = { name: string; note: string; image: string };
export type Snapshot = { visit: string; caption: string; image: string };

export function isRaster(bytes: Uint8Array) {
  const signature = String.fromCharCode(...bytes.slice(0, 12));
  return signature.startsWith("\xff\xd8\xff") || signature.startsWith("\x89PNG\r\n\x1a\n") ||
    (signature.startsWith("RIFF") && signature.slice(8, 12) === "WEBP");
}

export async function preparePhoto(file: File) {
  if (file.size > 15 * 1024 * 1024 || !isRaster(new Uint8Array(await file.slice(0, 12).arrayBuffer()))) {
    throw new Error("Choose a JPEG, PNG or WebP photo under 15 MB.");
  }
  const bitmap = await createImageBitmap(file);
  try {
    const factor = Math.min(1, 1024 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * factor));
    canvas.height = Math.max(1, Math.round(bitmap.height * factor));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("The browser could not draw the image.");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    // Only newly encoded pixels enter the document. The original filename and EXIF stay out.
    const image = canvas.toDataURL("image/jpeg", 0.85);
    if (!jpeg.test(image)) throw new Error("Could not encode this image.");
    return image;
  } finally {
    bitmap.close();
  }
}

const jpeg = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/;

function escapeText(text: string) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function picture(image: string, alt: string) {
  return jpeg.test(image) ? '<img alt="' + escapeText(alt) + '" src="' + image + '">' : "";
}

function documentPage(title: string, body: string) {
  const heading = escapeText(title);
  return '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="robots" content="noindex,nofollow,noarchive">' +
    '<meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; img-src data:; style-src &#39;unsafe-inline&#39;; base-uri &#39;none&#39;; form-action &#39;none&#39;">' +
    '<title>' + heading + '</title><style>' +
    'body{max-width:44rem;padding:1rem;margin:auto;color:#193147;background:#fcfaf4;font:1rem/1.5 system-ui;overflow-wrap:anywhere}' +
    'h1{font:2.5rem/1.1 Georgia,serif}h2{font-size:1.2rem;border-top:1px solid #8d999e;padding-top:1rem;break-after:avoid}' +
    'img{max-width:100%;max-height:20rem;display:block;margin:0 auto .5rem}li,figure{margin:1rem 0;break-inside:avoid}p{white-space:pre-wrap}' +
    '.sheet{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));gap:1rem}' +
    '@media(prefers-color-scheme:dark){body{background:#1b252e;color:#e5eff9}}' +
    '@media print{body{color:black;background:white;padding:0}.sheet{display:block}.sheet figure{display:inline-block;width:45%;margin:1%;vertical-align:top}}' +
    '</style></head><body><main><h1>' + heading + '</h1>' + body + '</main></body></html>';
}

// Catch common street addresses before export. The author still reviews place names and photos.
export function addressWarning(city: string, route: string, stops: WalkStop[]) {
  const street = /\b\d{1,6}[a-z]?\s+(?!(?:blocks?|minutes?|mins?|miles?|km|metres?|meters?|steps?)\b)(?:[\w.'-]+\s+){1,5}(?:street|st|avenue|ave|road|rd|lane|ln|drive|dr|way|court|ct|boulevard|blvd|circle|cir|place|pl|parkway|pkwy|trail|trl|terrace|ter|highway|hwy|loop)\b/i;
  return [city, route, ...stops.flatMap(stop => [stop.name, stop.note])].some(value =>
    street.test(value) || /\b(?:my home|home address|my apartment)\b/i.test(value));
}

export function guidePage(city: string, route: string, stops: WalkStop[]) {
  return documentPage(city, '<h2>On foot</h2><p>' + escapeText(route) + '</p><ol>' +
    stops.map(stop => '<li><strong>' + escapeText(stop.name) + '</strong><p>' + escapeText(stop.note) +
      '</p>' + picture(stop.image, stop.name) + '</li>').join("") + '</ol>');
}

export function photoGroups(items: Snapshot[]) {
  const groups = new Map<string, number[]>();
  items.forEach(({ visit }, index) => {
    const title = visit.trim() || "Untitled visit";
    if (!groups.has(title)) groups.set(title, []);
    groups.get(title)?.push(index);
  });
  return Array.from(groups.entries());
}

export function sheetPage(items: Snapshot[]) {
  const body = photoGroups(items).map(([visit, indexes]) =>
    '<section><h2>' + escapeText(visit) + '</h2><div class="sheet">' +
    indexes.map(i => '<figure>' + picture(items[i].image, "") +
      '<figcaption>' + escapeText(items[i].caption || "Photo " + (i + 1)) + '</figcaption></figure>').join("") +
    '</div></section>').join("");
  return documentPage("Site visits", body);
}

export function downloadPage(fileName: string, page: string) {
  const file = new Blob([page], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
