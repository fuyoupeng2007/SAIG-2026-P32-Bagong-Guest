import { shortWhere, localPlace, similarTopic } from "./near32.ts";
import { book, continueRead, fullRead } from "./stories32.ts";
export const groups = [
  ["全部", "All"],
  ["入住", "Stay"],
  ["设施", "Amenities"],
  ["周边", "Nearby"],
  ["交通", "Travel"],
  ["历史", "History"],
] as const;
export type Lang = 0 | 1;
type Pair = [string, string];
export type Entry = {
  id: string;
  group: number;
  title: Pair;
  answer: Pair;
  pattern: RegExp;
  refs: number[];
};
const item = (
  id: string,
  group: number,
  pattern: RegExp,
  zh: string,
  en: string,
  cn: string,
  us: string,
  ...refs: number[]
): Entry => ({ id, group, pattern, title: [zh, en], answer: [cn, us], refs });
export const guide = [
  item(
    "checkin",
    1,
    /入住|登记|拿.*钥匙|拿.*房卡|领.*房卡|开房|办.*手续|到得早|最早.*住|几点.*住|房间.*好|提前到|早到|才能住|能住进|check *in|(?:get|access|enter|have|use|pick up) (?:the |our |my |a )?(?:room|keys?)|arriv|room available|room ready|get (?:my|our) key|early access|drop.*bag/i,
    "几点可以入住？",
    "When can I check in?",
    "14:00 起在一楼前台办理入住。早到可先寄存行李，提前入住要看当天房态。",
    "Check-in starts at 2 pm at the ground-floor desk. If you arrive early, we can hold your bags while you wait. Early check-in depends on availability.",
  ),
  item(
    "checkout",
    1,
    /退房|还房|退了房|房间.*还|退掉房间|还.*房卡|退卡|几点.*离开|give back.*key|departure time|离店|退宿|departure day|keep (?:our|the|my) room|leave by|need to leave|have to leave|return (?:my |the )?key|延迟退|几点.*退|续住|check *out|stay (?:a bit )?longer|vacate|leave (?:my|the|our) room|extend my stay|latest.*leave/i,
    "退房能延迟吗？",
    "Can I check out late?",
    "请在中午 12:00 前退房并归还房卡。如需延迟，请在当天 10:00 前联系前台确认房态和费用。",
    "Please return your key by noon. For late check-out, ask the front desk before 10 am that day. They'll confirm availability and any extra charge.",
  ),
  item(
    "late",
    1,
    /晚到|夜里|凌晨|半夜|夜间入住|很晚|晚入住|深夜|midnight|late (?:arrival|check *in)|arriv.{0,16}late|after (?:10|11) ?pm|(?:1|2|3) ?am\b/i,
    "半夜到还能入住吗？",
    "What if I arrive after midnight?",
    "前台全天值守。若预计 22:00 后抵达，请提前联系前台确认保留房间，并核对预订日期。",
    "The desk is staffed around the clock. If you'll arrive after 10 pm, please contact the team in advance to confirm your booking date and hold the room.",
  ),
  item(
    "bags",
    1,
    /行李|寄存|存包|放包|箱子|背包|包裹寄存|寄放|存放包|backpack|rucksack|luggage|suitcase|baggage|\bbags?\b/i,
    "哪里可以寄存行李？",
    "Can I leave my bags here?",
    "入住前和退房后可在一楼前台免费寄存普通行李，当天 22:00 前凭牌取回。贵重物品请随身携带。",
    "We can hold bags free of charge at the ground-floor desk before check-in or after check-out. Keep valuables with you and bring your claim tag back by 10 pm the same day.",
  ),
  item(
    "reception",
    1,
    /前台在|前台几点|全天有人|晚上有人|前台.*(几点|有人|全天|24小时|在哪)|24.hour (?:desk|reception)|open (?:24|all night)|desk staffed|前台.*值班|前台.*开放|大厅在哪|front desk (?:hours|open)|reception (?:open|hours)|where.*(?:reception|front desk)/i,
    "前台在哪里？",
    "Where's the front desk?",
    "前台位于一楼大堂，全天值守。可点击“转前台”向本机演示台发出请求。",
    "The front desk is in the ground-floor lobby and is staffed 24 hours a day. Use “Contact desk” to reach the local demo desk.",
  ),
  item(
    "key",
    1,
    /room key|lost my key|房卡|进不了房|门打不开|钥匙丢|锁在|锁.*外面|locked (?:myself|ourselves) out|can.t get into my room|key ?card|locked out|lost (?:my )?key/i,
    "房卡丢了怎么办？",
    "I've lost my room key. What should I do?",
    "请到一楼前台办理原卡停用和补卡。核验在现场进行，请勿在这里发送个人资料。",
    "Visit the ground-floor desk to deactivate the missing key and request a replacement. The team will verify your booking in person.",
  ),
  item(
    "booking",
    1,
    /改订|取消|订房|预订|预定|房价|一晚多钱|多少钱一晚|取消订单|空房|押金|退款|改期|cancel|deposit|booking|refund|room rate|reservation|book a room|price per night/i,
    "如何改订或取消？",
    "Can I change my booking?",
    "请在原预订渠道查看房价、押金和取消条款。改期、退款或确认空房需要前台核查，本页不能操作订单。",
    "Check the rate, deposit and cancellation terms where you booked. The desk can help with date changes, availability or refunds. This page can't change your reservation.",
  ),
  item(
    "invoice",
    1,
    /发票|收据|开票|invoice|receipt/i,
    "可以开发票吗？",
    "Can I get a receipt?",
    "直接预订请在退房时向前台申请。通过平台付款的订单请先查看平台开票入口。",
    "For direct bookings, ask the desk for a receipt at check-out. If you paid through a travel site, check its receipt options first.",
  ),
  item(
    "breakfast",
    2,
    /早餐|早饭|早上.*吃|几点开餐|餐厅|早点|早餐券|break ?fast|morning meal|dining room|restaurant hours|buffet|morning buffet/i,
    "早餐几点，在哪里吃？",
    "When and where is breakfast?",
    "早餐每天 07:00–10:00 在一楼庭院餐厅供应。是否含早请查看订单。需要打包或有饮食要求，请提前问前台。",
    "Breakfast is served daily from 7 to 10 am in the courtyard restaurant on the ground floor. Check your booking to see if it's included. Ask ahead about takeaway or dietary needs.",
  ),
  item(
    "diet",
    2,
    /素食|吃素|过敏|清真|忌口|vegan|vegetarian|allerg|gluten|halal|dietary/i,
    "有素食选择吗？",
    "Are there vegetarian options?",
    "可请餐厅介绍当日素食。请直接与餐厅核对配料及共用厨具情况，本页无法保证无过敏原。",
    "Ask the restaurant team about today's vegetarian options. They can check ingredients and shared equipment with you. We can't guarantee an allergen-free meal here.",
  ),
  item(
    "wifi",
    2,
    /get online|network name|wifi|wi *fi|无线|上网|联网|网速|网络|网密|wifi密码|无线网|上不了网|密码在哪|internet|connect.*net/i,
    "Wi-Fi 怎么连？",
    "How do I get online?",
    "客房和大堂有免费 Wi-Fi，选择 Bagong-Guest，密码见房卡套内页。连不上可请前台协助。",
    "Wi-Fi is free in the rooms and lobby. Select Bagong-Guest and use the password inside your key sleeve. The desk can help if you can't connect.",
  ),
  item(
    "laundry",
    2,
    /洗衣|晒衣|晾衣|烘干|洗烘|衣服.*洗|dry.*clothes|launder|laundry|wash.*(?:clothes|shirt)|dryer|washing machine/i,
    "洗衣房几点开放？",
    "Where can I do laundry?",
    "二楼电梯旁有自助洗衣房，08:00–22:00 开放，可洗衣和烘干。使用前请查看设备旁的说明。",
    "The self-service laundry is next to the lift on the floor above the lobby. Washers and dryers are available from 8 am to 10 pm. Instructions are posted by the machines.",
  ),
  item(
    "access",
    2,
    /电梯|轮椅|无障碍|台阶|推车|lift\b|elevator|accessible|accessibility|step *free|wheelchair|stairs/i,
    "有无障碍通道吗？",
    "Is there step-free access?",
    "大堂有电梯。老建筑部分区域有台阶，请提前联系前台核实客房、入口及无台阶路线。",
    "There's a lift in the lobby, but parts of the historic building have steps. Ask the desk to check a step-free route to your room before you arrive.",
  ),
  item(
    "clean",
    2,
    /打扫|保洁|毛巾|清洁|客房服务|枕头|牙刷|被子|拖鞋|清扫|housekeeping|towel|pillow|toothbrush|blanket|clean my room|toiletries/i,
    "能加一条毛巾吗？",
    "Could I get fresh towels?",
    "日常清扫时段为 09:00–16:00。补毛巾、洗漱用品或约清扫时间，请点“转前台”并等候回复。",
    "Rooms are cleaned between 9 am and 4 pm. For fresh towels, toiletries or a different cleaning time, tap “Contact desk” and wait for a reply.",
  ),
  item(
    "repair",
    2,
    /设备有问题|设备故障|not working|isn.t working|doesn.t work|空调|热水|暖气|太冷|太热|不出水|不工作|没水|\bac\b|freezing|too cold|too hot|stopped working|漏水|坏了|维修|不制冷|air con|aircon|a\/c|hot water|broken|leak|heater/i,
    "房间设备有问题怎么办？",
    "Something in my room isn't working.",
    "请点“转前台”请求客房维修，或到大堂说明情况。请勿自行拆修设备。",
    "Tap “Contact desk” to request maintenance or speak to the team in the lobby. Please leave repairs to the staff.",
  ),
  item(
    "quiet",
    1,
    /噪音|太吵|安静|静音|夜间安静|noise|noisy|quiet|too loud/i,
    "晚上几点开始安静时段？",
    "What are the quiet hours?",
    "22:00 至次日 07:00 请放低音量。若有噪声影响休息，前台可协助协调。",
    "Quiet hours run from 10 pm to 7 am. If noise is keeping you awake, the front desk can help.",
  ),
  item(
    "smoke",
    1,
    /吸烟|抽烟|禁烟|smok|vaping/i,
    "房间能吸烟吗？",
    "Can I smoke in my room?",
    "客房和室内公共区域禁烟。室外指定位置请询问前台。",
    "Rooms and indoor public areas are smoke-free. Ask the desk where you can smoke outside.",
  ),
  item(
    "pet",
    1,
    /宠物|带狗|带猫|\bpets?\b|\bdog\b|\bcat\b/i,
    "可以带宠物吗？",
    "Can I bring a pet?",
    "普通宠物暂不能入住。携带辅助犬或有其他出行需求，请提前联系前台安排。",
    "Pets aren't accommodated under the sample house rules. If you're travelling with an assistance dog, contact the desk to arrange your arrival.",
  ),
  item(
    "lost",
    1,
    /遗失|丢失|落下|失物|遗落|lost and found|left .*behind|forgot my/i,
    "遗落物品怎么找？",
    "I left something behind. Can you help?",
    "请联系前台失物招领，现场说明物品特征与大致时间。请勿在这里输入个人资料。",
    "Ask the desk about lost property. Describe the item and when you last saw it in person. Please leave personal details out of this chat.",
  ),

  item(
    "walk",
    3,
    /周围|周边|散步|逛|附近|景点|景区|好玩|推荐路线|推荐去|打卡|江滩|步行街|江汉关|what (?:can|should|could) (?:we|i) (?:see|do|visit)|nearby|stroll|sightsee|attraction|walk around|riverfront|around here|neighbou?rhood/i,
    "附近适合去哪儿散步？",
    "What's worth seeing nearby?",
    "沿黎黄陂路看老建筑，转到洞庭街找巴公房子的三角转角。还有时间可去江汉关或粤汉码头。参观场馆前请核实开放安排。",
    "Stroll down Lihuangpi Road and turn onto Dongting Street for a view of Bagong House's distinctive corner. If you have time, continue to the old Customs House or Yuehan Wharf. Check opening hours before going inside.",
    3,
  ),
  item(
    "coffee",
    3,
    /咖啡|下午茶|喝茶|吃饭|美食|餐馆|小吃|吃的|吃什么|过早|热干面|coffee|café|cafe|afternoon tea|where (?:can|should) (?:we|i) eat|restaurants? nearby|local food|noodles/i,
    "附近能喝咖啡吗？",
    "Where can I take a coffee break?",
    "沿黎黄陂路可找咖啡馆，巴公房子也有下午茶。想吃本地风味可请前台推荐当日营业的热干面店。营业时间和座位请到店确认。",
    "Look for cafés along Lihuangpi Road, or try afternoon tea at Bagong House. For a local breakfast, ask the desk for a nearby spot serving hot dry noodles. Check hours and seating directly.",
    0,
    1,
  ),
  item(
    "photo",
    3,
    /拍照|拍到|摄影|取景|出片|机位|拍摄|照相|照片|photo|picture|camera/i,
    "在哪儿能拍到红砖转角？",
    "Where can I photograph the building?",
    "在黎黄陂路和洞庭街交会处可看到红砖转角和穹顶。请留在人行道上，避开车流与住客，不挡入口。",
    "The corner of Lihuangpi Road and Dongting Street gives you a view of the red brickwork and dome. Stay on the pavement and keep the entrance clear. Please respect guests' privacy.",
    1,
  ),
  item(
    "museum",
    3,
    /展览|博物馆|参观|万里茶道|museum|exhibition|tea (?:road|route)|visit inside/i,
    "这里有展览吗？",
    "Is there an exhibition here?",
    "楼内设有万里茶道展览馆，讲述汉口与茶叶贸易的联系。开放时间和入场安排请当天向前台核实。",
    "The Tea Road exhibition inside the building explores Hankou's role in the tea trade. Check with the desk for today's opening hours and admission arrangements.",
    0,
  ),
  item(
    "address",
    4,
    /地址|定位|在哪条街|位置|酒店在哪|巴公房子在哪|怎么导航|什么地方|酒店位置|具体在哪|address|where (?:is|are) (?:the hotel|bagong|you)|located|location|directions to (?:the hotel|bagong)/i,
    "巴公房子在哪里？",
    "Where is Bagong House?",
    "巴公房子在武汉市江岸区洞庭街 73 号，靠近黎黄陂路与洞庭街交会处。导航搜“巴公房子”或“武汉风貌巴公邸酒店”。",
    "Bagong House is at 73 Dongting Street, Jiang’an District, Wuhan, China, near the corner of Lihuangpi Road. Show your driver 巴公房子，武汉市江岸区洞庭街73号.",
    12,
    13,
    1,
  ),
  item(
    "customsPlace",
    4,
    /$a/,
    "江汉关大楼在哪儿？",
    "Where is the Customs House?",
    "江汉关大楼在武汉市沿江大道与江汉路交会处，导航可搜“江汉关博物馆”。",
    "The Customs House is at the junction of Yanjiang Avenue and Jianghan Road in Wuhan. Search for 江汉关博物馆 on your map.",
    8,
  ),
  item(
    "metro",
    4,
    /地铁|几号线|轨交|大智路|轨道|怎么来|怎么走|怎么去酒店|乘车|坐几路|交通|metro|subway|nearest station|public transport|how (?:can|do) (?:i|we) get (?:here|there)|how to get (?:here|there)/i,
    "坐地铁怎么到？",
    "Which metro stop should I use?",
    "乘 1 号线或 6 号线到大智路站，出站步行导航到“巴公房子”，目的地在黎黄陂路与洞庭街交会处。末班时间请查当天公告。",
    "Take Metro Line 1 or 6 to Dazhi Road (大智路). From there, use walking directions to 巴公房子 at Lihuangpi Road and Dongting Street. Check the day's timetable for the last train.",
    2,
    3,
  ),
  item(
    "airport",
    4,
    /机场|天河|飞机|航班|airport|flight|tianhe/i,
    "怎么去天河机场？",
    "How do I get to Tianhe Airport?",
    "可从大智路站乘 6 号线到江汉路站，换乘 2 号线前往天河机场。机场来店按相反方向换乘。请核对当日行车方向和末班车。",
    "From Dazhi Road, take Line 6 to Jianghan Road, then change to Line 2 for Tianhe Airport. Coming from the airport? Follow the route in reverse. Check service times before you leave.",
    2,
    6,
    4,
  ),
  item(
    "hankou",
    4,
    /汉口(?:火车)?站|hankou.*(?:station|train)|train.*hankou/i,
    "从汉口站怎么来？",
    "How do I get here from Hankou Station?",
    "可乘 2 号线到江汉路站，换乘 6 号线至大智路站，然后步行导航至巴公房子。请确认车票上是汉口站。",
    "From Hankou Railway Station, take Line 2 to Jianghan Road and change to Line 6 for Dazhi Road. Follow walking directions to 巴公房子 from there.",
    5,
    6,
    2,
  ),
  item(
    "rail",
    4,
    /from the station|武昌站|武汉站|火车站|高铁|铁路|train station|railway|wuhan station|wuchang station/i,
    "从火车站怎么来？",
    "How do I get here from the station?",
    "武汉站、汉口站和武昌站是不同车站。请按车票选择起点，地铁可将大智路站设为终点再步行。带大件行李可在车站指定区域打车到“巴公房子”。",
    "Wuhan, Hankou and Wuchang are different stations. Check your ticket before planning a metro route to Dazhi Road, then walk to Bagong House. With heavy bags, use the station's taxi rank and show the driver 巴公房子.",
    2,
  ),
  item(
    "taxi",
    4,
    /打车|叫车|网约车|出租车|上车点|下车|taxi|cab\b|ride.?hail|drop.?off|driver/i,
    "打车该告诉司机什么？",
    "What should I tell a taxi driver?",
    "给司机看“武汉市江岸区洞庭街73号，巴公房子”。如遇限行请在允许停车的位置下车，步行到入口。",
    "Show the driver “武汉市江岸区洞庭街73号，巴公房子”. If access is restricted, ask to be dropped at a permitted stop nearby and walk to the entrance.",
    3,
  ),
  item(
    "parking",
    4,
    /停车|车位|自驾|泊车|parking|park (?:the |my |our )?car|car park/i,
    "自驾有停车位吗？",
    "Is parking available?",
    "店内不保证车位。到店前请让前台核实附近公共停车场的入口、价格和剩余车位。",
    "Parking isn't guaranteed. Before driving over, ask the desk about nearby public car parks, current rates and availability.",
  ),
  item(
    "customs",
    5,
    /江汉关|海关大楼|江汉路钟楼|customs house|hankow customs|jianghan(?:guan| guan)/i,
    "江汉关大楼的钟声从何而来？",
    "What's the story of the Customs House clock?",
    "沿江大道与江汉路交会处的江汉关大楼落成于 1924 年。塔钟也在那年开始报时。这里现为江汉关博物馆，讲述武汉开埠以来的历史。",
    "The Customs House at the junction of Yanjiang Avenue and Jianghan Road was completed in 1924. Its tower clock began keeping time that year. The building now houses a museum about Wuhan's history as a trading port.",
    8,
    9,
  ),
  item(
    "history",
    5,
    /历史|故事|过去是|过去.*干嘛|原先|建了多久|什么年代|哪朝|原本|最早.*干|first built|former use|formerly|built by|来历|由来|始建|建成|建于|哪年|哪一年|多久了|多少年|谁建|谁修|谁盖|哪国人|巴公是谁|建造|建的|什么时候盖|who (?:put up|commissioned)|construction|constructed|how long has.*(?:house|building)|哪国|以前|当初|原来|前身|最初|茶商|巴诺夫|为什么叫|介绍.*巴公|history|historical|\bstory\b|old is|who (?:built|designed|owned)|built|original|used to be|first use|tell me about (?:bagong|the (?:house|building))|tea merchants?|named after|where did.*name|what was (?:it|this).*before/i,
    "谁建造了巴公房子？",
    "Who built Bagong House?",
    "1910 年，俄国茶商巴诺夫兄弟在汉口建起这座公寓，早期住户有银行和洋行职员。它见证了中俄万里茶道上的商贸往来，后来也曾用作银行职工宿舍。",
    "The Banov brothers, Russian tea merchants, built Bagong House in 1910 as apartments for bank and trading company staff. The building recalls Hankou's role in the tea trade between China and Russia. It later housed bank employees.",
    0,
    1,
  ),
  item(
    "architecture",
    5,
    /楼.*特点|房子.*特点|building distinctive|distinctive.*building|建筑风格|建筑特色|结构|几层|多少层|几楼高|how many (?:floors|storeys|stories)|建筑特点|建筑.*样式|俄式|俄国风格|russian (?:building|influence)|三角|红砖|穹顶|长什么|外观|什么风格|architecture|architectural|style|shape|triang|red brick|dome|design features/i,
    "这座楼有什么特点？",
    "What makes the building distinctive?",
    "这座四层砖木建筑呈三角形，带有俄式建筑特色。沿街可以看到红砖拱廊和穹顶塔楼，楼内还有两处庭院。",
    "Look for the domed tower and red-brick arches. The four-storey building has a triangular footprint and two inner courtyards.",
    0,
    3,
    7,
  ),
  item(
    "restore",
    5,
    /修缮|改造|修复|翻新|开业|现在.*用途|如今|现在叫什么|变成酒店|多少间|几间客房|restor|renovat|reopen|became a hotel|become a hotel|now used|today.*used|how many rooms|converted|turned into|opening date/i,
    "老公寓何时变成酒店？",
    "When did it become a hotel?",
    "2021 年老楼启动修缮，工匠逐块处理外墙红砖。2024 年以巴公邸酒店的形式重新开放，保留了木楼梯等旧建筑细节，设有 45 间客房。",
    "Restoration began in 2021. Craftspeople worked brick by brick on the façade. In 2024 the building reopened as a 45-room hotel, retaining details such as its wooden staircases.",
    1,
  ),
  ...book.map((c) =>
    item(
      "read-" + c.key,
      5,
      /$a/,
      c.title[0],
      c.title[1],
      c.body[0],
      c.body[1],
      ...c.refs,
    ),
  ),
  item(
    "parcel",
    2,
    /快递|外卖|包裹|food delivery|parcel|courier/i,
    "外卖和快递可以送到房间吗？",
    "Can I get a delivery to my room?",
    "演示规则建议在大堂约定取件，贵重物品请当面签收。需要代收、冷藏或送上楼，先请前台确认。",
    "Arrange pickup in the lobby and receive valuables in person. Check with the desk before requesting storage, refrigeration or room delivery.",
  ),
  item(
    "children",
    1,
    /婴儿床|加床|儿童用品|亲子房|extra bed|\bcot\b|crib\b/i,
    "能加床或借婴儿床吗？",
    "Can I request an extra bed or a cot?",
    "床型、房间空间和可借数量都要核对。可在转前台时选这项，先确认是否有合适的床、是否收费，再决定要不要调整房型。",
    "The desk needs to check room size, available beds and charges. Choose this topic to ask before changing your room type.",
  ),
  item(
    "rain",
    3,
    /下雨|雨天|雨伞|避雨|rainy|umbrella|raining/i,
    "下雨了，附近适合去哪儿？",
    "Where can I go on a rainy day?",
    "可先在巴公房子一带看红砖拱廊，再考虑茶道展览或江汉关博物馆。出发前请确认当天开放安排，借伞可问前台。这里不提供实时天气。",
    "Start with the brick arcades. Consider the tea exhibition or the Customs House museum after checking opening hours. Ask the desk about umbrellas. There is no live forecast here.",
    0,
    8,
  ),
  item(
    "photoPermit",
    3,
    /婚纱|商拍|航拍|无人机|三脚架|商业拍摄|drone|tripod|wedding photos|commercial shoot/i,
    "拍婚纱照或商拍需要预约吗？",
    "Can we arrange a professional photo shoot?",
    "街角日常拍照请让出通道，避开房客和室内私人区域。商拍、婚纱摄影、三脚架或航拍请先向场地管理方确认许可。此处无法代办。",
    "Keep entrances clear and respect guests’ privacy. Ask the venue about permission for commercial or wedding photography, tripods or drones before making plans.",
  ),
  item(
    "amenities",
    2,
    /健身房|游泳池|泳池|健身中心|gym\b|swimming pool|fitness centre|fitness center/i,
    "酒店有健身房吗？",
    "Is there a gym?",
    "演示须知未列出健身房或泳池。前台可以帮你确认附近的运动场所。",
    "The sample guide doesn't list a gym or a pool. The desk can help you find somewhere nearby to exercise.",
  ),
  item(
    "work",
    2,
    /打印|办公|会议室|自习|print (?:a|my|some)|printer|meeting room|work space|workspace/i,
    "可以打印资料吗？",
    "Can I print a document?",
    "一楼大堂设有临时办公桌。打印资料或预约会议室，请先向前台核实时间与费用。",
    "There are work tables in the ground-floor lobby. Ask the desk about availability and fees for printing or meeting rooms.",
  ),
  item(
    "power",
    2,
    /充电|插座|转换头|转换插头|电源|插头|charg(?:e my|ing|er)|plug adapter|power (?:socket|outlet)/i,
    "哪里可以充电？",
    "Where can I charge my phone?",
    "大堂办公桌旁有电源插座。需要充电线或转换插头时，请向前台确认是否有可借设备。",
    "There are power sockets by the work tables in the lobby. Ask the desk if there's a cable or travel adapter you can borrow.",
  ),
  item(
    "water",
    2,
    /饮用水|矿泉水|瓶装水|接水|喝水|drinking water|bottled water|refill my bottle/i,
    "在哪里可以接饮用水？",
    "Where can I refill my bottle?",
    "一楼大堂设有饮用水补给点。客房需要补充瓶装水可以联系前台。",
    "There's a water refill station in the ground-floor lobby. Ask the desk if you need more bottled water in your room.",
  ),
  item(
    "wake",
    1,
    /叫醒|叫早|morning call|wake.?up|wake me/i,
    "可以安排叫醒服务吗？",
    "Could I get a wake-up call?",
    "前台可受理叫醒请求。请当面确认具体日期和时间，本页不会自动设置闹钟。",
    "Please arrange a wake-up call at the front desk and confirm the date and time in person. This page won't set an alarm.",
  ),
  item(
    "greet",
    0,
    /^(你好|您好|嗨|在吗|hello|hi|hey|good (morning|evening)|早上好)[!！.。?？ ]*$/i,
    "你好",
    "Hello",
    "欢迎来到巴公房子。你可以问我几点入住、哪儿吃早饭，也可以听听这栋楼的故事。",
    "Welcome to Bagong House! Ask me about check-in, breakfast or the story of this building.",
  ),
  item(
    "staff",
    0,
    /人工|找人|找前台|联系前台|转前台|叫前台|真人|human|real person|talk to|speak to|contact.*desk|receptionist|staff member/i,
    "需要人工帮助",
    "I'd like to speak to someone",
    "点“转前台”发送匿名请求。这里连接本机演示台，真实住宿请直接联系酒店前台。",
    "Tap “Contact desk” to send an anonymous request to the local demo desk. For an actual stay, please contact the hotel directly.",
  ),
  item(
    "other",
    0,
    /$^/,
    "其他咨询",
    "Other requests",
    "手头的资料里没有可靠答案。可以换种说法，或点“转前台”请值班人员确认。",
    "I couldn't verify that in the guide. Try rephrasing your question or tap “Contact desk” to ask a member of staff.",
  ),
];
export const urls = [
  "https://www.wuhan.gov.cn/sy/kwh/202607/t20260706_2817301.shtml",
  "https://www.wuhan.gov.cn/sy/whyw/202606/t20260612_2776504.shtml",
  "https://www.wuhan.gov.cn/sy/whyw/202501/t20250131_2528060.shtml",
  "https://sw.wuhan.gov.cn/xwdt/gzdt/202407/t20240724_2432691.shtml",
  "https://www.wuhan.gov.cn/zwgk/xxgk/zdjsxm/ssqk/202011/t20201102_1489936.shtml",
  "https://gaj.wuhan.gov.cn/jmzx/jwdt/202603/t20260320_2742749.html",
  "https://fgw.wuhan.gov.cn/xwzx/mtgz/202001/t20200116_864867.shtml",
  "https://www.wuhan.gov.cn/sy/whyw/202205/t20220525_1976737.shtml",
  "https://www.wuhan.gov.cn/sy/kwh/202401/t20240122_2347703.shtml",
  "https://wlj.wuhan.gov.cn/zwgk_27/zwdt/xydt/202305/t20230518_2202491.shtml",
  "https://sw.wuhan.gov.cn/xwdt/mtbd/202209/t20220913_2039167.shtml",
  "https://sw.wuhan.gov.cn/xwdt/mtbd/202605/t20260522_2767551.shtml",
  "https://www.amap.com/place/B0FFK4IHIB",
  "https://www.amap.com/place/B0JU3C3BHI",
];
export const sourceNames: Pair[] = [
  ["武汉市政府 · 历史与庭院", "Wuhan City · History & courtyards"],
  ["武汉市政府 · 修缮与重开", "Wuhan City · Restoration"],
  ["武汉市政府 · 地铁出行", "Wuhan City · Metro guide"],
  ["武汉市商务局 · 街区漫步", "Wuhan Commerce · The neighbourhood"],
  ["武汉市政府 · 机场线", "Wuhan City · Airport line"],
  ["武汉市公安局 · 汉口站", "Wuhan City · Hankou Station"],
  ["武汉市发改委 · 江汉路换乘", "Wuhan City · Jianghan Road"],
  ["武汉市政府 · 建筑细节", "Wuhan City · Architecture"],
  ["武汉市政府 · 江汉关", "Wuhan City · Customs House"],
  ["武汉市文旅局 · 塔钟", "Wuhan Culture & Tourism · Tower clock"],
  ["武汉市商务局 · 东方茶港", "Wuhan Commerce · Tea port"],
  ["武汉市商务局 · 茶箱铅封", "Wuhan Commerce · Tea seals"],
  ["高德地图 · 巴公房子", "Map · Bagong House"],
  ["高德地图 · 酒店", "Map · Hotel"],
];

