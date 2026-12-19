// Short indexed passages for the local guide. Reference numbers index guest32.urls.
type Bilingual = [string, string];
export type Chapter = {
  key: string;
  title: Bilingual;
  body: Bilingual;
  refs: number[];
  match: RegExp;
};
function chapter(
  key: string,
  match: RegExp,
  zh: string,
  en: string,
  cn: string,
  us: string,
  ...refs: number[]
): Chapter {
  return { key, match, title: [zh, en], body: [cn, us], refs };
}
export const book = [
  chapter(
    "origin",
    /巴诺夫|名字|名称|谁建|哪国|兄弟|巴公是谁|谁盖|人名|得名|始建|建成|年代|取名|banov|built|name|brothers|commission/i,
    "巴公是谁，房子又是哪年建的？",
    "Who were the Banovs, and when was the house built?",
    "站在黎黄陂路的街角，先想象把招牌上的“酒店”二字拿掉。这里原是一幢供人长期生活的公寓。武汉市政府刊载的修缮调查把建造者写作两位俄国茶商，两人的中文称呼里都带一个“巴”字。报道将 J·K·巴诺夫称为“大巴公”，将齐诺·巴诺夫称为“小巴公”。沿着楼名追溯，便能看到汉口与俄国茶叶商人之间的联系。资料里还有两个容易混淆的年份。1901 年是工程的起点，1910 年才是落成的年份。站在今天的酒店门前，眼前这栋楼的年纪，应该从后一年来算。",
    "Imagine the street corner without the hotel sign. This was an apartment building for people who lived and worked in Hankou. A municipal account identifies two Russian tea merchants, the Banov brothers, as its builders. It calls J. K. Banov “Da Bagong” and his brother “Xiao Bagong”. The local name carries their story. Two dates often appear together. Work began in 1901 and the building was completed in 1910. The latter is the date to use when talking about the age of the finished house.",
    7,
    0,
  ),
  chapter(
    "port",
    /东方茶港|茶叶|万里茶道|茶厂|砖茶|茶商.*汉口|开埠|羊楼洞|阜昌|俄商|tea (?:trade|road|route|port|factory|brick)|brick tea|russia.*tea/i,
    "俄国茶商为什么来到汉口？",
    "Why did Russian tea merchants come to Hankou?",
    "要看懂俄国人为什么会在汉口盖公寓，可以先沿着一批茶的行程走一遍。茶叶从不同产区汇集到汉口，在这里完成交易、加工，再换上适合远行的包装。武汉市商务局介绍，1861 年以后，茶叶在汉口的贸易中日益重要。到了 1873 至 1874 年间，俄商把顺丰、新泰、阜昌三家砖茶厂从羊楼洞迁到汉口。原料、工厂、商行和运输在一座城市里碰了头。茶可以沿水陆线路转运，也能走海路销往俄国。回头再看巴公房子，茶商投资公寓、银行和洋行的职员住进来，正好让货物的流动和人的日常在街角相遇。",
    "Follow a consignment of tea into Hankou. Leaves arrived from growing regions, changed hands, were processed and packed, and then began a much longer journey. Tea gained importance in the port after 1861. In 1873–74 Russian merchants moved the Shunfeng, Xintai and Fuchang brick-tea factories from Yangloudong to Hankou. Buyers, factories, forwarding agents and trading houses now worked in the same city. Tea bound for Russia could travel by inland routes or by sea. The apartments give a human scale to that network. Tea merchants invested in the property and bank and trading-house staff made their homes here.",
    10,
    0,
  ),
  chapter(
    "seal",
    /铅封|封条|茶箱|调包|防伪|茶.*怎么运|运茶|茶.*运到|seal\b|tea chest|ship.*tea|tea.*transport|nicholas/i,
    "茶箱上的小铅封防得住什么？",
    "How did a tiny seal protect a chest of tea?",
    "一箱茶从汉口出发，途中几经换手，买家凭什么相信箱里的货没被换过？不妨看一件实物。武汉市商务局报道过一枚直径还不到三厘米的铅封，表面能辨认出俄文的“茶”和茶商的名字。装箱的人先把箱盖用金属丝固定，再将铅压紧。铅很软，拆过就难以恢复原样。货到时，看一眼封口，就能发现箱子有没有被动过。这件小东西把远途贸易里的信任问题变得看得见。报道中的实物展出地点在硚口古田坊的万里茶道博览馆，想找它的游客请认准地点，别和巴公房子一带的茶道展览混淆。",
    "How could a buyer know whether a tea chest had been opened along the way? A lead seal less than three centimetres across offers a clue. It carries Russian lettering identifying the tea and the merchant. Packers fastened the lid with wire and pressed soft lead around it. Breaking the fastening left a mark that was difficult to disguise. The receiver could inspect the seal before opening the chest. The little object makes the problem of trust on a long trade route tangible. The example reported by Wuhan Commerce was on display at Gutianfang in Qiaokou, a different location from the tea exhibition near Bagong House.",
    11,
  ),
  chapter(
    "twins",
    /大巴公|小巴公|两栋|几栋|两座|两幢|连通|连体|隔断|兰陵路|two (?:blocks|buildings|wings)|connected|lanling|da bagong|xiao bagong/i,
    "大巴公和小巴公，如何在街上分辨？",
    "How do you tell the two wings apart?",
    "从街角望过去，连续的砖墙和窗列很容易让人把整片建筑当成一栋楼。沿着两条街辨一辨方位，就能读出里面藏着的两组公寓。靠近黎黄陂路的是“小巴公”，往兰陵路那边才是“大巴公”。这两个称呼既出现在建造者的故事里，也成了辨别建筑方位的线索。两部分虽然贴在一起，过去内部却有隔断，住户在同一楼层也不能直接绕过去。后来为满足消防要求，修缮团队把两边通道接通了。今天从外墙上看不到的这次改变，恰恰是老公寓适应新用途的重要一步。看楼时从人行道辨方向就够了，客房走廊并非公共游线。",
    "The uninterrupted brickwork makes this look like one block. Use the street names as bearings. The side by Lihuangpi Road is known as Xiao Bagong, while the one towards Lanling Road is Da Bagong. The names associated with the brothers also distinguish two connected apartment buildings. A partition once kept the interiors separate. Neighbours on the same floor could not walk straight from one side to the other. During restoration the passages were linked for fire safety. That almost invisible change is a useful example of how a historic building adapts. You can read the layout from the pavement without entering guest corridors.",
    7,
  ),
  chapter(
    "residents",
    /住户|住.*什么人|住过|住着|住在里面|谁住|哪些人|职员|宿舍|商铺|几套|分隔|公寓.*布局|437|29套|residents?|tenants?|apartments?|lived|bank (?:employees|staff)|shops/i,
    "同一栋楼，为什么有 29、437 和 45 三个数字？",
    "Why do accounts mention 29, 437 and 45?",
    "把三个数字放回各自的年代，这栋楼的生活史就清楚了。最初设计图里的单位是“套”。这里有 29 套公寓，另有 5 套商铺和少量单间，早期居民中有银行和洋行的职员。岁月过去，居民为了日常生活分隔空间。等修缮团队进场清点，楼里已经隔出了 437 间房。设计人员要把后来搭出的隔墙与最初的格局分开，再结合居民的口述和现场痕迹复原套间关系。等到 2024 年酒店开门时，介绍里又出现了 45 间客房。公寓套数、现场清点的隔间、酒店出售的客房，分别记录了三段不同的生活，不能拿来直接相减。",
    "Each number counts something different. The initial plan had 29 apartments, five shop units and a few single rooms. Early residents included bank clerks and employees of foreign trading companies. Over time residents divided the interiors into smaller spaces. When the survey team arrived, it counted 437 rooms. Researchers compared physical traces with residents’ recollections to distinguish original walls from later partitions. When the hotel opened in 2024 it advertised 45 guest rooms. An apartment, a partitioned room and a hotel room are different units. The figures record three chapters of domestic life under one roof.",
    7,
    0,
    1,
  ),
  chapter(
    "shape",
    /三角|穹顶|风格|四层|立面|庭院|露台|拱券|尖顶|缠头|拱廊|古典|造型|建筑特|外观|architecture|triang|dome|facade|façade|courtyard|archway|style/i,
    "顺着三角形的街角，怎么读懂这栋楼？",
    "What should I look for at the triangular corner?",
    "先退到人行道内侧，找两排窗户向同一点收拢的地方。那是三角形平面在街景里最明显的线索。再把视线从红砖往上移，经过立柱、拱券和曲栏，最后停在尖角的上方。修缮报道特别提到三楼尖阁的厅室，轮廓有如一顶帽子，留下了“俄国缠头尖”这个生动的称呼。整座楼高四层，以砖和木材构成，报道将它归入近代古典复兴式建筑。沿街看见的是讲究对称的立面和连续的拱廊，里面却围出了两处庭院。把街角、长立面和内院合在一起想，才容易理解它为什么能同时有醒目的尖角和那么多间住宅。",
    "Stand back on the pavement and find the spot where two rows of windows seem to converge. It gives away the triangular plan. Follow the columns, arches and curved railings up to the projecting corner. A restoration account describes a hat-shaped room at the third-floor point and records a local nickname for it. The four-storey building combines brick and timber and is described as a classical revival design with Russian influences. The ordered façades and long arcades are only part of the picture. Two courtyards lie inside. Imagine the street corner, long elevations and courts together to see how that dramatic silhouette could accommodate so many homes.",
    7,
    0,
  ),
  chapter(
    "brick",
    /清水墙|红砖|外墙|墙厚|墙.*颜色|多少块砖|砖.*修|风化|砖.*颜色|brickwork|red bricks?|masonry|brick wall/i,
    "为什么修完的红砖依然深浅不一？",
    "Why are the restored bricks different shades?",
    "这面墙最有意思的地方，就在于它没有被刷成同一种红色。四层楼中有三层采用清水红砖，砖面本身就是完成后的外观。过去几次维修在砖上留下了粉刷层，工匠得逐层清掉，才能看见砖的实际状况。项目人员按约八千平方米的面积估算，墙上约有 56 万块砖，得一块块判断风化和破损程度。裂缝有时可以用注浆修补，颜色还要与周围的老砖协调。再从下往上看，墙体也并非处处一样厚。一层最厚处约 70 厘米，到了四层约 24 厘米。眼睛看见的是色差，藏在里面的还有结构的变化。",
    "The uneven colour is worth a closer look. On three of the four floors, the exposed brick is itself the finish. Earlier repairs left layers of paint, so workers first had to uncover the actual surface. The project team estimated roughly 560,000 bricks across about 8,000 square metres. Each needed inspection for weathering and damage. Some cracks could be treated by grouting, and repairs had to sit comfortably beside older brick. The walls change in section too. The thickest ground-floor masonry measured about 70 centimetres, compared with about 24 centimetres at the top. Colour is only the visible part of the story.",
    7,
    1,
  ),
  chapter(
    "craft",
    /木门|木窗|榫卯|工匠|匠人|修旧|木楼梯|手艺|传统工艺|木工|雕花|木构|wooden|carpenter|crafts|joinery|woodwork/i,
    "一扇门为什么用到了三扇旧门？",
    "How can three old doors make one?",
    "有一扇门特别适合解释工匠口中的“最小干预”。记者走进修缮现场时，看见一扇边框并不平整的老木门。现场负责人解释，它身上的构件来自三扇门。年头一长，有的门坏在框上，有的坏在门扇，剩下的部分却还有用。工匠把同类构件挑出来，照着旧样重新组合，尽量让可用的木头留在原来的建筑里。这样的做法要先辨认构件，再决定去留。榫卯和木器着色等老手艺也派上了用场。下次看到墙边的木作，不妨想一想，一件看似完整的物品，可能同时保存了几户人的生活痕迹。",
    "One door illustrates the idea of minimal intervention. A reporter noticed an uneven frame during restoration. The project representative explained that the finished door carried parts from three old ones. One had lost its frame, another its leaf, while sound pieces survived in both. Craftspeople selected compatible parts and put them together following the older pattern. That meant identifying and assessing the pieces before deciding what could stay. Traditional joinery and wood colouring were part of the work. A seemingly ordinary door can now be read as a small collection of surviving parts from several homes.",
    7,
  ),
  chapter(
    "hotel",
    /修缮|翻新|修复|改造|酒店.*开|酒店.*房|保护|文物|挂牌|遗产|重开|重新开|活化|改建|renovat|restor|protect|heritage|reopen|converted|conservation/i,
    "百年公寓是怎样住进现代酒店的？",
    "How did the old apartments become a hotel?",
    "这次改造有一条看得见的时间线。1993 年，巴公房子进入武汉首批一级优秀历史建筑之列。2021 年，它又被列为湖北省文物保护单位，修缮也在这一年启动。设计团队走访居民、查阅档案，再到现场核对，一面保住带有年代痕迹的门窗、木楼梯和雕花石膏线，一面安排今天住店离不开的设备。排水管从哪里走，空调和电梯装在哪里，这些看不到的决定得和修墙同时考虑。到 2024 年，巴公邸酒店迎来住客。今天走到楼下，可以试着找两类细节，一类告诉你房子有多老，另一类让人能在里面舒适地住上一晚。",
    "The house was recognised in Wuhan’s first group of top-tier historic buildings in 1993 and gained provincial protection in 2021. Restoration began that same year. The team compared archival material, the memories of residents and evidence found on site. Wood stairs and decorative plasterwork could survive only if the builders also worked out where the new drains, wiring, air conditioning and lifts would go. Those decisions had to be made while the walls were being repaired. The hotel welcomed guests in 2024. Look for two kinds of clues today, the ones that show the age of the house and the ones that make an overnight stay possible.",
    7,
    1,
  ),
  chapter(
    "street",
    /黎黄陂|夷玛|老街|街区|汉口.*变|街名|改名|地名|l[ií]huangpi|yima street|street name|historic street/i,
    "黎黄陂路以前叫什么，街区又经历了什么？",
    "What was Lihuangpi Road called before?",
    "把老地图和今天的路牌放在一起，先要对上一条曾叫“夷玛街”的路。武汉市政府介绍，这条街始建于 1900 年，早年有许多俄商在这里生活，1946 年正式定名为黎黄陂路。巴公房子落成时，街上用的还是旧名字。沿街走，留意那些原来用作住宅、今天却能进去看展览、读书或喝咖啡的空间。2023 年，黎黄陂路获评国家级旅游休闲街区。街区的变化也给看老房子提供了一个办法。看完一栋楼，再沿街找一处用途改变的空间，想一想，原来的街坊每天经过这里，和现在游客走过同一条路，会看见什么不同的景象？",
    "On an old map look for Yima Street. The road dates from 1900 and was once home to a community of Russian merchants. It formally became Lihuangpi Road in 1946, decades after Bagong House was completed. Notice how older buildings now open onto exhibition rooms, bookshops and cafés. In 2023 the area received national recognition as a tourism and leisure district. Try picking a second building after you leave the corner. Compare the way people enter it today with how a resident might have approached the same doorway a century ago.",
    0,
  ),
  chapter(
    "neighbour",
    /咸安坊|里分|石库门|隔壁街|相邻街区|xian.?an.?fang|shikumen|lane housing/i,
    "同样是老汉口，咸安坊和巴公房子有什么不同？",
    "How does Xian’an Fang compare with Bagong House?",
    "想给老汉口拍两张有区别的照片，可以把巴公房子和咸安坊放在一起看。巴公房子在 1910 年落成，从街角退开几步，能读出连成一片的公寓外墙和穹顶。咸安坊始建于 1915 年，是一组石库门建筑。换到这里，试着把视线放低一些，看一扇门和另一扇门如何沿着巷子排开。两地都在 2024 年迎来重新开放的阶段，修砖的办法却各有细节。巴公房子要清掉外层粉刷、检查砖面，咸安坊的修缮则包括把旧砖拆下、修好再放回去。一个适合看整栋楼如何立在街角，一个适合观察巷子如何把一户户人家连起来。",
    "For two different views of old Hankou, compare the skyline at Bagong House with doorways along the lanes at Xian’an Fang. The apartment building was finished in 1910. Work on the group of shikumen houses began in 1915. At one site the long walls meet under a dome, while at the other the rhythm comes from entrances along an alley. Both reopened in 2024. At Bagong House workers uncovered the face of old bricks under paint. At Xian’an Fang some bricks were taken out, repaired and put back. Look at the scale of a block first, then the scale of a household.",
    1,
    7,
  ),
  chapter(
    "clock",
    /江汉关|钟声|报时|钟楼|塔钟|海关|钟表|customs house|jianghan(?:guan| guan)|clock|chime|bell tower/i,
    "江汉关为什么装大钟，和巴公房子有何联系？",
    "Why did the Customs House need a clock?",
    "走到沿江大道和江汉路相接的地方，抬头就能找到江汉关大楼的钟楼。先把两件事分开，设关是为了对外贸易，今天熟悉的这幢楼则在 1924 年落成。市文旅局记载，塔钟在当年 1 月 18 日开始运行。海关办业务需要统一时间，这才是最初装钟的重要原因。后来，钟声也进入了武汉人的日常。整座楼高 45.85 米，主楼四层，钟楼五层。2012 年武汉海关迁出后，这里逐步转为展示城市近现代史的博物馆。把它和巴公房子放到一张地图上，银行职员住的公寓、茶叶离港时经过的贸易体系，就有了两处可以亲眼看到的坐标。",
    "Look up where Jianghan Road meets Yanjiang Avenue. The customs service grew out of overseas trade, while the familiar building was completed in 1924. The city’s culture and tourism bureau dates the start of the clock to 18 January that year. The customs office needed a common time for its own work. The sound later became part of daily life in Wuhan. The building reaches 45.85 metres, with a four-storey main block and a five-storey clock tower. Customs moved out in 2012 and the building later became a museum. Read it alongside Bagong House and you can connect the business of a trading port with the homes of the people who worked there.",
    8,
    9,
  ),
];

