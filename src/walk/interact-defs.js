/* 交互登记表：哪些道具能交互、怎么交互（自由行走页 walk.html 读这张表）
   ─────────────────────────────────────────────
   键 = 道具函数名（src/props/*.js 里的 function 名字）。地块代码一行都不用改：
   地块调用这些函数时，会自动登记成交互点，编号＝「地块:道具#第几个」，比如 town:bench#2。
   想只在某块地生效，键写成「地块:道具」，比如 'island:palm'，它会盖过通用的 'palm'。

   verb 动词（规则见交互策划页）：
     poke    拨弄：擦碰自动触发，不打断走路           react 道具反应 · me 主角反应 · color 粒子颜色
     collect 采集：靠近冒气泡 → 点 / 按 E             cd 几秒后能再采 · once 只能一次（用过后再点＝原地弹一下） · pop 飞出的小东西颜色
     rest    歇脚：靠近冒气泡 → 点，坐下，镜头推近    seat 道具上的座位点（道具自己的坐标）· soak:true 泡水里（顶毛巾、冒水纹、自言自语）· under 坐在离中心多远（伞下）
     content 内容：靠近冒气泡 → 点，打开视频 / 纸条 / 产品卡（配什么见 src/content/content.js）
     vista   观景：靠近冒气泡 → 点，镜头拉远慢慢环绕  climb:true 进门爬到塔顶（海岛灯塔）
     call    叫船：靠近冒气泡 → 点，牌子附近的水里浮上来一只小船（最多 3 只，多的沉底）
   采集加 content:true：采完弹出内容（海岛宝箱 → 体验卡）
   通用：r 触发半径（离道具中心）· front 站位在道具正面多远 · score 第一次互动加几分探索分
         focus:true 内容类的地标建筑：点了先把镜头推近，再弹卡片，走动才拉回来
         content:true 歇脚 / 观景坐稳后也弹出内容（招牌交互用）· block 会转的道具挡路半径（只挡路，不交互）
   react 可选：bounce 压扁弹起 · wiggle 左右摇 · hop 跳一下 · puff 冒一团小粒子
   me 可选：boing 被弹高 · startle 吓一跳往后退
*/
window.INTERACT_DEFS={
 // —— 歇脚 ——
 bench:      {verb:'rest', seat:[0,.18,.02], front:.32},
 'town:bench':{verb:'rest', seat:[0,.18,.02], front:.32, content:true}, // 好生活之城的长椅：坐下 → 发呆 / 看看报纸
 logSeat:    {verb:'rest', seat:[0,.16,0], front:.34},          // 情绪森林人际沟通：剧场前的两根木头凳，坐下面朝舞台
 campfire:   {verb:'rest', front:.55, content:true},            // 情绪森林招牌：烤火 → 情绪记录（产品占位）
 umbrella:   {verb:'rest', front:.32, under:.16, content:true, look:'lighthouse'}, // look：坐下时镜头把它也带进来，塔光跟着呼吸明暗。 正念海岛招牌：伞下坐 → 呼吸练习（产品占位）

 // —— 拨弄 ——
 mushroom:   {verb:'poke', r:.3,  react:'bounce', me:'boing'},
 // 情绪森林：先把树都登记上，walk.js 里只留布局指定的 12 棵（有亮晶晶的就是），点了树一晃 → 情绪卡（content.js 的 'forest:情绪树#n'）
 'forest:pine':      {verb:'collect', once:true, content:true, score:2, react:'wiggle', pop:'#9fe07a', emo:true},
 'forest:roundTree': {verb:'collect', once:true, content:true, score:2, react:'wiggle', pop:'#9fe07a', emo:true},
 'forest:acacia':    {verb:'collect', once:true, content:true, score:2, react:'wiggle', pop:'#c5dc6a', emo:true}, // 人际沟通那片的情绪树长成金合欢
 capybara:   {verb:'poke', r:.36, react:'bounce'},              // 发展峡谷河滩上的水豚
 cactus:     {verb:'poke', r:.34, react:'wiggle', me:'startle'},
 palm:       {verb:'poke', r:.36, react:'wiggle'},
 windmill:   {verb:'poke', r:.75, react:'wiggle'},
 fountain:   {verb:'poke', r:.9,  react:'puff', color:'#9fe6ff'},
 onigiriHouse:{verb:'poke', r:.95, react:'bounce'},              // 好食友街区其余几栋：碰一下弹一弹
 milkHouse:  {verb:'poke', r:.95, react:'bounce'},
 appleHouse: {verb:'poke', r:.95, react:'bounce'},
 puddingHouse:{verb:'poke', r:.95, react:'bounce'},
 flowerBed:  {verb:'poke', r:.42, react:'puff', color:'#ff9ad0'},

 // —— 采集（只是好玩 + 探索分，不进背包、不存档）——
 tomatoPlant:{verb:'collect', r:.42, cd:25, pop:'#e8392c'},
 waterTower: {verb:'collect', r:.6,  cd:8,  pop:'#4cc9f0'},
 chest:      {verb:'collect', once:true, score:5, pop:'#f4f0ff', react:'bounce'},
 'island:chest':{verb:'collect', once:true, score:5, pop:'#f4f0ff', react:'bounce', content:true}, // 海岛宝箱：打开后弹奖励卡（暂停豆）
 'island:palm':{verb:'collect', r:.42, cd:30, pop:'#a8743f', react:'wiggle'}, // 海岛的棕榈：摇椰子

 // —— 内容（不做室内：进门 = 看视频 / 拿纸条 / 打开产品卡）——
 house:      {verb:'content', focus:true},
 vineCave:   {verb:'content', focus:true, front:.75},                       // 情绪森林地标：焦虑应对的藤蔓山洞
 banyan:     {verb:'content', focus:true, front:.7},                        // 自我关怀的树洞大榕树
 hotSpring:  {verb:'rest', soak:true, seat:[.02,-.19,.52], front:1.5, r:1.9, score:2, block:1.2},          // 自我关怀地标：露天温泉：点了跳进去泡着，一走动就上岸（block：池子一圈不能踩进去）
 volcano:    {block:1.2},                                       // 小火山：只挡路，不交互
 talkHut:    {verb:'content', focus:true, front:.85},                       // 人际沟通的关系剧场（茅草顶小戏台）
 questBoard: {verb:'content', front:.42},                       // 篝火旁的任务悬赏板
 tent:       {verb:'content', focus:true},
 cliffHome:  {verb:'content', focus:true, front:.8},                        // 发展峡谷：岩壁里的崖居（放映）
 saloon:     {verb:'content', focus:true},
 greenhouse: {verb:'content', focus:true},
 barn:       {verb:'content', focus:true},
 mascot:     {verb:'poke', r:1.05, react:'bounce'},                         // 番茄平原的象征：大番茄，碰一下弹一弹
 railHouse:  {verb:'content', focus:true, front:.55},                       // 番茄平原招牌：车站（卡片标题「番茄列车」）→ 番茄钟（产品占位）
 scarecrow:  {verb:'content', focus:true, front:.45, r:.7},                 // 露天番茄田的地标
 glassHouse: {verb:'content', focus:true, front:.45, r:.8},                 // 番茄大棚：在门口看名字，也能直接走进去摘
 cafe:       {verb:'content', focus:true},                                  // 咖啡店（好生活之城已换成食物屋，留着给别的地块用）
 supermarket:{verb:'content', focus:true},
 church:     {verb:'content', focus:true, front:.95},                       // 好生活之城的好睡楼：睡眠EBP 的地标
 gym:        {verb:'content', focus:true, front:.75},                       // 健身房：健康生活的地标
 riceBowl:   {verb:'content', focus:true, front:1.05, r:1.35},              // 好食友街区的地标：饮食EBP
 toastHouse: {verb:'content', focus:true, front:.7, r:1},                   // 好食友街区：吐司屋 → 习惯打卡（产品占位）
 oldHall:    {verb:'content', focus:true},
 iceCream:   {verb:'content', focus:true, front:.35},
 tiki:       {verb:'content', focus:true},

 // —— 叫船（码头的牌子：附近水里浮上来一只小船）——
 boatSign:   {verb:'call', front:.3},

 // —— 番茄平原 ——
 'town:sheep':{verb:'collect', once:true, react:'bounce', pop:'#e7dcff', score:1}, // 好生活之城：树后睡着的三只，点一下数一只（walk.js 接着数、敲钟）
 sheep:      {verb:'content', r:.65},                           // 羊：咩咩叫 → 喂番茄 / 骑上去（坐骑）
 magazine:   {verb:'content', front:.3},                        // 站台上的《番茄列车手册》
 noticeBoard:{verb:'content', front:.35},                       // 隧道口告示牌
 fishingSpot:{verb:'content', front:.3},                        // 池塘钓鱼点 → 钓鱼小游戏

 // —— 观景 ——
 flag:       {verb:'vista', r:.75, score:3, content:true},      // 发展峡谷招牌：登顶 → 目标卡（产品占位）
 lighthouse: {verb:'vista', score:3, front:.68, r:.95, climb:true, content:true}, // 正念海岛：进门爬上塔顶，镜头拉到三座岛都看得见，过一会儿弹名字卡

 // —— 会转的道具：只声明挡路（不然「动过的不算障碍」会让人从中间穿过去）——
 carousel:   {block:.42}
};
