// 脑花巡游短片 film.html → 竖屏 mp4（逐帧截图，画面稳定不掉帧）
//   用法（在 floatlands/ 下）：
//     source ~/Desktop/代码映画/env.sh && node tools/render_film.cjs            → out/脑花巡游_竖屏.mp4
//     source ~/Desktop/代码映画/env.sh && node tools/render_film.cjs stills 3,5.5,9   → out/stills/ 下抽几帧 png 先看
//   借用「代码映画」的 playwright、本机 Chrome、「视频模板」的 ffmpeg（见 env.sh）
const path = require('path'), fs = require('fs'), { spawn } = require('child_process');
const { chromium } = require(path.join(process.env.HOME, 'Desktop/代码映画/node_modules/playwright'));
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'out');
const [mode, arg] = process.argv.slice(2);
const FF = process.env.FFMPEG || 'ffmpeg';

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--allow-file-access-from-files', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.error('PAGE ERROR', e.message));
  p.on('console', m => m.type() === 'error' && console.error('CONSOLE', m.text()));
  await p.goto('file://' + path.join(ROOT, 'film.html') + '?render');
  await p.waitForFunction(() => window.FILM);
  await p.evaluate(() => document.fonts.ready);
  const { frames, fps } = await p.evaluate(() => ({ frames: FILM.frames, fps: FILM.fps }));
  const el = await p.$('#film');
  fs.mkdirSync(OUT, { recursive: true });

  if (mode === 'stills') {   // 抽帧：必须从头逐帧推进（动画有状态），只在指定秒数截图
    const want = (arg || '3,8,12,16,20,24').split(',').map(s => Math.round(+s * fps));
    const dir = path.join(OUT, 'stills'); fs.mkdirSync(dir, { recursive: true });
    for (let i = 0; i <= Math.max(...want); i++) {
      await p.evaluate(i => FILM.frame(i), i);
      if (want.includes(i)) { const f = path.join(dir, `t${(i / fps).toFixed(1)}s.png`); await el.screenshot({ path: f }); console.log(f) }
    }
    await b.close(); return;
  }

  const out = path.join(OUT, '脑花巡游_竖屏.mp4');
  const ff = spawn(FF, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p', '-color_range', 'tv', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-movflags', '+faststart', out],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let i = 0; i < frames; i++) {
    await p.evaluate(i => FILM.frame(i), i);
    ff.stdin.write(await el.screenshot({ type: 'jpeg', quality: 95 }));
    if (i % 60 === 0) console.log(`${i}/${frames}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  await b.close(); console.log('完成', out);
})();
