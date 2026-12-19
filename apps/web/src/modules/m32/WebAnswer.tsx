import { shortWhere } from "../../../../shared/near32.ts";
import { Globe, RefreshCw } from "lucide-react";
import type { Lang } from "../../../../shared/guest32.ts";
import type { Turn } from "./localAgent";
export function WebAnswer({
  l,
  info,
  question,
  retry,
}: {
  l: Lang;
  question: string;
  info: NonNullable<Turn["web"]>;
  retry?: () => void;
}) {
  const wantsLocation =
    shortWhere(question) ||
    /where|address|location|在哪|地址|位置|怎么找/i.test(question);
  let brief = "";
  if (
    info.attribution &&
    wantsLocation &&
    !/couldn't verify|尚未核实/.test(info.answer)
  ) {
    const address = info.answer.match(
      /(?:位于|位於|地处|坐落在|坐落于)([^，。；]{3,60})/,
    );
    if (address)
      brief = address[1].replace(/^中华人民共和国湖北省/, "湖北省") + "。";
    else {
      const line = info.answer
        .split(/(?<=[.!?])\s+/)
        .find((x) => /located|situated|in Wuhan|district|bank of/i.test(x));
      if (line)
        brief = line.replace(
          /\s*\((?:simplified Chinese|Chinese|traditional Chinese|pinyin)[^)]*\)/gi,
          "",
        );
    }
  }
  const coords = info.point?.split(",");
  const when = new Date(info.checked).toLocaleTimeString(
    l ? "en-GB" : "zh-CN",
    { hour: "2-digit", minute: "2-digit" },
  );
  return (
    <div className="answer32 generated32 online32" data-engine="online">
      <b>
        <Globe size={14} />
        {info.cached
          ? l
            ? "Recent search"
            : "近期查询"
          : l
            ? "Web search"
            : "联网查询"}{" "}
        · {info.term} · {when}
      </b>
      <p>{brief || info.answer}</p>
      {brief && brief !== info.answer && (
        <details>
          <summary>{l ? "More about this place" : "展开地点介绍"}</summary>
          <p>{info.answer}</p>
        </details>
      )}
      <div className="sources32">
        {info.url && (
          <a href={info.url} rel="noreferrer" target="_blank">
            {info.source} ↗
          </a>
        )}
        {coords && (
          <a
            href={
              "https://www.openstreetmap.org/?mlat=" +
              coords[0] +
              "&mlon=" +
              coords[1] +
              "#map=17/" +
              coords.join("/")
            }
            target="_blank"
            rel="noreferrer"
          >
            {l ? "Map pin" : "查看地图"} ↗
          </a>
        )}
        {info.attribution && (
          <a
            href="https://creativecommons.org/licenses/by-sa/4.0/"
            target="_blank"
            rel="noreferrer"
          >
            {l ? "Excerpt · CC BY-SA" : "节选 · CC BY-SA"}
          </a>
        )}
        {retry && (
          <button type="button" onClick={retry}>
            <RefreshCw size={12} />
            {l ? "Search again" : "重新联网查"}
          </button>
        )}
      </div>
    </div>
  );
}
