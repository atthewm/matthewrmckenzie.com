import { memo, useId, type ReactNode } from "react";

// Highlight, body and shaded edge. Light falls from the top left of each dish.
const palette = {
  crust: ["oklch(94.96% 0.0987 98.64)", "oklch(67.21% 0.14949 58.35)", "oklch(44.83% 0.12705 41.8)"],
  wheat: ["oklch(97.34% 0.05847 100.05)", "oklch(82.43% 0.13569 78.5)", "oklch(62.25% 0.15271 50.25)"],
  crumb: ["oklch(97.32% 0.0597 100.23)", "oklch(78.03% 0.10555 71.22)", "oklch(54.21% 0.09872 59.49)"],
  maize: ["oklch(90.81% 0.03722 277.31)", "oklch(67.71% 0.06902 284.41)", "oklch(40.91% 0.07274 289.02)"],
  cream: ["oklch(99.45% 0.01576 102.82)", "oklch(94.47% 0.06437 87.68)", "oklch(74.4% 0.09994 75.19)"],
  cocoa: ["oklch(63.24% 0.10783 52.03)", "oklch(40.2% 0.09363 41.21)", "oklch(24.34% 0.06203 36.09)"],
  fudge: ["oklch(52.87% 0.08912 32.22)", "oklch(28.13% 0.07394 30.76)", "oklch(17.79% 0.04362 22.55)"],
  roast: ["oklch(81.56% 0.13607 64.78)", "oklch(53.96% 0.1578 38.36)", "oklch(31.77% 0.10715 32.03)"],
  tomato: ["oklch(76.85% 0.14529 44.45)", "oklch(58.74% 0.21912 30.94)", "oklch(40.55% 0.15568 29.6)"],
  berry: ["oklch(75.8% 0.14471 21.05)", "oklch(60.11% 0.23253 19.86)", "oklch(39.96% 0.15506 15.14)"],
  ice: ["oklch(98.21% 0.01407 74.43)", "oklch(82.11% 0.1019 12.69)", "oklch(63.21% 0.17344 14.13)"],
  mint: ["oklch(91.19% 0.17232 122.84)", "oklch(67.52% 0.18668 134.19)", "oklch(46.02% 0.13168 144.86)"],
  butter: ["oklch(96.5% 0.11133 104.45)", "oklch(89.08% 0.16401 93.83)", "oklch(68.41% 0.16529 55.91)"],
  steel: ["oklch(100% 0 0)", "oklch(83.53% 0.02601 225.38)", "oklch(53.14% 0.04166 238.78)"],
  china: ["oklch(100% 0 0)", "oklch(93.54% 0.01682 230.91)", "oklch(72.57% 0.0446 250.61)"],
  marine: ["oklch(94.71% 0.06745 199.51)", "oklch(65.64% 0.13207 238.33)", "oklch(39.03% 0.11529 255.99)"],
  teal: ["oklch(96.13% 0.05459 177.81)", "oklch(72.7% 0.12041 183.14)", "oklch(46.29% 0.07853 197.15)"],
  peach: ["oklch(90.79% 0.12598 91.68)", "oklch(74.99% 0.17408 55.27)", "oklch(60.45% 0.2005 36.31)"],
};
type Tone = keyof typeof palette;
type Paint = (name: Tone) => string;
const edge = "oklch(26% 0.08 46 / 0.48)";
const gloss = "oklch(100% 0 0 / 0.74)";
const glaze = "oklch(100% 0 0 / 0.38)";
const seed = "oklch(23% 0.055 40 / 0.53)";

function flecks(d: string, color: string, size = 1.6) {
  return <path d={d} stroke={color} strokeWidth={size} fill="none" strokeLinecap="round" />;
}

