import { useState, useRef, useEffect } from "react";
import { Send, Check } from "lucide-react";
import { unsafe, type Lang } from "../../../../shared/guest32.ts";
import { validNote } from "../../../../shared/mail32.ts";
async function request(action: string, body?: object) {
  const r = await fetch("/api/guest32/mail" + action, {
    headers: { "x-desk": "32", "Content-Type": "application/json" },
    ...(body ? { method: "POST", body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(35000),
  });
  if (!r.ok) throw Error(String(r.status));
  return r.json();
}
export function MailSetup({ l }: { l: Lang }) {
  const [ready, set] = useState(false),
    [msg, show] = useState(""),
    [busy, lock] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const from = useRef<HTMLInputElement>(null);
  useEffect(() => {
    let active = true;
    void request("")
      .then((x) => {
        if (active) set(x.ready);
      })
      .catch(() => {
        if (active) show(l ? "Offline" : "未连接本机服务");
      });
    return () => {
      active = false;
    };
  }, [l]);
  async function setup(disconnect: boolean) {
    if (busy) return;
    const code = field.current?.value.replace(/\s/g, "") || "";
    if (field.current) field.current.value = "";
    const login = from.current?.value.trim() || "";
    const account = login && !login.includes("@") ? login + "@qq.com" : login;
    lock(true);
    show(l ? "Checking…" : "正在核验…");
    try {
      const data = await request(
        "/setup",
        disconnect
          ? { disconnect: true }
          : account
            ? { account, code }
            : { code },
      );
      set(data.ready);
      show(
        data.ready
          ? l
            ? "Connected for this session."
            : "已连接，可在住客页直接发信。"
          : l
            ? "Disconnected."
            : "已断开。",
      );
    } catch (e) {
      show(
        (e as Error).message === "429"
          ? l
            ? "Wait 10 seconds."
            : "请等 10 秒再验证。"
          : l
            ? "Could not verify. Check the sending account, app code and network."
            : "验证失败，请检查发件账号、授权码和网络。",
      );
    } finally {
      lock(false);
    }
  }
  return (
    <details className="settings32" id="mail" open>
      <summary>{l ? "Front desk email settings" : "前台邮箱设置"} · QQ</summary>
      <p>
        {l
          ? "Enter the QQ account that issued the SMTP code. Leave it blank only if it matches the recipient. Do not enter your password. It is held in memory until disconnection or restart."
          : "填写生成授权码的发件 QQ 号或邮箱。发件和收件账号相同时可留空。只填授权码，不填登录密码。仅保存在本机服务内存，断开或重启后清除。"}
      </p>
      <a href="https://mail.qq.com/" target="_blank" rel="noreferrer">
        {l ? "Open QQ Mail" : "打开 QQ 邮箱"} ↗
      </a>
      {ready ? (
        <button onClick={() => setup(true)} disabled={busy}>
          {l ? "Disconnect" : "断开代发"}
        </button>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void setup(false);
          }}
        >
          <input
            type="text"
            maxLength={47}
            autoComplete="off"
            spellCheck={false}
            ref={from}
            placeholder={l ? "Sender QQ number or email" : "发件 QQ 号或邮箱"}
            aria-label={l ? "Sender QQ number or email" : "发件 QQ 号或邮箱"}
          />
          <input
            type="password"
            maxLength={80}
            autoComplete="off"
            placeholder={l ? "SMTP app code" : "QQ 邮箱 SMTP 授权码"}
            aria-label={l ? "SMTP app code" : "QQ 邮箱 SMTP 授权码"}
            ref={field}
            required
          />
          <button disabled={busy}>
            {l ? "Verify and connect" : "验证并连接"}
          </button>
        </form>
      )}
      <output role="status">{msg}</output>
    </details>
  );
}

export function DeskMessage({
  l,
  draft,
  edit,
}: {
  l: Lang;
  draft: string;
  edit: (s: string) => void;
}) {
  const [busy, lock] = useState(false),
    [msg, show] = useState(""),
    [sent, accepted] = useState(false);
  const inFlight = useRef(false);
  const invalid = !!draft.trim() && (!validNote(draft) || unsafe(draft));
  async function submit() {
    if (inFlight.current || !draft.trim() || invalid) return;
    inFlight.current = true;
    lock(true);
    show("");
    accepted(false);
    try {
      const result = await request("/send", {
        lang: l,
        confirm: true,
        note: draft.trim(),
      });
      if (result.accepted !== true) throw Error("uncertain");
      edit("");
      accepted(true);
    } catch (err) {
      const code = (err as Error).message;
      show(
        code === "503"
          ? l
            ? "Message delivery is not connected. Your draft is still here. The desk can respond to the ticket."
            : "留言通道尚未连接，未发出。草稿已保留，前台仍可通过工单回复。"
          : code === "429"
            ? l
              ? "Please wait 30 seconds before sending again."
              : "发送间隔为 30 秒，请稍后再试。"
            : code === "400"
              ? l
                ? "Please remove personal details or links."
                : "请去掉个人信息和链接后重试。"
              : l
                ? "Unable to confirm delivery. Please check with the desk before trying again."
                : "暂时无法确认是否发出，请先向前台核实，避免重复发送。",
      );
    } finally {
      lock(false);
      inFlight.current = false;
    }
  }
  return (
    <form
      className="noteForm32"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <label htmlFor="note32">{l ? "Leave a message" : "给前台留言"}</label>
      <div>
        <textarea
          id="note32"
          rows={2}
          maxLength={360}
          readOnly={busy}
          value={draft}
          onChange={(e) => {
            edit(e.target.value);
            accepted(false);
            show("");
          }}
          placeholder={
            l
              ? "For example, could I have two extra towels?"
              : "例如，请帮我准备两条毛巾。"
          }
        />
        <button
          disabled={!draft.trim() || invalid || busy}
          className="cta32"
          type="submit"
        >
          <Send size={15} />
          {busy
            ? l
              ? "Sending…"
              : "发送中…"
            : l
              ? "Send message"
              : "发送留言"}
        </button>
      </div>
      {invalid ? (
        <small role="alert">
          {l
            ? "Leave out IDs, room numbers, links and personal details."
            : "请去掉证件、房号、链接及个人信息。"}
        </small>
      ) : msg ? (
        <small role="alert">{msg}</small>
      ) : sent ? (
        <small role="status">
          <Check size={15} />
          {l
            ? "Message accepted for delivery. A staff reply is separate."
            : "留言已提交至前台收件服务，尚未确认对方已读。"}
        </small>
      ) : (
        <small>
          {l
            ? "Only your message is sent. No chat history or personal details."
            : "只发送这条留言，不附聊天记录。请勿填写个人信息。"}
        </small>
      )}
    </form>
  );
}
