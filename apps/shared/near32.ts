// Normalise short location questions independently of the selected language.
export function shortWhere(raw: string) {
  const q = raw
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[，,.!！?:？。\s-]+/g, " ")
    .trim()
    .replace(
      /^(?:(?:please|do you know|could you|would you|can you|tell me|show me|whats|what is|id like to know|请问|请告诉我|请|那) *)+/,
      "",
    )
    .replace(/ *(?:please|thanks|呢|吗|呀|啊)$/, "")
    .trim();
  return /^(?:where (?:the |our |my )?destination is|where(?:s| is| exactly is) (?:the )?(?:bagong|banov)(?: house| mansion| hotel)?(?: located)?|where exactly is (?:it|this|that)|where it is|where are we|where is it on a map|where do i go|地点|具体地点|导航去哪里|位置在哪儿|地址在哪|地址是什么|怎么导航过去|在哪个地方|在哪个省|在哪个市|(?:(?:the |my |our )?(?:destination|location|address) )?(?:where(?:s| is| are)?(?: (?:it|this|that|here|there|you|this place|the place|the building|the house|the property|the landmark|the destination|your place|this hotel|our hotel|the hotel|exactly))?(?: located| exactly| on the map)?|(?:the |my |our |your |exact |current )?(?:location|destination|address|map pin|place)(?: on the map)?|how to find (?:it|you)|(?:它|这儿|这|这里|目的地|你们|这栋楼|这家店|酒店|这个地方)?(?:具体|到底|究竟)?(?:在[哪那](?:里|儿|个位置|个地方|一块)?|怎么找|位置|地址|在哪个区|在哪个城市|定位)|目的地|目的地在哪|位置在哪|怎么定位))$/.test(
    q,
  );
}
export function localPlace(prev: string, raw: string) {
  if (
    /destination|目的地|bagong|banov|this hotel|the hotel|your (?:location|address)|酒店|你们|where are you/i.test(
      raw,
    )
  )
    return "address";
  if (["customs", "read-clock", "customsPlace"].includes(prev))
    return "customsPlace";
  if (
    [
      "breakfast",
      "laundry",
      "museum",
      "reception",
      "bags",
      "parking",
      "access",
      "metro",
      "water",
      "photo",
      "coffee",
    ].includes(prev)
  )
    return prev;
  if (["staff", "key", "checkin", "checkout", "invoice", "lost"].includes(prev))
    return "reception";
  return "address";
}
// Match a focused vocabulary first. Only one typo is tolerated for longer words.
const vocabulary: Record<string, string[]> = {
  address: [
    "destination",
    "address",
    "location",
    "coordinates",
    "geolocation",
    "postcode",
    "adress",
    "whereabouts",
    "locate",
    "navigation",
  ],
  breakfast: ["breakfast", "brekkie", "brunch"],
  laundry: ["laundry", "laundromat", "washer", "dryer"],
  checkout: ["checkout", "check-out"],
  checkin: ["checkin", "check-in"],
  bags: ["suitcase", "suitcases", "luggage", "baggage", "backpack"],
  wifi: ["wifi", "wi-fi", "internet"],
  reception: ["reception", "concierge"],
  metro: ["subway", "metro"],
  taxi: ["taxi", "cab"],
  airport: ["airport"],
  parking: ["parking"],
  invoice: ["receipt", "invoice"],
  pet: ["pets"],
  access: ["elevator", "wheelchair"],
  clean: ["towels", "housekeeping"],
  history: ["history"],
  architecture: ["architecture"],
  restore: ["restoration", "renovation"],
};
function close(a: string, b: string) {
  if (a === b) return true;
  if (b.length < 6 || Math.abs(a.length - b.length) > 1) return false;
  if (a.length > b.length) [a, b] = [b, a];
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return a.length === b.length
    ? a.slice(i + 1) === b.slice(i + 1) ||
        (a[i + 1] === b[i] &&
          a[i] === b[i + 1] &&
          a.slice(i + 2) === b.slice(i + 2))
    : a.slice(i) === b.slice(i + 1);
}
export function similarTopic(raw: string) {
  const words =
    raw
      .toLowerCase()
      .replace(
        /\b(what|where|when|is|are|the|at|it|can|do|you|i|a|your|hotel|house|to|have|bagong|there|please|tell|me|about|exact|my|time|here|s|how|find|us|our|some|for|with|any|could|get|of|available|this|does|from|in|an|open|give|want|need)\b/g,
        " ",
      )
      .match(/[a-z-]+/g) || [];
  if (!words.length || words.length > 3) return "";
  const keys = Object.keys(vocabulary).filter((k) =>
    words.some((w) => vocabulary[k].some((v) => close(w, v))),
  );
  if (keys.length !== 1) return "";
  if (
    keys[0] === "address" &&
    words.some((w) => !vocabulary.address.some((v) => close(w, v)))
  )
    return "";
  return keys[0];
}
