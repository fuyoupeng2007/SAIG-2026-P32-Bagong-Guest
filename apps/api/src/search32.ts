import { unsafe, type Lang } from "../../shared/guest32.ts";
import { shortWhere } from "../../shared/near32.ts";

export type WebInfo = {
  term: string;
  answer: string;
  checked: number;
  cached: boolean;
  source?: string;
  url?: string;
  point?: string;
  attribution?: boolean;
};
const subjects = [
  [
    "黄鹤楼",
    "Yellow Crane Tower",
    /黄鹤楼|yellow crane (?:tower|pagoda)|huanghelou/i,
  ],
  [
    "湖北省博物馆",
    "Hubei Provincial Museum",
    /湖北(?:省)?博物馆|湖北省博|省博|hubei (?:provincial )?museum(?! of art)/i,
  ],
  [
    "武汉大学",
    "Wuhan University",
    /武汉大学|武大(?!桥)|wuhan university(?! of)/i,
  ],
  ["东湖 (武汉)", "East Lake Wuhan", /东湖(?!路)|east lake(?! road)/i],
  [
    "武汉长江大桥",
    "Wuhan Yangtze River Bridge",
    /武汉长江大桥|长江大桥|yangtze (?:river )?bridge/i,
  ],
  ["武汉地铁", "Wuhan Metro", /武汉地铁|wuhan metro/i],
  ["归元禅寺", "Guiyuan Temple", /归元寺|归元禅寺|guiyuan/i],
  ["古琴台", "Guqin Tai", /古琴台|guqin tai/i],
  ["汉口江滩", "Hankou Bund", /汉口江滩|hankou (?:bund|river beach)/i],
  ["江汉路", "Jianghan Road", /江汉路(?!钟楼)|jianghan road/i],
  ["热干面", "Hot dry noodles", /热干面|hot dry noodles/i],
  [
    "武汉天河国际机场",
    "Wuhan Tianhe International Airport",
    /天河机场|tianhe airport/i,
  ],
  ["辛亥革命", "Xinhai Revolution", /辛亥革命|xinhai revolution/i],
  [
    "武汉市",
    "Wuhan",
    /^(?:介绍(?:一下)?|说说|讲讲|tell me about |what is |where is )?武汉市?[？?。! ]*$|^(?:what is |where is |tell me about )?wuhan[.?! ]*$/i,
  ],
] as const;
const current =
  /营业|开放时间|几点|票价|门票|价格|临时|闭馆|今天|明天|今晚|现在开|多少钱|预[约订]|末班|时刻表|hours|admission|tickets?|fees?|prices?|cost|open\b|today|tonight|tomorrow|schedule|book a|right now|closed/i;
const route =
  /怎么去|怎么走|怎么到|坐车|多少公里|有多远|多远|how (?:can|do) (?:i|we) get|directions|how far|how to get|distance/i;
