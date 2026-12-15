// Only the title links on /writing and /recipes. Verify the destination's
// canonical before adding a link. Never infer publication from a content file.
export const publicTitles = [
  ["/writing/how-capital-formation-actually-works", "How Capital Formation Actually Works"],
  ["/writing/building-investor-partnerships-that-outlast-any-single-deal", "Building Investor Partnerships That Outlast Any Single Deal"],
  ["/recipes/city-loaf-master-recipe", "City Loaf Master Recipe"],
  ["/recipes/high-protein-heirloom-blue-corn-tortillas", "High-Protein Heirloom Blue Corn Tortillas"],
  ["/recipes/rye-starter", "Rye Starter"],
  ["/recipes/st-john-banana-bread", "St. John Banana Bread"],
  ["/recipes/cinnamon-protein-overnight-oats", "Cinnamon Protein Overnight Oats"],
  ["/recipes/cowboy-caviar-lupini", "Cowboy Caviar: Lupini Build, Citrus-Chile"],
  ["/recipes/harissa-gigante-beans-artichokes", "Harissa Gigante Beans with Artichokes"],
  ["/recipes/high-protein-pizza-dough", "High-Protein Pizza Dough"],
  ["/recipes/mamas-healthy-meatballs", "Mama's Healthy Meatballs"],
  ["/recipes/oven-braised-lamb-sweet-potato-pomegranate", "Oven-Braised Lamb with Sweet Potato & Pomegranate"],
  ["/recipes/parmesan-crusted-baked-chicken-tenders", "Parmesan Crusted Baked Chicken Tenders"],
  ["/recipes/savory-meat-loaf", "Savory Meat Loaf"],
  ["/recipes/slow-cooker-greek-fava-bone-broth", "Slow Cooker Greek Fava in Bone Broth"],
  ["/recipes/angel-whispers", "Angel Whispers"],
  ["/recipes/apple-pie-mom", "Apple Pie (Mom)"],
  ["/recipes/brownies-9x13", "Brownies (9x13)"],
  ["/recipes/brownies-v3-cocoa-honey-browned-butter", "Brownies v3: Cocoa, Honey, Browned Butter"],
  ["/recipes/brownies-v4", "Brownies v4: Rye, Less Cane, One-Bowl"],
  ["/recipes/carrot-cake-liz-n", "Carrot Cake (Liz N.)"],
  ["/recipes/cherry-pie-bars", "Cherry Pie Bars (Anne McKenzie)"],
  ["/recipes/chocolate-chip-cookies", "Chocolate Chip Cookies"],
  ["/recipes/chocolate-pie-recipe-card", "Chocolate Pie"],
  ["/recipes/chocolate-sauce", "Chocolate Sauce"],
  ["/recipes/crescents-pecan-shortbread", "Crescents (Pecan Shortbread)"],
  ["/recipes/protein-brownies-v2", "Protein Brownies v2: Airy, No Topping"],
  ["/recipes/sees-bordeaux-copycat", "See's Bordeaux (Copycat, Classic)"],
  ["/recipes/strawberry-ice-cream-light-custard", "Strawberry Ice Cream (Light Custard, Split Vanilla)"],
  ["/recipes/chipotle-adobo-reduced-sodium", "Reduced-Sodium Chipotle Adobo (MSG)"],
  ["/recipes/strawberry-jam-honey", "Strawberry Jam with Honey"],
] as const;

function normalize(text: string) {
  return text.toLowerCase().normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function searchTitles(query: string) {
  const phrase = normalize(query);
  if (!phrase) return [];
  const terms = phrase.split(" ");

  return publicTitles.flatMap(([href, title]) => {
    const text = normalize(title);
    if (!terms.every(term => text.includes(term))) return [];

    // Prefer exact titles, then prefixes, then phrases. Ties keep page order.
    const score = text === phrase ? 4 : text.startsWith(phrase) ? 3 : text.includes(phrase) ? 2 : 1;
    const kind = href.startsWith("/writing/") ? "Writing" : "Recipe";
    return [{ href, title, kind, score }];
  }).sort((a, b) => b.score - a.score);
}
