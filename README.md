# Floatlands · 暂停星球

一颗由五块浮空小岛组成的「暂停星球」。捏一只自己的脑花（选衣服颜色、取名字），坐进飞船驾驶舱，挑一块地降落，四处走走：
烤火记心情、在蘑菇里找冯老师、骑羊过河、坐小火车、钓鱼、看情绪卡、在长椅上发呆看报纸、坐摩天轮……

三渲二（卡通色阶光照 + 描边）风格，基于 three.js r147，纯静态网页，没有构建步骤，手机和电脑都能玩。

| 地块 | 在这里可以 |
|---|---|
| 情绪森林 | 篝火边记录 / 翻看情绪日记，木屋纸条，蘑菇里藏着冯老师，12 棵树里藏着 6 种情绪卡，篝火旁的悬赏板列出能探索的事 |
| 发展峡谷 | 爬台阶登顶插旗，悬赏板，坐皮艇在雨林河里拐弯、撞进瀑布后面的传送门离开、穿过藤帘找到雾里的牛轭湖，看崖居，三只大象在沙地溜达、去浅滩喝水 |
| 番茄平原 | 在车站做番茄钟，番茄列车手册，坐小火车，走进番茄大棚，骑羊，冻库传送门 |
| 好生活之城 | 坐摩天轮看全城，踩上跑道跑得更快，数三只睡着的羊让好睡楼敲钟，从地铁口传送，好食友街区（食物造型的房子）习惯打卡，看红绿灯过马路，健身房门口的冯老师，长椅上发呆 / 看报纸 |
| 正念海岛 | 登灯塔看全岛，沙滩伞下迷你正念，叫船划船，雾海寻宝，念头冲浪，帆船上的渴求冲浪，宝箱 |

> 带「敬请期待」标签的卡片是还没接上正式内容的占位。

## 怎么玩

需要用一个本地服务器打开（直接双击 html 的话，部分素材会被浏览器拦下）：

```bash
node tools/serve.cjs          # 然后打开 http://localhost:8731/（会跳到 planet.html）
# 或者
npx serve .                   # 打开显示的地址，再进 planet.html
python3 -m http.server 8731   # 同上
```

| 操作 | 电脑 | 手机 |
|---|---|---|
| 走路 | WASD / 方向键，或点地面 | 点地面 |
| 互动 | 走近道具冒气泡后，点气泡或按 E / 空格 | 点气泡 |
| 转视角 | Z / X，或右上角按钮 | 左右滑 / 右上角按钮 |
| 看地图 | M，或点右上角小地图 | 点右上角小地图 |
| 镜头远近 | C，或右上角放大镜 | 右上角放大镜 / 双指 |
| 下船、下车、起身 | 右下角「离开」，或按方向键 | 右下角「离开」 |
| 换地块 / 回飞船 | 走进地块边上的传送门 | 同左 |

### 发布到 GitHub Pages

仓库 Settings → Pages → 从 main 分支根目录发布，玩家打开 `https://<用户名>.github.io/<仓库名>/`（根地址自动跳到 planet.html）。

## 页面

| 文件 | 是什么 |
|---|---|
| `index.html` | 只做一件事：跳到 planet.html |
| `planet.html` | **游戏入口**：开场 → 捏脑花 → 驾驶舱 → 星球选地块降落；从地块回来也先进驾驶舱 |
| `walk.html?b=forest` | 自由行走（`b=` forest / desert / plains / town / island）；加 `&debug` 显示开发提示和可走区域 |
| `planet-show.html` | 星球展示版（深色太空 + 绕飞的小飞船 + 穿过平原和峡谷、从城市地下经过的番茄列车；干净平涂画风，可整体拖动；放大只在这个审阅页里开着），给年度报告起始页嵌入用；逻辑和接法见 `src/planet/show.js` 开头 |
| `旧版/` | 留档的早期页面：五块地展示页 `gallery.html`、立体星球 `planet-3d.html`、单文件版，说明见 `旧版/README.md` |
| `catalog.html` | 物品清单（所有道具一览） |
| `film.html` | 脑花巡游短片 |
| `tools/style/lab.html` | 风格调试台（配合 `node tools/serve.cjs` 保存参数） |

## 想改内容

- **文字 / 卡片内容**：`src/content/content.js`。只改引号里的字就行；换行写 `\n`；不要用英文单引号。
- **小地图上标哪些任务和彩蛋**：`src/content/content.js` 末尾的 `map`。
- **哪些道具能互动**：`src/walk/interact-defs.js`。
- **飞船控制台道具 / 塔台台词**：`src/planet/cabin.js` 的 `PROPS` 和末尾 `openCabin`。
- **开场文案、捏脑花**：`src/planet/intro.js`；**衣服颜色、随机名字**：`src/profile.js` 的 `CLOTHES` / `NAMES`。
- **地块卡片（主题、在这里可以）**：`src/ui.js` 的 `BIOMES` 里的 `theme` / `can`。
- **交互框架和每次改动的记录**：`docs/交互框架说明.md`。

## 目录

```
planet.html / walk.html     游戏页面
src/profile.js              玩家资料（名字、衣服色、探索进度，存 localStorage）
src/planet/                 星球页（立体星球 planet-gen.js、开场与捏脑花 intro.js、驾驶舱 cabin.js；贴图版 planet-tex.js 备用）
src/walk/                   自由行走（walk.js 主逻辑、interact-defs.js 交互登记表）
src/content/content.js      所有弹窗卡片的内容
src/core/                   三渲二材质、描边、几何工厂、风格层
src/props/                  道具：树、建筑、火车、摩天轮、大象……
src/biomes/                 五块地各自的布局脚本
assets/                     图片素材（报纸截图等）
vendor/                     three.js r147 及扩展（MIT）
tools/                      本地服务器、地图 / 短片生成脚本、风格调试台
docs/                       说明文档、截图
星球绘制模板/                手绘星球贴图用的模板（贴图版星球用，现在正式版是立体星球）
旧版/                        留档的早期页面（不是正式游戏）
```

脚本是经典 `<script>`，共享全局作用域，加载顺序就是依赖顺序。

## 关键约定

- **坐标**：1 格 = 1 单位，地块中心在原点；格中心坐标 `u,v`（偶数边长时是半整数）。草皮顶面高度一般 `.25`。
- **terrain(N, fn, opts)**：`fn(u,v)` 返回 `{h, top, side, water?, wcol?, lava?}`。`water` 为水面高度，`wcol` 为该格水色（用于海水分层）。
- **mk(geo, color, {p, r, s, ol, to, mat})**：生成带描边的卡通网格；`ol:false` 关闭描边。
- **bk(B, geo, color, x, y, z, ry, s) + bake(B)**：小物件先进数组 B，最后合并成一次绘制。大量重复物件优先用它。
- **A.push((t,dt)=>{})**：注册每帧动画。
- **随机**：每块地用固定种子 `rng(11+k*97)`，每次刷新布局一致。
- **新增地块**：在 `src/ui.js` 的 `BIOMES` 里加一条（id、名称、天空色、资源），在 `src/biomes/` 写 `BUILD.<id>=function(){...}`，在 `view.js` 的 `LIGHT` 里加灯光，再在 `walk.html` / `planet.html` 里引入脚本。

## 致谢

- [three.js](https://threejs.org/)（MIT）
