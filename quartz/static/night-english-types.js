// 考研英语「阅读题型」「新题型」的分步带做和小练习。walks 和 night-english-walks.js 同一种写法，readings 和 night-english-tasks.js 同一种写法（at 写 0 表示要看全文）。
// sorts：看题干认题型、看选项认错法。t 是几个选项，q 是 [题面, 正确的序号, 为什么]。
// 文章、句子和数字都是为讲解写的，不是真题。改动后跑一遍 node scripts/check-english.mjs。
export const typeWalks = {
  detail: {
    text: [
      "Until 2015 the coastal town of Merrow threw away almost nothing it caught. That was not a matter of principle. Boats were small, the season was short, and a fisherman who came home with an unfamiliar species sold it to his neighbours or ate it himself.",
      "The change came with the new harbour road. Once lorries could reach the quay within an hour, supermarkets in the city began to buy directly, but only three kinds of fish and only at a standard size. Everything else, though perfectly edible, lost its market overnight. By 2019 roughly a third of each catch was going back into the sea, and it was this figure, rather than any fall in fish numbers, that persuaded the town council to act.",
    ],
    steps: [
      { t: "看题干，划关键词", say: "题干是：According to Paragraph 2, the town council was moved to act by ...\n\n关键词要挑**文章里好找、别处不会到处出现**的。", ask: { q: "拿哪几个词回原文找最快？", o: ["Paragraph 2 和 According to", "town council 和 act", "moved"], a: 1, why: ["这只告诉你在哪一段，段里还有四句话。", "机构名、人名、数字、特别的动作最好找。", "文章里多半换了说法，这里就换成了 persuaded。"] } },
      { t: "回原文，找到那一句", p: [2], say: "在第 2 段里扫 town council。先别看选项。", ask: { q: "答案在哪一句？", o: ["Once lorries could reach the quay ...", "Everything else, though perfectly edible ...", "By 2019 roughly a third of each catch ..."], a: 2, why: ["讲的是超市怎么开始来买。", "讲的是别的鱼卖不掉了，是背景。", "town council 和 act 都在这一句。"] } },
      { t: "读懂这一句", p: [2], hi: ["it was this figure, rather than any fall in fish numbers, that persuaded the town council to act"], say: "两个地方要看清：\n1. it was ... that 是强调句，强调的就是答案。\n2. **rather than 后面的是被否定的**，出题人最爱拿它做错误选项。", ask: { q: "this figure 指什么？", o: ["鱼的数量下降了多少", "每次捕到的鱼约有三分之一被扔回海里", "超市只收三种鱼"], a: 1, why: ["这是 rather than 后面的，正好被否定。", "figure 指前面刚出现的数字：roughly a third of each catch。", "three 也是数字，但不是紧挨着的那个，也不会“说服”谁。"] } },
      { t: "比选项", p: [2], hi: ["roughly a third of each catch was going back into the sea"], say: "心里已经有答案了：**扔掉的鱼太多**。现在去选项里找换了说法的它。", ask: { q: "According to Paragraph 2, the town council was moved to act by", o: ["a decline in the number of fish.", "the building of the harbour road.", "the amount of good fish being wasted.", "complaints from city supermarkets."], a: 2, why: ["说反了：rather than any fall in fish numbers。", "张冠李戴：路是变化的起因，不是让镇议会行动的原因。", "a third going back into the sea 加 perfectly edible，合起来就是好鱼被浪费。", "无中生有：超市没有抱怨。"] } },
      { t: "再做一题：小心否定句", p: [1], hi: ["That was not a matter of principle."], say: "题干问 because，去找原因。第一句后面紧跟着一个 not：先说**不是**什么原因，再说是什么。", ask: { q: "Before 2015 little fish was wasted in Merrow because", o: ["unusual catches were sold locally or eaten.", "the town believed strongly in saving resources.", "the boats caught only popular species.", "the council had strict rules."], a: 0, why: ["对应 sold it to his neighbours or ate it himself。", "说反了：not a matter of principle。", "说反了：他们会捕到 an unfamiliar species。", "无中生有：规定是后来的事，这一段没提。"] } },
    ],
  },

  infer: {
    text: [
      "The ferry to Skarrow Island used to carry the mail, the groceries and, twice a term, the school inspector. Since the bridge opened last spring it has carried mostly visitors with cameras, who want to see the old crossing before it stops.",
      "The company insists that no decision has been taken. It has, however, stopped training new crew, and the boat's safety certificate, which is renewed every five years, runs out next March. Nobody has yet asked for the inspection to be booked.",
    ],
    steps: [
      { t: "认出是推断题", say: "题干是：It can be inferred from Paragraph 2 that the ferry service ...\n\n看到 infer、imply、suggest、learn from，就知道是推断题。", ask: { q: "这类题和细节题差在哪里？", o: ["答案可以靠常识想出来", "答案不会原话写出来，但每一步都有原文撑着", "答案在文章外面"], a: 1, why: ["常识只能帮你怀疑一个选项，不能帮你选它。", "原文给了事实，你把它们放在一起，多走一小步。", "选项里的每一点都要能指回原文。"] } },
      { t: "找事实，不找结论", p: [2], hi: ["stopped training new crew", "Nobody has yet asked for the inspection to be booked."], say: "公司嘴上说没决定，however 后面给了三件事：不再培训船员、证书明年三月到期、没人去约检查。", ask: { q: "这三件事放在一起，说明了什么？", o: ["公司不打算长期开下去", "公司正在换新船", "检查太贵"], a: 0, why: ["要长期开，就得有人、有证书。两样都没在准备。", "没有任何一句提到新船。", "价格一个字没说。"] } },
      { t: "量一量，走了几步", p: [2], hi: ["insists that no decision has been taken"], say: "推断最怕**走过头**。原文说到“没在准备”，你最多说到“可能开不久了”。", ask: { q: "哪一种说法走过头了？", o: ["轮渡也许开不了多久。", "轮渡明年三月一定停航。", "公司没有为以后做准备。"], a: 1, why: ["有“也许”，和证据一样轻。", "三月只是证书到期的时间，还可以去续。“一定”没有依据。", "这是把两件事概括了一下，没有走远。"] } },
      { t: "比选项", p: [2], say: "正确选项常带 may、likely、some、not always 这样**留余地**的词。带 certainly、all、never 的先打个问号，再回原文核对。", ask: { q: "It can be inferred from Paragraph 2 that the ferry service", o: ["will certainly close next March.", "has lost its crew because of low pay.", "will be replaced by a bridge.", "may not continue for much longer."], a: 3, why: ["走过头：certainly 没有依据。", "无中生有：没提工资，也没说船员走了，只是不再培训新的。", "张冠李戴：桥去年春天就开通了。", "不培训、不约检查，合起来就是这个意思，语气也一样轻。"] } },
      { t: "再做一题：从对比里推", p: [1], hi: ["used to carry the mail, the groceries", "it has carried mostly visitors with cameras"], say: "used to 和 Since the bridge opened 是一对**今昔对比**。问以前，就看 used to 那半句说明了什么。", ask: { q: "Paragraph 1 implies that before the bridge opened, the ferry was", o: ["part of everyday life on the island.", "popular with photographers.", "used mainly by schoolchildren.", "the cheapest way to travel."], a: 0, why: ["邮件、日用品、学校督导都靠它，就是日常生活的一部分。", "张冠李戴：带相机的是桥通以后的游客。", "偷换：来的是 the school inspector，一学期两次。", "无中生有：没有比较票价。"] } },
    ],
  },

  main: {
    text: [
      "Ask a hospital how it could save money and the answers are usually large: fewer beds, cheaper drugs, a new computer system. Hardly anyone mentions the signs on the wall.",
      "Yet a visitor who cannot find the eye clinic stops a nurse, and a nurse who is stopped twenty times a shift loses the better part of an hour. Patients who get lost arrive late, and a late patient delays everyone behind them.",
      "One hospital that redrew its maps and painted a coloured line to each department found that missed appointments fell within weeks. The paint cost less than a single day of the delays it prevented.",
      "Big reforms will always attract attention. But an institution that wants to run well might begin by walking its own corridors as a stranger would.",
    ],
    steps: [
      { t: "先做别的题，主旨题放最后", say: "题干是：The best title for the text is ...\n\n别的题做完，文章差不多读了两遍，这时候做主旨题最省时间。\n\n办法是**每段写一句话，再连成一句**。" },
      { t: "第 1 段：找话题", p: [1], hi: ["Hardly anyone mentions the signs on the wall."], say: "首段常先说大家怎么想，再说大家漏了什么。漏掉的那个，就是全文要讲的。", ask: { q: "这一段落到哪里？", o: ["医院的床位太多", "没人想到墙上的指示牌", "电脑系统该换了"], a: 1, why: ["这是大家常说的办法之一。", "Hardly anyone mentions 后面才是作者要讲的东西。", "同样只是大家常说的办法。"] } },
      { t: "第 2、3 段：看它们在帮谁", p: [2, 3], hi: ["Yet a visitor who cannot find the eye clinic stops a nurse", "missed appointments fell within weeks"], say: "中间段不用记细节，只问它**在证明什么**。第 2 段说找不到路的代价，第 3 段说画了线以后的好处。", ask: { q: "两段合起来在证明什么？", o: ["护士太辛苦了", "病人总是迟到", "指路做得好，真的能省钱省时间"], a: 2, why: ["只对应第 2 段的一句。", "只是一个现象，还是没指好路造成的。", "一段讲代价，一段讲好处，都在说同一件事。"] } },
      { t: "第 4 段：看转折后面", p: [4], hi: ["But an institution that wants to run well might begin by walking its own corridors as a stranger would."], say: "末段常回到观点。这里 But 后面说：先像陌生人一样走一遍自己的走廊。连起来：**指示牌这样的小事，便宜又有用，却没人想到**。" },
      { t: "选标题", say: "用三把尺子量每个选项：\n1. 有没有包含**话题词**（signs）？\n2. 范围是不是刚好，不太大也不太小？\n3. 作者的态度对不对？", ask: { q: "The best title for the text is", o: ["How Nurses Spend Their Day", "Why Hospitals Need New Computers", "Clear Signs: A Cheap Cure for Waste", "The Rising Cost of Health Care"], a: 2, why: ["太窄：护士只在第 2 段出现。", "说反了：换电脑是作者不想讲的“大办法”。", "话题 signs、便宜 cheap、能减少浪费，三点都在。", "太宽：全文没有讨论医疗费用为什么上涨。"] } },
      { t: "同一篇，换成写作目的", p: [4], say: "主旨题还会这样问：The author's main purpose is to ...\n\n先看动词：argue 主张，explain 解释，describe 描述，compare 比较，criticise 批评。**动词错了，后面再对也不选**。", ask: { q: "The author's main purpose is to", o: ["describe how a hospital is built.", "argue that small practical changes deserve attention.", "criticise nurses for wasting time.", "compare two computer systems."], a: 1, why: ["动词就不对：作者在提主张，不是在描述。", "argue 对，small practical changes 就是地图、画线这样的小改动。", "说反了：浪费时间不是护士的错。", "没有比较过两个系统。"] } },
    ],
  },

  para: {
    steps: [
      { t: "先认这一段的样子", say: "题干是：Paragraph 3 mainly tells us ... 或 The third paragraph is mainly about ...\n\n段落的写法就四种，中心句的位置各不相同：\n1. **总分**：第一句是中心，后面举例子\n2. **转折**：However 后面是中心\n3. **分总**：先摆几件事，最后一句总结\n4. **没有中心句**：自己概括\n\n下面各做一题。" },
      { t: "总分：看第一句", x: "Street markets survive because they do something supermarkets cannot. A stallholder remembers that you asked for figs last week and puts some aside. She lets a child taste a plum. When the rain comes, strangers crowd under the same awning and start to talk.", hi: ["they do something supermarkets cannot"], say: "第一句说“能做超市做不到的事”，后面三个例子都是人和人之间的来往。中心就是**第一句加上例子的共同点**。", ask: { q: "The paragraph mainly shows that street markets", o: ["sell fresher fruit than supermarkets.", "offer a human contact that supermarkets lack.", "do badly in wet weather.", "are run by people with good memories."], a: 1, why: ["无中生有：没有比较新鲜不新鲜。", "记得你要什么、让孩子尝一口、一起躲雨聊天，共同点就是人情味。", "说反了：下雨反而让人聊起来。", "太窄：只对应一个例子。"] } },
      { t: "转折：看 however 后面", x: "Electric scooters were expected to replace the car for short trips, and at first the numbers looked promising. A survey of riders, however, found that seven in ten would otherwise have walked or taken the bus. What the scooter has replaced, for the most part, is not the car but the pavement.", hi: ["however", "is not the car but the pavement"], say: "however 前面是大家的期望，后面是实际情况。otherwise 在这里是“要是没有滑板车”，不是“否则”。", ask: { q: "The paragraph is mainly about the fact that electric scooters", o: ["are more promising than cars.", "make pavements dangerous.", "are popular with bus drivers.", "have done little to reduce car use."], a: 3, why: ["这是 however 前面的期望。", "无中生有：pavement 在这里指走路，没有说危险。", "无中生有。", "七成人本来就走路或坐公交，所以没怎么替代汽车。"] } },
      { t: "分总：看最后一句", x: "One school moved its first lesson to nine o'clock. Another kept the early bell but cut homework by half. A third did neither, and simply asked teachers to stop setting tests on Mondays. In all three, pupils reported sleeping longer. There is, it seems, more than one way to give tired teenagers their rest.", hi: ["There is, it seems, more than one way to give tired teenagers their rest."], say: "一上来就是 One、Another、A third，说明在**摆例子**，结论在后面。", ask: { q: "The paragraph mainly tells us that", o: ["schools should start at nine.", "Monday tests should be banned.", "different measures can help students sleep more.", "homework harms young people."], a: 2, why: ["太窄：只是第一所学校的做法。", "太窄：只是第三所学校的做法。", "more than one way 换个说法，三个例子都包括进来了。", "无中生有：只说少布置后睡得久，没说作业有害。"] } },
      { t: "没有中心句：自己概括", x: "The clerk stamps the form. A second clerk checks the stamp. The form then travels to another floor, where the stamp is copied into a book that nobody has opened since the computers arrived.", hi: ["checks the stamp", "a book that nobody has opened"], say: "没有一句是总结，那就问：**作者为什么选这几件事来写？** 盖章、查章、抄章，抄进一本没人翻的书里，是在笑它多余。", ask: { q: "These details suggest that the procedure is", o: ["carefully designed.", "needlessly complicated.", "completely secret.", "entirely computerised."], a: 1, why: ["只看到步骤多，没读出语气。", "每一步都在重复，最后还没人看。", "无中生有。", "说反了：电脑来了，手抄还在继续。"] } },
    ],
  },

  example: {
    text: [
      "We tend to trust a number more when it is precise. In one experiment, shoppers were shown two price tags for the same lamp. Those who saw 39.85 believed that the seller had worked out the cost with care; those who saw 40 assumed that the figure had been picked out of the air.",
      "Precision, of course, proves nothing. A weather app that promises rain at 3:17 is not better informed than one that says mid-afternoon. It merely sounds so. Careful readers learn to ask how a number was obtained before they admire its decimal places.",
    ],
    steps: [
      { t: "认出是例证题", say: "题干是：The experiment with the lamp is cited to show ...\n\nis cited to、is mentioned to、the example of、to illustrate，都是例证题。问的是**为什么要写这个例子**，不是例子里发生了什么。" },
      { t: "圈出例子的边界", p: [1], hi: ["In one experiment", "picked out of the air"], say: "先看例子从哪开始，到哪结束。边界找到了，观点就在**边界外面紧挨着的那一句**。", ask: { q: "台灯的例子从哪里开始？", o: ["We tend to trust a number more ...", "In one experiment ...", "those who saw 40 assumed ..."], a: 1, why: ["这句没有具体的人和事，是观点。", "In one experiment、For example、Take ...、In 1998，都是例子开头的记号。", "例子已经讲到一半了。"] } },
      { t: "往前一句，找观点", p: [1], hi: ["We tend to trust a number more when it is precise."], say: "先往前看一句。前一句是观点，答案就是它。前一句不像观点，再看例子后面有没有 This shows、It seems 这样的总结。", ask: { q: "The experiment with the lamp is cited to show that", o: ["sellers work out their costs with care.", "shoppers prefer the cheaper lamp.", "round prices are usually unfair.", "exact figures seem more believable."], a: 3, why: ["偷换：是顾客**以为**卖家算过，不是真的算过。这是例子里的内容，最容易选错。", "只看了例子表面，差一毛五不是重点。", "无中生有：没说公平不公平。", "trust a number more when it is precise 换个说法。"] } },
      { t: "再做一题：换一个例子", p: [2], hi: ["Precision, of course, proves nothing."], say: "天气软件的例子也一样：前一句是 Precision proves nothing，后一句 It merely sounds so 又说了一遍。前后都在说同一件事，就更放心了。", ask: { q: "The weather app is mentioned to", o: ["recommend a more accurate forecast.", "show that an exact statement may be no more reliable.", "explain how rain is predicted.", "complain about modern technology."], a: 1, why: ["说反了：作者说它 not better informed。", "3:17 听上去准，其实不比 mid-afternoon 可靠。", "没有讲怎么预测。", "扩大范围：只说数字，没有批评科技。"] } },
      { t: "变一种问法：写这一段干什么", p: [1, 2], hi: ["We tend to trust", "of course, proves nothing"], say: "The author writes Paragraph 2 mainly to ... 也是同一类。看它和上一段的关系：第 1 段说人们相信精确的数字，第 2 段说精确不等于对。", ask: { q: "第 2 段对第 1 段做了什么？", o: ["再举一个例子支持它", "提醒读者，别上当", "换了一个新话题"], a: 1, why: ["有例子，但是用来泼冷水的。", "of course、merely 和最后一句的建议，都是在提醒。", "说的还是精确的数字。"] } },
    ],
  },

  attitude: {
    text: [
      "Supporters of the four-day week point to trials in which output held steady and sick leave fell. The results are encouraging, and it would be foolish to dismiss them.",
      "They are also, so far, the results of volunteers. Firms that signed up were already confident that the idea would suit them; a hospital or a bus company might tell a different story. Before the policy is written into law, we need trials among those who would find it hardest.",
    ],
    steps: [
      { t: "先问：谁对什么的态度", say: "题干是：What is the author's attitude toward the four-day week?\n\n划两处：**谁**（author），**对什么**（four-day week）。文章里常有好几个人说话，张冠李戴是这类题的第一大坑。" },
      { t: "分清谁在说话", p: [1], hi: ["Supporters of the four-day week point to", "it would be foolish to dismiss them"], say: "point to、argue、claim、say 前面是谁，后面就是谁的看法。没有主人的评价，才是作者自己的。", ask: { q: "哪一句是作者自己的话？", o: ["output held steady and sick leave fell", "The results are encouraging ..."], a: 1, why: ["这是 Supporters 拿出来的证据。", "没有“某某认为”，直接下评价，就是作者。"] } },
      { t: "圈出带好坏的词", p: [1, 2], hi: ["encouraging", "might tell a different story", "we need trials among those who would find it hardest"], say: "第 1 段是夸：encouraging。第 2 段开始挑问题：都是自愿参加的公司，换成医院可能不一样，立法之前还要再试。", ask: { q: "作者现在最想要什么？", o: ["马上立法", "先在更难的行业里再试一试", "放弃这个想法"], a: 1, why: ["说反了：Before the policy is written into law, we need trials。", "we need 后面就是作者的主张。", "说反了：他说不理会这些结果是 foolish。"] } },
      { t: "合起来，选一个词", p: [1, 2], say: "有肯定，也有保留，所以是**谨慎的赞成**。选项要是有 cautious、reserved、qualified，先看它们。indifferent、biased、puzzled 几乎不会是答案，因为作者写这篇文章就是有话要说。", ask: { q: "What is the author's attitude toward the four-day week?", o: ["Enthusiastic.", "Hostile.", "Cautious.", "Indifferent."], a: 2, why: ["说过头：只看了第 1 段。这是 Supporters 的态度。", "说过头：他只是要求多试一试。", "先肯定，再说条件，就是谨慎。", "写了两段来评价，不会是不关心。"] } },
      { t: "再做一题：换成别人的态度", p: [1], hi: ["trials in which output held steady and sick leave fell"], say: "这次问的是 Supporters，就只看他们说过的那一句，作者的保留意见不算。", ask: { q: "Supporters of the four-day week would most likely agree that", o: ["working less need not mean producing less.", "hospitals should be the first to try it.", "the trials were too small.", "sick leave should be abolished."], a: 0, why: ["output held steady：时间少了，产量没少。", "张冠李戴：医院是作者举的难例。", "张冠李戴，也不准：质疑的是作者，质疑的也不是规模。", "偷换：病假少了，不是取消病假。"] } },
    ],
  },

  word: {
    steps: [
      { t: "先盖住这个词", say: "题干是：The word \"...\" (Para. 2) most probably means ...\n\n不管认识不认识，先当它是个空格，**看前后句会填什么**，再去选项里找。\n\n特别是认识的词：考它，多半就是因为它在这里**不是**你熟悉的那个意思。" },
      { t: "生词：看后面怎么解释", x: "The minister's reply was evasive. Asked three times when the bridge would reopen, he spoke warmly of the engineers, praised the public's patience and looked at his watch.", hi: ["evasive", "Asked three times when the bridge would reopen"], say: "后一句就是解释：问了三遍时间，他夸了工程师、夸了大家、看了看表，**就是没回答**。", ask: { q: "\"Evasive\" most probably means", o: ["warm and friendly.", "honest and detailed.", "avoiding the question.", "extremely angry."], a: 2, why: ["只抓住了 warmly 一个词。", "说反了：没给出任何时间。", "问东答西，就是回避。", "无中生有：没有生气的样子。"] } },
      { t: "熟词：最熟的意思先别选", x: "The committee entertained the proposal for less than five minutes before moving on to the car park.", hi: ["entertained the proposal", "less than five minutes"], say: "entertain 熟悉的意思是“娱乐、招待”。放回去：委员会“娱乐”了一个提案？说不通，说明是**另一个意思**。五分钟就换到下一个话题，中间这五分钟在干什么？", ask: { q: "\"Entertained\" is closest in meaning to", o: ["amused.", "considered.", "welcomed.", "paid for."], a: 1, why: ["最熟的意思，放回去说不通。", "开会对提案做的事，就是讨论、考虑。这个意思在“熟词僻义”的词表里也有。", "五分钟就过去了，看不出欢迎。", "无中生有。"] } },
      { t: "短语和句子：看它后面的事实", x: "For the small publisher, winning the prize was a gift wrapped in barbed wire. Orders tripled in a week; so did the printing bill, which fell due long before the shops paid up.", hi: ["a gift wrapped in barbed wire", "so did the printing bill"], say: "“带刺铁丝包着的礼物”是比喻。拆成两半：gift 是好事，barbed wire 会扎手。后面两件事正好一一对应：订单涨了三倍，印刷费也涨了三倍，还得先付。", ask: { q: "The phrase \"a gift wrapped in barbed wire\" suggests that the prize", o: ["was not worth winning at all.", "was stolen from another firm.", "came with a large sum of money.", "brought trouble as well as benefit."], a: 3, why: ["说过头：订单确实涨了，还是有好处。", "望文生义。", "说反了：缺的就是钱。", "gift 对应好处，barbed wire 对应麻烦，两半都有。"] } },
      { t: "指代题：往前找最近的", x: "The museum lent its paintings to three schools. Parents worried that they would be damaged; in the event, not one came back with a scratch, and this persuaded other museums to follow.", hi: ["this persuaded other museums to follow"], say: "it、they 指前面的**名词**，看单复数。this、that、which 常指前面的**一整件事**。找到以后代回去读一遍，通了才算。", ask: { q: "\"This\" refers to the fact that", o: ["parents were worried.", "the paintings were returned unharmed.", "three schools asked for paintings.", "the museum had many paintings."], a: 1, why: ["代回去：家长担心，所以别的博物馆也跟着借？说不通。", "not one came back with a scratch，正因为这样，别人才敢跟着做。", "离得太远，原文也没说是学校来要的。", "没有提到。"] } },
    ],
  },

  order: {
    text: [
      "A. That changed in 1987, when a storm brought down the power line and left the island dark for nine days. The fishing boats stayed in harbour, and two of the shops ran out of bread.",
      "B. For most of its history the lighthouse on Carn Island was tended by a single family. The Reids lit the lamp, polished the glass and recorded the weather, and few people on the mainland gave them a thought.",
      "C. Their visitors now outnumber the islanders in summer. The money pays for the lamp, which has not gone out since, and for a third Reid daughter who has agreed to learn the trade.",
      "D. To prevent a repeat, the harbour board proposed to replace the lamp with an automatic one. The Reids objected. A machine, they argued, would have failed with the power line; it was an oil lamp, lit by hand, that had brought the last boat home.",
      "E. The board gave way, on one condition: the family must find the money themselves. So the two sisters then in charge opened the tower to the public, at a pound a head.",
    ],
    steps: [
      { t: "只读每段第一句", p: [1, 2, 3, 4, 5], hi: ["That changed in 1987", "For most of its history", "Their visitors now", "To prevent a repeat", "The board gave way"], say: "真题有八段左右，先不通读。只看每段第一句，把**要靠上文才懂的词**圈出来：That、Their、a repeat、The board gave way。", ask: { q: "哪一段能放在最前面？", o: ["A", "B", "C"], a: 1, why: ["That 指什么？前面必须有东西。", "第一次介绍灯塔和这家人，不靠前文。", "Their 指谁？前面必须有人。"] } },
      { t: "给 A 找上家", p: [2, 1], hi: ["few people on the mainland gave them a thought", "That changed in 1987"], say: "That changed 的意思是“那种情况变了”。变之前是什么情况？去别的段的**结尾**找。", ask: { q: "That 指什么？", o: ["没什么人想到这家人", "船停在港里", "渔民没有面包"], a: 0, why: ["B 的最后一句就是这个情况，所以 B 后面接 A。", "这是 A 自己后面的事，不能往回指。", "同上，而且缺面包的是商店。"] } },
      { t: "给 D 找上家", p: [1, 4], hi: ["a storm brought down the power line", "To prevent a repeat"], say: "a repeat 是“再来一次”。什么事不想再来一次？同时看 power line：两段都有，**同一个词再次出现**，是很硬的线索。", ask: { q: "D 接在哪一段后面？", o: ["A，不想再停电", "E，不想再收门票", "C，不想再有游客"], a: 0, why: ["停电九天，才会想防止再来一次。", "收门票是 D 之后才有的事。", "游客是好事，不用防止。"] } },
      { t: "给 E 和 C 找上家", p: [4, 5, 3], hi: ["The Reids objected.", "The board gave way", "opened the tower to the public", "Their visitors"], say: "gave way 是“让步”。先有人反对，才谈得上让步，所以 D 后面接 E。E 说向公众开放，C 说 Their visitors，所以 E 后面接 C。", ask: { q: "五段的顺序是", o: ["B D A E C", "A B D E C", "B A E D C", "B A D E C"], a: 3, why: ["D 的 a repeat 找不到指什么。", "A 的 That 前面没有东西。", "E 的“让步”出现在“反对”前面了。", "每个钩子都扣上了。"] } },
      { t: "通读一遍，再填卡", p: [2, 1, 4, 5, 3], say: "按排好的顺序从头读一遍，只检查三件事：\n1. 每个 he、they、this 都能在上一段找到\n2. 时间是往前走的：history、1987、now\n3. 题目已经给出位置的段，前后也接得上\n\n真题会先给出两三段的位置。**从给出的段往两边找**，比从头排快得多。" },
    ],
  },

  seven: {
    steps: [
      { t: "先看空在哪里", say: "空的位置不同，要填的东西就不同：\n1. **空在段首**：多半是这一段的中心，看后面几句在讲什么\n2. **空在段中**：前后都要接得上，看代词和单复数\n3. **空在段尾**：多半是总结，或者引出下一段\n\n先读空格**前一句和后一句**，再去选项里找。下面各做一题，每题给三个候选。" },
      { t: "空在前两句之间：方向", x: "Most cities measure the success of a park by the number of people who visit it. {1} A bench used by the same two pensioners every morning may matter more to them than a concert that draws ten thousand.", hi: ["the number of people who visit it", "may matter more to them"], n: 1, say: "前一句：看人数。后一句：两个老人的长椅可能更重要。**方向相反**，中间要有一个转弯。", ask: { q: "第 1 空填", o: ["This figure, however, says little about what a park is for.", "Parks have become expensive to maintain.", "Concerts are usually held at weekends."], a: 0, why: ["This figure 接 the number，however 负责转弯，两头都扣上了。", "话题有关系，但前后都没谈钱。", "concert 是下一句才出现的词，这里先说周末，接不上。"] } },
      { t: "空在段中：代词和单复数", x: "The first trams were pulled by horses, and the horses were the problem. {2} A single line might need three hundred of them, each eating twelve kilos of feed a day.", hi: ["the horses were the problem", "three hundred of them"], n: 2, say: "后面的 them 指马，所以中间这句说的还是马，而且要解释**为什么需要那么多**。", ask: { q: "第 2 空填", o: ["Farmers had relied on horses for centuries.", "It was replaced by electricity in the end.", "They tired quickly and had to be changed every few miles."], a: 2, why: ["有 horses，但说的是农民，解释不了为什么是问题。", "It 是单数，前面的 horses 是复数；也说得太早。", "They 指马；容易累、常要换，所以一条线要三百匹。"] } },
      { t: "空在段尾：把前面收起来", x: "Some readers finish every book they begin. Others abandon anything that has not caught them by page fifty. A few read the last chapter first and then decide. {3}", hi: ["Some readers", "Others", "A few"], n: 3, say: "Some、Others、A few 摆了三种人。段尾要一句能**同时管住三种人**的话。", ask: { q: "第 3 空填", o: ["Page fifty is therefore the most important page.", "There is no correct way to treat a book, only honest ones.", "Libraries have been quick to notice the change."], a: 1, why: ["只管得住第二种人，therefore 也没有道理。", "没有唯一正确的办法，三种人都包括。", "the change 指什么？前面没有说变化。"] } },
      { t: "最后：剩下两个，也要说得出为什么", say: "全部填完再做两件事：\n1. 把五句放回去，从头读一遍\n2. 看剩下的两句，说得出它们**为什么放不进任何一个空**\n\n有一空拿不准，就先空着。别的空填好，选项少了，它自然就出来了。\n\n出现同一个名词，不等于就选它。出题人知道你会找相同的词，多出来的两句里常常故意放一个。" },
    ],
  },

  heads: {
    steps: [
      { t: "先读七个小标题", say: "小标题题要**先读选项**。每个标题划一两个关键词，标出两个意思相近的，它们多半有一个是多出来的。\n\n然后一段一段读，每段只问：**这一段叫人做什么，或者说了哪一件事？**" },
      { t: "第一段：别被第一句带走", x: "The cheapest hour of any project is the one spent before it starts. Write down what you will not do as well as what you will. Show the list to someone likely to object. It costs nothing to move a line on paper.", hi: ["before it starts", "Write down what you will not do as well as what you will."], say: "每句都在说开工**之前**做什么：列清单、给人看、在纸上改。cheapest 和 costs 只是用来说“划算”。", ask: { q: "这一段的小标题是", o: ["Keep the budget small", "Learn to accept criticism", "Plan before you begin"], a: 2, why: ["只抓住了 cheapest，全段没有讲预算。", "太窄：只对应给人看的那一句。", "before it starts 就是 before you begin，写下来就是 plan。"] } },
      { t: "第二段：例子不是标题", x: "A team of twelve can agree on lunch and very little else. Beyond six or seven, people stop speaking and start waiting to speak. If more must be informed, inform them afterwards.", hi: ["Beyond six or seven", "inform them afterwards"], say: "twelve、six or seven 都在说人数。最后一句说多出来的人事后通知就行。", ask: { q: "这一段的小标题是", o: ["Keep the group small", "Eat together", "Speak less, listen more"], a: 0, why: ["人一多就谈不成，所以人要少。", "lunch 只是一句玩笑。", "看到 speaking 就选，和人数没有关系。"] } },
      { t: "第三段：看祈使句", x: "Nobody remembers the report that arrived on time and said nothing. If the news is bad, put it in the first line. A reader who finds it on page nine will wonder what else has been buried.", hi: ["put it in the first line"], say: "这类文章多半在给建议，**祈使句（动词开头的句子）常常就是中心**。这里是 put it in the first line。", ask: { q: "这一段的小标题是", o: ["Meet your deadlines", "Say the hard thing first", "Write shorter reports"], a: 1, why: ["on time 在第一句里，是陪衬。", "坏消息放第一行，正好对应。", "page nine 说的是藏得深，不是写得长。"] } },
      { t: "收尾", say: "五段都选好以后：\n1. 每个标题只用一次\n2. 剩下两个，看看是不是只对应某一句细节\n3. 两段都想要同一个标题时，回去看哪一段**每一句**都在说它" },
    ],
  },

  turn: {
    steps: [
      { t: "定语从句：短的放前面，长的拆成两句", x: "The machines that replaced these clerks were built by people who had never worked in an office.", hi: ["that replaced these clerks", "who had never worked in an office"], say: "先认主干：The machines were built by people。\n\n两个从句都不长，译成“……的”放到名词前面就行。从句要是超过十来个字，就**拆出来另起一句**，把 who、which 译成“这些人”“这一点”。", ask: { q: "哪一句译得最好？", o: ["机器代替了这些职员，被建造由从来没有在办公室工作过的人。", "取代这些职员的机器，是由从没在办公室工作过的人造出来的。", "这些职员取代了机器，他们从没在办公室工作过。"], a: 1, why: ["照英文的顺序搬，中文不通。", "两个修饰都提到了名词前面，主干没丢。", "谁取代谁弄反了，从句也修饰错了人。"] } },
      { t: "被动句：不一定要用“被”", x: "It is widely believed that habits formed early are rarely lost.", hi: ["It is widely believed that", "habits formed early", "are rarely lost"], say: "三处被动，三种译法：\n1. It is believed that 译成“人们认为”\n2. formed early 译成“早年养成的”\n3. are rarely lost 译成主动的“很少会丢掉”", ask: { q: "哪一句译得最好？", o: ["它被广泛地相信，早期被形成的习惯很少被失去。", "人们相信，习惯形成得早就会丢失。", "人们普遍认为，早年养成的习惯很少会丢掉。"], a: 2, why: ["三个“被”，不像中文。", "漏了 rarely，意思反了。", "三处都换成了中文的说法。"] } },
      { t: "名词变动词", x: "The rapid growth of cities led to the disappearance of many small farms.", hi: ["The rapid growth of cities", "the disappearance of many small farms"], say: "英语爱用名词：growth、disappearance。中文爱用动词：发展、消失。**看到从动词变来的名词，先试着译成动词**。", ask: { q: "哪一句最顺？", o: ["城市迅速发展，许多小农场因此消失了。", "城市的迅速的增长导致了许多小的农场的消失。", "许多城市和小农场都迅速消失了。"], a: 0, why: ["两个名词都变成了动词，led to 译成“因此”。", "意思没错，但“的”太多，通顺分会丢。", "主干读错了，消失的只有小农场。"] } },
      { t: "强调句和形式主语", x: "It was not until the 1950s that historians began to ask what ordinary people had eaten.", hi: ["It was not until the 1950s that", "what ordinary people had eaten"], say: "It was ... that 去掉还是一句完整的话，就是**强调句**，译成“正是”“直到……才”。\n\nIt is clear that 去掉 It is 和 that 就不完整了，那是**形式主语**，译成“……是清楚的”。", ask: { q: "哪一句译得最好？", o: ["直到二十世纪五十年代，历史学家才开始问普通人吃过什么。", "历史学家直到二十世纪五十年代都没有问过普通人吃什么。", "它不是直到五十年代，历史学家开始问普通人吃的东西。"], a: 0, why: ["not until 译成“直到……才”，最稳。", "少了“才开始”，意思成了到那时还没问。", "It 不用译出来。"] } },
      { t: "否定和比较：先弄清肯定还是否定", x: "A map is no more the country it describes than a menu is the meal.", hi: ["no more", "than"], say: "A is no more B than C is D 是说：**A 不是 B，就像 C 不是 D 一样**，两边都否定。\n\n容易译反的还有：\n1. cannot ... too：怎么……都不过分\n2. all ... not：并非都\n3. not ... because：并不是因为", ask: { q: "哪一句译得对？", o: ["地图比国家更像一份菜单。", "地图不再是它描绘的国家，而是菜单。", "地图并不等于它描绘的国家，正如菜单不等于饭菜。"], a: 2, why: ["把 no more ... than 当成了普通比较。", "把 no more 译成“不再”了，那是 no longer。", "两边都否定，比喻也出来了。"] } },
      { t: "最后一步：自己读一遍中文", say: "五句都译完，不看英文，只读中文：\n1. 拗口的地方，多半是照搬了英文的顺序\n2. 看看有没有漏掉小词：rarely、only、some、almost\n3. it、this、they 有没有译出具体指什么\n\n每句 2 分，漏一个小词可能就丢 0.5 分。" },
    ],
  },

  polish: {
    steps: [
      { t: "看一篇三档作文", say: "题目：饼图说明某校学生平时怎么读书，手机 46%，纸书 31%。\n\n下面几步都从同一篇普通的作文里取一段，每一步只改**一个毛病**。先选你觉得最好的改法，再看为什么。\n\n这篇没有大错，意思也都有，问题是**放到哪个题目里都能用**，所以上不了四档。", x: "With the development of society, mobile phones are more and more popular. We can see from the picture that 46% people read on phones. Reading on phones has many advantages and disadvantages. We should use phones correctly. Only in this way can we have a better future.", hi: ["With the development of society", "many advantages and disadvantages", "Only in this way can we have a better future."] },
      { t: "技巧一：开头直接写图", x: "With the development of society, mobile phones are more and more popular. We can see from the picture that 46% people read on phones.", hi: ["With the development of society", "46% people"], say: "第一句和图没有关系，删掉也不少什么。第二句少了 of the，而且只有一个数字，看不出高低。", ask: { q: "哪一种改法最好？", o: ["As we all know, reading is very important, and the picture is about reading.", "Nearly half of the students surveyed (46%) read on their phones, compared with 31% who still prefer paper.", "According to the picture, there are 46%, 31%, 15% and 8% of the students."], a: 1, why: ["还是空话，as we all know 后面多半没有信息。", "一句话有总数、有对比，语法也对。", "把数字全抄一遍，没有说谁多谁少。图表题要**挑**数字，不是报数字。"] } },
      { t: "技巧二：用具体的事代替大词", x: "Reading on phones has many advantages and disadvantages. It is convenient, but it is also bad.", hi: ["many advantages and disadvantages", "bad"], say: "advantages、disadvantages、bad 都是大词，读的人看不见任何画面。问自己：**怎么个方便法？坏在哪里？**", ask: { q: "哪一种改法最好？", o: ["Reading on phones has a great many remarkable advantages and terrible disadvantages.", "Every coin has two sides, and phones are no exception.", "A chapter can be finished on the bus, yet a mind that is interrupted every few minutes has little chance to think."], a: 2, why: ["只是把词变大了，还是空的。", "谁都会背的句子，阅卷老师一天看几百遍。", "公交车上读完一章，几分钟被打断一次，好处坏处都看得见。"] } },
      { t: "技巧三：靠意思连起来", x: "Firstly, phones are convenient. Secondly, phones are cheap. Thirdly, phones have many books.", hi: ["Firstly", "Secondly", "Thirdly"], say: "三个词排着队，三句话却各说各的。连接有两种：一种靠连词，一种靠**后一句接住前一句里的东西**。第二种更像四档。", ask: { q: "哪一种连得最好？", o: ["Phones are convenient. Moreover, phones are cheap. Furthermore, phones have many books. In addition, they are light.", "A phone holds a whole library and fits in a pocket. That is why it has turned waiting time into reading time.", "Phones are convenient, cheap, light, small, useful and popular."], a: 1, why: ["换了连词，还是在列清单。", "That 接住了前一句，前因后果很清楚，一个多余的连词也没有。", "形容词堆在一起，没有推进。"] } },
      { t: "技巧四：长短句交替，亮点放一处", x: "We should use phones correctly. We should read more books. We should not waste time. We should protect our eyes.", hi: ["We should", "We should not"], say: "四个 We should，像在喊口号。**一段里放一个有把握的句式**就够了，其余写简单句，读起来才有快有慢。", ask: { q: "哪一种改法最好？", o: ["The question is not which tool is better but what each is good for. News can be read on a screen. A book that deserves careful attention should be given a quiet evening.", "Not only should we use phones correctly, but also only by reading more books can we protect our eyes, which is what it is that we should do.", "We must use phones correctly, must read more books, must not waste time and must protect our eyes."], a: 0, why: ["先一个 not ... but，再一短一长，主张也具体。", "一句里塞了三个句式，意思反而乱了，出错的机会也大。", "把 should 换成 must，还是口号。"] } },
      { t: "技巧五：结尾落到一件事上", x: "Only in this way can we have a better future.", hi: ["a better future"], say: "语法全对，倒装也对，可是它能放在任何一篇作文后面。好结尾只属于**这一篇**：回到图里的东西，或者说一件自己会做的事。", ask: { q: "哪一种结尾最好？", o: ["In a word, everyone should make efforts to build a harmonious society.", "Let us work hand in hand, and tomorrow will be more beautiful.", "What matters in the end is not how we read, but whether we can stay with a page until it has something to say to us."], a: 2, why: ["换个题目照样能用。", "一样是口号。", "回到了读书这件事，也回答了前面说的“被打断”。"] } },
      { t: "自己改一遍", say: "拿出你最近写的一篇，只按这五条过一遍：\n1. 第一句删掉，少了什么没有？\n2. 圈出 good、bad、many、things，换成看得见的事\n3. 每段找一处，让后一句接住前一句\n4. 每段只留一个有把握的句式\n5. 最后一句能不能放到别的作文里？能，就重写\n\n一篇花 20 分钟改，比再写一篇新的进步快。" },
    ],
  },
}

