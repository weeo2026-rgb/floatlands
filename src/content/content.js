/* 内容表：建筑和招牌交互打开什么（视频 / 纸条 / 产品卡）。全部是占位，往这里填真东西就行。
   ─────────────────────────────────────────────
   items：一条内容。type 三种：
     note    纸条    title 标题 · text 正文（可换行）· hint 任务提示（带图钉那一行）
     video   视频    title · src 视频路径（放 assets/content/ 下，mp4）· poster 封面图（可省）· text 视频下的说明
                     src 填了但文件不存在，会显示「视频占位」
     product 产品卡  title · text · widget：'timer' 番茄钟 / 'breath' 呼吸圈 / 不填就是一个按钮（action 按钮字）
     产品卡可加 diary：{btn 按钮字 · title · list 过往条目}，卡上多一个「翻看」入口，点开是列表（篝火情绪日记在用）
   所有条目加 placeholder:true 会在卡片角上显示「占位」小标，真内容换上后删掉这一项。

   place：交互点 → 内容。键有三种写法，越具体越优先：
     '地块:道具#序号'（只这一个）> '地块:道具'（这块地的这种道具都用）> '道具'（所有地块）
   交互点的编号打开 walk.html?b=地块&debug=1 后在控制台的表里能看到。
   地块 id：forest 情绪森林 · desert 发展峡谷 · plains 番茄平原 · town 好生活之城 · island 正念海岛
*/
window.CONTENT={
 items:{
  // —— 招牌交互：每块地一个，挂产品功能（占位）——
  'product-mood':    {type:'product',placeholder:true,title:'篝火边 · 情绪记录',text:'火光暖暖的。记录一下现在的心情？\n（这里接产品的情绪日记功能）',action:'记下来',
                     diary:{btn:'翻看过往日记',title:'我的情绪日记',list:[ // 过往日记（模拟数据）：mood 心情词 · col 颜色 · date 日期 · text 内容
                       {date:'12月8日 周一',mood:'晴',col:'#ffc94a',text:'番茄钟连做了 4 个，晚上奖励自己一杯热可可。'},
                       {date:'12月6日 周六',mood:'多云',col:'#b9c3d6',text:'有点累，但出门晒了会儿太阳，好一些。'},
                       {date:'12月5日 周五',mood:'小雨',col:'#7fb2e5',text:'计划被打乱了，有点烦。先记下来，明天再说。'},
                       {date:'12月3日 周三',mood:'彩虹',col:'#ff9ad0',text:'和朋友聊到很晚，被好好地听见了。'},
                       {date:'12月1日 周一',mood:'晴',col:'#ffc94a',text:'新的一个月，给自己定了三个小目标。'}]}},
  'product-goal':    {type:'product',placeholder:true,title:'峰顶 · 成就展示',text:'爬上来了！！\n（这里接产品的成就展示）',action:'插旗'},
  'product-pomodoro':{type:'product',placeholder:true,title:'番茄列车',text:'专心 25 分钟。',widget:'timer'},
  'product-habit':   {type:'product',placeholder:true,title:'好食友街区·习惯打卡',text:'今天的小习惯完成了吗？\n（这里接产品的习惯打卡功能）',action:'打卡'},
  'product-breath':  {type:'product',placeholder:true,title:'沙滩伞下 · 迷你正念',text:'跟着圆圈，圈变大吸气，变小呼气。',widget:'breath'},

  // —— 情绪森林：情绪卡（藏在几棵树里，走过去点一下）——
  // act＝走过去做了什么（用文字演出来）；energy 能量高低、pleasant 愉不愉快，都是 -1 到 1，决定卡上四象限小图里点的位置
  'emo-joy':    {type:'emotion',act:'你踮起脚，摇了摇树枝……\n一张卡片晃晃悠悠飘了下来。',name:'开心',en:'Joy',energy:.65,pleasant:.75,body:'嘴角自己往上跑，脚步变轻快。',means:'有件对你重要的事，正在顺利进行。',try:'把这一刻记下来，难过的时候翻出来看看。'},
  'emo-anxious':{type:'emotion',act:'你敲了敲树干：咚、咚咚。\n树洞里探出一张卡片，抖个不停。',name:'焦虑',en:'Anxiety',energy:.7,pleasant:-.55,body:'心跳变快，肩膀不知不觉耸起来。',means:'你在乎接下来的事，想做好准备。',try:'先只做最小的那一步，做完再看下一步。'},
  'emo-angry':  {type:'emotion',act:'你对着树大喊了一声——\n叶子哗啦啦往下掉，里面夹着一张卡片。',name:'生气',en:'Anger',energy:.85,pleasant:-.8,body:'脸发烫，拳头想握紧。',means:'有条你看重的边界被碰到了。',try:'先走开十分钟，等身体降温再开口。'},
  'emo-sad':    {type:'emotion',act:'你靠着树坐了一会儿。\n一片叶子落在你头上，背面写着字。',name:'难过',en:'Sadness',energy:-.6,pleasant:-.65,body:'身体变沉，什么都不太想做。',means:'你失去了，或者没得到，一样在意的东西。',try:'允许自己慢一点，找个人说说，或者就抱抱自己。'},
  'emo-calm':   {type:'emotion',act:'你绕着树慢慢走了一圈。\n数到第七步，树根边多了一张卡片。',name:'平静',en:'Calm',energy:-.55,pleasant:.55,body:'呼吸又长又匀，肩膀松下来。',means:'此刻是安全的，不用急着去哪。',try:'多待一会儿，记住这种感觉在身体哪里。'},
  'emo-content':{type:'emotion',act:'你抱了抱这棵树，暖暖的。\n树皮缝里塞着一张卡片。',name:'满足',en:'Contentment',energy:-.25,pleasant:.8,body:'心里鼓鼓的，像刚吃饱。',means:'你拥有的，正好是你需要的。',try:'说一句谢谢，给自己，也给身边的人。'},

  // —— 好生活之城长椅：坐下 → 发呆 / 看看报纸（报纸＝暂停实验室资讯信息流，模拟占位，点不开）——
  'bench-town': {type:'choice',title:'长椅',text:'坐下来歇会儿。',options:[{label:'发呆'},{label:'看看报纸',go:'news-feed'}]},
  'news-feed':  {type:'feed',placeholder:true,title:'暂停实验室日报',sub:'今日资讯',list:[
    {img:'assets/content/news/n1.jpg',title:'为什么你比别人更容易累？',read:788,like:49},
    {img:'assets/content/news/n2.jpg',title:'如何做到刷手机想停就停？',read:325,like:20},
    {img:'assets/content/news/n3.jpg',title:'我的现实人生，怎样跟短剧一样爽？',read:1994,like:110},
    {img:'assets/content/news/n4.jpg',title:'如何成为一个能扛事儿的人？',read:8232,like:146},
    {img:'assets/content/news/n5.jpg',title:'一下班就瘫、一到周末就废，真不是因为懒！',read:258,like:11},
    {img:'assets/content/news/n6.jpg',title:'怎么才能不那么着急啊？',read:498,like:36}]},

  // —— 纸条：任务提示 / 游玩线索 ——
  'note-cabin':      {type:'note',placeholder:true,title:'小木屋·CBT综合',text:'门缝里夹着一张纸条：\n「冯老师出门采蘑菇了。\n去森林里找找它吧。」',hint:'去蘑菇多的地方看看'},
  'note-greenhouse': {type:'note',placeholder:true,title:'番茄大棚·拖延改善进阶',text:'今天的番茄熟了一大片，\n记得把红的摘下来。',hint:'去番茄田摘 5 颗番茄'},
  'mark-food':       {type:'note',placeholder:true,title:'好食友街区·饮食EBP'}, // 只放名字
  'note-market':     {type:'note',placeholder:true,title:'超市·饮食EBP',text:'牛奶 ×1\n面包 ×1\n一点点耐心 ×∞'},
  'mark-gym':        {type:'note',placeholder:true,title:'健身房·健康生活'}, // 只放名字
  'note-hall':       {type:'note',placeholder:true,title:'旧馆留言簿',text:'「慢慢来，比较快。」\n——某位路过的脑花',hint:'去喷泉边看看'},
  'note-cafe2':      {type:'note',placeholder:true,title:'咖啡杯垫上的字',text:'生活锚点Live'},
  'note-ice':        {type:'note',placeholder:true,title:'冰淇淋车 · 今日限定',text:'番茄味（真的有）\n海盐味\n冯老师定制'},
  'note-island':     {type:'note',placeholder:true,title:'海边小屋·正念专项上',text:'如果你读到这张纸条，\n说明你已经划船到了西南边的小岛。',hint:'宝箱在北边的雾海里'},

  // —— 冯老师（森林蘑菇里的彩蛋猫）：type choice＝几个选项按钮，go 打开另一条内容 · do:'purr' 喂猫条呼噜 · do:'rua' rua 一下的小动作 ——
  'cat-feng':        {type:'choice',title:'冯老师',text:'冯老师歪着头看你，尾巴竖得高高的。',options:[{label:'rua一下',do:'rua',go:'daily-feng'},{label:'喂猫条',do:'purr'}]},
  // type daily＝日签卡：自动显示今天日期 · img 插图（不填显示占位）· text 金句 · from 落款
  'daily-feng':      {type:'daily',placeholder:true,title:'今日日签',text:'慢一点也没关系，\n晒太阳也是正经事。',from:'—— 冯老师'},

  // —— 海岛帆船：靠近时帆船停下、冒气泡，点了才弹 ——
  'sail-surf':       {type:'choice',title:'帆船',text:'帆船慢慢停了下来，海浪一下一下拍着船身。',options:[{label:'做一个渴求冲浪',go:'surf-audio'}]},
  'surf-audio':      {type:'product',placeholder:true,title:'渴求冲浪',text:'（接渴求冲浪音频）',action:'好的'},

  // —— 海岛灯塔：登上塔顶以后弹 ——
  'lighthouse-live': {type:'note',placeholder:true,title:'经典正念Live'}, // 只放名字

  // —— 城市摩天轮：转过最高处以后弹 ——
  'ferris-live':     {type:'note',placeholder:true,title:'生活锚点Live'}, // 只放名字

  // —— 海岛宝箱：奖励（type card＝蓝黄卡片）——
  'reward-beans':    {type:'card',placeholder:true,title:'获得奖励',big:'暂停豆 ×100'}, // big＝居中大字

  // —— 好生活之城健身房门口的冯老师 · 选项 say：选完关卡片，冯老师说这句 ——
  // （备用写法：need:'道具' + else:'另一条'＝手里有这样东西才弹这条；give:'道具'＝打开时拿到。现在没在用）
  'cat-gym':         {type:'choice',title:'冯老师',text:'喵嗷，欢迎来好生活之城，你想在一天中建立哪些锚点？',
                      options:[{label:'早安正念体验',say:'喵嗷～'},{label:'午安正念体验',say:'喵嗷～'},{label:'晚安正念体验',say:'喵嗷～'}]},

  // —— 番茄平原 ——
  // type book＝分页手册：pages 每页 h 小标题 / text 正文 · done 结束按钮字 · then 读完再弹哪一条
  'manual':          {type:'book',placeholder:true,title:'《番茄列车手册》',done:'已阅',then:'manual-got',pages:[
                       {h:'欢迎乘坐番茄列车',text:'（占位）番茄列车是番茄平原的小火车。'},
                       {h:'乘车须知',text:'（占位）1. 在站台黄线后候车\n2. 列车进站停稳后再上车'},
                       {h:'车票',text:'（占位）车票在车站领。\n专心 25 分钟，就能换一张票。'}]},
  'manual-got':      {type:'card',title:'获得「番茄列车手册」',text:'快去车站乘车吧！'},
  'mark-field':      {type:'note',placeholder:true,title:'番茄田·拖延改善基础'}, // 只放名字
  'tunnel-notice':   {type:'note',title:'告示牌',text:'交出 1000 个番茄，\n进入隧道。'},
  // 羊：选项 do＝动作 · feedSheep 喂番茄 · rideSheep 骑上去
  'sheep-choice':    {type:'choice',title:'小羊',text:'咩～咩～',options:[{label:'喂它吃番茄',do:'feedSheep'},{label:'骑上去！',do:'rideSheep'}]},
  // type fishing＝钓鱼小游戏 · fish 能钓到什么（n 名字 · c 颜色）
  'fishing':         {type:'fishing',title:'池塘钓鱼',text:'抛竿，等浮漂往下一沉，看准绿色那段收竿。',
                      fish:[{n:'小鲫鱼',c:'#9fb4c8'},{n:'番茄鱼',c:'#e8392c'},{n:'金鱼',c:'#ffb347'},{n:'胖头鱼',c:'#8a9a7a'},{n:'一只旧靴子',c:'#6b4428'}]},

  // —— 情绪森林地标（训练营入口，正式内容还没接）——
  'mark-cave':       {type:'note',placeholder:true,title:'藤蔓山洞·焦虑应对',text:'洞口的藤蔓轻轻晃着。\n你往里喊了一声，\n回声一圈一圈，慢慢变小了。'},
  'mark-spring':     {type:'soak',title:'露天温泉·自我关怀',lines:['呼……好暖和','今天先不赶路了','肩膀松下来了','再泡五分钟','什么都不用想']}, // 不弹卡片：跳进去泡着，头顶轮流冒这几句
  'mark-banyan':     {type:'note',placeholder:true,title:'树洞榕树·自我关怀',text:'你把耳朵贴近树洞。\n里面有个很小的声音说：\n「今天也辛苦啦。」'},
  // type letter＝一封信：list 是带序号的清单，sign 落款。看完榕树卡片后从树上掉下来
  'letter-care':     {type:'letter',placeholder:true,title:'自我关怀清单',list:['喝一杯温水，慢慢喝完。','对自己说一句：今天已经很不容易了。','找个舒服的姿势，发呆三分钟。','把一件「必须做」改成「可以明天做」。','想一个让你安心的人，或者一只猫。'],sign:'—— 老榕树'},
  'mark-hut':        {type:'note',placeholder:true,title:'关系剧场·人际沟通',text:'还没开场，幕布后面在小声对词。\n长颈鹿说：「我听见你了。」\n豺狗说：「哼。……好吧，我也听见了。」'},
  // type quest＝悬赏板：key 是交互点编号的开头，玩过就算完成 · n 要几个 · emo 按六种情绪算 · reward 要和实际加的探索分对上
  'quest-forest':    {type:'quest',title:'情绪森林 · 悬赏板',list:[
    {title:'星光收集者',zone:'全森林',key:'forest:情绪树',n:6,emo:true,reward:'每棵树 +2 探索分',text:'有些树顶飘着星光。摇一摇，集齐六种情绪卡。'},
    {title:'寻猫启事',zone:'CBT综合 → 焦虑应对',key:'forest:冯老师',reward:'+5 探索分',text:'黄白小猫一只，出门采蘑菇至今未归。线索在小木屋的门缝里。'},
    {title:'守火人',zone:'情绪EBP',key:'forest:campfire',reward:'+2 探索分',text:'在篝火边坐下，给今天的心情添一根柴。'},
    {title:'帐篷放映员',zone:'情绪EBP',key:'forest:tent',reward:'+2 探索分',text:'帐篷里好像在放什么，掀开帘子看一眼。'},
    {title:'回声探险',zone:'焦虑应对',key:'forest:vineCave',reward:'+2 探索分',text:'过桥，穿过最弯的那条林间路，找到藤蔓盖住的山洞。'},
    {title:'树洞来信',zone:'自我关怀',key:'forest:树洞信',reward:'+4 探索分',text:'温泉边的老榕树会小声说话。听它说完，等一封信掉下来，拆开看看。'},
    {title:'两种语言',zone:'人际沟通',key:'forest:talkHut',reward:'+2 探索分',text:'长颈鹿和豺狗同住一片草地。关系剧场还没开场，去听听它们在后台对什么词。'}]},

  // —— 发展峡谷 ——
  'quest-desert':    {type:'quest',title:'发展峡谷 · 悬赏板',list:[
    {title:'谁能登顶',zone:'有效努力',key:'desert:flag',reward:'+3 探索分',text:'最高的那座台地上插着一面小绿旗。有两段台阶，一段一段来。'},
    {title:'划一趟河',zone:'优势探索',key:'desert:boat',reward:'+2 探索分',text:'两棵椰子树中间停着一只皮艇。坐上去，顺着河能拐三个大弯，一直划到河水落下浮岛的地方。'},
    {title:'树荫下歇一歇',zone:'优势探索',key:'desert:logSeat',reward:'+2 探索分',text:'往东南走到河岸边，有一截长青苔的倒木。坐下来，看看河水往哪边流。'},
    {title:'岩壁里的人家',zone:'优势探索',key:'desert:cliffHome',reward:'+2 探索分',text:'西岸的岩壁凹进去一块，里面好像在放映什么。'},
    {title:'瀑布后面',zone:'优势探索',key:'desert:waterfall',reward:'+3 探索分',text:'上游的瀑布，水帘后面好像透着光。坐皮艇撞进去看看？'},
    {title:'藤帘那边',zone:'优势探索',key:'desert:oxbow',reward:'+2 探索分',text:'河弯处有条窄水道，口上垂着一道藤帘，里头雾蒙蒙的。直接穿过去看看？'}]},

  // —— 视频（src 先留空 / 指到还不存在的文件，会显示占位）——
  'video-tent':      {type:'video',placeholder:true,title:'帐篷·情绪EBP',src:'assets/content/tent.mp4',text:'占位：这里放一段情绪营短片'},
  'video-saloon':    {type:'video',placeholder:true,title:'崖居放映会',src:'assets/content/saloon.mp4'},
  'video-barn':      {type:'video',placeholder:true,title:'谷仓里的老电视',src:'assets/content/barn.mp4'},
  'video-church':    {type:'video',placeholder:true,title:'好睡楼·睡眠EBP',src:'assets/content/church.mp4'},
  'video-tiki':      {type:'video',placeholder:true,title:'椰子小屋·正念专项下',src:'assets/content/tiki.mp4'}
 },
 place:{
  'forest:campfire':'product-mood',  'forest:house':'note-cabin',   'forest:tent':'video-tent',
  'forest:vineCave':'mark-cave',     'forest:banyan':'mark-banyan',  'forest:hotSpring':'mark-spring',  'forest:树洞信':'letter-care',  'forest:talkHut':'mark-hut',    'forest:questBoard':'quest-forest',
  'desert:flag':'product-goal',      'desert:questBoard':'quest-desert','desert:cliffHome':'video-saloon',
  'plains:railHouse':'product-pomodoro','plains:glassHouse':'note-greenhouse','plains:scarecrow':'mark-field',
  'town:riceBowl':'mark-food',        'town:toastHouse':'product-habit',
  'town:ferris':'ferris-live',
  'town:gym':'mark-gym',             'town:church':'video-church',      'town:iceCream':'note-ice',
  'forest:冯老师':'cat-feng','town:bench':'bench-town',
  'forest:情绪树#0':'emo-joy','forest:情绪树#1':'emo-anxious','forest:情绪树#2':'emo-angry','forest:情绪树#3':'emo-sad','forest:情绪树#4':'emo-calm','forest:情绪树#5':'emo-content',
  // 6~11：同样六种情绪的第二棵树（顺序要和 0~5 一样，收集进度按六种情绪算）
  'forest:情绪树#6':'emo-joy','forest:情绪树#7':'emo-anxious','forest:情绪树#8':'emo-angry','forest:情绪树#9':'emo-sad','forest:情绪树#10':'emo-calm','forest:情绪树#11':'emo-content',
  'island:sailboat':'sail-surf','island:chest':'reward-beans','town:冯老师':'cat-gym',
  'plains:magazine':'manual','sheep':'sheep-choice',
  'noticeBoard':'tunnel-notice','fishingSpot':'fishing','barn':'video-barn', // 平原改版后暂时没摆这几样，摆到哪块地都能用
  'island:umbrella':'product-breath','island:lighthouse':'lighthouse-live','island:house':'note-island',  'island:tiki':'video-tiki'
 },
 /* 右上角小地图上的提示：每块地一张单子，做过了自动消失。交互点编号同 place（写开头就行，'forest:tent' 包含 'forest:tent#0'）
      key   做完哪个交互点就算完成 · n 要做几次才算（不写＝1）
      after 先玩过哪个才出现（纸条、悬赏板给线索 → 地图上多一个记号）
      near  主角走到多近才冒出来（格），不写＝一直标着
      egg:true 彩蛋：画粉色「?」圈，只圈大概范围，不标准确位置；不写＝黄色「!」，标在准确位置
      at    记号画在哪个交互点旁边（目标还没出现时用）· pos:[x,z] 直接写坐标 · star:true 情绪树专用 */
 map:{
  forest:[
   {key:'forest:questBoard'},                                             // 先只标悬赏板，看过以后任务才铺开
   {key:'forest:情绪树', star:true, after:'forest:questBoard'},
   {key:'forest:house',     after:'forest:questBoard'},                   // 寻猫启事：先去木屋看纸条……
   {key:'forest:冯老师',    after:'forest:house', at:'forest:mushroom', egg:true}, // ……再圈出蘑菇多的那一片
   {key:'forest:campfire',  after:'forest:questBoard'},
   {key:'forest:tent',      after:'forest:questBoard'},
   {key:'forest:vineCave',  after:'forest:questBoard'},
   {key:'forest:banyan',    after:'forest:questBoard'},
   {key:'forest:树洞信',    after:'forest:banyan', at:'forest:banyan', egg:true, r:1.3},
   {key:'forest:talkHut',   after:'forest:questBoard'},
   {key:'forest:hotSpring', near:3.2, egg:true}],
  desert:[
   {key:'desert:questBoard'},                                             // 先只标悬赏板，看过以后任务才铺开
   {key:'desert:flag',      after:'desert:questBoard'},
   {key:'desert:boat', pos:[1,1.6], after:'desert:questBoard'},
   {key:'desert:waterfall', pos:[-6.1,2.5], egg:true, r:1.3},                // 传送门藏在瀑布后面：唯一的出口，所以一开始就圈出来
   {key:'desert:oxbow',     pos:[.6,6.8],   egg:true, r:1.2, after:'desert:boat'}, // 藤帘后面的牛轭湖：坐过船才圈
   {key:'desert:logSeat',   after:'desert:questBoard'},
   {key:'desert:cliffHome', after:'desert:questBoard'}],
  plains:[
   {key:'plains:railHouse'},{key:'plains:scarecrow'},{key:'plains:glassHouse'},
   {key:'plains:tomatoPlant', n:5, after:'plains:glassHouse', egg:true, pos:[-2.7,-2.2], r:2}, // 大棚的纸条：去番茄田摘 5 颗番茄
   {key:'plains:magazine'},
   {key:'plains:train',     after:'plains:magazine', pos:[-.1,5]},       // 看完手册：去站台坐车
   {key:'plains:coldStore', egg:true, pos:[-.1,-4.7], r:1.2},              // 传送门藏在冻库里：唯一的出口，所以一开始就圈出来
   {key:'plains:骑羊',      near:2.6, pos:[5.45,2], egg:true, r:1.1},
   {key:'plains:sheep#2',   near:2.6, pos:[5.05,-4.9], egg:true, r:1}],         // 溜进大棚睡觉的羊：走近了才圈
  town:[
   {key:'town:ferris'},                                                   // 先只标摩天轮，坐到最高处看过，全城的提示才铺开
   {key:'town:metro',       egg:true, pos:[-1.1,2.5], r:1},               // 传送门藏在地铁口：唯一的出口，所以一开始就圈出来
   {key:'town:gym',         after:'town:ferris'},
   {key:'town:church',      after:'town:ferris'},
   {key:'town:riceBowl',    after:'town:ferris'},                         // 好食友街区
   {key:'town:toastHouse',  after:'town:ferris'},                         // 习惯打卡，也在街区里
   {key:'town:bench#1',     after:'town:ferris'},                         // 社区公园的长椅
   {key:'town:fountain',    after:'town:ferris', egg:true},
   {key:'town:冯老师',      near:2.6, egg:true, r:1},
   {key:'town:sheep#0',     near:2.4, egg:true, r:1},{key:'town:sheep#1', near:2.4, egg:true, r:1},{key:'town:sheep#2', near:2.4, egg:true, r:1}], // 树后睡着的羊：走近了才圈
  island:[
   {key:'island:lighthouse'},                                             // 先只标灯塔，登上去看过，全岛的提示才铺开
   {key:'island:umbrella',  after:'island:lighthouse'},
   {key:'island:house',     after:'island:lighthouse'},
   {key:'island:tiki',      after:'island:lighthouse'},
   {key:'island:surf',      after:'island:lighthouse', pos:[-3,5.65], egg:true, r:1.4}, // 念头冲浪：左边小岛的近海
   {key:'island:chest',     after:'island:lighthouse', pos:[-1,-6.4], egg:true, r:1.7}, // 雾海里的沙洲
   {key:'island:sailboat',  near:3, egg:true, r:1.2}]
 }
};
