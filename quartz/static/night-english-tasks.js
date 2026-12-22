// 考研英语的练习：拆长难句、阅读、完形、新题型、翻译。文章和题目都是为练习写的，人物、地点和数字是虚构的，不是真题。
// 改动后跑一遍 node scripts/check-english.mjs。

// 长难句：每块 [文字, 成分]。s 主语 v 谓语 o 宾语或表语，这三种是主干；m 修饰；c 连接或句型框架
export const sentences = [
  { p: [["The report", "s"], ["published last week", "m"], ["warns", "v"], ["that many small towns are losing their only bank.", "o"]], zh: "上周发布的报告警告说，许多小镇正在失去当地唯一的银行。", tip: "published 前面没有 be，它不是谓语，是过去分词短语，修饰 report。" },
  { p: [["People", "s"], ["who sleep badly", "m"], ["often blame", "v"], ["their work,", "o"], ["when the real cause is the screen beside the bed.", "m"]], zh: "睡不好的人常常怪工作，而真正的原因是床边的屏幕。", tip: "who 引导的从句修饰 People，里面的 sleep 不是主句谓语。" },
  { p: [["The idea", "s"], ["that a city can be planned like a machine", "m"], ["has lost", "v"], ["much of its appeal.", "o"]], zh: "城市可以像机器一样规划，这种想法已经不再那么吸引人了。", tip: "that 后面句子完整，说的就是 idea 的内容：同位语从句。" },
  { p: [["To win back readers,", "m"], ["the newspaper", "s"], ["has cut", "v"], ["its price", "o"], ["and", "c"], ["hired", "v"], ["a dozen young reporters.", "o"]], zh: "为了赢回读者，这家报纸降了价，还雇了十几名年轻记者。", tip: "and 连着两个并列谓语：has cut 和 (has) hired。" },
  { p: [["What worries the farmers", "s"], ["is", "v"], ["not the price of seed but the weather,", "o"], ["which has become harder to predict.", "m"]], zh: "让农民担心的不是种子的价格，而是越来越难预测的天气。", tip: "What 引导的整个从句当主语，真正的谓语是 is。" },
  { p: [["The museum,", "s"], ["once the pride of the region,", "m"], ["now depends on", "v"], ["a handful of volunteers", "o"], ["to keep its doors open.", "m"]], zh: "这座博物馆曾是当地的骄傲，如今要靠几名志愿者才能维持开放。", tip: "两个逗号夹着的是插入的同位语，先跳过去。" },
  { p: [["It is", "c"], ["the teachers,", "s"], ["not the tablets,", "m"], ["that", "c"], ["make", "v"], ["the difference", "o"], ["in these classrooms.", "m"]], zh: "在这些课堂上，真正起作用的是老师，而不是平板电脑。", tip: "It is ... that 去掉后句子仍然完整，是强调句。" },
  { p: [["Only when the money ran out", "m"], ["did", "c"], ["the committee", "s"], ["ask", "v"], ["whether the bridge was needed at all.", "o"]], zh: "直到钱用完了，委员会才问起究竟需不需要这座桥。", tip: "Only 加状语放句首，主句部分倒装，did 只是帮忙的。" },
  { p: [["The more choices a shop offers,", "m"], ["the less sure", "o"], ["its customers", "s"], ["feel", "v"], ["about any of them.", "m"]], zh: "商店给的选择越多，顾客对其中任何一个就越没把握。", tip: "the more ..., the less ...：前半句是条件，后半句才是主句，表语 less sure 提前了。" },
  { p: [["Having spent years defending the policy,", "m"], ["the minister", "s"], ["could hardly admit", "v"], ["in public", "m"], ["that it had failed.", "o"]], zh: "这位部长多年来一直为这项政策辩护，很难当众承认它失败了。", tip: "admit 的宾语被 in public 隔开了，that 从句是 admit 的内容。" },
  { p: [["The law,", "s"], ["which was written long before anyone owned a smartphone,", "m"], ["says", "v"], ["nothing", "o"], ["about who controls the data", "m"], ["that our phones collect.", "m"]], zh: "这部法律制定时，离人们用上智能手机还早得很，它没有提到手机收集的数据由谁掌控。", tip: "三层修饰：which 修饰 law，about 修饰 nothing，that 修饰 data。" },
  { p: [["There is", "v"], ["little evidence", "s"], ["to support the claim", "m"], ["that children learn more", "m"], ["simply because they start school earlier.", "m"]], zh: "有人说孩子仅仅因为上学早就学得更多，但几乎没有证据支持这种说法。", tip: "There is 后面的 little evidence 是真正的主语；little 带否定的意思。" },
  { p: [["A company", "s"], ["that treats every complaint as an attack", "m"], ["will, sooner or later, find", "v"], ["that its customers have stopped complaining and started leaving.", "o"]], zh: "一家公司如果把每条投诉都当成攻击，迟早会发现顾客不再投诉，而是开始离开。", tip: "谓语 will find 中间插了 sooner or later；第一个 that 修饰 company，第二个 that 是 find 的宾语。" },
  { p: [["Nowhere", "m"], ["is", "v"], ["this gap", "s"], ["between what is promised and what is delivered", "m"], ["more visible", "o"], ["than in the cost of housing.", "m"]], zh: "承诺的和兑现的之间的这种差距，在住房成本上体现得最明显。", tip: "Nowhere 放句首引起倒装；“没有哪里比……更”等于“……最”。" },
]