// 每种题型的小练习
export const typeReadings = {
  detail: {
    level: "先看四个题干，再读。每题都要说得出是哪一句。",
    text: [
      "The public library in Dunmore lends more than books. Since last autumn a cardholder has been able to borrow a drill, a sewing machine or a tent for a week, free of charge, provided that nothing is owed on the account.",
      "The scheme began by accident. A resident who was moving abroad left his tools at the desk, and the staff, who had nowhere to store them, put a notice in the window. Within a fortnight the drill had been out four times. What the library had not foreseen was the demand for advice. Borrowers returned the sewing machine unused because nobody had shown them how to thread it, so volunteers now give a short lesson every Saturday.",
      "Not everyone is pleased. A local hardware shop says that its sales of drills have halved. The library replies that most people who borrow one use it for less than fifteen minutes and would never have bought it; those who take up a hobby in earnest, it adds, end up at the shop.",
    ],
    qs: [
      { q: "To borrow a tool from the library, a person must", o: ["pay a small weekly fee.", "attend a Saturday lesson.", "have no unpaid charges.", "be a new cardholder."], a: 2, at: 1, why: ["说反了：free of charge。", "张冠李戴：星期六的课是教人用缝纫机的，不是借东西的条件。", "provided that 是“条件是”，nothing is owed 换成 no unpaid charges。", "偷换：有卡就行，没说要新办的。"] },
      { q: "The lending of tools started when", o: ["a man leaving the country gave his tools away.", "the staff noticed a demand for drills.", "volunteers offered to give lessons.", "a hardware shop closed down."], a: 0, at: 2, why: ["moving abroad 换成 leaving the country，left his tools 换成 gave his tools away。", "时间倒了：先有工具，后来才发现有人要借。", "时间倒了：上课是后来的事。", "无中生有：店还开着，只是说生意少了。"] },
      { q: "Some borrowers brought the sewing machine back unused because", o: ["it had been damaged by others.", "they had borrowed it for too short a time.", "they preferred the drill.", "they did not know how to set it up."], a: 3, at: 2, why: ["无中生有。", "偷换：一周是借期，没人嫌短。", "无中生有：两件东西没有比较过。", "nobody had shown them how to thread it 换个说法。"] },
      { q: "Which of the following is true of the library's reply to the shop?", o: ["It admits that the shop has lost many customers.", "It believes that serious hobbyists still buy their tools.", "It promises to stop lending drills.", "It says that most borrowers own a drill already."], a: 1, at: 3, why: ["张冠李戴：说销量减半的是店家。", "those who take up a hobby in earnest ... end up at the shop。这类“哪项正确”的题，要把四个选项一个个拿回原文比。", "无中生有。", "说反了：他们本来就不会买，当然也没有。"] },
    ],
  },
  infer: {
    level: "三题都是推断。选好以后，指出原文哪几个字撑着它。",
    text: [
      "When Ada Finch took over the village bakery, she changed only one thing: the price of a loaf was no longer written on the board. Customers paid what they thought fair. For the first month the takings fell by a fifth. By the third they had passed their old level, although the number of loaves sold had hardly moved.",
      "Finch does not claim to have discovered a law of economics. The village has four hundred people, she points out, and she knows most of them by name. A cousin who tried the same thing beside a motorway gave up after nine days.",
      "Business schools have nevertheless begun to ring her. She tells them that they are welcome to visit, and that the bread is at its best before eight.",
    ],
    qs: [
      { q: "It can be inferred from Paragraph 1 that by the third month customers were", o: ["buying far more bread than before.", "paying more for each loaf on average.", "asking for the old prices to return.", "coming from other villages."], a: 1, at: 1, why: ["说反了：the number of loaves sold had hardly moved。", "收入超过原来，数量没变，那只能是每个面包付得多了。两个事实放在一起，走一小步。", "无中生有。", "无中生有。"] },
      { q: "The cousin's experience suggests that the method", o: ["fails wherever prices are hidden.", "needs more than nine days to succeed.", "is likely to work best where people know one another.", "is too expensive for small shops."], a: 2, at: 2, why: ["走过头：在村里就成功了。", "只抓住数字：九天是他放弃的时间，没说再等等就会好。", "一边是她叫得出名字的村民，一边是公路边的过路人，对比就在说这一点。likely 也留了余地。", "无中生有。"] },
      { q: "Finch's reply to the business schools implies that she", o: ["is not greatly impressed by their attention.", "hopes to teach there one day.", "is afraid that they will copy her.", "intends to charge them for advice."], a: 0, at: 3, why: ["人家来请教经营之道，她只说面包八点前最好吃，轻轻带过，没太当回事。", "无中生有。", "说反了：welcome to visit。", "无中生有：没提收钱。"] },
    ],
  },
  main: {
    level: "读完先别看选项，用一句中文说出全文在讲什么。",
    text: [
      "For a century the lawn has been the pride of the suburban house: short, green and empty. It is also, by area, a surprisingly thirsty crop, and nobody eats it.",
      "The case against it is usually made in terms of water, and the case is strong. But the lawn costs something less visible too. A square metre of meadow may hold thirty kinds of plant and the insects that live on them; a square metre of lawn holds one or two kinds of grass, and very little else.",
      "Gardeners who stop mowing a corner are often surprised by how quickly life returns. They are surprised, too, by the letters from neighbours, for whom long grass means a lazy owner. In some towns an owner can still be fined for it.",
      "Changing the rules would be a start. Changing our idea of what a well-kept garden looks like will take longer, and matters more.",
    ],
    qs: [
      { q: "Which of the following would be the best title for the text?", o: ["How to Save Water at Home", "The Return of Insects to the City", "A Century of Suburban Houses", "Rethinking the Perfect Lawn"], a: 3, at: 0, why: ["太窄：水只是反对草坪的理由之一，全文也不是节水指南。", "太窄：昆虫只在第 2 段出现。", "太宽：说的是草坪，不是房子。", "话题是 lawn，末段的 Changing our idea 就是 Rethinking。"] },
      { q: "The text mainly argues that", o: ["neighbours should stop writing letters.", "the traditional lawn does harm and our idea of a good garden should change.", "a meadow needs more care than a lawn.", "towns are right to punish lazy gardeners."], a: 1, at: 0, why: ["太窄：只对应第 3 段的一个细节。", "前三段说代价，末段说该改变想法，两半都在。", "无中生有，方向也不对。", "说反了：作者说改规定只是个开头。"] },
      { q: "In the last paragraph, the author mainly wants to", o: ["describe a well-kept garden.", "praise the new rules.", "say what matters most in solving the problem.", "admit that nothing can be done."], a: 2, at: 4, why: ["动词不对：没有描写花园。", "规定还没改，也谈不上表扬。", "matters more 就是这个意思。", "说反了：会慢一些，但做得到。"] },
    ],
  },
  para: {
    level: "每段一题。先判断这一段是总分、转折还是分总，再选。",
    text: [
      "The first modern office buildings had windows that opened. Engineers later removed them, when air conditioning promised the same temperature in every room. The promise was kept. It turned out, however, that people do not want the same temperature in every room.",
      "In one survey, staff who could open a window said they were comfortable across a range of seven degrees; those who could not complained when the thermometer moved by two. The air was much the same. What differed was the sense of being in charge of it.",
      "Builders object that open windows waste energy, and in a heatwave they do. On most days of the year the opposite holds. A building that lets in the evening air needs little cooling the next morning, and some that have returned to the old design have cut their bills by a third.",
      "None of this means tearing out the machines. Hospitals and laboratories need them, and so does everyone in August. The better designs simply treat a window and a machine as partners, and let each do what it does well.",
    ],
    qs: [
      { q: "Paragraph 1 mainly tells us that", o: ["a uniform temperature did not please everyone.", "air conditioning often broke down.", "early engineers disliked windows.", "old offices were colder than new ones."], a: 0, at: 1, why: ["however 后面就是中心：大家并不想要同一个温度。", "说反了：The promise was kept。", "无中生有：拆窗户是因为有了空调。", "无中生有。"] },
      { q: "Paragraph 2 is mainly about", o: ["the ideal temperature for an office.", "the quality of air near windows.", "why people complain about their work.", "how a sense of control affects comfort."], a: 3, at: 2, why: ["七度、两度是数据，不是在找最佳温度。", "说反了：The air was much the same。", "扩大范围：抱怨的是温度，不是工作。", "最后一句 the sense of being in charge 就是 a sense of control。"] },
      { q: "The main point of Paragraph 3 is that windows that open", o: ["should be closed at night.", "are too costly to put back.", "can save energy for most of the year.", "are useful mainly in a heatwave."], a: 2, at: 3, why: ["说反了：正是要让晚上的凉空气进来。", "说反了：账单降了三分之一。", "先让一步，再说 the opposite holds，后面都在证明能省。", "说反了：热浪时恰好不省。"] },
      { q: "In Paragraph 4 the author suggests that", o: ["machines should be removed from offices.", "windows and machines should be used together.", "hospitals need more windows.", "August is the best month for repairs."], a: 1, at: 4, why: ["说反了：None of this means tearing out the machines。", "treat a window and a machine as partners。", "说反了：医院需要机器。", "只抓住了 August 这个词。"] },
    ],
  },
  example: {
    level: "先圈出每个例子的开头和结尾，再往前看一句。",
    text: [
      "Experts are poor judges of how hard their own subject is. A pianist asked to write a beginner's piece will often produce something that takes a beginner two years to play. The notes that have long since sunk into the fingers no longer look like difficulties at all.",
      "The effect is not confined to music. In a well-known kind of experiment, one person taps out the rhythm of a familiar song on a table and another tries to name it. The tappers, who hear the tune in their heads, expect about half the songs to be recognised. The listeners, who hear only knocks, manage a handful in a hundred.",
      "The cure is cheap. Show the instructions to someone who has never seen the machine, say nothing, and watch where the hands stop. A company that tried this with its own ticket machine found that the button marked Continue was the one that nobody could find.",
    ],
    qs: [
      { q: "The example of the pianist is used to show that experts", o: ["practise much longer than beginners.", "forget what beginners find difficult.", "write music that is too simple.", "make patient teachers."], a: 1, at: 1, why: ["只抓住了 two years，那是初学者要花的时间。", "对应前一句 poor judges of how hard their own subject is。", "说反了：写出来的太难。", "无中生有。"] },
      { q: "The tapping experiment is mentioned to show that", o: ["most people have a poor sense of rhythm.", "songs are easily forgotten.", "music is harder than other subjects.", "the same misjudgement occurs in other settings."], a: 3, at: 2, why: ["只看了例子表面：猜不出来不是因为节奏感差。", "无中生有。", "说反了：not confined to music，是说不只有音乐这样。", "前一句 The effect is not confined to music 就是观点。"] },
      { q: "The author mentions the ticket machine in order to", o: ["show that watching a new user reveals hidden problems.", "complain about public transport.", "prove that machines should have fewer buttons.", "explain how tickets are printed."], a: 0, at: 3, why: ["例子帮的是前面的办法：找个没见过的人来试，看他卡在哪里。", "无中生有。", "走过头：问题是找不到，不是按钮太多。", "无中生有。"] },
    ],
  },
  attitude: {
    level: "先写下每题问的是谁，再圈出带好坏的词。",
    text: [
      "The council calls its new square a gift to pedestrians. It is certainly a gift to photographers. The paving is elegant, the fountains are lit at night, and on the opening day the sun obliged.",
      "What it lacks is anywhere to sit. Officials explain that benches attract the wrong sort of people, by which they appear to mean people who are tired. An elderly neighbour of mine now crosses the square as she would a motorway, quickly and with her eyes on the far side.",
      "A spokeswoman for the shopkeepers is more forgiving. Trade is up, she says, and seats can always be added. One hopes she is right on the second point; on the first she has the figures to prove it.",
    ],
    qs: [
      { q: "What is the author's attitude toward the new square?", o: ["Wholly admiring.", "Unconcerned.", "Disapproving on the whole.", "Confused."], a: 2, at: 0, why: ["只看了第 1 段的好话。它好看，可是“送给摄影师”，不是送给走路的人。", "写了三段来挑问题，不会是不关心。", "好看但没地方坐，老人像过公路一样穿过去。重点在 What it lacks。", "他看得很清楚。"] },
      { q: "The tone of the remark about \"people who are tired\" is", o: ["ironic.", "grateful.", "respectful.", "frightened."], a: 0, at: 2, why: ["官员说的是“不三不四的人”，作者翻译成“累了的人”，是在讽刺。", "说反了。", "说反了。", "没有害怕的意思。"] },
      { q: "How does the shopkeepers' spokeswoman feel about the square?", o: ["Deeply worried.", "Strongly opposed.", "Indifferent.", "Generally satisfied."], a: 3, at: 3, why: ["说反了：Trade is up。", "张冠李戴：挑毛病的是作者。", "她在替广场说话，不是不关心。", "more forgiving，生意好了，座位以后可以加。"] },
    ],
  },
  word: {
    level: "先盖住被考的词，用中文填一个你觉得通的意思，再看选项。",
    text: [
      "My grandfather kept every screw he ever removed. The habit, which the family regarded as a harmless oddity, came into its own the winter the boiler failed. With the shops shut by snow, he went to a jar marked 'various', tipped it onto a newspaper and had the heating running by supper.",
      "We now live in a culture that would rather replace than mend. A kettle with a loose handle is not a repair waiting to be done; it is a reason to go shopping. The makers do little to discourage us. Cases are glued where they used to be screwed, and the price of a part is pitched so close to that of a new machine that only the stubborn persist.",
      "The stubborn, however, are multiplying. Repair cafés, where strangers fix one another's lamps for the price of a coffee, have sprung up in hundreds of towns. They will not put the factories out of business. What they offer is a small vote against the idea that a thing is finished when it stops being new.",
    ],
    qs: [
      { q: "The phrase \"came into its own\" (Para. 1) most probably means", o: ["became annoying.", "proved its value.", "belonged to him alone.", "came to an end."], a: 1, at: 1, why: ["说反了：后面讲的是它派上用场。", "锅炉坏了，商店关门，正好靠这些螺丝修好，习惯终于显出用处。", "望文生义：看到 own 就想到“自己的”。", "无中生有。"] },
      { q: "The word \"pitched\" (Para. 2) is closest in meaning to", o: ["thrown.", "built.", "reduced.", "set."], a: 3, at: 2, why: ["熟悉的意思“投、掷”，价格不能投。", "搭帐篷才用这个意思。", "降价会让人更愿意修，和后半句对不上。", "价格“定”得和新机器差不多，所以没人肯修。"] },
      { q: "The word \"They\" (Para. 3) refers to", o: ["repair cafés.", "strangers.", "lamps.", "the factories."], a: 0, at: 3, why: ["前一句的主语。代回去：修理咖啡馆不会让工厂倒闭，通。", "在修饰从句里，不是这句话在谈的东西。", "灯不会让工厂倒闭。", "工厂在同一句的后面，不能指自己。"] },
      { q: "By calling the cafés \"a small vote\", the author means that they", o: ["are run by local politicians.", "have few regular visitors.", "express the belief that old things still have worth.", "will soon replace the shops."], a: 2, at: 3, why: ["望文生义：看到 vote 就想到政治。", "说反了：hundreds of towns，还在变多。", "投票反对“不新了就完了”，就是相信旧东西还有价值。", "说反了：They will not put the factories out of business。"] },
    ],
  },
}

