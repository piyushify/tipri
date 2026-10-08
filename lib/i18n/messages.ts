/**
 * Site text for Tipri AI.
 *
 * `en` is the source of truth: every key lives here. Other languages only
 * list the keys they have translated; anything missing falls back to English,
 * so the site is translated "as much as possible" and never shows a blank.
 *
 * To add or improve a translation, just add the key to that language's object.
 */
export const en = {
  "nav.home": "Home",
  "nav.contribute": "Contribute",
  "nav.askTipri": "Ask Tipri AI",
  "nav.explore": "Explore",
  "nav.profile": "My Tipri",
  "nav.skip": "Skip to content",

  "header.tagline": "Know your roots. Grow the future.",
  "header.searchPlaceholder": "Search plants, crops, traditions, knowledge…",
  "header.searchLabel": "Search traditional knowledge",
  "header.saved": "Saved knowledge",
  "header.voiceSearch": "Search by voice",
  "header.listening": "Listening…",

  "home.mapHeading": "Explore Meghalaya",
  "home.topPlaces": "Knowledge Explorer",

  "legend.title": "Community signal",
  "legend.none": "Not assessed",

  "filter.label": "Filter knowledge",
  "filter.all": "All",
  "filter.veg": "Plants",
  "filter.nonveg": "Practices",
  "filter.both": "All knowledge",

  "map.region": "Map of field sites near you",
  "map.panel": "Area insights and map layers",
  "map.layers": "Map layers",
  "map.inView": "In view",
  "map.avg": "Avg signal",
  "map.excellent": "Excellent",
  "map.spread": "Knowledge activity",
  "map.mix": "Mix",
  "map.cleanest": "Highlighted nearby",

  "languageSelector.open": "Translate site / Select language",
  "languageSelector.title": "Select language",
  "languageSelector.hint": "Choose the language for Tipri's interface. More languages will be added after community review.",
  "languageSelector.language": "Site language",
  "languageSelector.current": "Current",
  "languageSelector.comingSoon": "Coming soon",
  "languageSelector.close": "Close language selector",

  "auth.showPassword": "Show password",
  "auth.hidePassword": "Hide password",
} as const;

export type MessageKey = keyof typeof en;
export type Messages = Partial<Record<MessageKey, string>>;

/**
 * Khasi — first pass. Please have a native Khasi speaker review these
 * before showing them to the public.
 */
const khasi: Messages = {
  "nav.home": "Ïing",
  "nav.contribute": "Pynïasoh",
  "nav.askTipri": "Kylli ïa Tipri AI",
  "nav.explore": "Wad Jingtip",
  "nav.profile": "Ka Tipri jong nga",
  "nav.skip": "Lait sha ka bynta ba kongsan",
  "header.tagline": "Tip ïa ki tynrai jong phi. Tei ïa ka lawei.",
  "header.searchPlaceholder": "Wad ki jingtip, ki jingthung, ki rukom im…",
  "header.searchLabel": "Wad ki jingtip tynrai",
  "header.saved": "Ki jingtip ba la buh",
  "header.voiceSearch": "Wad da ka sur",
  "header.listening": "Dang sngap…",
  "home.mapHeading": "Wad ïa Meghalaya",
  "home.topPlaces": "Ka jingwad jingtip",
  "legend.title": "Ka dak jong ka shnong",
  "legend.none": "Ym pat bishar",
  "filter.label": "Jied ki jingtip",
  "filter.all": "Baroh",
  "filter.veg": "Ki jingthung",
  "filter.nonveg": "Ki rukom treikam",
  "filter.both": "Baroh ki jingtip",
  "map.region": "Ka map jong ki jaka field hajan jong phi",
  "map.panel": "Ki jingtip shaphang ka thaiñ bad ki layer jong ka map",
  "map.layers": "Ki layer jong ka map",
  "map.inView": "Ha ka jingïohi",
  "map.avg": "Ka dak kaba pdeng",
  "map.excellent": "Khublei bha",
  "map.spread": "Ka jingïaid jong ki jingtip",
  "map.mix": " jingïakhleh",
  "map.cleanest": "Kham paw hajan",
  "languageSelector.open": "Pynkylla ktien ïa ka website / Jied ktien",
  "languageSelector.title": "Jied ka ktien",
  "languageSelector.hint": "Jied ka ktien na bynta ka interface jong Tipri. Yn sa pynïasoh ïa kiwei pat ki ktien hadien ka jingbishar jong ka shnong.",
  "languageSelector.language": "Ka ktien jong ka website",
  "languageSelector.current": "Mynta",
  "languageSelector.comingSoon": "Yn wan shen",
  "languageSelector.close": "Pynkut ïa ka jingïaid jied ktien",
  "auth.showPassword": "Pyni ïa ka password",
  "auth.hidePassword": "Pynduh jingïohi ïa ka password",
};

export type SiteLanguage = "english" | "khasi";

export const dictionaries: Record<SiteLanguage, Messages> = {
  english: en,
  khasi,
};

/** Languages offered by the site language selector. `available: false` shows as "Coming soon". */
export const localLanguages: {
  id: string;
  name: string;
  native?: string;
  available: boolean;
}[] = [
  { id: "english", name: "English", available: true },
  { id: "khasi", name: "Khasi", available: true },
  { id: "garo", name: "Garo", native: "A·chik", available: false },
  { id: "pnar", name: "Pnar", available: false },
];