// 阅读：a 是正确选项的序号（从 0 开始），at 是答案所在的段，why 按选项顺序写
export const readings = {
  one: {
    level: "第一篇：先练定位",
    text: [
      "For most of the last century, city planners treated parking much as they treated drainage: as a technical necessity that no one was expected to admire and no one dared to question. New shops and flats were required by law to provide a fixed number of spaces, and the number was usually set by copying the rules of the town next door. Few asked whether the spaces were actually used.",
      "That question is now being put, often by people with little interest in cars. When officials in one mid-sized city counted empty bays on an ordinary Tuesday, they found that two in five were vacant even at the busiest hour. What had been presented as a service to drivers turned out to be a cost shared by everyone, because the price of building a garage is quietly folded into rents, restaurant bills and the price of groceries.",
      "Critics of reform reply that empty space is a kind of insurance. A shop that loses its car park, they argue, loses its customers, and the elderly and the disabled, who often have no realistic alternative, lose most of all. The second worry deserves to be taken seriously; the first rests on shakier ground. Shopkeepers asked to guess how their customers travel tend to overstate the share who drive, perhaps because they themselves arrive by car, and because a driver who cannot park complains while a pedestrian who enjoys the walk says nothing.",
      "Abolishing the old rules does not abolish parking. It merely leaves the decision to those who must pay for it. The danger lies elsewhere. If drivers who can no longer find a private space simply circle the block in search of a free one on the street, neighbours will blame the reform rather than the fact that the street is free. Reform of this kind therefore works only when it comes as a pair: fewer compulsory spaces on private land, and a sensible price for the public kerb.",
      "None of this will thrill voters. Parking has always been the least glamorous corner of public policy, which is precisely why bad rules survived in it for so long. But a city is, among other things, a set of choices about what to do with a limited amount of ground. For decades one of those choices was made by default. It is no small thing to make it on purpose.",
    ],
    qs: [
      { q: "According to Paragraph 1, the old parking rules were", o: ["based on careful surveys of local demand.", "seldom tested against actual use.", "admired by planners as good design.", "opposed by neighbouring towns."], a: 1, at: 1, why: ["和原文相反：数字是照抄邻镇的，不是调查来的。", "对应最后一句 Few asked whether the spaces were actually used，seldom tested 是换一种说法。", "偷换：原文说没人指望谁去欣赏它（no one was expected to admire）。", "无中生有：邻镇只是被照抄，没有反对。"] },
      { q: "The count of empty bays is mentioned to show that", o: ["fewer residents now own cars.", "groceries cost less where garages are built.", "drivers dislike parking in garages.", "people who do not drive also pay for unused parking."], a: 3, at: 2, why: ["无中生有：空车位不等于车变少了，原文没说。", "和原文相反：建车库的成本被加进了菜价。", "无中生有：没有提到司机的喜好。", "对应 a cost shared by everyone，everyone 当然包括不开车的人。例子是为它后面的观点服务的。"] },
      { q: "The author believes that shopkeepers' estimates of how customers travel are", o: ["distorted by what they themselves see and hear.", "more reliable than official figures.", "intended to mislead the public.", "largely ignored by reformers."], a: 0, at: 3, why: ["对应 tend to overstate ... because they themselves arrive by car，还有只听得到司机抱怨。", "和原文相反：作者说这种担心 rests on shakier ground。", "过度推断：是不自觉地估错，不是有意骗人。", "无中生有。"] },
      { q: "By saying that reform works only when it \"comes as a pair\" (Paragraph 4), the author means that", o: ["two neighbouring cities should act together.", "drivers and residents should share the cost equally.", "ending required spaces must go with charging for street parking.", "private garages must be replaced by public ones."], a: 2, at: 4, why: ["望文生义：pair 指两项措施，不是两座城市。", "偷换：原文没有说平均分摊。", "冒号后面就是解释：fewer compulsory spaces，加上 a sensible price for the public kerb。", "无中生有。"] },
      { q: "Which of the following would be the best title for the text?", o: ["Why the Elderly Depend on Cars", "How Shopkeepers Misjudge Their Customers", "The End of Parking in the City", "Parking Rules: A Default Worth Questioning"], a: 3, at: 5, why: ["以偏概全：只是第 3 段的一个细节。", "以偏概全：也只在第 3 段。", "说过头了：原文明说取消旧规定并不等于取消停车。", "全文都在说一条没人质疑的旧规定，最后一段用 by default 和 on purpose 收尾。"] },
    ],
  },
  two: {
    level: "第二篇：接近考试的难度",
    text: [
      "Scientists like to say that a failed experiment teaches as much as a successful one. Their journals behave as though they believed nothing of the kind. A study that finds an effect is written up, reviewed and, with luck, reported in the press; a study that finds none is more often left in a drawer, where it misleads no one directly and everyone indirectly.",
      "The harm is easiest to see with a little arithmetic. Suppose that twenty teams, unknown to one another, test the same useless treatment, and that by the usual convention each has a one-in-twenty chance of being fooled by luck. On average, one team will report a success. If the other nineteen stay silent, a reader who searches the literature with perfect care will find a single, encouraging paper. Nobody has lied. The record is false all the same.",
      "The remedy most often proposed is to have researchers register their plans in advance, stating what they will measure and how, so that a silence can at least be noticed. A bolder version asks journals to accept or reject a paper on the strength of its question and method, before anyone knows the answer. Its supporters hold that this would free researchers from the temptation to torture their data until something confesses. Its opponents, many of them distinguished, fear that it would turn discovery into paperwork; some of the finest results, they point out, were stumbled upon by people who were looking for something else.",
      "The objection is less damaging than it sounds. Nothing in registration forbids a researcher to pursue a surprise. It requires only that a surprise be labelled as one, so that others know it has yet to be put to a test designed for it. What the scheme threatens is not luck but the habit of dressing luck up as foresight.",
      "Harder to answer is the question of who will do the dull work. Careers are built on novelty, and a young scientist who spends three years confirming that something does not work may have served the field well and his or her own prospects badly. Until those who hire and fund are prepared to count a careful \"no\" as an achievement, better rules will be obeyed in letter and evaded in spirit. The drawer, in other words, is not a flaw in the filing system. It is an accurate picture of what the profession rewards.",
    ],
    qs: [
      { q: "The author suggests in Paragraph 1 that journals", o: ["check failed studies more strictly than successful ones.", "publish too many reports written for the press.", "give little space to studies that find no effect.", "deliberately hide errors from their readers."], a: 2, at: 1, why: ["无中生有：没有比较审稿的宽严。", "偷换：press 只是说成功的研究可能上新闻。", "对应 a study that finds none is more often left in a drawer。none 指 no effect。", "过度推断：下一段明说 Nobody has lied。"] },
      { q: "The example of the twenty teams is used to show that", o: ["a misleading record can form without any dishonesty.", "most scientists make mistakes in arithmetic.", "useless treatments are tested too often.", "readers rarely search the literature with care."], a: 0, at: 2, why: ["对应最后两句：Nobody has lied. The record is false all the same.", "望文生义：arithmetic 是作者拿来说明道理的算术。", "偷换：例子的重点不是测了多少次。", "和原文相反：假设里的读者搜得 with perfect care。"] },
      { q: "Opponents of the \"bolder version\" are worried that it would", o: ["allow researchers to alter their data.", "leave less room for unexpected discoveries.", "reduce the number of distinguished scientists.", "make journals too expensive to run."], a: 1, at: 3, why: ["张冠李戴：改数据的诱惑是支持者提到的，他们认为新办法能去掉它。", "对应 turn discovery into paperwork，以及最好的成果常是 stumbled upon（偶然碰上）。", "偷换：distinguished 说的是反对者自己。", "无中生有。"] },
      { q: "\"Dressing luck up as foresight\" (Paragraph 4) most probably means", o: ["planning an experiment too carefully.", "relying on luck instead of evidence.", "refusing to share a lucky result.", "presenting a chance finding as if it had been predicted."], a: 3, at: 4, why: ["和原文相反：作者支持提前计划。", "偷换：问题不在靠运气，而在把运气说成预见。", "无中生有。", "dress up 是打扮，foresight 是预见；前一句要求把意外的发现标明是意外，正好反过来说。"] },
      { q: "Which of the following would the author most probably agree with?", o: ["The drawer problem will be solved by better filing.", "Registration should be made voluntary for young scientists.", "New rules will achieve little unless careers also reward negative results.", "Confirming that something does not work is a waste of time."], a: 2, at: 5, why: ["和原文相反：not a flaw in the filing system。", "无中生有。", "对应 Until those who hire and fund are prepared to count a careful \"no\" as an achievement, better rules will be ... evaded in spirit。", "和原文相反：作者说这样做 served the field well。"] },
    ],
  },
}

