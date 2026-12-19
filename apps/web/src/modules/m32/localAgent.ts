import { entry, unsafe, type Lang } from "../../../../shared/guest32.ts";
export type Turn = {
  q: string;
  ids: string[];
  lang: Lang;
  text: string;
  writing?: boolean;
  searching?: string;
  web?: {
    term: string;
    answer: string;
    url?: string;
    source?: string;
    point?: string;
    cached: boolean;
    checked: number;
    attribution?: boolean;
  };
  denied?: boolean;
  mode: "online" | "pending" | "reference" | "model" | "fallback" | "stopped";
};
export async function agentRequest(
  t: Turn,
  past: Turn[],
  signal: AbortSignal,
  update: (patch: Partial<Turn>) => void,
  web: boolean,
  refresh = false,
) {
  if (unsafe(t.q)) throw Error("private");
  const history = past
    .slice(-4)
    .filter((h) => !unsafe(h.q))
    .map((h) => ({
      question: h.q,
      text: h.text || h.ids.map((k) => entry(k).answer[h.lang]).join(" "),
    }));
  const response = await fetch("/api/guest32/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-desk": "32" },
    signal,
    body: JSON.stringify({
      question: t.q,
      web,
      refresh,
      lastTopic: past.at(-1)?.web?.term,
      history,
      lang: t.lang,
      prev: past.at(-1)?.ids[0],
    }),
  });
  if (!response.ok || !response.body) throw Error("offline");
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "",
    text = "";
  while (true) {
    const result = await reader.read();
    if (result.done) throw Error("incomplete");
    buffer += result.value;
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";
    for (const line of lines) {
      if (!line.trim()) continue;
      const event = JSON.parse(line);
      if (event.step === "search") update({ searching: event.topic });
      if (event.web)
        return update({
          mode: "online",
          ids: ["other"],
          web: event.web,
          text: event.web.answer,
        });
      if (event.reference)
        return update({
          mode: "reference",
          ids: event.reference,
          denied: event.blocked,
        });
      if (event.step === "writing") update({ writing: true });
      if (event.ids?.length) update({ ids: event.ids });
      if (event.delta) {
        text += event.delta;
        update({ text });
      }
      if (event.done) return update({ mode: "model", text: text.trim() });
      if (event.fallback)
        return update({ mode: "fallback", ids: t.ids, text: "" });
    }
  }
}
