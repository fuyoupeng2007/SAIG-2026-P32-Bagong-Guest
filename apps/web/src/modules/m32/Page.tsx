import { WebAnswer } from "./WebAnswer";
import { Reading } from "./Reading";
import { DeskMessage, MailSetup } from "./MailDesk";
import "./extensions.css";
import { useState, useRef, useEffect } from "react";
import {
  BellRing,
  BookOpen,
  ArrowUp,
  ArrowUpRight,
  ChevronRight,
  MapPin,
  Hotel,
  Coffee,
  TrainFront,
  KeyRound,
  Landmark,
  Wifi,
  ConciergeBell,
  RotateCcw,
  ShieldCheck,
  Clock3,
  MessagesSquare,
  Check,
  X,
} from "lucide-react";
import {
  guide,
  groups,
  entry,
  urls,
  sourceNames,
  respond,
  detect,
  detail,
  unsafe,
  type Ticket,
  type Lang,
} from "../../../../shared/guest32.ts";
import { Gallery } from "./Gallery";
import { agentRequest, type Turn } from "./localAgent";
import { Sparkles, Square, Feather, Footprints } from "lucide-react";
import "./stay.css";

const path = "/s/32";
const storage = "bagong32-open";

const starters = [
  [
    "我只有半小时，怎么逛巴公房子最轻松？",
    "I have half an hour. Plan an easy walk by Bagong House.",
  ],
  [
    "像给小朋友讲故事一样，讲讲这栋红砖楼。",
    "Tell a child the story of Bagong House.",
  ],
  [
    "帮我写一句有老汉口味道的旅行手记。",
    "Write a postcard about the old streets of Hankou.",
  ],
];
const icons = [Footprints, Landmark, Feather];
const state = {
  waiting: ["等待接待", "Waiting for staff"],
  accepted: ["前台已接单", "A staff member has picked this up"],
  replied: ["前台已回复", "Reply from the desk"],
};
const privacy = [
  "仅在本机处理 · 请勿输入证件号、姓名或联系方式。",
  "Local only · Leave out IDs, names and contact details.",
];
async function call(endpoint: string, body?: unknown) {
  const res = await fetch("/api/guest32" + endpoint, {
    headers: { "x-desk": "32", "Content-Type": "application/json" },
    ...(body ? { method: "POST", body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw Error(String(res.status));
  return res.json();
}
function Desk({ l }: { l: Lang }) {
  const [settings, showSettings] = useState(() => location.hash === "#mail");
  useEffect(() => {
    const change = () => showSettings(location.hash === "#mail");
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  const [rows, update] = useState<Ticket[]>([]),
    [failed, fail] = useState(false),
    [warn, note] = useState(""),
    [draft, type] = useState<Record<string, string>>({});
  const refresh = async () => {
    try {
      update(await call(""));
      fail(false);
    } catch {
      fail(true);
    }
  };
  useEffect(() => {
    void refresh();
    const timer = setInterval(refresh, 1500);
    return () => clearInterval(timer);
  }, []);
  async function act(id: string, reply?: string) {
    if (reply !== undefined && (!reply.trim() || unsafe(reply)))
      return note(privacy[l]);
    try {
      await call(
        "/" + id,
        reply === undefined ? { action: "accept" } : { action: "reply", reply },
      );
      note("");
      type((d) => ({ ...d, [id]: "" }));
      await refresh();
    } catch {
      note(
        l
          ? "Couldn't update. Check the queue."
          : "工单已变化或连接中断，请核对队列。",
      );
      await refresh();
    }
  }
  return (
    <main className="desk32">
      <h1>{l ? "Front desk" : "前台工作台"}</h1>
      <p>
        {l
          ? "Local demonstration · Only the subject and language reach this desk. Tickets expire after an hour."
          : "本机演示 · 仅接收主题和语言。工单一小时后失效，回复中请勿索取个人信息。"}
      </p>
      {settings && <MailSetup l={l} />}
      <div role="status">
        {failed
          ? l
            ? "Disconnected. Retrying…"
            : "连接中断，正在重试…"
          : warn ||
            (l
              ? rows.length + " open requests"
              : "当前 " + rows.length + " 个请求")}
      </div>
      {!rows.length && !failed && (
        <div className="empty32">
          <BellRing size={30} />
          <h2>{l ? "Ready for guests" : "等待住客呼叫"}</h2>
          <a href={path} target="_blank" rel="noreferrer">
            {l ? "Open guest view" : "打开住客页"} ↗
          </a>
        </div>
      )}
      {rows.map((t) => (
        <article key={t.id} data-ticket={t.id}>
          <div className="line32">
            <b>
              #{t.id.slice(0, 6).toUpperCase()} · {t.lang ? "English" : "中文"}{" "}
              · {new Date(t.created).toLocaleTimeString()}
            </b>
            <span>{state[t.state][l]}</span>
          </div>
          <h2>{t.topics.map((k) => entry(k).title[l]).join(" / ")}</h2>
          {t.lang !== l && (
            <p lang={t.lang ? "en" : "zh-CN"}>
              {t.topics.map((k) => entry(k).title[t.lang]).join(" / ")}
            </p>
          )}
          {t.reply && <blockquote>{t.reply}</blockquote>}
          {t.state === "waiting" ? (
            <button className="cta32" onClick={() => act(t.id)}>
              <Check size={17} />
              {l ? "Accept request" : "接单"}
            </button>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void act(t.id, draft[t.id] ?? "");
              }}
            >
              <textarea
                maxLength={420}
                aria-label={l ? "Reply" : "回复内容"}
                placeholder={t.lang ? "Reply in English…" : "输入中文回复…"}
                autoComplete="off"
                value={draft[t.id] ?? ""}
                onChange={(e) => type({ ...draft, [t.id]: e.target.value })}
              />
              <button disabled={!draft[t.id]?.trim()} className="cta32">
                {l ? "Send reply" : "发送回复"}
              </button>
            </form>
          )}
        </article>
      ))}
    </main>
  );
}

function Guest({ l, lang }: { l: Lang; lang: (n: Lang) => void }) {
  const [web, allowWeb] = useState(true);
  const [draft, edit] = useState("");
  const [group, select] = useState(0),
    [history, add] = useState<Turn[]>([]),
    [q, type] = useState(""),
    [ticket, set] = useState<Ticket>(),
    [id, key] = useState(() => sessionStorage.getItem(storage) || ""),
    [busy, sending] = useState(false),
    [error, fail] = useState(""),
    [blocked, warn] = useState(false),
    [issue, choose] = useState("other");
  const scroll = useRef<HTMLDivElement>(null),
    input = useRef<HTMLInputElement>(null);
  const latest = history.at(-1);
  const live = useRef<AbortController | null>(null);
  const pending = latest?.mode === "pending";
  useEffect(
    () => () => {
      live.current?.abort();
      live.current = null;
    },
    [],
  );
  function stop() {
    live.current?.abort();
    live.current = null;
    add((prev) =>
      prev.map((t) => (t.mode === "pending" ? { ...t, mode: "stopped" } : t)),
    );
  }
  useEffect(() => {
    let stop = false;
    if (!id) return;
    const poll = async () => {
      try {
        const t = await call("/" + id);
        if (!stop) {
          set(t);
          fail("");
        }
      } catch (e) {
        if (stop) return;
        if ((e as Error).message === "404") {
          sessionStorage.removeItem(storage);
          key("");
          set(undefined);
          edit("");
          fail(
            l
              ? "Request expired. Please try again."
              : "请求已失效，请重新转前台。",
          );
        } else fail(l ? "Connection lost. Retrying…" : "连接中断，正在重试…");
      }
    };
    void poll();
    const timer = setInterval(poll, 1200);
    return () => {
      stop = true;
      clearInterval(timer);
    };
  }, [id, l]);
  useEffect(() => {
    const feed = scroll.current;
    if (!feed) return;
    if (group || !latest) {
      feed.scrollTop = 0;
      return;
    }
    const last = feed.querySelector<HTMLElement>(".exchange32:last-of-type");
    feed.scrollTop = last
      ? last.offsetHeight > feed.clientHeight &&
        !latest.web &&
        !last.querySelector(".read32")
        ? feed.scrollHeight
        : last.offsetTop - 10
      : 0;
  }, [latest, l, group]);
  function ask(raw: string, force?: string, refresh = false) {
    if (!raw.trim()) return;
    type("");
    select(0);
    warn(false);
    choose("other");
    if (unsafe(raw)) {
      lang(detect(raw, l));
      warn(true);
      return;
    }
    let next = l;
    if (!force) {
      next = detect(raw, l);
      lang(next);
    }
    const note = raw
      .trim()
      .match(
        /^(?:(?:请|麻烦)?(?:帮我)?(?:(?:给前台|给QQ邮箱|给邮箱)(?:发(?:一?条|个)?(?:消息|信息|邮件)|留言|说)|转告前台|告诉前台|发给前台|联系前台|转前台)|(?:please )?(?:tell (?:the )?(?:front desk|reception)|message (?:the )?(?:front desk|reception)|contact (?:the )?(?:front desk|reception)))(?:[：:,，\s]+(.*))?$/i,
      );
    if (note && !force) {
      if (note[1])
        edit(draft ? (draft + "\n" + note[1]).slice(0, 360) : note[1]);
      if (!id)
        void send({
          topics: note[1] ? respond(note[1]).slice(0, 4) : ["other"],
          lang: next,
        });
      else document.getElementById("note32")?.focus();
      return;
    }
    live.current?.abort();
    live.current = null;
    const ids = force ? [force] : respond(raw, latest?.ids[0]);
    const t: Turn = {
      q: raw.trim(),
      ids,
      lang: next,
      mode: force ? "reference" : "pending",
      text: "",
    };
    const past = history
      .filter((h) => h.mode !== "pending" && h.mode !== "stopped")
      .slice(-15);
    add([...past, t]);
    if (window.innerWidth <= 820)
      requestAnimationFrame(() =>
        scroll.current?.scrollIntoView({ block: "nearest" }),
      );
    if (force) return;
    const ctl = new AbortController();
    live.current = ctl;
    const update = (patch: Partial<Turn>) => {
      if (live.current === ctl)
        add((before) =>
          before.map((item, i) =>
            i === before.length - 1 ? { ...item, ...patch } : item,
          ),
        );
    };
    void agentRequest(t, past, ctl.signal, update, web, refresh)
      .catch(() => update({ mode: "fallback", text: "" }))
      .finally(() => {
        if (live.current === ctl) live.current = null;
      });
  }
  async function send(direct?: { topics: string[]; lang: Lang }) {
    if (busy) return;
    sending(true);
    fail("");
    try {
      if (id) {
        await call("/" + id, { action: "close" });
        edit("");
        set(undefined);
        key("");
        sessionStorage.removeItem(storage);
      } else {
        const topics =
          issue !== "other"
            ? [issue]
            : !latest?.ids.length || latest?.ids[0] === "greet"
              ? ["other"]
              : (latest?.ids.slice(0, 4) ?? ["other"]);
        const t: Ticket = await call("", direct ?? { topics, lang: l });
        set(t);
        sessionStorage.setItem(storage, t.id);
        key(t.id);
        requestAnimationFrame(() => document.getElementById("note32")?.focus());
      }
    } catch {
      fail(
        l
          ? "Couldn't reach the local desk. Please try again or visit reception."
          : "未连接到本机前台，请重试或到大堂联系前台。",
      );
    } finally {
      sending(false);
    }
  }
  const shortcuts = group ? (
    <div className="choices32">
      {group === 5 && (
        <button
          onClick={() =>
            ask(
              l
                ? "Tell me the full history of Bagong House in detail."
                : "从头详细讲讲巴公房子的前世今生。",
              "history",
            )
          }
        >
          <BookOpen size={17} />
          {l
            ? "The full story · 12 chapters"
            : "巴公房子的前世今生 · 12 章长讲解"}
        </button>
      )}
      {guide
        .filter((x) => x.group === group)
        .map((x) => (
          <button key={x.id} onClick={() => ask(x.title[l], x.id)}>
            <ChevronRight size={17} />
            {x.title[l]}
          </button>
        ))}
    </div>
  ) : (
    <div className="starters32">
      <button
        onClick={() =>
          ask(
            l
              ? "Tell me the full history of Bagong House in detail."
              : "从头详细讲讲巴公房子的前世今生。",
            "history",
          )
        }
      >
        <BookOpen size={17} />
        {l
          ? "Discover the full history of Bagong House"
          : "巴公房子的前世今生 · 12 章长讲解"}
        <ArrowUpRight size={16} />
      </button>
      {starters.map((a, i) => {
        const Icon = icons[i];
        return (
          <button key={i} onClick={() => ask(a[l])}>
            <Icon size={17} />
            {a[l]}
            <ArrowUpRight size={16} />
          </button>
        );
      })}
    </div>
  );
  return (
    <main className="layout32">
      <aside>
        <Gallery l={l} ask={ask} />
        <section className="facts32">
          <div className="line32">
            <b>
              <Clock3 size={16} />
              {l ? "At a glance" : "入住速览"}
            </b>
            <small>{l ? "Sample house rules" : "演示住宿须知"}</small>
          </div>
          {["checkin", "breakfast", "checkout"].map((k, i) => (
            <button key={k} onClick={() => ask(entry(k).title[l], k)}>
              <span>
                {
                  (l
                    ? ["Check-in", "Breakfast", "Check-out"]
                    : ["办理入住", "庭院早餐", "退房时间"])[i]
                }
              </span>
              <strong>
                {
                  (l
                    ? ["From 2 pm", "7 – 10 am", "By noon"]
                    : ["14:00 起", "07:00 – 10:00", "12:00 前"])[i]
                }
              </strong>
              <ChevronRight size={15} />
            </button>
          ))}
        </section>
      </aside>
      <section
        className="concierge32"
        aria-label={l ? "Guest chat" : "住客问答"}
      >
        <div className="line32 chatHead32">
          <h2>
            <i className="avatar32">
              <ConciergeBell size={24} />
            </i>
            <span>
              {l ? "AI concierge" : "小巴 · AI 礼宾员"}
              <small>
                {l ? "Local AI · English & 中文" : "本机 AI · 中英文对话"}
              </small>
            </span>
          </h2>
          <button
            aria-label={l ? "Clear chat" : "清空对话"}
            onClick={() => {
              stop();
              add([]);
              choose("other");
              type("");
              select(0);
              warn(false);
              input.current?.focus();
            }}
          >
            <RotateCcw size={14} />
            {l ? "Start over" : "重新聊"}
          </button>
        </div>
        <div className="topics32">
          {groups.map((g, i) => (
            <button
              key={i}
              aria-pressed={group === i}
              onClick={() => {
                select(i);
                if (scroll.current)
                  scroll.current.scrollTop = i
                    ? 0
                    : scroll.current.scrollHeight;
              }}
            >
              {i === 0 ? (l ? "Chat" : "对话") : g[l]}
            </button>
          ))}
        </div>
        <div
          className="feed32"
          ref={scroll}
          role="log"
          aria-label={l ? "Conversation" : "聊天记录"}
          aria-live="polite"
          tabIndex={0}
        >
          {(!history.length || group > 0) && (
            <>
              <h3>
                {group
                  ? groups[group][l] + (l ? " guide" : "指南")
                  : l
                    ? "Welcome to Bagong House."
                    : "你好，今天想怎么逛汉口？"}
              </h3>
              {!group && (
                <p>
                  {l
                    ? "Tell me your plans, your interests or how much time you have."
                    : "告诉我你有多少时间、和谁同行，或直接问入住和出行。"}
                </p>
              )}
              {shortcuts}
            </>
          )}
          {group === 0 &&
            history.map((turn, i) => (
              <div className="exchange32" key={i}>
                <div className="question32" dir="auto">
                  {turn.q}
                </div>
                {turn.mode === "fallback" && (
                  <small>
                    {l
                      ? "Local AI unavailable · guide only"
                      : "本机模型未能完成，以下仅查资料"}
                  </small>
                )}
                {turn.web ? (
                  <WebAnswer
                    l={l}
                    info={turn.web}
                    question={turn.q}
                    retry={
                      web && !pending && turn === latest
                        ? () => ask(turn.q, undefined, true)
                        : undefined
                    }
                  />
                ) : turn.mode === "model" ||
                  turn.mode === "pending" ||
                  turn.mode === "stopped" ? (
                  <div className="answer32 generated32" data-engine={turn.mode}>
                    <b>
                      <Sparkles size={14} />
                      {turn.searching
                        ? l
                          ? "Web search"
                          : "小巴 · 联网检索"
                        : l
                          ? "Local AI"
                          : "小巴 · 本机 AI"}
                    </b>
                    {turn.text && (
                      <p lang={turn.lang ? "en" : "zh-CN"}>{turn.text}</p>
                    )}
                    {turn.mode === "pending" && (
                      <div role="status" className="typing32">
                        {turn.text
                          ? ""
                          : turn.searching
                            ? (l ? "Searching the web for " : "正在联网查找 ") +
                              turn.searching +
                              "…"
                            : turn.writing
                              ? l
                                ? "Writing…"
                                : "正在回答…"
                              : l
                                ? "Checking the guide…"
                                : "正在查阅资料…"}
                        <i />
                      </div>
                    )}
                    {turn.mode === "stopped" && (
                      <small>{l ? "Stopped" : "已停止回答"}</small>
                    )}
                    {turn.mode === "model" && (
                      <>
                        <div className="sources32">
                          {[
                            ...new Set(turn.ids.flatMap((k) => entry(k).refs)),
                          ].map((n) => (
                            <a
                              key={n}
                              href={urls[n]}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {sourceNames[n][l]} ↗
                            </a>
                          ))}
                        </div>
                        {turn.ids.some((k) => entry(k).group > 0) && (
                          <details>
                            <summary>
                              {l ? "Check the guide" : "核对资料"}
                            </summary>
                            {turn.ids
                              .filter((k) => entry(k).group > 0)
                              .map((k) => (
                                <p key={k}>{entry(k).answer[l]}</p>
                              ))}
                          </details>
                        )}
                      </>
                    )}
                  </div>
                ) : (
                  <>
                    {" "}
                    {turn.ids.map((k) => {
                      const x = entry(k);
                      return (
                        <div className="answer32" key={k} data-subject={x.id}>
                          <p>
                            {detail(
                              x,
                              turn.q,
                              l,
                              history[i - 1]?.ids.includes(k) ?? false,
                            )}
                          </p>
                          <div className="sources32">
                            {x.refs.length ? (
                              x.refs.map((j) => (
                                <a
                                  key={j}
                                  href={urls[j]}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  {sourceNames[j][l]} ↗
                                </a>
                              ))
                            ) : x.group !== 0 ? (
                              <small>
                                {l
                                  ? "Sample house rules · Confirm with the hotel"
                                  : "演示住宿须知 · 请以酒店确认为准"}
                              </small>
                            ) : null}
                          </div>
                        </div>
                      );
                    })}
                  </>
                )}
                {turn.denied && (
                  <small>
                    {l
                      ? "Please search with a public place name only."
                      : "请只输入公开地点名，不要包含个人信息。"}
                  </small>
                )}
                {web &&
                  !pending &&
                  turn === latest &&
                  turn.mode === "reference" &&
                  turn.ids[0] === "other" &&
                  !turn.denied && (
                    <button
                      className="more32"
                      onClick={() => ask(turn.q, undefined, true)}
                    >
                      {l ? "Search public sources" : "搜索公开资料"}
                    </button>
                  )}
                <Reading l={l} t={turn} prev={history[i - 1]?.ids[0]} />
              </div>
            ))}
          {group === 0 && latest && !pending && !latest.web && (
            <button
              className="more32"
              onClick={() => {
                select(entry(latest.ids[0]).group || 1);
                if (scroll.current) scroll.current.scrollTop = 0;
              }}
            >
              {l ? "Browse related questions" : "查看相关问题"}{" "}
              <ChevronRight size={14} />
            </button>
          )}
        </div>
        <div className="compose32">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pending) stop();
              else ask(q);
            }}
          >
            <input
              ref={input}
              maxLength={240}
              autoComplete="off"
              spellCheck={false}
              value={q}
              onChange={(e) => {
                type(e.target.value);
                warn(false);
              }}
              placeholder={
                l
                  ? "Ask me anything about your stay…"
                  : "直接问小巴，也可以接着追问…"
              }
              aria-label={l ? "Your question" : "输入问题"}
            />
            <button
              type="submit"
              className="cta32"
              disabled={!pending && !q.trim()}
              aria-label={
                pending ? (l ? "Stop" : "停止回答") : l ? "Send" : "发送"
              }
            >
              {pending ? <Square size={18} /> : <ArrowUp size={22} />}
            </button>
          </form>
          <small className={blocked ? "warn32" : ""} role="status">
            <ShieldCheck size={14} />
            {blocked ? (
              l ? (
                "Not sent. Please ask without personal details."
              ) : (
                "已拦截，未发送。请去除证件和个人信息后再问。"
              )
            ) : (
              <>
                {web
                  ? l
                    ? "Public keywords may go online. No personal details."
                    : "缺资料时联网查公开关键词，请勿输入个人信息。"
                  : privacy[l]}
              </>
            )}
            <button
              type="button"
              className="net32"
              aria-pressed={web}
              disabled={pending}
              onClick={() => allowWeb(!web)}
            >
              {web ? (l ? "Web on" : "联网已开") : l ? "Web off" : "联网已关"}
            </button>
          </small>
        </div>
        <div className="transfer32">
          {!id ? (
            <>
              <div className="line32">
                <div>
                  <strong>{l ? "Need a person?" : "需要人工帮助？"}</strong>
                  <span>
                    {l
                      ? "Open a ticket to leave a message"
                      : "转交咨询主题后，可直接给前台留言"}
                  </span>
                </div>
                <button
                  className="cta32"
                  disabled={busy}
                  onClick={() => void send()}
                >
                  <BellRing size={17} />
                  {l ? "Contact desk" : "转前台"}
                </button>
              </div>
              {(!latest || entry(latest.ids[0]).group === 0) && (
                <select
                  aria-label={l ? "Request topic" : "咨询主题"}
                  value={issue}
                  onChange={(e) => choose(e.target.value)}
                >
                  <option value="other">
                    {l
                      ? "Other requests · choose a topic if you like"
                      : "其他咨询 · 可选具体主题"}
                  </option>
                  {guide
                    .filter((x) => x.group > 0)
                    .map((x) => (
                      <option value={x.id} key={x.id}>
                        {x.title[l]}
                      </option>
                    ))}
                </select>
              )}
            </>
          ) : (
            <div role="status" className="ticket32">
              <div className="line32">
                <strong>
                  #{id.slice(0, 6).toUpperCase()} ·{" "}
                  {ticket
                    ? state[ticket.state][l]
                    : l
                      ? "Connecting…"
                      : "正在连接…"}
                </strong>
                <button onClick={() => void send()} disabled={busy}>
                  <X size={15} />
                  {l ? "Close request" : "结束请求"}
                </button>
              </div>
              <small>
                {ticket?.topics.map((k) => entry(k).title[l]).join(" / ")}
              </small>
              {ticket?.reply ? (
                <p>{ticket.reply}</p>
              ) : (
                <p>
                  {l
                    ? "Keep this page open for a reply."
                    : "工单已建立，请保持页面打开等候回复。"}
                </p>
              )}
            </div>
          )}
          {id && <DeskMessage key={id} l={l} draft={draft} edit={edit} />}
          {error && <p role="alert">{error}</p>}
        </div>
      </section>
    </main>
  );
}
export default function Page32({ desk }: { desk: boolean }) {
  const [l, lang] = useState<Lang>(() =>
    new URLSearchParams(location.search).get("lang") === "en" ? 1 : 0,
  );
  useEffect(() => {
    const url = new URL(location.href);
    if (l) url.searchParams.set("lang", "en");
    else url.searchParams.delete("lang");
    window.history.replaceState(null, "", url);
    document.documentElement.lang = l ? "en" : "zh-CN";
    document.title = l
      ? "Bagong House · Guest guide"
      : "巴公房子 · 中英文住客助手";
  }, [l]);
  return (
    <div className="stay32">
      <header>
        <div className="bar32">
          <a className="logo32" href={path}>
            <i>
              <Hotel size={22} />
            </i>
            <b>
              巴公房子<small>BAGONG HOUSE</small>
            </b>
          </a>
          <div className="switch32">
            {(["中文", "English"] as const).map((x, i) => (
              <button
                key={i}
                lang={i ? "en" : "zh-CN"}
                aria-pressed={l === i}
                onClick={() => lang(i as Lang)}
              >
                {x}
              </button>
            ))}
          </div>
          <a
            className="staff32"
            href={desk ? path : path + "/desk" + (l ? "?lang=en" : "")}
            target="_blank"
            rel="noreferrer"
          >
            <ConciergeBell size={17} />
            {desk
              ? l
                ? "Guest view"
                : "住客页"
              : l
                ? "Desk view"
                : "前台工作台"}{" "}
            ↗
          </a>
        </div>
      </header>
      {desk ? <Desk l={l} /> : <Guest l={l} lang={lang} />}
      <footer>
        {l
          ? "Local demonstration · House rules are illustrative. For actual services, contact the hotel."
          : "本机演示 · 住宿须知为自拟示例，实际服务请咨询酒店。"}
        {"　"}
        <a href="/">{l ? "Projects" : "项目首页"} ↗</a>
      </footer>
    </div>
  );
}
import "./agent.css";