// 完形：正文里 {n} 是第 n 空；每空 [正确, 另外三个], 解释
export const cloze = {
  text: [
    "Few people would describe boredom as a gift. We treat it as a gap to be {1}, and modern life supplies the filling with remarkable {2}. A phone will turn any empty minute {3} something to look at. {4} a growing number of psychologists suspect that something is lost when every pause is {5} so quickly.",
    "Boredom, they argue, is best {6} as a signal. Just as hunger tells us that the body {7} food, boredom tells us that what we are doing has {8} to hold our attention. The feeling is unpleasant {9} a reason: it pushes us to look for something better. If we {10} the signal the moment it sounds, we may never ask what it was {11} to.",
    "There is a second {12}. When the mind is not {13} with a task, it does not simply switch {14}. It wanders, and in wandering it joins ideas that rarely {15} during working hours. Many people {16} that their best thoughts arrive in the shower or on a slow train, places where there is {17} to do.",
    "This is not an argument for {18} in itself. A dull job or a dull lesson remains a poor use of anyone's time. The point is {19} that small, harmless doses of boredom are worth keeping. The next time a queue moves slowly, it may pay to leave the phone in your pocket and see where your thoughts {20}.",
  ],
  // o 里第一个是正确选项，页面上会打乱
  q: [
    [["filled", "measured", "shared", "widened"], "gap 和后面的 filling 提示要“填上”。"],
    [["ease", "delay", "cost", "doubt"], "手机随手就能填满空闲，所以是 with ease，轻而易举。"],
    [["into", "from", "over", "against"], "固定搭配 turn A into B：把 A 变成 B。"],
    [["Yet", "Therefore", "Moreover", "Similarly"], "前面说填得很容易，后面说会失去东西，意思转折。"],
    [["removed", "required", "repeated", "reported"], "停顿被很快去掉，才会“失去”什么。"],
    [["understood", "forgotten", "avoided", "hidden"], "be best understood as：最好理解为。后文在解释它是什么。"],
    [["lacks", "stores", "wastes", "rejects"], "饥饿说明身体缺食物，常识加 Just as 的类比。"],
    [["ceased", "begun", "managed", "promised"], "无聊说明这件事不再吸引我们：cease to do，不再。"],
    [["for", "without", "beyond", "under"], "for a reason：是有原因的。冒号后面就是原因。"],
    [["silence", "expect", "repeat", "record"], "信号一响就把它关掉，才会“never ask”。"],
    [["pointing", "adding", "returning", "belonging"], "point to：指向。信号指向某个问题。"],
    [["benefit", "danger", "excuse", "mistake"], "上一段讲了无聊的一个好处，second 接着讲第二个好处。"],
    [["occupied", "equipped", "compared", "combined"], "be occupied with：忙于。"],
    [["off", "on", "over", "up"], "switch off：关掉，停下来。后面说它会漫游，说明没有停。"],
    [["meet", "fail", "age", "count"], "joins ideas：把平时碰不到一起的想法连起来。"],
    [["report", "deny", "forbid", "regret"], "后面是他们说的亲身经历，用 report。"],
    [["little", "much", "nobody", "enough"], "淋浴、慢车上没什么事可做，才会无聊。"],
    [["dullness", "honesty", "progress", "comfort"], "后一句马上说 a dull job，是同一个词的变形。"],
    [["rather", "otherwise", "hardly", "seldom"], "前面说“不是在为无聊辩护”，这里说“其实是”：the point is rather that。"],
    [["lead", "cost", "owe", "last"], "see where your thoughts lead：看看思绪把你带到哪里。"],
  ],
}

