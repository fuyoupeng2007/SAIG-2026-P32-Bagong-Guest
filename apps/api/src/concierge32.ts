import { searchPublic, searchTerm } from "./search32.ts";
import { fullRead, chapters } from "../../shared/stories32.ts";
import type { Request, Response } from "express";
import { generate, parseChat } from "./modules/m30/conversation.ts";
import {
  respond,
  entry,
  detail,
  unsafe,
  guide,
  type Lang,
} from "../../shared/guest32.ts";

function material(q: string, prev: string, lang: Lang) {
  const ids = respond(q, prev).filter((k) => k !== "other" && k !== "greet");
  const add = (...keys: string[]) => {
    for (const x of keys) if (!ids.includes(x)) ids.push(x);
  };
  const trip =
    /安排|怎么拍|拍照.*走|停留|漫步|散心|游览|路线|走走|散步|逛|行程|游玩|走一圈|半天|带.*玩|推荐.*去|哪.*玩|打卡|citywalk|afternoon|itinerary|walk|route|explore|tour\b|sightsee|visit|plan.*(?:hour|day)/i.test(
      q,
    );
  const story =
    /巴公|房子|这栋|这座|老楼|老建筑|老房|紅磚|红砖|bagong|banov|building|mansion|house\b/i.test(
      q,
    );
  if (
    /腿脚|走不远|老人|长辈|少走|少爬|不用走|走不动|带娃|limited mobility|elderly|less walking|can't walk/i.test(
      q,
    ) &&
    trip
  )
    add("access");
  if (trip) add("photo", "architecture", "walk", "customs");
  if (
    story &&
    !/江汉关|customs house/i.test(q) &&
    (!ids.length || ids.some((i) => entry(i).group === 5) || trip)
  )
    add("history", "architecture", "restore");
  if (/茶商|茶道|tea trade/i.test(q)) add("museum", "history");
  if (
    prev &&
    (!ids.length ||
      /那|刚才|换成|继续|再|这个|它|重写|translate|instead|again|another|that|shorter|make it|what if/i.test(
        q,
      ))
  )
    add(prev);
  if (!ids.length && /汉口|武汉|武汉市|hankou|wuhan|旅行手记/i.test(q))
    add("history", "walk", "architecture");
  if (!ids.length && /住宿|房间|酒店|到店|住店|hotel|staying|room\b/i.test(q))
    add("checkin", "checkout", "breakfast", "wifi");
  const selected = ids
    .filter((k) => k !== "other" && k !== "greet")
    .slice(0, 6);
  const facts = selected
    .map((k) => detail(entry(k), q, lang, prev === k))
    .join("\n");
  return { ids: selected, facts, trip };
}
const clean = (t: string) =>
  t
    .replace(/[<>]/g, "")
    .replace(/[\u0000-\u001f]/g, " ")
    .trim();