// 一眼认出来：看题干认题型，看选项认错法
export const sorts = {
  stem: {
    ask: "这个题干考的是哪一种？",
    t: ["细节", "推断", "主旨、标题", "段落大意", "例证、目的", "态度", "词义、句意"],
    q: [
      ["According to Paragraph 2, the new tax was introduced to", 0, "According to 加具体的事，回原文找那一句。"],
      ["It can be inferred from the text that small farms", 1, "inferred 是推断的记号。"],
      ["Which of the following is the best title for the text?", 2, "title 问全文。"],
      ["The second paragraph is mainly about", 3, "mainly 问大意，范围只有一段。"],
      ["The case of the two schools is cited to illustrate", 4, "is cited to illustrate，问例子帮了哪句观点。"],
      ["The author's attitude toward the reform can best be described as", 5, "attitude 问态度。"],
      ["The word \"check\" (Para. 3) is closest in meaning to", 6, "closest in meaning to 问词义。熟词，多半是另一个意思。"],
      ["Why did the company close its Leeds office?", 0, "why 加具体的事，去找原因那一句。"],
      ["The author implies that the survey", 1, "implies 是“话里有话”，就是推断。"],
      ["The text is mainly concerned with", 2, "text 加 mainly，问全文。"],
      ["The author mentions the Danish city in order to", 4, "in order to 问写它的目的。"],
      ["Dr Hale seems to regard the new drug with", 5, "regard ... with 后面填的是情绪词。注意问的是 Dr Hale，不是作者。"],
      ["By \"a leaking bucket\" (Para. 4), the author means", 6, "引了一个比喻，问它在这里的意思。"],
      ["Which of the following is true according to the last paragraph?", 0, "“哪项正确”要拿四个选项一个个回原文比，仍然是细节。"],
      ["We can learn from Paragraph 5 that the workers", 1, "learn from 有时直接考细节，有时要多走一步。先回原文，原文没有现成的话再推。"],
      ["The author's main purpose in writing the text is to", 2, "main purpose 加 text，问全文的目的，先看选项里的动词。"],
      ["Paragraph 3 mainly shows that", 3, "只问这一段。"],
      ["What does the experiment with mice suggest?", 4, "问实验说明了什么，去找它支持的观点。"],
      ["How does the author feel about the committee's decision?", 5, "feel about 就是态度。"],
      ["The phrase \"cut corners\" (Para. 2) most probably means", 6, "短语的意思，看前后句。"],
      ["All of the following are mentioned EXCEPT", 0, "三个提到过，找没提到的那个。先划掉找得到的。"],
      ["The author would most likely agree that", 1, "没有原话，要从作者的看法里推，也带一点态度。"],
    ],
  },
  trap: {
    ask: "这个选项错在哪里？",
    t: ["说过头", "说反了", "张冠李戴", "无中生有", "以偏概全", "没有错，就选它"],
    q: [
      ["Most of the shops lost money in the first year.|All the shops lost money.", 0, "Most 变成了 All。"],
      ["The plan failed not because of cost but because of poor timing.|The plan failed because it was too expensive.", 1, "not because of 后面的原因是被否定的。"],
      ["The mayor welcomed the bridge; residents feared the noise.|The mayor was worried about noise.", 2, "担心噪音的是居民。"],
      ["The museum opened at night for a month.|The museum raised its ticket price.", 3, "票价没有提过。"],
      ["The new timetable saved money but annoyed passengers, and it was dropped within weeks.|（主旨题）The new timetable saved money.", 4, "只说了一半，把后面更重要的丢了。"],
      ["Few of the volunteers dropped out.|Most volunteers stayed until the end.", 5, "Few dropped out 就是大多数留下来了，换了个说法。"],
      ["The drug may help some patients sleep.|The drug cures sleep problems.", 0, "may help some 变成了 cures，语气重了，范围也大了。"],
      ["Hardly anyone objected to the change.|The change met strong opposition.", 1, "Hardly anyone 是几乎没有人。"],
      ["In 1990 the school moved; in 2005 it admitted girls.|The school admitted girls in 1990.", 2, "两个年份配错了事。"],
      ["Young drivers have more accidents at night.|Young drivers sleep less than older ones.", 3, "听上去有道理，但原文没说。"],
      ["The author spends four paragraphs on city noise and one sentence on birds.|（标题）How Birds Survive in the City", 4, "一句话的细节当不了标题。"],
      ["Prices are no lower than they were a year ago.|Prices have not fallen over the past year.", 5, "no lower 就是没有降。"],
      ["The rule applies only to new buildings.|The rule applies to every building.", 0, "丢了 only，范围变大了。"],
      ["Critics say the test is unfair; the author finds their evidence thin.|The author thinks the test is unfair.", 2, "说不公平的是 Critics，作者反而觉得他们证据不足。"],
    ],
  },
}

