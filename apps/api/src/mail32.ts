import type { Router } from "express";
import nodemailer from "nodemailer";
import { unsafe } from "../../shared/guest32.ts";
import { validNote } from "../../shared/mail32.ts";
export const mailbox = process.env.BAGONG_DESK_MAILBOX || (process.env.NODE_TEST_CONTEXT ? "mockdesk@qq.com" : "demo@example.invalid");
export const mailSubject = [
  "【巴公房子】住客请求 · 中文",
  "[Bagong House] Guest request · English",
];

export function qqSender(code: string, account: string) {
  if (!process.env.BAGONG_DESK_MAILBOX) throw Error("Desk mailbox not configured");
  const smtp = nodemailer.createTransport({
    host: "smtp.qq.com",
    port: 465,
    secure: true,
    auth: { user: account, pass: code },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 15000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  return {
    verify: () => smtp.verify(),
    send: (message: {
      to: string;
      from: string;
      subject: string;
      text: string;
    }) => smtp.sendMail(message),
  };
}
type Sender = {
  verify: () => Promise<unknown>;
  send: (payload: {
    to: string;
    from: string;
    subject: string;
    text: string;
  }) => Promise<{ accepted: unknown[] }>;
};
export function installMail(
  router: Router,
  create: (code: string, account: string) => Sender = qqSender,
) {
  let sender: { transport: Sender; account: string } | undefined;
  let testing = false,
    sending = false,
    nextCheck = 0,
    nextSend = 0;
  router.get("/mail", (_, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.json({ ready: !!sender });
  });
  router.post("/mail/setup", async (req, res) => {
    const b = req.body;
    if (
      !req.is("application/json") ||
      !b ||
      !["code", "account,code", "disconnect"].includes(
        Object.keys(b).sort().join(),
      )
    )
      return res.sendStatus(400);
    if (testing || sending) return res.sendStatus(409);
    if (b.disconnect === true) {
      sender = undefined;
      return res.json({ ready: false });
    }
    const account = b.account === undefined ? mailbox : b.account;
    if (
      typeof account !== "string" ||
      !/^[a-z0-9][a-z0-9._-]{2,39}@qq\.com$/i.test(account)
    )
      return res.sendStatus(400);
    if (typeof b.code !== "string" || !/^[a-zA-Z0-9]{12,64}$/.test(b.code))
      return res.sendStatus(400);
    if (Date.now() < nextCheck) return res.sendStatus(429);
    nextCheck = Date.now() + 10000;
    testing = true;
    try {
      const candidate = create(b.code, account);
      await candidate.verify();
      sender = { transport: candidate, account };
      res.json({ ready: true });
    } catch {
      res.sendStatus(502);
    } finally {
      testing = false;
    }
  });
  router.post("/mail/send", async (req, res) => {
    const b = req.body;
    if (
      !req.is("application/json") ||
      !b ||
      Object.keys(b).sort().join() !== "confirm,lang,note" ||
      b.confirm !== true ||
      ![0, 1].includes(b.lang) ||
      !validNote(b.note) ||
      unsafe(b.note)
    )
      return res.sendStatus(400);
    if (!sender) return res.sendStatus(503);
    if (testing || sending || Date.now() < nextSend) return res.sendStatus(429);
    sending = true;
    nextSend = Date.now() + 30000;
    try {
      const result = await sender.transport.send({
        from: sender.account,
        to: mailbox,
        subject: mailSubject[b.lang],
        text: b.note.trim(),
      });
      if (!result.accepted.includes(mailbox)) return res.sendStatus(502);
      res.json({ accepted: true });
    } catch {
      res.sendStatus(502);
    } finally {
      sending = false;
    }
  });
}