// 新题型：gaps 是每个空的正确选项；text 里 {n} 是空，[X] 是已经给出的段
export const matches = {
  order: {
    ask: "把七段排成一篇文章。C 和 F 的位置已经给出。",
    flow: ["{41}", "{42}", "[C]", "{43}", "{44}", "[F]", "{45}"],
    options: {
      A: "A sound roof, however, does not fill a hall. On the opening night forty people came; on the following Tuesday there were six. The lenders began to ask, politely, when they might see their money again.",
      B: "What did surprise people was the letter that appeared in the local paper a week later. Its author, a retired teacher named Ellen Marsh, did not ask the council to rescue the building. She asked two hundred residents to lend her fifty pounds each.",
      C: "Within a month she had found them. The ten thousand pounds, together with a great deal of unpaid labour, was enough to mend the roof and repair the worst of the seats.",
      D: "Three years on, every one of those loans has been repaid, and two neighbouring towns have written to ask how it was done. Marsh tells them all the same thing: the films, she says, were never really the point.",
      E: "When the only cinema in Harwick closed, hardly anyone was surprised. Its seats were worn, its roof leaked, and most of its former customers had long since found it easier to watch films at home.",
      F: "So the programme changed. Monday mornings were given to parents with babies, and Thursday afternoons to pensioners, who got tea with their film and stayed an hour afterwards to argue about it.",
      G: "Marsh's answer was to stop thinking of the place as a cinema. If people could watch a film anywhere, she reasoned, the building had to offer something they could not get on a sofa, and that was company.",
    },
    gaps: { 41: ["E", "When 开头交代背景，人名地名第一次出现，不依赖前文。"], 42: ["B", "What did surprise people 接着上一段的 hardly anyone was surprised；后面 C 的 found them 指这里的 two hundred residents。"], 43: ["A", "A sound roof, however 接 C 里的 mend the roof，however 引出新的麻烦。"], 44: ["G", "Marsh's answer 回应 A 里的问题；后面 F 的 So 是这个想法的结果。"], 45: ["D", "Three years on 是时间上的最后；those loans 指前面借的钱。"] },
  },
  seven: {
    ask: "从 A 到 G 里选五句填进 41 到 45，有两句用不上。",
    text: [
      "Most offices own a room designed for meetings, and most people who use it would rather be somewhere else. {41} The idea is simple: two or three colleagues who need to talk do so on foot.",
      "The first advantage is one of manner. Across a table, people face each other, and a difference of opinion can easily feel like a contest. {42} Disagreement becomes easier to voice when nobody has to hold anybody's eye.",
      "Walking also sets a natural limit. {43} When the loop is finished, so is the conversation, and nobody has to be the one who looks at the clock.",
      "The method has its limits, of course. {44} A discussion that turns on a spreadsheet, or one that needs eight people, belongs indoors. A colleague who finds walking painful should never be made to feel that a seat is a second-best choice.",
      "None of this calls for a policy or a budget. {45} If it goes badly, all that has been lost is half an hour, and everyone has had some air.",
    ],
    options: {
      A: "A route of two kilometres takes about twenty-five minutes at an easy pace.",
      B: "Companies that sell office chairs have been quick to object.",
      C: "On a path, side by side, they look in the same direction, and the talk tends to soften.",
      D: "The simplest way to start is to move one short meeting this week outside.",
      E: "Office meetings, after all, have grown longer every year.",
      F: "A growing number of them have begun to hold some of their meetings outdoors instead.",
      G: "It does not suit every kind of talk.",
    },
    gaps: { 41: ["F", "them 指前一句的 people；outdoors instead 接 somewhere else，后面的 The idea 就是指这件事。"], 42: ["C", "side by side 和前面的 face each other 相对；they 指 people。"], 43: ["A", "natural limit 要有一个具体的长度，后面 the loop 指这条路线。"], 44: ["G", "It 指 The method；后面两个例子都是不适合边走边谈的情况。"], 45: ["D", "不需要政策和预算，所以可以直接开始；后面 it 指这次试验。"] },
  },
  heads: {
    ask: "给 41 到 45 段各选一个小标题，有两个用不上。",
    text: [
      "{41} Do not wait until you have finished the book. Impressions fade within days, and what you remember at the end is usually the end. Stop after each chapter, close the cover, and put down two or three lines while the argument is still warm.",
      "{42} It is tempting to copy out every sentence you admire. Pages filled this way look impressive and teach you little, since the hand can move while the mind rests. Put the idea into your own words first; if you cannot, you have found the paragraph you need to read again.",
      "{43} A journal that records only agreement is a dull companion. When a claim strikes you as wrong, say so, and say why. Months later these quarrels will be the liveliest pages, and now and then you will discover that the author was right after all.",
      "{44} Some readers rule coloured columns and design elaborate symbols, then give up by the second week. A plain notebook and a date are enough. The system you will still be using in a year is worth more than the one that looks best today.",
      "{45} Notes that are never opened again are only a slower way of forgetting. Set aside a quiet hour each month to look through what you have written. Connections between one book and another seldom show themselves at the time; they appear on the second look.",
    ],
    options: { A: "Return to what you wrote", B: "Argue with the author", C: "Share your notes with friends", D: "Write while the memory is fresh", E: "Keep the method simple", F: "Restate instead of copying", G: "Choose books slightly above your level" },
    gaps: { 41: ["D", "while the argument is still warm 就是 fresh。"], 42: ["F", "Put the idea into your own words 就是 restate，copy 是反面。"], 43: ["B", "say so, and say why 和 quarrels 对应 argue。"], 44: ["E", "A plain notebook and a date are enough 对应 simple，前面花哨的做法是反例。"], 45: ["A", "look through what you have written、the second look 对应 return。"] },
  },
}