export async function chat32(req: Request, res: Response) {
  const turn = parseChat(req.body);
  const lang = req.body?.lang;
  if (
    !turn ||
    ![0, 1].includes(lang) ||
    !req.is("application/json") ||
    turn.question.length > 240 ||
    unsafe(turn.question) ||
    turn.history.some((h) => unsafe(h.question))
  ) {
    res.sendStatus(400);
    return;
  }
  const q = clean(turn.question);
  const history = turn.history
    .slice(-4)
    .map((h) => ({ question: clean(h.question), text: clean(h.text) }));
  const prev =
    history.length && guide.some((x) => x.id === req.body.prev)
      ? req.body.prev
      : "";
  const prior = history.at(-1)?.question || "";
  const follow =
    history.length > 0 &&
    /^(那|再|继续|能否|能不能|如果|要是|换|短|还有|改|翻译|用|它|他|她|刚才|请用|make |what if|what about|instead|shorter|and |how about|now |could you|can you|please|just )/i.test(
      q,
    );
  const linkTrip =
    follow &&
    /安排|行程|路线|逛|走不远|拍照|walk|tour|plan|itinerary/i.test(prior);
  const short =
    /短点|再短|短一|缩短|精简|简短|一句|简洁|shorter|brief|single sentence|one sentence/i.test(
      q,
    );
  const minutes = q.match(/(\d{1,3})\s*(?:分钟|mins?\b|minutes?\b)/i);
  const budget = minutes
    ? Number(minutes[1])
    : /半个?小时|half an hour|half.hour/i.test(q)
      ? 30
      : 0;
  const closeToHome =
    (budget > 0 && budget <= 30) ||
    /少走|走不远|走不动|不走远|半个?小时|不想走|limited mobility|short walk|half an hour|half.hour/i.test(
      q + " " + (linkTrip ? prior : ""),
    );
  let { ids, facts, trip } = material(
    q + (linkTrip ? " " + prior : ""),
    prev,
    lang,
  );
  if (trip && closeToHome && !/江汉关|customs house/i.test(q)) {
    ids = ["photo", "architecture"];
    facts = ids.map((k) => entry(k).answer[lang as Lang]).join("\n");
  }
  const exact = respond(q, prev);
  const manual = req.body.refresh === true;
  const last = typeof req.body.lastTopic === "string" ? req.body.lastTopic : "";
  const topic = searchTerm(q, lang, exact, last, manual);
  if (topic && req.body.web === true) {
    res.setHeader("Content-Type", "application/x-ndjson; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    const cancel = new AbortController();
    res.once("close", () => cancel.abort());
    res.write(JSON.stringify({ step: "search", topic }) + "\n");
    const web = await searchPublic(topic, q, lang, cancel.signal, manual);
    if (!res.destroyed) res.end(JSON.stringify({ web }) + "\n");
    return;
  }
  if (manual || topic) {
    res.setHeader("Content-Type", "application/x-ndjson; charset=utf-8");
    res.end(JSON.stringify({ reference: ["other"], blocked: manual }) + "\n");
    return;
  }
  const rewrite =
    /帮我|建议|推荐|请规划|为我|写|改成|换种|换个|换一种|翻译|中英文|短点|短一|简短|简洁|一句话|段子|文案|故事|小朋友|孩子|导游|介绍|讲讲|讲解|朗读|好听|好玩|像.*一样|write|tell me|explain|as a (?:guide|local|friend)|caption|shorter|\bstory\b|translate|rewrite|kid|child/i.test(
      q,
    );
  const property =
    /客房|酒店|店里|房间|你们|贵店|住宿|泳池|健身|游泳|停车|免费|收费|多少钱|能预|住客|可不可以带|有没有|是否有|能不能带|有.{1,12}吗|餐费|含早|包含|book|room|hotel|amenit|pool|can i bring|do you|is there|is it|included|cost|free|fee|pet |service|available/i.test(
      q,
    );
  const direct = exact[0] !== "other" && exact[0] !== "greet";
  const personalised =
    rewrite ||
    linkTrip ||
    /安排|规划|计划|定制|半天|半个?小时|怎么逛|轻松|亲子|带着|适合我|不想|喜欢|走不远|行程|穿搭|怎么拍|下午.*逛|itinerary|plan |recommend|suggest|looking for|with my|we want|i want|i like|i love|prefer|help me|make |can we do/i.test(
      q,
    );
  const live =
    /机票|房价|空房|价格|余票|余房|天气|实时|班次|今天.*开|开馆|票价|预订|开门|几点|weather|right now|price|open today/i.test(
      q,
    );
  const historySections = chapters(q, exact, prev);
  const verified =
    (historySections.length > 0 && fullRead.test(q)) ||
    exact[0] === "staff" ||
    exact[0] === "customsPlace" ||
    (exact[0] === "address" && !trip) ||
    (live && !direct) ||
    (!personalised && (direct || property || live)) ||
    (!direct && property && !trip && !rewrite) ||
    (direct &&
      property &&
      exact.some((k) => [1, 2].includes(entry(k).group)) &&
      !trip &&
      !/翻译|文案|translate|write/i.test(q));
  if (verified) {
    const keys = direct ? exact : ["other"];
    res.setHeader("Content-Type", "application/x-ndjson; charset=utf-8");
    res.end(JSON.stringify({ reference: keys }) + "\n");
    return;
  }
  if (historySections.length && !trip) {
    facts =
      historySections
        .slice(0, 2)
        .map((c) => c.body[lang as Lang])
        .join("\n") +
      "\n" +
      facts;
    ids = [
      ...new Set([
        ...ids,
        ...historySections.slice(0, 2).map((c) => "read-" + c.key),
      ]),
    ].slice(0, 6);
  }
  const ctl = new AbortController();
  const shut = () => ctl.abort();
  const timer = setTimeout(shut, 40000);
  res.once("close", shut);
  res.setHeader("Content-Type", "application/x-ndjson; charset=utf-8");
  const send = (event: object) => {
    if (!res.destroyed && !res.writableEnded)
      res.write(JSON.stringify(event) + "\n");
  };
  send({ ids, step: "lookup" });
  const style = short
    ? lang
      ? "Write just one short sentence. Keep the original title."
      : "只返回一句，保留指定名字，不超过三十个字，不要解释。"
    : lang
      ? "Answer in conversational English, under 80 words."
      : "用自然的简体中文直接答，重点说清细节。";
  const policy = lang
    ? "You are the local AI concierge at Bagong House in Hankou, Wuhan. Remember preferences from the conversation. Use ONLY the notes below for places, hotel services, numbers and history. You can write a personal message, translate or plan a visit. Do not invent opening hours, names, prices, distances or availability. Never request personal data. No booking or contact has been made. If unverified, say so and suggest Contact desk. No markdown."
    : "你是武汉汉口巴公房子的本机AI礼宾员。记住对话里的偏好，直接解决当前请求。可以写文案、翻译、讲故事或规划游览。有关地名、楼史、服务、时间和数字只允许引用下方资料。无依据就说明不确定，建议点转前台。不要杜撰景点、年代、人名、距离、营业时间、价格。不得索取个人资料或声称已预订、已联系。不要复述问题、写标题或标注来源。";
  const system =
    policy +
    style +
    "\n" +
    (lang
      ? "Verified notes (hotel policies are examples):"
      : "可用资料（住宿为演示规则）：") +
    "\n" +
    (facts ||
      (lang
        ? "Wuhan, Hankou, Bagong House. No other verified information."
        : "武汉汉口巴公房子。暂无其他已核实资料。"));
  let request =
    q +
    (trip
      ? lang
        ? "\nOnly suggest stops from the notes. Respect my constraints."
        : "\n按我的时间和体力限制，只推荐一个起点和一个可选去处。直接说去哪里、看什么，不额外安排活动，不写开场白。"
      : "") +
    "\n" +
    style;
  if (closeToHome && trip && !ids.includes("customs"))
    request += lang
      ? " Stay at the red-brick corner, look up at the dome, then rest. No extra stops."
      : " 只在黎黄陂路与洞庭街转角仰拍红砖穹顶，拍完休息，不走远。";
  if (trip && closeToHome && budget && !short && !ids.includes("customs")) {
    const active = Math.ceil(budget / 2);
    request += lang
      ? ` Plan exactly ${budget} minutes. Spend ${active} minutes taking photos, then rest for ${budget - active} minutes. Mention timings.`
      : ` 把这${budget}分钟分两段，前${active}分钟拍照，后${budget - active}分钟休息。回答必须写出这两段时间，不要重复上一条回答。`;
  }
  let pending = "",
    emitted = "",
    bad = false;
  const numbers: string[] =
    (facts + " " + q + " " + history.map((x) => x.question).join(" ")).match(
      /\d+/g,
    ) || [];
  let complete = false;
  function publish(s: string) {
    if (bad || complete || !s) return;
    if (
      closeToHome &&
      trip &&
      !ids.includes("customs") &&
      /江汉关|粤汉|公园|小巷|customs house|museum|wharf|park\b/i.test(s)
    ) {
      if (!emitted) bad = true;
      return;
    }
    if (short && emitted.trim() && /[。！？!?]|\.$/.test(emitted.trim()))
      return;
    if (
      (!rewrite &&
        /酒店提供|酒店设有|免费提供|hotel offers|we offer|we have a/i.test(
          s,
        )) ||
      /https?:|<\||身份证|护照号|已为您预订|我已联系|I have booked|I.ve contacted|请提供.*号码/i.test(
        s,
      ) ||
      (s.match(/\d{4,}/g) || []).some((n) => !numbers.includes(n)) ||
      (/[\u4e00-\u9fff]/.test(s) &&
        lang === 1 &&
        s
          .replace(/巴公房子|大智路|黎黄陂路|洞庭街|武汉江岸区/g, "")
          .match(/[\u4e00-\u9fff]{4}/))
    ) {
      bad = true;
      return;
    }
    if (!emitted && /^\s*["“]/.test(s)) s = s.replace(/^\s*["“]/, "");
    s = s.replace(/([。！？.!?])["”]\s*$/, "$1");
    emitted += s;
    send({ delta: s });
    complete =
      (short && /[。！？!?]|\.$/.test(emitted.trim())) ||
      emitted.length >=
        (historySections.length ? (lang ? 590 : 190) : lang ? 325 : 128);
    if (complete) ctl.abort();
  }
  try {
    await generate(
      system,
      history,
      request,
      ctl.signal,
      () => send({ step: "writing" }),
      [],
      (chunk) => {
        pending += chunk;
        const end = pending.search(/[。！？!?\n]|[.](?=\s)/);
        if (end >= 0) {
          publish(pending.slice(0, end + 1));
          pending = pending.slice(end + 1);
        }
      },
    );
    publish(pending);
    if (!emitted.trim() || bad || (!lang && !/[\u4e00-\u9fff]/.test(emitted)))
      send({ fallback: true });
    else send({ done: true });
  } catch {
    send(
      complete && !bad && (lang || /[\u4e00-\u9fff]/.test(emitted))
        ? { done: true }
        : { fallback: true },
    );
  } finally {
    clearTimeout(timer);
    res.off("close", shut);
    res.end();
  }
}
