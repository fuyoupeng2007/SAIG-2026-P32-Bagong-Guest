import { useRef } from "react";
import { BookOpen, X } from "lucide-react";
import { chapters, book } from "../../../../shared/stories32.ts";
import { urls, sourceNames, type Lang } from "../../../../shared/guest32.ts";
import type { Turn } from "./localAgent";
export function Reading({ l, t, prev }: { l: Lang; t: Turn; prev?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  if (t.mode === "pending" || t.mode === "stopped") return null;
  const list = chapters(t.q, t.ids, prev);
  if (!list.length) return null;
  const rest = book.filter((x) => !list.includes(x)),
    all = [...list, ...rest];
  function section(c: (typeof book)[number], i: number) {
    return (
      <section key={c.key} data-article={c.key}>
        <h4>
          {String(i + 1).padStart(2, "0")}　{c.title[l]}
        </h4>
        <p>{c.body[l]}</p>
        <div className="sources32">
          {c.refs.map((n) => (
            <a key={n} href={urls[n]} target="_blank" rel="noreferrer">
              {sourceNames[n][l]} ↗
            </a>
          ))}
        </div>
      </section>
    );
  }
  return (
    <div className="read32">
      <button
        onClick={() => {
          dialog.current?.showModal();
          if (dialog.current) dialog.current.scrollTop = 0;
        }}
      >
        <BookOpen size={16} />
        {l ? "Read all 12 chapters" : "展开阅读全文 · 12 章"}
      </button>
      {list
        .filter((c) => !t.ids.includes("read-" + c.key) || t.mode === "model")
        .map(section)}
      <dialog
        ref={dialog}
        className="reader32 modal32"
        aria-label={l ? "Hankou history" : "汉口史话"}
      >
        <header>
          <h2>{l ? "Hankou through Bagong House" : "从巴公房子读懂汉口"}</h2>
          <button
            aria-label={l ? "Close" : "关闭"}
            onClick={() => dialog.current?.close()}
          >
            <X size={18} />
          </button>
        </header>
        <label>
          {l ? "Chapter" : "跳到章节"}{" "}
          <select
            aria-label={l ? "Chapter" : "跳到章节"}
            defaultValue=""
            onChange={(e) => {
              dialog.current
                ?.querySelector('[data-article="' + e.target.value + '"]')
                ?.scrollIntoView({ block: "start" });
              e.target.value = "";
            }}
          >
            <option value="" disabled>
              {l ? "Choose a topic" : "选择感兴趣的话题"}
            </option>
            {all.map((c) => (
              <option key={c.key} value={c.key}>
                {c.title[l]}
              </option>
            ))}
          </select>
        </label>
        {all.map(section)}
      </dialog>
    </div>
  );
}