// 完形每种空各练几道
export const kindLines = {
  text: [
    "The hall was cold; {1}, nobody left before the end.",
    "The road was closed, and {2} the market lost most of its trade.",
    "She spoke slowly {3} the children at the back could follow.",
    "{4} the tests are complete, the drug cannot be sold.",
    "Teachers were asked to pay more attention {5} how pupils work together.",
    "The city can no longer keep {6} with the demand for housing.",
    "The company has a long {7} of putting its customers first.",
    "The new law had little {8} on the price of milk.",
    "The guide warned us not to {9} the danger of the tide, which had caught many walkers.",
    "The letter was brief and {10}: it told us nothing that we could be sure of.",
    "The two brothers were {11} in every way: one loud and careless, the other quiet and exact.",
    "He lost his job in May. The {12} came as a shock, though he had seen the figures.",
    "Few people read the report. Those who {13} were alarmed by it.",
    "The bridge is safe, but it looks {14}, and tourists often turn back.",
  ],
  lines: true,
  q: [
    [["nevertheless", "therefore", "moreover", "for instance"], "逻辑：冷，却没人走，掉头。"],
    [["as a result", "in contrast", "on the whole", "in particular"], "逻辑：路封了，生意没了，因果。"],
    [["so that", "in case", "even if", "as though"], "逻辑：慢慢说是为了让后排听懂，目的。"],
    [["Until", "Since", "Because", "Although"], "逻辑：做完之前不能卖。until 加 cannot，“直到……才”。"],
    [["to", "for", "with", "at"], "搭配：pay attention to，看到 attention 就找 to。"],
    [["up", "on", "off", "out"], "搭配：keep up with，跟上。keep off 是远离，keep out 是挡在外面。"],
    [["tradition", "custom", "habitat", "manner"], "辨析：公司的长期做法用 a tradition of doing。custom 指一个地方的风俗，habitat 是栖息地。"],
    [["effect", "affair", "effort", "affect"], "搭配加辨析：have an effect on。affect 是动词，不能放在 little 后面。"],
    [["underestimate", "exaggerate", "undertake", "overtake"], "辨析：很多人出过事，所以别“低估”。exaggerate 是夸大，方向反了。"],
    [["vague", "plain", "sincere", "polite"], "复现：冒号后面就是解释，没有一样说得准，所以是含糊的。"],
    [["opposites", "neighbours", "partners", "equals"], "复现：一个吵，一个静，冒号后面在解释“相反”。"],
    [["news", "job", "salary", "holiday"], "复现：换个词说上一句的事，丢工作这件事就是 the news。"],
    [["did", "read", "do", "had"], "语法：did 代替 read the report。read 后面还缺宾语，时态也要跟着 were 走。"],
    [["fragile", "solid", "ancient", "costly"], "复现：but 掉头，safe 的反面；游客被吓回去，所以是看上去不结实。"],
  ],
}
