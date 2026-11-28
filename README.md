# 词迹 WordTrail

阅读时遇到生词，查一下就会收入词库。把第一次遇见它的句子一起留下，下次复习时，先读原句，再回想它的意思。

界面是中文的，学习数据默认保存在本机。英文查词先显示可用的离线结果，再补充中文维基词典释义。支持把词库同步到**你自己的 GitHub 私有仓库**，不依赖任何人的个人账号。

[下载 Windows 64 位便携版](https://github.com/Meteor021/WordTrail/releases/latest) · [配置 GitHub 私有同步](#配置自己的私有同步)

## 使用截图

以下截图使用演示词库。

### 查一个词，自动收入词库

输入单词或短语，查看音标、释义和例句。查过的词会自动出现在词库里，可以加星标方便以后筛选。

![查找 serendipity 后显示音标、在线释义和离线释义](docs/lookup.png)

### 保存遇见这个词的原句

在词条里点击「添加我的原句」，粘贴阅读或听力里遇到的句子，也可以附上中文翻译。

![词条详情中的我的原句与自动例句](docs/example.png)

### 翻卡复习

先回想词义，卡住时可以点「看例句提示」。翻开答案后，选「忘记」「模糊」或「记得」，词迹会调整下次复习时间。

![翻开复习卡后查看释义、保存的原句和三个评分选项](docs/review.png)

### 回顾本周查过的词

打开「汇总」，查看本周的新词和复习记录。点击「复习本周词汇」集中回顾，也可以导出 Markdown。

![每周汇总中的查词统计、图表和复习本周词汇按钮](docs/weekly.png)

## 功能

- **查词**：输入英文单词或短语，显示音标、词性、中文释义、英文释义、词形变化；支持中文反查英文。
- **自动收录**：查过的词自动进入词库，去重并记录查询次数；可加星标、标记已掌握、删除。
- **固定例句**：每个词可以保存多条自己的原句和多条 Tatoeba 例句。自动例句优先采用有中文译文的句子，可以继续追加。自己的原句可逐条编辑，复习时优先显示。
- **每日复习**：按 1 / 2 / 4 / 7 / 15 / 30 / 60 天的间隔安排复习。点「看例句提示」只看英文，翻开答案后才显示释义和例句译文，再选择「忘记 / 模糊 / 记得」。
- **每周汇总**：按周查看查词次数、新词、复习次数、活跃天数、每日柱状图和逐日词汇清单；可一键复习本周词汇、导出 Markdown、复制汇总。
- **桌面提醒**：打开应用时如果有到期单词，会发一次系统通知；每周一还会提醒回顾上周词汇。
- **本地优先**：内置 64,945 条离线词条；在线服务不可用时，常用词照样能查。
- **数据管理**：Markdown 导出、JSON 全量备份/恢复、打开数据文件夹、清空数据。
- **通用私有同步**：点「检查同步」时，应用通过 GitHub CLI 读取**当前登录账号**，只访问该账号名下的私有 `wordtrail-backup` 仓库；不会写入别人的仓库，也不会把词库传到公开仓库。

## 直接运行

### 使用发布包

1. 打开 [最新版本](https://github.com/Meteor021/WordTrail/releases/latest)，下载 `WordTrail-1.1.6-Windows-x64.zip`。
2. 解压到任意文件夹，双击 `词迹 WordTrail.exe`。
3. 首次启动 Windows 可能提示“未知发布者”，这是未做代码签名导致的 SmartScreen 提示；确认文件来自本仓库后，可选择“更多信息 → 仍要运行”。

这是免安装便携版，不需要管理员权限。学习数据保存在 `%APPDATA%\WordTrail\data.json`，升级或换目录不会自动删除词库。

### 从源码运行

需要 Node.js 18+。

```bash
npm install
npm start
```

如果 Electron 下载慢，可以先设置镜像：

```powershell
$env:ELECTRON_MIRROR="https://npmmirror.com/mirrors/electron/"
npm install
npm start
```

## 配置自己的私有同步

同步功能使用 GitHub CLI（`gh`）。应用会优先使用便携包里的 `resources/github/gh.exe`；如果不存在，会使用 PATH 中的 `gh`。两者都没有时，会提示安装或改用自带 gh 的发布包。

### 1. 在应用里登录或重新授权

1. 打开「设置 → GitHub 私有同步」，点击「登录 / 重新授权」。
2. 点击「复制验证码」，在自动打开的 GitHub 页面填写验证码。浏览器未打开时，点击「打开 GitHub」。
3. 在浏览器确认是存放词库备份的账号，再完成授权。回到词迹，看到账号名后关闭设置。

如果「检查同步」发现登录过期或尚未登录，词迹会打开这项设置。授权本身只登录账号，之后仍需手动点击「检查同步」才会同步词库。

也可以在解压目录中用 PowerShell 手动授权。已经安装 GitHub CLI 的用户可以直接运行 `gh auth login --hostname github.com --web`。

```powershell
.\resources\github\gh.exe auth login --hostname github.com --web
```

### 2. 创建私有备份仓库

在当前账号下创建名为 `wordtrail-backup` 的**私有**仓库，并带一个 README（这样默认分支是 `main`）：

```bash
gh repo create wordtrail-backup --private --add-readme
```

也可以打开 <https://github.com/new>，仓库名填 `wordtrail-backup`，选择 **Private**，勾选 **Add a README file**。

如果仓库不存在，应用会直接提示当前账号下缺少哪个仓库，并给出对应的 `gh repo create` 命令。它不会自动替你创建仓库。

### 3. 检查同步

回到应用，点右上角「检查同步」。应用会依次检查：

- 当前 GitHub CLI 登录的是哪个账号；
- 该账号下是否存在 `wordtrail-backup`；
- 仓库是否为 **Private**；
- 是否不是 fork；
- 默认分支是否为 `main`；
- 当前账号是否有写权限。

任何一项不满足都会停止同步并给出原因。**公开仓库会被拒绝**，因为词库可能包含个人学习记录。

同步只写入 `wordtrail.json` 一个文件；仓库的提交历史会保留旧版本。第一次同步前建议先在设置中「备份全部数据」导出一份本地 JSON。

## 打包成便携版

```bash
npm install
npm run pack
```

产物在：

```text
dist/词迹 WordTrail-win32-x64/
```

双击其中的 `词迹 WordTrail.exe` 即可运行。打包脚本会：

- 使用 `node_modules/electron/dist` 中的 Electron 运行时；
- 把源码打成 `resources/app.asar`；
- 复制 `resources/github/LICENSE`；
- 如果 `resources/github/gh.exe` 存在就复制它；否则尝试从 PATH 中查找 `gh` 并复制；
- 复制应用 `LICENSE`、`THIRD_PARTY_NOTICES.md` 和 `README.md`。

如果本机没有 `gh.exe`，打包仍会成功，运行时使用 PATH 中的 `gh`；但便携包就不自带 GitHub CLI。

### 生成 ZIP

在 Windows PowerShell 中：

```powershell
Compress-Archive -LiteralPath "dist\词迹 WordTrail-win32-x64" -DestinationPath "dist\WordTrail-1.1.6-Windows-x64.zip"
```

## 快捷键

| 快捷键 | 作用 |
| --- | --- |
| `Ctrl/Cmd + K` | 聚焦查词框 |
| `Enter` | 查询 / 打开选中的联想词 |
| `↑` `↓` | 在联想词中移动 |
| `Esc` | 关闭联想 / 返回查词 |
| `E` | 复习时看例句提示或下一条例句 |
| `Space` | 复习时显示释义 |
| `1` `2` `3` | 复习时选择忘记 / 模糊 / 记得 |

## 数据与隐私

- 数据文件：`%APPDATA%\WordTrail\data.json`。
- 词典：`data/dict.json`，随应用打包，不上传。
- 在线查词使用中文维基词典，例句来自 Tatoeba；词典都查不到时可用 MyMemory 机器翻译。服务只接收当前查询文本。
- 学习记录、星标、复习进度和手动添加的原句默认保存在本机；只有点击「检查同步」时，才会写入你当前 GitHub 账号下的私有 `wordtrail-backup` 仓库。
- 应用不包含遥测、账号系统或第三方统计；GitHub 令牌由 GitHub CLI 自己保管，应用只读取 `gh auth token` 的当前登录态。
- 提醒和朗读设置按设备保留。

## 复习算法

新词收录后，第二天进入第一次复习。之后根据选择调整间隔：

- **记得**：进入下一阶段，间隔按 `1 / 2 / 4 / 7 / 15 / 30 / 60` 天拉长。
- **模糊**：阶段回退一级，第二天再见。
- **忘记**：回到第一阶段，第二天再见。

已标记「掌握」的词会移出复习队列，但仍保留在词库中。

## 目录结构

```text
main.js                    Electron 主进程：窗口、数据读写、在线查询
preload.js                 安全的 IPC 桥
github-sync.js             GitHub 私有仓库同步与私有性校验
online.js                  维基词典、Tatoeba、MyMemory 查询
review-pronunciation.js    Windows 本地语音合成
renderer/                  界面（原生 HTML/CSS/JS，无前端框架）
data/dict.json             离线词典（ECDICT 精选）
data/cmudict.dict          发音词典
assets/                    应用图标
resources/github/          便携版 gh.exe 放置位置与 LICENSE
scripts/pack.mjs           便携版打包脚本
scripts/test-sync.mjs      同步账户隔离的 mock 测试
```

## 词典与第三方来源

离线词典数据来自 [ECDICT](https://github.com/skywind3000/ECDICT)，MIT License，Copyright (c) 2025 Linwei。详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

在线释义节选自中文维基词典，语料例句来自 Tatoeba。词条与例句显示原文来源及许可。机器翻译来自 MyMemory。

便携版包含 GitHub CLI（`gh.exe`），MIT License，Copyright (c) 2019 GitHub Inc.；许可证保留在 `resources/github/LICENSE`。Electron/Chromium 的许可证随运行时一起分发。

## 版本记录

- 1.1.6（2026-11-28）从设置打开 GitHub 授权。登录过期时，「检查同步」会引导重新授权。
- 1.1.5（2026-11-27）同步改为读取当前 `gh` 登录账号，动态确定 owner；仓库缺失时给出创建私有 `wordtrail-backup` 的说明；保留私有性、fork、默认分支和写权限校验；支持 PATH 中的 gh 与便携自带 gh；重写打包/测试脚本，版本号同步为 1.1.5。
- 1.1.4（2026-11-26）下载 GitHub 词库更新时直接应用新版本，保留手动导出备份。
- 1.1.3（2026-11-26）双机同步改用 GitHub 私有仓库及提交历史，沿用本机旧词库和设置。
- 1.1.2（2026-11-23）加大复习例句字号，增加 `E` 键提示，并默认朗读每张复习卡上的单词，可独立关闭。
- 1.1.1（2026-11-21）支持并存多条原句和自动例句，复习可逐条查看英文提示，已有例句自动读入列表。
- 1.1.0（2026-11-21）接入中文维基词典，增加固定例句、个人原句和复习提示，兼容 1.0.0 数据。

## 已知限制

- 离线词典是精选子集（约 6.5 万条），不是 ECDICT 全量 77 万条；非常用词会自动走在线。
- 在线接口可能因网络、限流或服务调整而失败；失败时界面会提示，不影响已收录的词和复习。
- 语音朗读依赖系统安装的英文语音包。
- 目前只针对 Windows 桌面打包；源码本身可以在 macOS/Linux 上运行。
- 同步依赖 GitHub CLI 的登录态；应用不保存 token，也不会替你创建仓库。

## 发布说明

远程仓库、tag 和 GitHub Release 由维护者手动发布。本源码树不包含个人账号、个人路径、访问令牌或任何人的私有备份仓库配置；`wordtrail-backup` 只是仓库名约定。

