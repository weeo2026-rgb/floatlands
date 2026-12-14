# 旧版页面（留档，不是正式游戏）

正式游戏入口是根目录的 `planet.html`（打开网站根地址会自动跳过去），地块里走路是 `walk.html`。

| 文件 | 是什么 |
|---|---|
| `gallery.html` | 最早的五块地展示页：每块地一张卡，单独旋转查看（原来的 index.html） |
| `planet-3d.html` | 早期的立体星球页面，没有开场和驾驶舱（立体星球本身已经接回正式的 planet.html） |
| `floatlands-standalone.html` | 很早打包的单文件版（three.js 走 CDN），没有交互 |

前两个页面头部有 `<base href="../">`，所以还能用项目根目录的 `src/`、`vendor/`、`css/`，用本地服务器打开 `http://localhost:8731/旧版/gallery.html` 即可。