const nearby: Record<string, string[]> = {
  origin: [
    "port",
    "twins",
    "residents",
    "shape",
    "brick",
    "craft",
    "hotel",
    "street",
  ],
  port: ["seal", "origin", "residents", "clock"],
  seal: ["port", "origin", "clock"],
  twins: ["origin", "residents", "shape", "hotel"],
  residents: ["twins", "origin", "craft", "hotel"],
  shape: ["twins", "brick", "craft", "hotel"],
  brick: ["craft", "shape", "hotel"],
  craft: ["brick", "residents", "hotel"],
  hotel: ["residents", "brick", "craft", "twins"],
  street: ["origin", "twins", "neighbour", "clock"],
  neighbour: ["street", "brick", "shape"],
  clock: ["port", "seal", "origin"],
};
export const fullRead =
  /详细|长篇|展开|深入|多讲|多说|细说|讲透|来龙去脉|完整|长一点|具体讲|从头|越长|全史|前世今生|时间线|年表|in detail|long (?:version|story)|tell me more|full history|timeline|comprehensive/i;
export const concise =
  /一句|简短|简要|精简|简洁|缩短|短点|短一|brief|shorter|short version|one sentence|in short/i;
export const continueRead =
  /继续|还有吗|后来呢|接着|再讲|多讲|多说|展开|然后呢|详细点|长一点|tell me more|go on|what happened next|more details|keep going/i;
