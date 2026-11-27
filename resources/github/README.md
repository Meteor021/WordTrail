# 便携版 GitHub CLI

`resources/github/` 是便携版放置 `gh.exe` 的位置。

- 源码仓库不提交 `gh.exe`（见根目录 `.gitignore`），但保留 GitHub CLI 的 `LICENSE`。
- `npm run pack` 会优先复制本目录的 `gh.exe`；如果这里没有，会尝试从 PATH 中查找 `gh`。
- 应用运行时也会先找 `resources/github/gh.exe`，找不到再使用 PATH 中的 `gh`。
- 重新分发时请一并保留本目录的 `LICENSE`（MIT，Copyright (c) 2019 GitHub Inc.）。