export function entry(id: string) {
  return guide.find((i) => i.id === id) ?? guide[guide.length - 1];
}
export function unsafe(raw: string) {
  const s = raw
    .normalize("NFKC")
    .replace(
      /\b(in|since|until|from|by|to|of) (1[89]\d{2}|20\d{2})\b/gi,
      " $2",
    );
  return /\d(?:[\s._-]*\d){4,}|[a-z]{1,4}[\s-]?\d{3,}[a-z0-9]*\b|护照|身份证|证件|通行证|军官证|签证号|passport|\bid\s*(?:number|card|no\b)|national id|identity document|[@＠]/i.test(
    s,
  );
}
export function detect(raw: string, lang: Lang): Lang {
  return /[\u3400-\u9fff]/.test(raw) ? 0 : /[a-z]{2,}/i.test(raw) ? 1 : lang;
}
export function respond(raw: string, prev = "") {
  if (unsafe(raw)) return [];
  const q = raw.normalize("NFKC").toLowerCase().replace(/[-‑–]/g, " ").trim();
  const exact = guide.find((e) =>
    e.title.some(
      (t) => t.normalize("NFKC").toLowerCase().replace(/[-‑–]/g, " ") === q,
    ),
  );
  if (exact) return [exact.id];
  if (shortWhere(q)) return [localPlace(prev, q)];
  if (
    /(?:江汉关|海关大楼|customs house|jianghanguan)/i.test(q) &&
    /在哪|怎么找|位置|地址|where|location|address/i.test(q)
  )
    return ["customsPlace"];
  const tags = new Set(
    guide.filter((e) => e.id !== "other" && e.pattern.test(q)).map((e) => e.id),
  );
  if (
    /check *in (?:and|&|\/) (?:check *)?out|入住.{0,4}退房|入住和离开/.test(q)
  )
    tags.add("checkout");
  if (
    /how old|when was it|who built it|这栋楼的过去|这幢楼的过去|哪年建|名字怎么来/.test(
      q,
    ) &&
    !tags.has("restore") &&
    !tags.has("architecture")
  )
    tags.add("history");
  if (/几点.*吃|几点有饭|bfast/.test(q)) tags.add("breakfast");
  if (
    /入住|arriv|check *in/.test(q) &&
    /(晚上|夜间|夜晚|晚点|11 pm|12 am)/.test(q)
  )
    tags.add("late");
  if (tags.has("customs") && !/巴公|bagong/.test(q)) {
    tags.delete("history");
    tags.delete("walk");
    tags.delete("architecture");
    tags.delete("museum");
  }
  if (tags.has("address") && tags.has("taxi")) tags.delete("address");
  if (tags.has("rail") || tags.has("hankou") || tags.has("airport"))
    tags.delete("checkin");
  if (
    tags.has("checkin") &&
    tags.has("checkout") &&
    /late check *out/.test(q) &&
    !q.includes("check in")
  )
    tags.delete("checkin");
  if (tags.has("breakfast") && !/check *in|入住/.test(q))
    tags.delete("checkin");
  if (
    tags.has("key") &&
    (tags.has("checkin") || tags.has("checkout")) &&
    !/丢|补办|找不到|不见|lost|missing/.test(q)
  )
    tags.delete("key");
  if (tags.has("key") || tags.has("repair") || tags.has("clean"))
    tags.delete("walk");
  if (tags.has("late") && !/airport|机场/.test(q)) tags.delete("airport");
  if (tags.has("bags") && /退了房|退房后|after check *out/.test(q))
    tags.delete("checkout");
  if (tags.has("late")) tags.delete("checkin");
  if (
    tags.has("bags") &&
    !/what time|几点|什么时候|延迟|how late|early check/.test(q)
  ) {
    tags.delete("checkin");
    tags.delete("checkout");
  }
  if (tags.has("airport") || tags.has("hankou") || tags.has("rail"))
    tags.delete("metro");
  if (tags.has("hankou")) tags.delete("rail");
  if (
    tags.has("photo") ||
    tags.has("coffee") ||
    tags.has("museum") ||
    tags.has("parking") ||
    tags.has("metro") ||
    tags.has("address")
  )
    tags.delete("walk");
  if (
    tags.has("architecture") &&
    tags.has("history") &&
    /history|历史/.test(q) &&
    !/architecture|建筑/.test(q)
  )
    tags.delete("architecture");
  if (tags.has("breakfast") || tags.has("diet")) tags.delete("coffee");
  if (tags.has("metro") && tags.has("address") && !/地址|address/.test(q))
    tags.delete("address");
  if (
    tags.has("bags") &&
    /带着|带.*到酒店|with (?:heavy|my|our)/.test(q) &&
    (tags.has("metro") || tags.has("taxi"))
  )
    tags.delete("bags");
  if (tags.has("reception")) tags.delete("staff");
  if (tags.has("restore") && !/谁|who|history|历史/.test(q))
    tags.delete("history");
  if (tags.has("greet") && tags.size > 1) tags.delete("greet");
  if (tags.has("staff") && tags.size > 1) tags.delete("staff");
  if (
    !tags.size &&
    prev &&
    /那.*(呢|里|吗)|在哪|几点|怎么去|免费|收费|周末|包含|含早|要钱|额外付|另付|加钱|带走|打包|多少钱|在几楼|位置呢|密码呢|how much|what about|where is it|what time|weekend|included|is it free|how late|when does|where exactly|is that free|take it away|takeaway|what floor|does that cost|is there a fee|extra charge/.test(
      q,
    )
  )
    tags.add(prev);
  const previousStory = entry(prev).group === 5;
  const topic = book.find((c) => c.match.test(q));
  const aboutHistory =
    /巴公房子|八公房子|八宫房子|巴宫房子|巴公邸|老汉口|这栋楼|bagong house|banov mansion/i.test(
      q,
    );
  if (
    previousStory &&
    (continueRead.test(q) || fullRead.test(q)) &&
    !topic &&
    !tags.size
  )
    tags.add(prev);
  const historical =
    /历史|典故|变迁|来历|故事|得名|以前|当年|从前|前世|今生|沿革|时间线|算起|茶道.*(起源|路线)|history|past|story|timeline/.test(
      q,
    );
  if (
    topic &&
    (!tags.size ||
      historical ||
      [...tags].some((k) => entry(k).group === 5) ||
      fullRead.test(q) ||
      /茶箱|铅封|大巴公|小巴公|茶厂|东方茶港|咸安坊|清水墙|木门|塔钟|报时|夷玛街|老街原名|^万里茶道[？?]?$|茶道.*(俄|运|茶)|tea trade|tea chest|tea port/i.test(
        q,
      )) &&
    !/地址|怎么走|怎么去|怎么坐|景点推荐|where is|directions|车站|拍照|如何到达/i.test(
      q,
    )
  ) {
    if (![...tags].some((k) => entry(k).group === 5))
      tags.add("read-" + topic.key);
  }
  if (
    !tags.size &&
    (aboutHistory || /汉口开埠|老建筑|武汉.*老房|万里茶道|汉口往事/.test(q))
  )
    tags.add("history");
  return tags.size ? [...tags].slice(0, 4) : [similarTopic(q) || "other"];
}

