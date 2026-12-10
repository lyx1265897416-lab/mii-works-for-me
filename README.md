# Mii Works for Me · 咪替我上班（外国演员版）

Vicky 作品集「互动剧集」里的连续短剧播放页：27 集确认版（带中英字幕的成片），可选集、自动连播、记住看到哪一集。

- 在线观看：https://lyx1265897416-lab.github.io/mii-works-for-me/
- 语言：链接加 `?lang=zh` / `?lang=en`（作品集按当前语言自动带上）
- 中文模式（`ep/EPxx.mp4`）：确认版仓库 mii-work-confirmed（私有）每集 Release 里的 `EPxx_subtitled.mp4`（中英双语字幕），原文件原字节
- EN 模式（`ep/en/EPxx.mp4`）：同一集的 `EPxx_clean.mp4` + 确认版时间线的文字轨，只留英文字幕，片头标题、时间提示、系列角标换成英文；`python3 tools/render_en.py <clean 目录> ep/en`
- 播放页右上角「中 / EN」切换，带着当前进度换片；作品集切换语言时也会通知播放页（postMessage `{type:'vicky-language', lang}`）
- 改标题或加集：改 `episodes.json`（英文标题在 `tools/episodes.py`），再跑 `python3 tools/build.py`
