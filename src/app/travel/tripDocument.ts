export const escapeText = (s: string) => s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");

// Page bodies are built from escaped text and fixed tags in readPublicPage.
export function tripDocument(pages: { title: string; body: string }[], bag: string[]) {
  const sections = bag.length
    ? [{title:"Packing list",body:bag.map(item=>"<p>"+escapeText(item)+"</p>").join("")}, ...pages]
    : pages;
  return [
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
    `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'">`,
    '<title>Travel folder</title><style>html{color-scheme:light dark}body{font:1.08rem/1.55 system-ui;max-width:40rem;margin:2rem auto;padding:0 1rem;overflow-wrap:anywhere}a{display:block;padding:.65rem 0}h1,h2{font-family:Georgia,serif}article{border-top:1px solid #888;margin-block:2rem;break-before:page}</style>',
    '<main><h1 id="top">Travel folder</h1>',
    ...sections.map((item,i)=>'<a href="#s'+i+'">'+escapeText(item.title)+'</a>'),
    ...sections.map((item,i)=>'<article id="s'+i+'"><h2>'+escapeText(item.title)+'</h2>'+item.body+'<a href="#top">Contents</a></article>'),
    '</main></html>',
  ].join("\n");
}
