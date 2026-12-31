# muse-room skill

教 Claude 一步一步帮你搭一间自己的 Muse Room。你准备图片、看效果、说哪里不对，代码由 Claude 写。

## 安装

- **Claude Code（推荐）**：把整个 `muse-room` 文件夹放进 `~/.claude/skills/`，重新打开 Claude Code，输入 `/muse-room`。
- **Claude 网页或桌面版**：在 Skills 设置里上传 `muse-room.zip`，并打开“代码执行”。菜单位置请以官方说明为准：https://support.claude.com/en/articles/12512180-using-skills-in-claude 。这种方式我没有完整测试过。

需要 Node.js。自动截图检查还需要 Google Chrome。

## 开始

把角色图和房间图放进一个新文件夹，在那里打开 Claude Code，输入：

> /muse-room 我想给我的角色做一间房间，素材在这个文件夹里。先看素材，告诉我还缺什么。

## 跟着你当地的时间和天气

告诉 Claude 你在哪个城市就行。房间会按当地的时间、日出日落和天气变化，不需要密钥，也不用手机定位。没有网络时照常打开，天气可以手动切换。

Muse 的 Space 是否允许页面联网，我还没有确认。可以先用 `starter/net-test.html` 测一下。

天气数据来自 [Open-Meteo](https://open-meteo.com/)（CC BY 4.0），免费接口只限非商业用途。

## 说明

我先用 Claude Code 做完了自己的房间，再把过程整理成这个 skill。骨架能正常运行和打包，换成你的角色后效果如何，取决于素材和来回修改的次数。

`starter/` 是可运行的骨架，角色和家具只是占位。Three.js 使用 MIT 许可。

灵感和做法参考了 X 上的两位创作者：Daisuke Nagai（@310u8）的 Muse 房间，以及もち（@___mochi_mlife）公开的制作流程，其中分阶段确认、按需降低帧数、用 ZIP 交给 Muse 的做法来自もち的分享。

这是个人整理，与 Meta、Anthropic 没有关系。