const privateText =
  /房号|房间号|住在\s*\d|订单号|联系我|名字|我叫|电话|住址|微信|邮箱|密码|卡号|身份证|授权码|密码|快递|私人|room\s*(?:no|number|#|\d)|my name|name is|my (?:number|address)|booking (?:code|id|ref)|passcode|password|email|phone|wechat|https?:|www\.|[<>{}@]/i;
const safeTerm = (s: string) =>
  s.length >= 2 &&
  s.length <= 72 &&
  !unsafe(s) &&
  !privateText.test(s) &&
  /^[\p{L}\p{N} ()·’'-]+$/u.test(s);
const weather =
  /天气|气温|下雨吗|会.*雨吗|几度|weather|forecast|temperature|will it rain|is it raining/i;

const recent = new Map<string, { expires: number; info: WebInfo }>();
export function searchTerm(
  q: string,
  lang: Lang,
  local: string[],
  prevWeb?: string,
  manual = false,
) {
  if (unsafe(q) || privateText.test(q)) return "";
  if (
    weather.test(q) &&
    !/北京|上海|广州|杭州|深圳|成都|重庆|shanghai|beijing|guangzhou|shenzhen|chengdu|chongqing/i.test(
      q,
    ) &&
    !/(?:tomorrow|明天|后天|未来|一周|forecast)/i.test(q) &&
    !/雨天|下雨.*(去哪|推荐|哪里)|rainy day/i.test(q)
  )
    return lang ? "Wuhan weather" : "武汉天气";
  const known = subjects.find((x) => x[2].test(q));
  const locked = local.some(
    (x) =>
      ![
        "other",
        "greet",
        "walk",
        "museum",
        "photo",
        "coffee",
        "address",
        "metro",
        "history",
        "architecture",
        "read-port",
        "read-street",
      ].includes(x),
  );
  if (known && (!locked || manual)) {
    if (
      !manual &&
      /帮.*安排|帮.*规划|行程|itinerary|plan (?:an?|my)|打车|从.+到.+|地铁.*换乘|地铁.*线路|怎么换乘/i.test(
        q,
      )
    )
      return "";
    return known[lang];
  }
  if (
    prevWeb &&
    safeTerm(prevWeb) &&
    recent.has(prevWeb) &&
    (shortWhere(q) ||
      /^(?:how (?:far|old|much|do i get there)|when was it|where(?: is it| exactly)|what about (?:it|the tickets)|what time|is it|does it|tell me more|门票|然后呢|怎么去|什么时候|几点|有多远|那它|介绍一下它|它在哪)/i.test(
        q,
      )) &&
    !/巴公|酒店|hotel|bagong|breakfast|front desk|早饭|早餐|前台|房间|destination|目的地/i.test(
      q,
    ) &&
    (!locked || shortWhere(q) || local[0] === "other")
  )
    return prevWeb;
  if (
    !manual &&
    (shortWhere(q) ||
      locked ||
      /附近|周围|这里有|这边|怎么坐|茶道|tea (?:trade|road|route)|\bhere\b|nearby|hotel|han[k]?ou railway|hankou station|there a museum/i.test(
        q,
      ))
  )
    return "";
  if (
    !manual &&
    /巴公|八宫房子|黎黄陂|江汉关|酒店|前台|宾馆|你们|住客|客房|早餐|毛巾|餐厅|充电|bagong|banov|customs house|hotel|your |do you|may i|can i get|room\b|concierge|restaurant|reception|front desk|amenities|rooftop pool|写一|文案|帮.*写|写个|translate|翻译|行程|写诗|朋友圈|plan a|write |caption|rewrite|shorter|再短|缩短|hello|你好|谢谢|thank you/i.test(
      q,
    )
  )
    return "";
  const unknown = local[0] === "other";
  const named =
    (/^(?:where is|where.s|where can i find|what is|tell me about|介绍一下|什么是|怎么去|请问.*在哪)/i.test(
      q,
    ) &&
      unknown) ||
    /[\u3400-\u9fff]{2,}(?:博物馆|美术馆|纪念馆|大学|公园|寺|老街|景区|大桥|图书馆|剧院|车站|火车站|动物园|植物园)|\w+\s+(?:museum|temple|park|garden|university|pagoda|theatre|library|zoo|tower|memorial|palace|monastery|bridge|cathedral|stadium|beach|station)\b/i.test(
      q,
    );
  if (!manual && !unknown && !named) return "";
  let term = q
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[，,。.？?！!:：、;“”"\n]/g, " ")
    .trim()
    .replace(
      /^(?:(?:please|can you|could you|show me|where can i find|find|look up|search for|tell me about|where(?:'s| is| are)|when was|how (?:do i|can i|to) get to|what(?:'s| is| are)|who (?:was|is)|give me|some|the|a|an|address of|history of|opening hours (?:of|for)|information (?:on|about)|how far is|is)\s+)+/i,
      "",
    )
    .replace(
      /^(?:(?:请问|请|能否|联网|搜一下|搜索|查询|查一下|帮我查查|帮我|我想知道|我想了解|我想去|介绍一下|讲讲|说说|介绍|怎么去|如何去|去|什么是|告诉我|能讲讲|能不能介绍一下)\s*)+/,
      "",
    )
    .replace(
      /(位于|在哪|在哪里|怎么去|如何去|怎么走|怎么到|多远|有什么|是什么|建于|什么时候|多少|开放时间|门票|几点|票价|的历史|的故事|的地址|的简介|好玩吗|怎么预约|离这里|离这|在哪儿|值得去).*$/,
      "",
    )
    .replace(
      /(?:的|吗|呢|吧|嘛|好不好| please| located| open| built| from here| opening hours| in wuhan| address| history| tickets?)\s*$/i,
      "",
    )
    .trim();
  if (
    !safeTerm(term) ||
    /\b(i|my|we|our|you|me|his|she|he|they|their|your|her|someone|it|us|this|that|today|is|where|when|what|could|please|how|do|passphrase|account|address|number|code|card|reservation|order|booking|surname|person|name|passport)\b|我|他|她|你|入住|房间|能不能|可以|怎么办|帮忙|怎么|有没有|几点|是的|谢谢/i.test(
      term,
    )
  )
    return "";
  if (
    !manual &&
    !named &&
    !/博物|历史|美术|湖北|汉口|武汉|景区|武昌|汉阳|小吃|江滩|大桥|建筑|地标|大道|广场|名胜|汉剧|豆皮|过早|江城|茶馆|江汉|码头|灯光秀|樱花|剧场|火车|寺院|展馆|街|巷|湖|山|塔|楼|地铁|古镇|景点|wuhan|hubei|hankou|hanyang|wuchang|landmark|square|attraction|river|lake|mountain|street|alley|ferry|district|road|bund|noodles|gallery|food|market|opera|monument|memorial|wharf|metro|festival/i.test(
      term,
    )
  )
    return "";
  return term;
}
type Page = {
  index: number;
  title: string;
  extract?: string;
  coordinates?: { lat: number; lon: number }[];
};
const headers = {
  "User-Agent": "BagongGuestGuide/1.0 (local Wuhan travel assistant; Node.js)",
};
async function json(url: string, signal: AbortSignal) {
  const r = await fetch(url, { headers, signal, redirect: "error" });
  if (!r.ok) throw Error("search");
  return r.json();
}
function relevant(title: string, term: string) {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .replace(/\s*\([^)]*\)/g, "")
      .replace(/\b(wuhan|the|of|in)\b|武汉市?|[\s·-]/g, "");
  const a = norm(title),
    b = norm(term);
  return (
    title.toLowerCase() === term.toLowerCase() ||
    !!(
      a &&
      b &&
      (a === b ||
        (a.startsWith(b) && b.length >= 2) ||
        (b.includes(a) && a.length >= Math.max(2, b.length * 0.6)))
    )
  );
}
async function wiki(
  term: string,
  signal: AbortSignal,
  project: "wikipedia" | "wikivoyage",
) {
  const language = /[\u3400-\u9fff]/.test(term) ? "zh" : "en";
  const base = "https://" + language + "." + project + ".org";
  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: term,
    gsrlimit: "4",
    prop: "extracts|coordinates",
    exintro: "1",
    explaintext: "1",
    exlimit: "4",
    exchars: "1100",
    format: "json",
    formatversion: "2",
    redirects: "1",
  });
  const data = await json(base + "/w/api.php?" + params, signal);
  const pages: Page[] = data?.query?.pages || [];
  const page = pages
    .sort((a, b) => a.index - b.index)
    .find((p) => p.extract && p.extract.length > 14 && relevant(p.title, term));
  if (!page?.extract) throw Error("no match");
  const point = page.coordinates?.[0];
  const coords =
    point && Number.isFinite(point.lat) && Number.isFinite(point.lon)
      ? point.lat + "," + point.lon
      : undefined;
  const source =
    project === "wikipedia"
      ? language === "zh"
        ? "维基百科"
        : "Wikipedia"
      : language === "zh"
        ? "维基导游"
        : "Wikivoyage";
  return {
    term,
    answer: page.extract.replace(/\s+/g, " ").trim(),
    source: source + " · " + page.title,
    url: base + "/wiki/" + encodeURIComponent(page.title.replaceAll(" ", "_")),
    point: coords,
    checked: Date.now(),
    cached: false,
    attribution: true,
  };
}
async function conditions(term: string, signal: AbortSignal): Promise<WebInfo> {
  const url = "https://wttr.in/Wuhan",
    data = await json(url + "?format=j1", signal);
  const c = data?.current_condition?.[0],
    stamp = data?.weather?.[0]?.date;
  if (
    !c ||
    !stamp ||
    !Number.isFinite(Number(c.temp_C)) ||
    !/wuhan/i.test(data.nearest_area?.[0]?.areaName?.[0]?.value || "")
  )
    throw Error("no weather");
  const date = Date.parse(stamp + "T00:00:00Z");
  if (!Number.isFinite(date) || Math.abs(date - Date.now()) > 30 * 3600000)
    throw Error("stale");
  const when = stamp + " · " + String(c.observation_time || "") + " UTC";
  return {
    term,
    answer:
      term === "武汉天气"
        ? "武汉最近一次气象观测为 " +
          c.temp_C +
          " °C，体感 " +
          c.FeelsLikeC +
          " °C，相对湿度 " +
          c.humidity +
          "%。观测日期和时间请核对来源（" +
          when +
          "）。"
        : "Latest Wuhan observation: " +
          c.temp_C +
          " °C, feels like " +
          c.FeelsLikeC +
          " °C, humidity " +
          c.humidity +
          "% (" +
          when +
          ").",
    source: "wttr.in · Wuhan",
    url,
    checked: Date.now(),
    cached: false,
  };
}
function focus(info: WebInfo, q: string, l: Lang) {
  if (!info.attribution) return info;
  const sentences = info.answer.split(/(?<=[。！？])|(?<=[.!?])\s+(?=[A-Z])/);
  const when = /when|year|built|年代|年份|时间|建于|始建|哪年|什么时候/i.test(
    q,
  );
  const location =
    shortWhere(q) ||
    /where|located|address|在哪|地址|位置|坐落|什么地方/i.test(q);
  const rank = when
    ? /\b(?:1\d{3}|20\d\d)\b|建成|始建|建于|落成|established|built|founded/i
    : location
      ? /位于|坐落|地处|located|situated|district|bank of|in wuhan/i
      : null;
  const first = rank ? sentences.find((x) => rank.test(x)) : undefined;
  let answer = (
    first ? [...new Set([sentences[0], first])] : sentences.slice(0, 3)
  ).join(l ? " " : "");
  const limit = l ? 500 : 245;
  if (answer.length > limit)
    answer = answer.slice(0, limit).replace(/\s+\S{1,20}$/, "") + "…";
  if (current.test(q))
    answer =
      (l
        ? "I couldn't verify current hours, ticket prices or availability. "
        : "尚未核实当日开放、票价或预约情况。") + answer;
  else if (route.test(q))
    answer =
      (l
        ? "For a live route, check the destination on the map. "
        : "实时路线请以地图导航为准。") + answer;
  else if (when && !first)
    answer = (l ? "I couldn't verify the date. " : "未查到确切日期。") + answer;
  return { ...info, answer };
}
let pending = 0;
export async function searchPublic(
  term: string,
  q: string,
  l: Lang,
  signal: AbortSignal,
  refresh = false,
): Promise<WebInfo> {
  const entry = recent.get(term);
  if (!refresh && entry && entry.expires > Date.now())
    return focus({ ...entry.info, cached: true }, q, l);
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 5200);
  const cancel = () => ctl.abort();
  signal.addEventListener("abort", cancel, { once: true });
  pending++;
  try {
    if (!safeTerm(term) || pending > 4 || signal.aborted)
      throw Error("unavailable");
    const met = term === "武汉天气" || term === "Wuhan weather";
    const info = met
      ? await conditions(term, ctl.signal)
      : await wiki(term, ctl.signal, "wikipedia").catch(() => {
          if (ctl.signal.aborted) throw Error("aborted");
          return wiki(term, ctl.signal, "wikivoyage");
        });
    if (recent.size >= 96) recent.delete(recent.keys().next().value!);
    recent.set(term, { info, expires: Date.now() + (met ? 120000 : 600000) });
    return focus(info, q, l);
  } catch {
    return {
      term,
      checked: Date.now(),
      cached: false,
      answer: l
        ? "I couldn't verify this online. Try the full name of the place or contact the desk."
        : "这次联网没有核实到可靠答案，可以补充地点全名，或请前台确认。",
    };
  } finally {
    pending--;
    clearTimeout(timer);
    ctl.abort();
    signal.removeEventListener("abort", cancel);
  }
}
