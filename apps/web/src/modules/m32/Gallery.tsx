import { useState } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Camera,
} from "lucide-react";
import type { Lang } from "../../../../shared/guest32";
const photos = [
  {
    file: 1,
    source: "20240622_Banov_Mansion_02.jpg",
    title: ["巴公房子", "Bagong House"],
    desc: ["黎黄陂路的红砖与穹顶", "The dome on Lihuangpi Road"],
    year: 1910,
    question: [
      "我第一次来汉口，能像导游一样介绍这座巴公房子吗？",
      "I'm new to Hankou. Tell me about Bagong House as a local guide.",
    ],
  },
  {
    file: 0,
    source: "20240622_Banov_Mansion_01.jpg",
    title: ["红砖街角", "The red-brick corner"],
    desc: ["从街角读懂巴公房子", "A closer look at Bagong House"],
    year: 1910,
    question: [
      "站在巴公房子的转角，有哪些值得拍下来的建筑细节？",
      "Which architectural details should I photograph at Bagong House?",
    ],
  },
  {
    file: 5,
    source: "China_Wuhan_Jianghanguan.jpg",
    title: ["江汉关大楼", "Customs House"],
    desc: ["沿江大道与江汉路交会处", "Yanjiang Avenue & Jianghan Road"],
    year: 1924,
    question: [
      "能给我讲讲江汉关大楼和它的钟声吗？",
      "What's the story behind the Customs House and its clock?",
    ],
  },
];
export function Gallery({ l, ask }: { l: Lang; ask: (q: string) => void }) {
  const [i, select] = useState(0),
    x = photos[i],
    who = x.file === 5 ? "Mongol" : "Windmemories",
    version = x.file === 5 ? "2.5" : "4.0";
  return (
    <section
      className="gallery32"
      aria-label={l ? "Hankou architecture" : "汉口建筑图集"}
    >
      <div className="scene32">
        <img src={"/bagong/" + x.file + ".jpg"} alt={x.desc[l]} />
        <div className="sceneTop32">
          <b>
            <MapPin size={14} /> {l ? "Historic Hankou" : "汉口历史街区"}
          </b>
          <div>
            <button
              aria-label={l ? "Previous photo" : "上一张照片"}
              onClick={() => select((i + 2) % 3)}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              aria-label={l ? "Next photo" : "下一张照片"}
              onClick={() => select((i + 1) % 3)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
        <div className="sceneText32" aria-live="polite">
          <small>{x.year}　 /　 HANKOU</small>
          <h1>{x.title[l]}</h1>
          <button onClick={() => ask(x.question[l])}>
            {l ? "Ask about this building" : "问问这座楼的故事"}{" "}
            <ArrowUpRight size={15} />
          </button>
        </div>
      </div>
      <div className="thumbs32">
        {photos.map((photo, n) => (
          <button
            key={photo.file}
            aria-pressed={n === i}
            onClick={() => select(n)}
          >
            <img src={"/bagong/" + photo.file + ".jpg"} alt="" />
            <span>{photo.title[l]}</span>
          </button>
        ))}
      </div>
      <div className="credit32">
        <Camera size={13} />
        <a
          href={"https://commons.wikimedia.org/wiki/File:" + x.source}
          target="_blank"
          rel="noreferrer"
        >
          {who} · Wikimedia Commons
        </a>
        <a
          target="_blank"
          rel="noreferrer"
          href={"https://creativecommons.org/licenses/by-sa/" + version + "/"}
        >
          CC BY-SA {version}
        </a>
      </div>
    </section>
  );
}