export function chapters(q: string, ids: string[], prev = "") {
  if (
    concise.test(q) ||
    /朋友圈|文案|写诗|写一|游玩|攻略|怎么逛|帮.*安排|翻译|caption|itinerary|translate|write a/i.test(
      q,
    )
  )
    return [];
  const primary = ids.find(
    (id) =>
      id.startsWith("read-") ||
      ["history", "architecture", "restore", "customs"].includes(id),
  );
  if (!primary) return [];
  const anchor = primary.startsWith("read-")
    ? primary.slice(5)
    : primary === "customs"
      ? "clock"
      : primary === "architecture"
        ? "shape"
        : primary === "restore"
          ? "hotel"
          : "origin";
  const matches = book.filter((ch) => ch.match.test(q)).map((ch) => ch.key);
  if (primary.startsWith("read-")) matches.unshift(anchor);
  const start = matches[0] ?? anchor;
  const order = fullRead.test(q)
    ? [...matches, start, ...book.map((c) => c.key)]
    : [...matches, start, ...(nearby[start] || [])];
  const omit =
    continueRead.test(q) && prev !== "" && !matches.length && !fullRead.test(q)
      ? start
      : "";
  return [...new Set(order)]
    .filter((x) => x !== omit)
    .map((k) => book.find((c) => c.key === k)!)
    .filter(Boolean);
}