// 翻译：每句 4 个得分点，各 0.5 分（得分点是我们为练习划的，不是官方细则）
export const translations = [
  { en: "What we call common sense is often no more than a set of conclusions reached by earlier generations, the reasons for which have long been forgotten.", cut: ["What we call common sense", "is often no more than", "a set of conclusions", "reached by earlier generations,", "the reasons for which", "have long been forgotten."], zh: "我们所说的常识，往往不过是前几代人得出的一套结论，而得出这些结论的理由早已被人遗忘。", pts: ["What 从句译成“我们所说的常识”", "no more than 译成“不过是”", "reached by 放到“结论”前面", "the reasons for which 点明是“这些结论的理由”"] },
  { en: "It is not that people dislike being corrected, but that they dislike being corrected in front of those whose respect they hope to win.", cut: ["It is not that", "people dislike being corrected,", "but that", "they dislike being corrected", "in front of those", "whose respect they hope to win."], zh: "人们并不是不喜欢被人纠正，而是不喜欢当着自己希望赢得其尊重的人的面被纠正。", pts: ["not that ... but that 译成“并不是……而是”", "being corrected 译出被动", "in front of 译成“当着……的面”", "whose 从句放到“人”前面"] },
  { en: "So closely is language bound up with thought that a person who learns a second tongue may be said to have acquired a second way of seeing the world.", cut: ["So closely", "is language bound up with thought", "that a person", "who learns a second tongue", "may be said to have acquired", "a second way of seeing the world."], zh: "语言与思想的联系如此紧密，以至于可以说，一个人学会了第二种语言，也就获得了看待世界的第二种方式。", pts: ["看出倒装，So ... that 译成“如此……以至于”", "be bound up with 译成“与……联系紧密”", "tongue 译成“语言”，不是“舌头”", "may be said to 译成“可以说”"] },
  { en: "Had the results been published earlier, the debate might have taken a different course, there being at that time few specialists willing to question them.", cut: ["Had the results been published earlier,", "the debate might have taken", "a different course,", "there being at that time", "few specialists", "willing to question them."], zh: "如果这些结果早些发表，这场争论的走向也许会有所不同，因为当时很少有专家愿意质疑它们。", pts: ["Had 开头是省略 if 的虚拟，译成“如果”", "course 译成“走向”，不是“课程”", "there being 译出原因关系", "few 带否定：很少有"] },
  { en: "The value of a theory lies less in the number of facts it can explain than in the number of new questions it leads us to ask.", cut: ["The value of a theory", "lies less in", "the number of facts", "it can explain", "than in the number of new questions", "it leads us to ask."], zh: "一个理论的价值，与其说在于它能解释多少事实，不如说在于它能引导我们提出多少新问题。", pts: ["less ... than 译成“与其说……不如说”", "lie in 译成“在于”", "it can explain 是省了 that 的定语从句", "lead us to ask 译成“引导我们提出”"] },
]

