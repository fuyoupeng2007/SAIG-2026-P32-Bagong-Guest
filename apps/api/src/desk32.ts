import { installMail } from "./mail32.ts";
import { chat32 } from "./concierge32.ts";
import express from "express";
import { randomUUID } from "node:crypto";
import { guide, unsafe, type Ticket } from "../../shared/guest32.ts";

// 单机演示。仅同源本机前台可访问。请求只保存话题编号和语言。
export function desk32() {
  const router = express.Router(),
    tickets = new Map<string, Ticket>();
  const local = (s: string) => /^(::1|(::ffff:)?127\.0\.0\.1)$/.test(s);
  router.use((req, res, next) => {
    const host = req.get("host") || "";
    if (
      !local(req.socket.remoteAddress || "") ||
      !local(req.get("x-forwarded-for") || "127.0.0.1") ||
      !/^(localhost|127\.0\.0\.1|\[::1\]):18332$/.test(host) ||
      req.get("x-desk") !== "32" ||
      (req.method !== "GET" && req.get("origin") !== "http://" + host)
    )
      return res.sendStatus(403);
    for (const [id, t] of tickets)
      if (Date.now() - t.created >= 3600000) tickets.delete(id);
    next();
  });
  installMail(router);
  router.post("/chat", chat32);
  router.get("/", (_, res) => {
    res.json([...tickets.values()].reverse());
  });
  router.get("/:id", (req, res) => {
    const t = tickets.get(req.params.id);
    if (!t) return res.sendStatus(404);
    res.json(t);
  });
  router.post("/", (req, res) => {
    const b = req.body;
    if (
      !b ||
      Object.keys(b).sort().join() !== "lang,topics" ||
      ![0, 1].includes(b.lang) ||
      !Array.isArray(b.topics) ||
      !b.topics.length ||
      b.topics.length > 4 ||
      !b.topics.every((id: unknown) => guide.some((e) => e.id === id))
    )
      return res.sendStatus(400);
    if (tickets.size >= 100) return res.sendStatus(429);
    const t: Ticket = {
      id: randomUUID(),
      topics: b.topics,
      lang: b.lang,
      state: "waiting",
      reply: "",
      created: Date.now(),
    };
    tickets.set(t.id, t);
    res.status(201).json(t);
  });
  router.post("/:id", (req, res) => {
    const t = tickets.get(req.params.id);
    if (!t) return res.sendStatus(404);
    const { action, reply } = req.body || {};
    if (
      !["accept", "reply", "close"].includes(action) ||
      Object.keys(req.body).some((k) => k !== "action" && k !== "reply")
    )
      return res.sendStatus(400);
    if (action === "close") {
      tickets.delete(t.id);
      return res.json({ closed: true });
    }
    if (action === "accept") {
      if (t.state !== "waiting") return res.sendStatus(409);
      t.state = "accepted";
    }
    if (action === "reply") {
      if (t.state === "waiting") return res.sendStatus(409);
      if (
        typeof reply !== "string" ||
        !reply.trim() ||
        reply.length > 420 ||
        unsafe(reply)
      )
        return res.sendStatus(400);
      t.reply = reply.trim();
      t.state = "replied";
    }
    res.json(t);
  });
  return router;
}
