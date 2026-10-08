/**
 * Placeholder photos (Unsplash) used whenever a place or review has no real
 * photo. The pool is chosen from what the place actually is (cafe, pizza,
 * burger, momos, Indian, vegetarian, hotel...) and the exact photo is picked
 * from the place's unique key, so a place always shows the same picture.
 *
 * PlaceImage walks through `demoImageCandidates` in order, so if any single
 * Unsplash id ever 404s it just moves on to the next photo in the pool.
 */
export type DemoSubject = {
  name?: string | null;
  type?: string | null;
  cuisine?: string | null;
  food?: string | null;
  /** Unique key of the place, e.g. the OSM key "node:123". Falls back to the name. */
  seed?: string | number | null;
};

const u = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=70`;

const POOLS = {
  cafe: [
    "1495474472287-4d71bcdd2085", "1509042239860-f550ce710b93", "1554118811-1e0d58224f24",
    "1466978913421-dad2ebd01d17", "1517433670267-08bbd4be890f", "1521017432531-fbd92d768814",
    "1442512595331-e89e73853f31", "1501339847302-ac426a4a7cbb",
  ],
  bakery: [
    "1509440159596-0249088772ff", "1555507036-ab1f4038808a", "1486427944299-d1955d23e34d",
    "1565958011703-44f9829ba187", "1488477181946-6428a0291777", "1567620905732-2d1ec7ab7445",
  ],
  pizza: [
    "1565299624946-b28f40a0ae38", "1513104890138-7c749659a591", "1574071318508-1cdbab80d002",
    "1604382354936-07c5d9983bd3", "1593560708920-61dd98c46a4e",
  ],
  burger: [
    "1568901346375-23c9450c58cd", "1551782450-a2132b4ba21d", "1550547660-d9450f859349",
    "1586190848861-99aa4a171e90", "1561758033-d89a9ad46330",
  ],
  indian: [
    "1585937421612-70a008356fbe", "1631452180519-c014fe946bc7", "1601050690597-df0568f70950",
    "1565557623262-b51c2513a641", "1596797038530-2c107229654b", "1589302168068-964664d93dc0",
  ],
  asian: [
    "1569718212165-3a8278d5f624", "1555126634-323283e090fa", "1512058564366-18510be2db19",
    "1496116218417-1a781b1c416c", "1563245372-f21724e3856d", "1617093727343-374698b1b08d",
  ],
  veg: [
    "1546069901-ba9599a7e63c", "1512621776951-a57141f2eefd", "1498837167922-ddd27525d352",
    "1540420773420-3366772f4999", "1490645935967-10de6ba17061", "1511690743698-d9d85f2fbf38",
  ],
  hotel: [
    "1566073771259-6a8506099945", "1551882547-ff40c63fe5fa", "1542314831-068cd1dbfeeb",
    "1564501049412-61c2a3083791", "1520250497591-112f2f40a3f4", "1445019980597-93fa8acb246c",
  ],
  general: [
    "1517248135467-4c7edcad34c4", "1414235077428-338989a2e8c0", "1555396273-367ea4eb4db5",
    "1504674900247-0877df9cc836", "1552566626-52f8b828add9", "1559339352-11d035aa65de",
    "1540189549336-e6e99c3679fe", "1476224203421-9ac39bcb3327", "1473093295043-cdd812d0e601",
    "1555939594-58d7cb561ad1", "1482049016688-2d3e1b311543", "1424847651672-bf20a4b0982b",
  ],
} as const;

type Pool = keyof typeof POOLS;

function pickPool({ name, type, cuisine, food }: DemoSubject): Pool {
  const text = `${cuisine ?? ""} ${food ?? ""} ${type ?? ""} ${name ?? ""}`.toLowerCase();
  if (/pizza|italian|pasta/.test(text)) return "pizza";
  if (/burger|sandwich|fast.?food|fried chicken|kfc|mcdonald/.test(text)) return "burger";
  if (/bakery|cake|pastry|dessert|ice.?cream|sweet/.test(text)) return "bakery";
  if (/cafe|café|coffee|tea|chai/.test(text)) return "cafe";
  if (/veg|salad|vegan|jain/.test(text)) return "veg";
  if (/indian|punjabi|biryani|dhaba|tandoor|curry|north.?indian|south.?indian|mughlai|thali/.test(text)) return "indian";
  if (/chinese|momo|asian|thai|japanese|sushi|noodle|korean|tibetan|dumpling|jadoh|khasi|local/.test(text)) return "asian";
  if (/hotel|guest|lodge|resort|homestay|hostel/.test(text)) return "hotel";
  return "general";
}

/** FNV-1a 32-bit so different keys spread evenly across the pool. */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

function uniqueKey({ name, seed }: DemoSubject): string {
  return `${seed ?? ""}|${seed ? "" : (name ?? "")}`.toLowerCase();
}

/** Photos for this place in order of preference: its own pick first, then the rest of its pool, then a generic seeded photo. */
export function demoImageCandidates(subject: DemoSubject = {}): string[] {
  const key = uniqueKey(subject);
  const h = hash(key);
  const ids = POOLS[pickPool(subject)];
  const start = h % ids.length;
  const ordered = ids.map((_, i) => u(ids[(start + i) % ids.length]));
  return [...ordered, `https://picsum.photos/seed/${h}/900/600`];
}

export function demoImageFor(subject: DemoSubject = {}): string {
  return demoImageCandidates(subject)[0];
}
