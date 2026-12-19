import test from "node:test";
import assert from "node:assert/strict";
import type { Router, RequestHandler } from "express";
import { installMail, mailbox, mailSubject } from "../apps/api/src/mail32.ts";
import { book, chapters } from "../apps/shared/stories32.ts";
import { urls, respond } from "../apps/shared/guest32.ts";
function fixture(status = "ok") {
  const posted: Record<string, RequestHandler> = {};
  const sent: object[] = [];
  const router = {
    get() {},
    post(path: string, fn: RequestHandler) {
      posted[path] = fn;
    },
  };
  const logins: string[] = [];
  installMail(router as unknown as Router, (_, account) => ({
    verify: async () => {
      logins.push(account);
      if (status === "noauth") throw Error("private data");
    },
    send: async (payload) => {
      sent.push(payload);
      if (status === "offline") throw Error("private data");
      return { accepted: status === "rejected" ? [] : [mailbox] };
    },
  }));
  async function post(path: string, body: unknown) {
    const handler = posted["/mail/" + path] as unknown as (
      req: object,
      res: object,
    ) => Promise<any>;
    let result: any;
    await handler(
      { body, is: () => true },
      {
        json(x: object) {
          result = x;
        },
        sendStatus(n: number) {
          result = n;
        },
      },
    );
    return result;
  }
  const connect = () => post("setup", { code: "mockonlytestcode" });
  const valid = { lang: 0, confirm: true, note: "请问集合时间？" };
  return { sent, connect, post, valid, logins };
}
test("32 · QQ 固定收件人、确认、隐私、重复提交与断开", async () => {
  const { sent, connect, post, valid } = fixture();
  assert.equal(await post("send", valid), 503);
  assert.deepEqual(await connect(), { ready: true });
  for (const patch of [
    { to: "x" },
    { bcc: "y" },
    { note: "房号 209" },
    { note: "TEST-999999" },
    { note: "" },
    { confirm: false },
    { note: "x".repeat(361) },
    { lang: "1" },
  ])
    assert.equal(await post("send", { ...valid, ...patch }), 400);
  assert.equal(sent.length, 0);
  assert.deepEqual(await post("send", valid), { accepted: true });
  assert.deepEqual(sent, [
    { from: mailbox, to: mailbox, subject: mailSubject[0], text: valid.note },
  ]);
  assert.equal(await post("send", valid), 429);
  assert.deepEqual(await post("setup", { disconnect: true }), { ready: false });
  assert.equal(await post("send", valid), 503);
});
for (const failure of ["offline", "rejected", "noauth"])
  test("32 · SMTP 失败应准确反馈 " + failure, async () => {
    const { valid, post, connect } = fixture(failure);
    if (failure === "noauth") {
      assert.equal(await connect(), 502);
      assert.equal(await post("send", valid), 503);
    } else {
      await connect();
      assert.equal(await post("send", valid), 502);
    }
  });
test("32 · 长讲解覆盖 12 章、双语、章节出处、续问和简答", () => {
  assert.equal(new Set(book.map((c) => c.key)).size, 12);
  for (const c of book) {
    assert.ok(
      c.refs.length && c.refs.every((n) => urls[n]?.startsWith("https://")),
    );
    for (const l of [0, 1] as const) {
      assert.ok(c.body[l].length > 130);
      assert.equal(
        chapters(c.title[l], respond(c.title[l]))[0]?.key,
        c.key,
        c.title[l],
      );
    }
  }
  for (const q of [
    "详细说说八宫房子的历史",
    "Tell me the full history of Bagong House",
  ])
    assert.equal(chapters(q, respond(q)).length, 12);
  assert.equal(
    chapters("再详细点", respond("再详细点", "history"), "history").length,
    12,
  );
  assert.equal(chapters("一句话介绍", ["history"]).length, 0);
});
test("32 · 新增的住客问题", () => {
  for (const [q, k] of [
    ["Can I request a cot?", "children"],
    ["快递能代收吗", "parcel"],
    ["可以用无人机航拍吗", "photoPermit"],
    ["下雨天去哪里", "rain"],
    ["咸安坊与这里有什么不同", "read-neighbour"],
    ["What does a tea chest seal do?", "read-seal"],
  ])
    assert.ok(respond(q).includes(k), q);
});
test("32 · 发件账号与收件地址分开，拒绝更换收件人", async () => {
  const { post, valid, sent, logins } = fixture();
  const auth = { account: "mockuser@qq.com", code: "mockonlytestcode" };
  for (const patch of [
    { account: "bad@example.org" },
    { account: "test@qq.com\r\nBcc:somebody@example.org" },
    { to: "another@qq.com" },
    { disconnect: true },
  ])
    assert.equal(await post("setup", { ...auth, ...patch }), 400);
  assert.deepEqual(await post("setup", auth), { ready: true });
  assert.deepEqual(logins, [auth.account]);
  assert.deepEqual(await post("send", valid), { accepted: true });
  assert.deepEqual(sent, [
    {
      from: auth.account,
      to: mailbox,
      subject: mailSubject[0],
      text: valid.note,
    },
  ]);
});