// 分项：题型、满分、每题分、2021 年全国平均分、80 分方案、做法
export const sections = [
  ["完形填空", 10, 0.5, 5.28, 7], ["阅读 A", 40, 2, 18.52, 34], ["新题型", 10, 2, 3.96, 8], ["翻译", 10, 0.5, 3.47, 7], ["小作文", 10, 1, 5.67, 8], ["大作文", 20, 1, 10.16, 16],
]
// 四个阶段：名字、大约要多少小时（估算）、过关标准
export const stages = [
  ["打地基", 120, ["词汇摸底认识 85% 以上", "14 句拆句，至少 12 句一次找对主干", "熟词生义和话题词卡片过完两遍"]],
  ["精读真题", 150, ["2010 到 2018 年的 36 篇阅读精读完", "最近 8 篇平均每 4 篇错 6 题以内", "每道错题都写得出错因"]],
  ["限时和专项", 120, ["2019 到 2023 年限时做，阅读每 4 篇错 4 题以内", "新题型连续三次错 1 题以内", "翻译自评稳定在 6 分以上", "大小作文各写 8 篇，至少一半找人改过"]],
  ["整卷模考", 60, ["2024 到 2027 年四套，整 3 小时做完", "两套估分到 80，或者四套平均到 78", "考前一周只看错题和自己的作文"]],
]
