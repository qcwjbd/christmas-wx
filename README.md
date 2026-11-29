# 微信圣诞树

按参考视频还原的**蓝白粒子圣诞树**纯代码动画（Canvas 绘制，不是视频文件），适合微信内置浏览器和手机打开。

- 自适应布局：竖屏时树居中、祝福语在树下方水面；横屏按参考画面排版。
- 性能优化：手机自动降低粒子数量与清晰度，检测到持续掉帧时进一步降级，保证流畅。
- 单文件 `index.html`（约 256KB）：字体和音乐已内嵌，无需任何外部依赖。

线上地址：`https://qcwjbd.github.io/christmas-wx/`

## 修改祝福语

打开页面后，点右上角「✎ 改祝福语」，输入内容，再点「应用」。

也可以直接给网址加参数，例如：

`https://qcwjbd.github.io/christmas-wx/#msg=天天开心`

## 音乐

左上角「♪」按钮播放轻快版《Jingle Bells》，再点一次关闭。微信内置浏览器需要用户主动点一下才能播放音频，这是浏览器限制，属于正常现象。

## 保存离线 HTML

在「改祝福语」面板中点「保存 HTML」，会下载一个包含音乐和祝福语的单文件 HTML，可离线打开或直接发给别人（微信里建议用「在浏览器打开」）。

## 本地构建

源码是 `canvas-reproduction.html`（含 `__FONT_DATA__` / `__MUSIC_DATA__` 占位符），运行下面的命令生成 `index.html` 并同步到 `F:\小猪\圣诞树.html`：

```bash
node build.js
```

构建需要 `F:/小猪/great-vibes.woff2`（祝福语字体）和本目录的 `jingle-pop.mp3`（音乐）。

## 部署到 GitHub Pages

改动后推送到 `main` 分支即可自动更新：

```bash
git add -A
git commit -m "更新内容"
git push
```