function kitchen(slug: string, paint: Paint) {
  const dot = (x: number, y: number, r: number, tone: Tone, ry = r) =>
    <ellipse cx={x} cy={y} rx={r} ry={ry} fill={paint(tone)} stroke={edge} strokeWidth=".55" />;
  const parsley = (x: number, y: number, angle = 0) => (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d="M0 0Q-10 0-10-9Q-1-9 0 0Q-4-11 3-14Q7-8 0 0Q4-9 12-7Q10 1 0 0" fill={paint("mint")} stroke="oklch(43.24% 0.11138 142.03)" strokeWidth=".7" />
      {flecks("M-6-6l5 5M2-10l-2 8M8-5L2-1", "oklch(95.57% 0.12855 123.01)", 1)}
    </g>
  );
  const strawberry = () => (
    <g transform="rotate(20 47 47)">
      <path d="M36 44C36 32 59 32 59 44Q57 55 48 59Q39 56 36 44" fill={paint("berry")} stroke={edge} />
      {flecks("M40 43l1 2M43 49l1 1M47 44v1M48 54v.3M52 49l1-1M55 43v.5", "oklch(91.33% 0.10305 88.03)")}
      {parsley(47, 40)}
    </g>
  );
  const citrus = (lime: boolean) => (
    <g transform="rotate(-18 47 45)">
      <path d="M35 50A13 13 0 0 1 61 50V54H35Z" fill={paint(lime ? "mint" : "butter")} stroke={edge} />
      <path d="M37 49A11 11 0 0 1 59 49ZM48 49l-8-7M48 49V38M48 49l8-7" fill={lime ? "oklch(92.89% 0.15482 120.67)" : "oklch(93.74% 0.14077 100.82)"} stroke="oklch(97.87% 0.05323 101.58)" strokeWidth="1.4" />
    </g>
  );
  const plate = () => (
    <g>
      {dot(32, 42, 30, "steel", 14)}
      {dot(32, 40, 30, "china", 13)}
      <ellipse cx="32" cy="39" rx="24" ry="9" fill="oklch(60.59% 0.05941 65.41 / 0.251)" stroke="oklch(81% 0.03088 220.66)" />
      {flecks("M6 42Q11 49 28 50", "oklch(100% 0 0)", 2.4)}
    </g>
  );
  const bowl = (glazeColor: Tone, filling: Tone, ingredients: ReactNode) => (
    <>
      {dot(32, 52, 13, glazeColor, 4)}
      <path d="M4 30C8 62 56 62 60 30Z" fill={paint(glazeColor)} stroke={edge} />
      <path d="M8 37Q19 52 29 50Q21 48 18 40" fill={glaze} />
      {dot(32, 29, 28.5, "china", 12)}
      {dot(32, 29, 25.8, filling, 10)}
      {ingredients}
      {flecks("M5 30Q10 41 31 41", gloss, 1.7)}
    </>
  );
  switch (slug) {
    case "city-loaf-master-recipe":
      return <>
        <path d="M4 38C2 23 17 9 34 10C50 10 61 23 60 38C59 56 9 60 4 38Z" fill={paint("crust")} stroke={edge} />
        <path d="M5 40Q29 57 59 39C54 55 14 59 5 40" fill="oklch(34.31% 0.09395 42.4 / 0.3412)" />
        <path d="M9 32C10 23 17 17 25 15C14 23 18 29 9 32M19 37Q21 18 38 12C28 23 34 29 19 37M34 38Q36 22 48 17Q41 35 34 38M47 38Q49 28 55 25Q54 35 47 38" fill="oklch(42.81% 0.11477 45.75)" />
        <path d="M9 32Q10 19 25 15Q15 21 14 29ZM19 37Q20 18 38 12Q26 22 26 32ZM34 38Q34 23 48 17L40 32ZM47 38Q47 30 55 25L51 35Z" fill={paint("cream")} />
        {flecks("M8 29Q11 19 19 16M13 36l1-2M22 44l3 .4M33 20l1-2M39 41h1M43 15h1M50 24h1M28 39h.5", gloss)}
        {flecks("M11 40l1 1M17 31l.5-1M30 42h1M38 19l.5-.5M46 34h1M52 40l1-1", edge, 1.9)}
      </>;
    case "high-protein-heirloom-blue-corn-tortillas":
      return <>
        {[0, 1, 2, 3, 4].map(i => (
          <g key={i} transform={`translate(${i % 2 ? 1 : -1} ${-i * 4})`}>
            <path d="M5 39Q34 23 59 39V43C55 59 8 58 5 43Z" fill={paint("maize")} stroke="oklch(33.62% 0.06274 294.27)" />
            <ellipse cx="32" cy="39" rx="27" ry="13" fill={paint("maize")} stroke="oklch(86.17% 0.05117 282.82)" />
          </g>
        ))}
        {flecks("M9 23l3-2M18 17h3M30 14h2M29 27l4-1M39 18h3M46 26l2-1M16 28l2 .5M31 32h1M51 20l1 1M22 22l2 1", "oklch(37.29% 0.06038 299.23 / 0.6706)", 2.8)}
        {flecks("M21 14l4-1M14 25h1M27 20h1M39 24h1M36 30h1M46 21h1", gloss)}
        {citrus(true)}
      </>;
    case "rye-starter":
    case "chipotle-adobo-reduced-sodium":
    case "strawberry-jam-honey": {
      const starter = slug === "rye-starter";
      const jam = slug === "strawberry-jam-honey";
      const tone = starter ? "crumb" : jam ? "berry" : "roast";
      return <>
        <path d="M16 13H48V18Q53 21 53 26V50C53 60 11 60 11 50V26Q11 21 16 18Z" fill="oklch(95.02% 0.03592 218.56 / 0.6314)" stroke="oklch(63.45% 0.05654 226.21)" strokeWidth="1.4" />
        <path d={starter ? "M14 31Q30 21 50 30V49C50 57 14 57 14 49Z" : "M14 24Q32 18 50 24V49C50 57 14 57 14 49Z"} fill={paint(tone)} stroke={edge} />
        {dot(32, starter ? 30 : 24, 18, tone, 4.5)}
        {starter ? <>
          {dot(24, 31, 3, "cream")}{dot(34, 38, 2.7, "cream")}{dot(40, 29, 2, "cream")}
          {flecks("M23 39h.2M29 35h.2M32 28h.2M45 37h.2M26 48h.2M38 49h.2", seed, 2.6)}
          {flecks("M11 41Q30 46 53 41", "oklch(53.93% 0.1695 26.69)", 2.4)}
        </> : flecks("M21 31l2 1M26 37h1M38 30h2M34 48h1M23 47l2 1", "oklch(84.15% 0.12259 69.02)", 2)}
        {flecks("M16 24Q14 26 15 43M19 48l2 2M49 26V40", gloss, 2.8)}
        <path d="M12 10C12 4 52 4 52 10V17C50 23 14 23 12 17Z" fill={paint(jam ? "berry" : "steel")} stroke={edge} />
        {dot(32, 10, 20, jam ? "berry" : "china", 4.5)}
        {flecks("M16 13v4M20 14v4M24 15v4M28 15v4M32 15v4M36 15v4M40 15v4M44 14v4M48 13v4", glaze)}
        {jam && strawberry()}
        {!starter && !jam && <>
          <path d="M51 35C65 47 45 60 27 55Q39 50 42 40Q45 34 51 35" fill={paint("tomato")} stroke={edge} />
          {flecks("M44 38Q53 33 50 28M47 37l6 4", "oklch(49.83% 0.12451 139.53)", 3)}
          {flecks("M48 42l-4 6", gloss)}
        </>}
      </>;
    }
    case "st-john-banana-bread":
    case "savory-meat-loaf": {
      const meat = slug === "savory-meat-loaf";
      const skin = paint(meat ? "roast" : "crust");
      const slice = <g>
        <path d="M3 25C1 14 26 11 31 23L30 46Q17 50 5 46Z" fill={skin} stroke={edge} />
        <path d="M6 26C5 16 26 16 28 25L27 44Q17 46 8 44Z" fill={paint(meat ? "roast" : "crumb")} />
        {flecks("M11 26l2 2M20 24h2M24 33l-2 2M12 38l2-1M19 41h.4M17 31h.3", seed, 3)}
        {flecks("M9 31h1M16 22h1M22 29h1M18 36h1M25 40h1", meat ? "oklch(89.88% 0.09244 78.9)" : gloss)}
      </g>;
      return <>
        <g transform="translate(14 4)">
          <path d="M4 21L18 7C29-1 46 6 46 15L45 31L28 47Z" fill={skin} stroke={edge} />
          {slice}
          <path d="M3 23Q4 17 18 7Q36-3 46 14L31 28Q25 13 3 23" fill={meat ? paint("tomato") : skin} />
          {flecks("M12 16L21 9L27 8M34 10l4 2", gloss, 2.4)}
          {!meat && flecks("M17 17l3 1M24 14l3-1M32 18l3-2M31 23h1M40 12h1", seed, 3)}
        </g>
        <g transform="translate(1 9) rotate(-8 18 34)">{slice}</g>
        {meat && parsley(38, 19, 15)}
      </>;
    }
    case "cinnamon-protein-overnight-oats":
      return bowl("teal", "cream", <>
        {flecks("M13 27Q29 19 46 25Q56 30 35 34Q19 35 20 29Q22 25 34 27L40 29", "oklch(55.45% 0.12669 49.93)", 2.2)}
        {flecks("M14 31h1M28 31h1M24 23h1M40 36h1M22 35h1M34 22h1", "oklch(68.28% 0.11733 61.14)", 2.6)}
        <path d="M35 25L44 5L49 7L41 27ZM40 27L55 10L59 14L45 29Z" fill={paint("crust")} stroke="oklch(47.09% 0.11936 43.39)" />
        {dot(46.5, 6, 3, "cocoa", 2)}{dot(57, 12, 3, "cocoa", 2)}
      </>);
    case "cowboy-caviar-lupini":
      return bowl("marine", "mint", <>
        {dot(16, 24, 5, "tomato")}{dot(25, 20, 6, "wheat", 5)}{dot(36, 21, 5, "tomato")}
        {dot(45, 24, 6, "butter", 5)}{dot(31, 26, 5, "cocoa", 4)}{dot(22, 31, 5, "butter", 4)}
        {dot(38, 32, 5, "tomato", 4)}{dot(13, 30, 3, "butter")}{dot(29, 34, 3, "cream")}
        {flecks("M21 24l2 2M34 29l2-2M49 30h2M19 18h1", "oklch(95.35% 0.13945 122.45)", 3)}
        {parsley(33, 20)}
        {citrus(true)}
      </>);
    case "harissa-gigante-beans-artichokes":
      return bowl("roast", "tomato", <>
        {[ [14, 26], [23, 22], [32, 26], [46, 26], [23, 32], [38, 33] ].map(([x,y], i) =>
          <g key={i} transform={`translate(${x} ${y}) rotate(${i % 2 ? 24 : -30})`}>
            {dot(0, 0, 5.4, "cream", 3.7)}
            {flecks("M-2 2q2-2 4 0", "oklch(59.45% 0.10702 55.09)", 1)}
          </g>)}
        <path d="M30 22Q23 13 27 9L32 16L34 7L39 16L43 10Q44 27 30 22" fill={paint("mint")} stroke={edge} />
        {parsley(44, 26, 34)}
      </>);
    case "slow-cooker-greek-fava-bone-broth":
      return bowl("marine", "butter", <>
        {flecks("M14 30Q13 24 26 24C44 21 59 31 37 34Q26 36 22 30Q21 27 33 28", "oklch(68.39% 0.15363 62.07)", 2.7)}
        {flecks("M17 27Q10 15 25 17Q39 19 29 27M22 25Q21 12 32 16Q39 18 34 25", "oklch(48.68% 0.13827 359.48)", 2)}
        {parsley(38, 28, 15)}
      </>);
    case "high-protein-pizza-dough":
      return <g strokeLinejoin="round">
        <path d="M6 23L47 56L59 23Q36-4 6 23" fill={paint("crust")} stroke={edge} strokeWidth="1.4" />
        <path d="M7 21Q32 3 58 21L46 52Q44 53 44 48L7 24Z" fill={paint("tomato")} stroke={edge} />
        <path d="M11 23Q32 9 56 22L49 40Q48 41 48 48V56Q45 60 44 56L43 47L38 44V50Q35 53 34 47V41L27 35V41Q24 44 24 39V34Z" fill={paint("butter")} stroke="oklch(67.82% 0.14692 64.08)" />
        {dot(26, 24, 6.8, "tomato", 5.4)}{dot(43, 35, 6, "tomato", 5)}{dot(49, 22, 5, "tomato", 4.5)}
        {flecks("M23 23h1M27 26h1M40 34l2-1M46 36h.3M49 21h1", "oklch(93.47% 0.08598 90.84)", 1.7)}
        <path d="M5 18C12 7 26 6 36 7Q54 9 60 19Q63 28 54 24C41 15 25 15 11 25Q1 28 5 18Z" fill={paint("crust")} stroke={edge} />
        {flecks("M9 19Q18 10 30 10M40 11l5 2", gloss, 2.4)}
        {flecks("M14 20l1-1M26 14h1M33 11h1M48 16h1M56 20l1 1", edge, 2.2)}
        <g transform="translate(37 28) scale(.63)">{parsley(0, 0, -20)}</g>
      </g>;
    case "mamas-healthy-meatballs":
      return <>
        {plate()}{dot(32, 39, 24, "tomato", 10)}
        {dot(20, 30, 11, "roast")}{dot(42, 29, 12, "roast")}{dot(31, 37, 11, "roast")}
        {flecks("M13 31l1 1M20 25h1M38 23h1M46 29l3 1M28 35l2-1M33 41l2-1M17 37h1", seed, 2.8)}
        {flecks("M14 26l3-2M37 29l4-3M42 26h2M23 35l5-3M29 38l3-1M48 37l1 1", "oklch(95.88% 0.05637 91.78)", 1.8)}
        {parsley(31, 26)}
      </>;
    case "oven-braised-lamb-sweet-potato-pomegranate":
      return <>
        {plate()}
        <path d="M37 28L48 12C42 5 53 1 54 8C63 6 62 17 54 15L44 33" fill={paint("cream")} stroke={edge} />
        <path d="M11 40Q7 25 24 20Q37 20 42 15L51 23Q45 44 23 46Q15 46 11 40Z" fill={paint("roast")} stroke={edge} />
        {flecks("M16 32Q18 25 31 24M35 23l4-2", glaze, 3)}
        {flecks("M20 31l4 7M27 28l5 8M34 26l4 6", seed, 2.2)}
        <path d="M34 45L40 35L49 38L55 33L60 42L53 47L44 43L42 49Z" fill={paint("peach")} stroke={edge} />
        {dot(17, 42, 3, "berry")}{dot(22, 45, 2.8, "berry")}{dot(11, 39, 2.5, "berry")}
        {parsley(26, 23, -32)}
      </>;
    case "parmesan-crusted-baked-chicken-tenders":
      return <>
        {plate()}
        {[0, 1, 2].map(i => <g key={i} transform={`translate(${i * 10} ${i * 4})`}>
          <path d="M8 33L21 12Q24 8 32 11Q38 14 33 21L19 38Q4 43 8 33Z" fill={paint("wheat")} stroke="oklch(51.33% 0.12308 50.27)" />
          {flecks("M13 32l3-4M21 20l3-5M26 22h1M29 13h1", "oklch(96.97% 0.05511 97.26)", 2.6)}
          {flecks("M15 34h2M20 25h.4M27 16h.4M24 22h.4", "oklch(57.96% 0.13637 54.55)", 2.2)}
        </g>)}
        {citrus(false)}
      </>;
    case "angel-whispers":
    case "chocolate-chip-cookies": {
      const lemon = slug === "angel-whispers";
      const cookie = (x: number, y: number, angle: number) => (
        <g transform={`translate(${x} ${y}) rotate(${angle})`}>
          {lemon && <>{dot(0, 5, 16, "wheat", 12)}{dot(0, 1, 16, "cream", 12)}</>}
          {dot(0, -2, 17, "crust", 14)}{dot(0, -5, 17, lemon ? "cream" : "wheat", 14)}
          {lemon ? flecks("M-11-7h1M-4-13h1M3-9h2M9-3h1M-2 0h2M-8 1h1", "oklch(100% 0 0)", 2.5)
            : <>{dot(-8, -9, 3, "fudge")}{dot(1, -14, 2.5, "fudge")}{dot(-2, -3, 3, "fudge")}{dot(9, -7, 3, "fudge")}{dot(6, 3, 2.3, "fudge")}{dot(-10, 2, 2, "fudge")}</>}
        </g>
      );
      return <>{cookie(39, 26, 24)}{cookie(22, 39, -13)}</>;
    }
    case "apple-pie-mom":
      return <>
        <path d="M5 34L12 46Q32 60 52 46L59 34" fill={paint("steel")} stroke={edge} />
        {dot(32, 31, 29, "crust", 17)}
        {dot(32, 30, 24, "roast", 13)}
        {flecks("M12 36L37 18M23 42L49 22M36 43L54 29M11 28L22 20", "oklch(82.45% 0.13875 75.76)", 4.5)}
        {flecks("M10 28L32 43M17 21L47 40M28 17L54 34M43 19L54 26", "oklch(89.76% 0.11268 85.54)", 4)}
        <ellipse cx="32" cy="31" rx="26" ry="15" fill="none" stroke={paint("wheat")} strokeWidth="6" strokeDasharray="2 4" />
        {flecks("M12 43Q21 50 32 50M7 30l1-3M18 19l6-2", gloss, 1.8)}
      </>;
    case "brownies-9x13":
      return <g transform="rotate(-12 32 32)">
        <path d="M6 17H58V46Q58 51 53 51H11Q6 51 6 46Z" fill={paint("steel")} stroke={edge} />
        <rect x="4" y="13" width="56" height="33" rx="5" fill={paint("china")} stroke={edge} />
        {[0,1,2,3,4,5].map(i => <g key={i} transform={`translate(${8+(i%3)*16} ${16+Math.floor(i/3)*13})`}>
          <rect width="16" height="13" rx="2" fill={paint("cocoa")} stroke="oklch(25.05% 0.05858 44.82)" />
          {flecks("M3 7l3-3M10 8l2 1", i % 2 ? "oklch(72.98% 0.09842 60.73)" : "oklch(81.9% 0.10224 69.38)", 2.4)}
        </g>)}
      </g>;
    case "brownies-v3-cocoa-honey-browned-butter":
    case "brownies-v4":
    case "protein-brownies-v2":
    case "cherry-pie-bars": {
      const cherry = slug === "cherry-pie-bars";
      const honey = slug === "brownies-v3-cocoa-honey-browned-butter";
      const protein = slug === "protein-brownies-v2";
      const bar = <>
        <path d="M6 32L58 28V43L32 55L6 47Z" fill={paint(cherry ? "berry" : "fudge")} stroke={edge} />
        <path d="M6 32L31 40V55L6 47Z" fill={paint(cherry ? "tomato" : "cocoa")} />
        <path d="M6 32L31 20L58 28L31 41Z" fill={paint(cherry ? "berry" : honey ? "cocoa" : "fudge")} stroke={edge} />
        {flecks("M11 39h1M19 45l1-1M24 41h1M36 47l1-1M46 43h1M52 35l1 1", seed, 2.7)}
        {cherry ? <>
          {flecks("M8 46L31 53L56 42", "oklch(84.37% 0.10828 79.91)", 4)}
          {flecks("M15 31l3 1M24 27h5M35 25l4 2M32 34l3 1M44 31h3M23 35h.5", "oklch(92.17% 0.08923 86.88)", 4)}
          {dot(41, 24, 6, "berry")}{dot(51, 20, 5.5, "berry")}
          {flecks("M41 20Q40 10 49 5Q53 11 51 16", "oklch(52.62% 0.12835 131.25)", 1.8)}
        </> : !protein && flecks("M13 32L23 30L27 26L36 25M24 37L32 32L43 33L50 29", honey ? "oklch(78.57% 0.13221 69.87)" : "oklch(65.84% 0.08646 46.21)", honey ? 2.6 : 1.3)}
      </>;
      return <>{bar}{!protein && !cherry && <g transform={honey ? "translate(7 -11) scale(.82)" : "translate(17 -13) rotate(15) scale(.8)"}>{bar}</g>}</>;
    }
    case "carrot-cake-liz-n":
    case "chocolate-pie-recipe-card": {
      const cake = slug === "carrot-cake-liz-n";
      return <>
        <path d="M6 22L57 31V49L19 56L6 45Z" fill={paint("crust")} stroke={edge} />
        <path d="M17 37L57 31V46L18 53Z" fill={paint(cake ? "wheat" : "cocoa")} />
        <path d="M6 22Q9 13 26 11L57 31L18 39Z" fill={paint(cake ? "cream" : "fudge")} stroke={edge} />
        {cake ? <>
          {flecks("M7 36L18 46L56 39M7 24L18 39L56 32", "oklch(96.78% 0.04209 90.77)", 4)}
          <path d="M17 19L35 26Q37 28 34 29L14 25Z" fill={paint("peach")} stroke="oklch(62.61% 0.17764 41.53)" />
          <g transform="translate(16 23) scale(.7)">{parsley(0,0,-50)}</g>
        </> : <>
          {dot(28, 26, 12, "cream", 5)}
          {dot(28, 22, 9, "cream", 5)}
          <path d="M21 21Q22 17 27 16L27 10Q41 21 29 23Z" fill={paint("cream")} />
          {flecks("M12 20L17 16M44 29h4", glaze, 2)}
        </>}
        {flecks("M23 42h1M30 47h1M39 39h1M48 42h1", seed, 1.9)}
      </>;
    }
    case "chocolate-sauce":
      return <>
        <path d="M46 23C65 11 65 43 45 43" stroke={paint("steel")} strokeWidth="7" fill="none" />
        {dot(33, 52, 14, "china", 4)}
        <path d="M5 20Q23 9 50 20Q59 52 34 52Q16 52 16 34Z" fill={paint("china")} stroke={edge} />
        <path d="M5 20C16 11 48 12 50 20C52 29 20 29 5 20" fill={paint("fudge")} stroke="oklch(96.01% 0.0277 102.47)" strokeWidth="2" />
        <path d="M8 20Q27 23 38 22Q34 23 33 29T27 28Q23 23 22 35C22 43 16 41 16 36Q15 25 8 20" fill={paint("cocoa")} />
        {flecks("M15 20Q24 16 36 18M19 30v5M41 32q0 8-6 11", gloss, 2)}
      </>;
    case "crescents-pecan-shortbread": {
      const moon = <>
        <path d="M17 12C-15-6 19-37 31-15C11-21 5-7 17 12" fill={paint("wheat")} stroke={edge} />
        <path d="M13 7C-9-13 14-33 28-17Q3-20 13 7" fill={paint("cream")} />
        {flecks("M7-4l.5 1M10-16h1M17-20l1 1M4-11h.5", "oklch(100% 0 0)", 2.3)}
      </>;
      return <><g transform="translate(4 32)">{moon}</g><g transform="translate(58 32) rotate(180)">{moon}</g></>;
    }
    case "sees-bordeaux-copycat":
      return <>
        <path d="M6 28H46L41 42Q25 49 11 42Z" fill={paint("fudge")} stroke={edge} />
        {dot(26, 25, 19, "cocoa", 15)}
        {flecks("M13 21l3 3M20 16l2 3M27 14l2 2M29 21l3-1M36 24l2-3M21 26l2-1M26 32l4-2M13 32l2 7M18 35l1 6", seed, 2.8)}
        {dot(42, 42, 17, "fudge", 13)}{dot(42, 43, 13, "crumb", 9)}
        {flecks("M32 41Q35 35 43 36", gloss, 2)}
      </>;
    case "strawberry-ice-cream-light-custard":
      return <>
        {dot(29, 55, 15, "steel", 3)}
        <path d="M5 30H54Q50 47 34 48L36 54H22L24 48Q8 45 5 30" fill={paint("china")} stroke={edge} />
        {dot(18, 26, 14, "ice", 12)}{dot(40, 26, 14, "ice", 12)}{dot(30, 17, 13, "ice")}
        <path d="M6 31Q29 38 53 31L49 39Q27 47 10 38Z" fill={paint("teal")} stroke={edge} />
        {flecks("M22 13l2-2M12 26h1M31 23h2M40 24l2-2M36 14h1", "oklch(57.36% 0.18472 15.5)", 2.4)}
        {flecks("M16 36l4 4M22 37l2 3", gloss, 2.3)}
        {strawberry()}
      </>;
    default:
      return bowl("teal", "cream", parsley(32, 28));
  }
}

function RecipeArt({ slug }: { slug: string }) {
  const id = useId();
  // Only emit the paints used by this illustration.
  const paints = new Set<Tone>();
  const dish = kitchen(slug, tone => {
    paints.add(tone);
    return `url(#${id}-${tone})`;
  });
  return (
    <svg aria-hidden="true" focusable="false" width="100%" height="100%" viewBox="0 0 64 64" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <radialGradient id={`${id}-shadow`}>
          <stop stopColor="oklch(18% 0.03 45 / 0.5)" />
          <stop offset="1" stopColor="oklch(18% 0.03 45 / 0)" />
        </radialGradient>
        {Array.from(paints, tone => (
          <radialGradient key={tone} id={`${id}-${tone}`} cx=".29" cy=".18" r=".85">
            {palette[tone].map((color, i) => <stop key={color} offset={i / 2} stopColor={color} />)}
          </radialGradient>
        ))}
      </defs>
      <ellipse cx="32" cy="54" rx="29" ry="6" fill={`url(#${id}-shadow)`} />
      {dish}
    </svg>
  );
}

export default memo(RecipeArt);
