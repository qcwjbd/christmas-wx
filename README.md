# 微信圣诞树

这是一个适合微信内置浏览器打开的粉色圣诞树动画页面。

## 修改祝福语

打开页面后，点右上角「✎ 改祝福语」，输入内容，再点「应用」。

点「复制链接」会得到带祝福语的网址，发给微信好友后，对方打开就能看到你设置的祝福语。

也可以直接给网址加参数，例如：

`https://你的用户名.github.io/christmas-wx/#msg=圣诞快乐`

## 音乐

页面左上角有「♪ 音乐」按钮，点击后播放轻快版的《Jingle Bells》，再点一次关闭。音乐使用真实音频文件，适合微信内置浏览器。手机和微信浏览器需要用户主动点一下才能播放音频，这是浏览器的限制，属于正常现象。

## 部署到 GitHub Pages

在本目录执行：

```bash
gh auth login
gh repo create christmas-wx --public --source . --remote origin --push
gh api repos/你的用户名/christmas-wx/pages -f source.branch=main -f source.path=/
```

部署完成后，访问：

`https://你的用户名.github.io/christmas-wx/`