export type Ticket = {
  id: string;
  topics: string[];
  lang: Lang;
  state: "waiting" | "accepted" | "replied";
  reply: string;
  created: number;
};
// 回答追问时先给指定细节，沿用同一条来源。
export function detail(x: Entry, question: string, l: Lang, follow: boolean) {
  if (follow && shortWhere(question)) {
    if (x.id === "address")
      return l
        ? "73 Dongting Street, Jiang’an District, Wuhan. Look for the red-brick corner at Lihuangpi Road. Tap the hotel map below for the pin."
        : "武汉市江岸区洞庭街 73 号。到黎黄陂路口找红砖转角，可点下方的酒店地图定位。";
    if (x.id === "breakfast")
      return l
        ? "The courtyard restaurant is on the ground floor of the hotel."
        : "早餐在酒店一楼的庭院餐厅。";
    if (x.id === "laundry")
      return l
        ? "The laundry is next to the lift, one floor above the lobby."
        : "自助洗衣房在二楼电梯旁。";
  }
  if (
    follow ||
    /含早|早餐.*(带走|打包|算在)|is breakfast included|takeaway breakfast/i.test(
      question,
    )
  ) {
    const q = question.toLowerCase();
    if (x.id === "breakfast") {
      if (
        /include|free|fee|cost|extra|charge|含|算在|费用|钱|免费|收费/.test(q)
      )
        return [
          "是否含早取决于你的房价方案。请在订单里查看“含早餐”及人数，未列明时可转前台核实。",
          "It depends on your rate. Look for “breakfast included” and the number of guests on your booking. If it's unclear, the desk can check for you.",
        ][l];
      if (/周末|weekend|sunday|saturday/.test(q))
        return [
          "周末也一样，07:00–10:00 在一楼庭院餐厅供应。",
          "Weekend hours are the same, 7 to 10 am in the ground-floor courtyard restaurant.",
        ][l];
      if (/打包|带走|to go|takeaway|take it away/.test(q))
        return [
          "赶早班车的话，请前一晚向前台确认能否打包以及取餐时间。",
          "If you're leaving early, check with the desk the night before to see if a packed breakfast is available and when to collect it.",
        ][l];
    }
    if (x.id === "bags" && /钱|费|cost|free|fee/.test(q))
      return [
        "普通行李当天寄存免费。请留好凭牌，22:00 前来取。",
        "There's no charge for same-day storage. Keep your claim tag and collect your bags by 10 pm.",
      ][l];
    if (x.id === "checkout" && /钱|费|cost|free|fee/.test(q))
      return [
        "延迟退房没有统一报价。请在退房当天 10:00 前让前台确认费用。",
        "Late check-out fees vary. Ask the desk for a quote before 10 am on your departure day.",
      ][l];
    if (x.id === "wifi" && /密码|password/.test(q))
      return [
        "密码印在房卡套内页。找不到时请向大堂前台索取。",
        "Look inside your key sleeve for the password. If it's missing, ask at the desk.",
      ][l];
  }
  return x.answer[l];
}
