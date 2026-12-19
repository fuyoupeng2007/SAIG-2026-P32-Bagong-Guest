import test from "node:test";
import assert from "node:assert/strict";
import {
  respond,
  entry,
  guide,
  unsafe,
  urls,
  detect,
} from "../apps/shared/guest32.ts";
import { cases32 } from "./guest32-cases.ts";
for (const [i, row] of cases32.entries())
  for (const l of [0, 1] as const)
    test("32 · " + (i + 1) + " · " + row[l], () => {
      const ids = respond(row[l]);
      assert.ok(ids.includes(row[2]), JSON.stringify(ids));
      assert.equal(detect(row[l], l ? 0 : 1), l);
      const x = entry(row[2]);
      assert.ok(x.answer[l].includes(row[3 + l]));
      if (x.group > 2) assert.ok(x.refs.length);
    });
test("32 · 历史出处和双语条目", () => {
  assert.equal(new Set(guide.map((x) => x.id)).size, guide.length);
  for (const x of guide) {
    if (x.group === 5) assert.ok(x.refs.length);
    for (const ref of x.refs) assert.match(urls[ref], /^https:/);
    assert.ok(x.answer.every(Boolean));
  }
});
test("32 · 多意图和上下文追问", () => {
  assert.deepEqual(respond("早餐和退房分别几点？"), ["checkout", "breakfast"]);
  assert.deepEqual(respond("Is it included?", "breakfast"), ["breakfast"]);
  assert.deepEqual(respond("那周末呢？", "laundry"), ["laundry"]);
  assert.deepEqual(respond("有人能帮忙调一架钢琴吗"), ["other"]);
  assert.deepEqual(respond("Does the building have a rooftop pool?"), [
    "other",
  ]);
});
test("32 · 模拟敏感输入拦截", () => {
  for (const q of [
    "证件号码",
    "test@invalid",
    "９９９９９９９９",
    "Passport: TEST",
    "ID number",
    "AB-1234567",
  ]) {
    assert.equal(unsafe(q), true);
    assert.deepEqual(respond(q), []);
  }
});
test("32 · 独立口语补测，不能带上无关主题", () => {
  for (const [q, k] of [
    ["几点能拿到房间钥匙", "checkin"],
    ["Can I get my room before 2 pm?", "checkin"],
    ["Are you open all night?", "reception"],
    ["明天几点必须把房间还掉", "checkout"],
    ["早餐能不能带走", "breakfast"],
    ["早餐费算在房费里了吗", "breakfast"],
    ["where can I store my backpack", "bags"],
    ["我想晒衣服", "laundry"],
    ["哪里可以充电", "power"],
    ["轮椅方便进楼吗", "access"],
    ["Closest metro station to the property?", "metro"],
    ["What's the history of this hotel?", "history"],
    ["Is Bagong House a Russian building?", "architecture"],
    ["这栋老房子过去是干嘛的", "history"],
    ["附近有什么武汉特色的小吃", "coffee"],
    ["Is smoking allowed inside?", "smoke"],
    ["My room is freezing. Can someone fix the AC?", "repair"],
    ["I locked myself out", "key"],
    ["How long can I leave my bags at the hotel?", "bags"],
    ["退房后能把行李先放酒店吗？", "bags"],
  ])
    assert.deepEqual(respond(q), [k], q);
});
test("32 · 直接键入中英文标题与菜单一致", () => {
  for (const x of guide)
    for (const title of x.title)
      assert.deepEqual(respond(title), [x.id], title);
});
