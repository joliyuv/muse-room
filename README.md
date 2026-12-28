# muse-room

A Claude skill that walks you through building a 3D room for your own Muse, from zero. No coding needed: you bring the pictures, look at each result and say what is wrong. Claude writes, checks and packs the room as a single `index.html` for your Muse Space.

一个 Claude skill，一步一步带你从零搭一间自己的 Muse Room。不用会写代码：你准备图片、看效果、说哪里不对，Claude 负责写、检查和打包，最后得到一个可以放进 Muse Space 的 `index.html`。

[English](#english) | [中文说明](#中文)

---

## English

### Workflow

1. **Pictures**: ask Muse to draw your character (front, side, back) and a room seen from a 45° angle.
2. **Brief**: give the pictures to Claude Code. It writes a one-page brief and tells you what is missing.
3. **Character**: only the character, checked from every side. Get the face right first.
4. **Room**: furniture, light for each time of day, and a window view with real depth.
5. **Movement**: walking, working, sleeping, each checked from several directions.
6. **Buttons and phone layout**: time, weather, tapping, and a "see the face" camera.
7. **Handoff**: one HTML file in a ZIP, sent to Muse to place in your Space unchanged.

Claude stops after every stage and waits for your OK.

### Install

You need [Claude Code](https://claude.com/claude-code) and Node.js. The automatic screenshots also need Google Chrome.

```bash
git clone https://github.com/joliyuv/muse-room.git
mkdir -p ~/.claude/skills
cp -R muse-room/muse-room ~/.claude/skills/
```

Restart Claude Code, open a folder that holds your pictures, and type:

```
/muse-room I want to build a room for my character. The pictures are in this folder. Look at them first and tell me what is missing.
```

The skill files are written in Chinese. Claude is told to answer in your language. The starter's button labels are Chinese placeholders, so ask Claude for English labels if you want them.

### Good to know

- `muse-room/starter/` is a small working page with placeholder boxes and a placeholder character. Your own design replaces them.
- I made my own room with Claude Code first and then wrote the process down as this skill. It has not yet been tested with many different characters.
- I found no official documentation on file size or technical limits for Muse Spaces.

### Thanks

Inspired by the Muse room of Daisuke Nagai ([@310u8](https://x.com/310u8/status/2136250578976096551)). Approving stage by stage, drawing fewer frames when idle and handing over a ZIP come from the workflow shared by もち ([@___mochi_mlife](https://x.com/___mochi_mlife/status/2136794232874774733)).

A personal project, not affiliated with Meta or Anthropic.

---

## 中文

### 流程

1. **准备图**：让 Muse 画角色的正侧背三面，和一张斜 45° 的房间图。
2. **说明书**：把图交给 Claude Code，它会写一页房间说明书，指出缺什么。
3. **角色**：只做角色，每个方向都看一遍，先把脸做对。
4. **房间**：家具、不同时段的光线、有远近的窗景。
5. **动作**：走路、工作、睡觉，每个动作从几个方向检查。
6. **按钮和手机界面**：时间、天气、点击，还有“看正脸”。
7. **交付**：一个 HTML 文件，打包成 ZIP，让 Muse 原样放进 Space。

每个阶段做完，Claude 都会停下来等你确认。

### 安装

需要 [Claude Code](https://claude.com/claude-code) 和 Node.js，自动截图检查还需要 Google Chrome。用上面的命令安装，重新打开 Claude Code，在放图片的文件夹里输入：

```
/muse-room 我想给我的角色做一间房间，素材在这个文件夹里。先看素材，告诉我还缺什么。
```

更多说明见 [muse-room/README.md](muse-room/README.md)。
