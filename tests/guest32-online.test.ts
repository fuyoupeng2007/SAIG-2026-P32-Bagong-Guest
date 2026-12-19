import test from "node:test";
import assert from "node:assert/strict";
import { respond, entry, urls } from "../apps/shared/guest32.ts";
import { searchTerm, searchPublic } from "../apps/api/src/search32.ts";
import { cases32 } from "./guest32-cases.ts";
test("32 · 中英文地点、缩写及拼写容错", () => {
  for (const q of [
    "Destination",
    "Where is it?",
    "Destination，Where is it？",
    "Where's the Bagong House?",
    "Where is it located?",
    "Where exactly is it?",
    "Where’s it?",
    "Where are we?",
    "Where it is?",
    "desination",
    "What's the destination?",
    "Do you know where the destination is?",
    "目的地",
    "它在哪里",
    "具体地点",
    "地址在哪",
    "where do I go?",
  ]) {
    assert.deepEqual(respond(q), ["address"], q);
    assert.equal(searchTerm(q, 1, respond(q)), "", q);
  }
  for (const [q, id] of [
    ["wheres the hotel", "address"],
    ["breakfst", "breakfast"],
    ["lugage", "bags"],
    ["laundy", "laundry"],
    ["parkin", "parking"],
  ])
    assert.equal(respond(q)[0], id, q);
  assert.match(entry("address").answer[1], /73 Dongting Street/);
  assert.ok(entry("address").refs.some((n) => urls[n].includes("amap.com")));
});
test("32 · 追问跟随最近的具体地点，并可重新指定目的地", () => {
  for (const [prev, k] of [
    ["breakfast", "breakfast"],
    ["laundry", "laundry"],
    ["customs", "customsPlace"],
    ["history", "address"],
    ["architecture", "address"],
    ["other", "address"],
    ["read-clock", "customsPlace"],
  ]) {
    assert.equal(respond("Where is it?", prev)[0], k);
    assert.equal(respond("那它在哪儿呢", prev)[0], k);
    assert.equal(respond("Destination", prev)[0], "address");
  }
});
test("32 · 常见住宿咨询走本机，专名覆盖泛匹配，联网只取关键词", () => {
  for (const row of cases32)
    for (const l of [0, 1] as const)
      assert.equal(searchTerm(row[l], l, respond(row[l])), "", row[l]);
  for (const q of [
    "Do you have a rooftop pool?",
    "my name is Bill, where is Wuhan University?",
    "武汉大学 房号213",
    "Please contact me at sample@example.org",
    "我叫小陈，黄鹤楼怎么去",
    "护照 TEST-999999",
    "我的电话 13300000000",
    "https://example.com",
    "帮我写一条老汉口的文案",
  ])
    assert.equal(searchTerm(q, 1, respond(q)), "", q);
  for (const [q, k] of [
    ["湖北省博物馆在哪里", "湖北省博物馆"],
    ["What is the Yellow Crane Tower?", "Yellow Crane Tower"],
    ["Where is Gude Temple?", "gude temple"],
    ["武汉大学在哪", "武汉大学"],
    ["What is the weather in Wuhan?", "Wuhan weather"],
    ["介绍一下古德寺", "古德寺"],
  ])
    assert.equal(searchTerm(q, /[a-z]/i.test(q) ? 1 : 0, respond(q)), k, q);
});
test("32 · 联网请求取消时不捏造引文", async () => {
  const result = await searchPublic(
    "Wuhan University",
    "Wuhan University",
    1,
    AbortSignal.abort(),
  );
  assert.ok(!result.url);
  assert.match(result.answer, /couldn't verify/);
});
