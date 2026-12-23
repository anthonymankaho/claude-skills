# Claude Skills Pack

A small pack of [Claude Code](https://claude.com/claude-code) skills, installable with one command.
一套 Claude Code 技能，一行指令即可安裝。

## Install / 安裝

```
npx claude-skills-pack list
npx claude-skills-pack install grill-me
npx claude-skills-pack install --all
```

Straight from GitHub, with no npm account needed:
直接由 GitHub 安裝，毋須 npm 帳戶：

```
npx github:anthonymankaho/claude-skills list
npx github:anthonymankaho/claude-skills install --all
```

Skills go to `~/.claude/skills` (Windows: `%USERPROFILE%\.claude\skills`), so every project sees them.
技能會安裝到 `~/.claude/skills`，所有專案都可使用。

| Option | What it does / 作用 |
|---|---|
| `--project`, `-p` | install into `./.claude/skills`, this project only / 只安裝到本專案 |
| `--dir <path>`, `-d` | install somewhere else / 安裝到指定資料夾 |
| `--force`, `-f` | overwrite a skill already installed / 覆寫已安裝的技能 |
| `--dry-run`, `-n` | show what would happen, change nothing / 只顯示結果，不作改動 |

Restart Claude Code, or open a new conversation, after installing.
安裝後請重新啟動 Claude Code 或開新對話。

## What's in it / 內容

Run `npx claude-skills-pack list` for the current set with descriptions.
執行 `npx claude-skills-pack list` 查看完整清單及說明。

Each skill is a folder with a `SKILL.md`: YAML front matter (`name`, `description`) and
plain Markdown instructions. Claude reads the description to decide when a skill applies, and
reads the body once it does. Copying a folder in by hand works just as well as this installer.
每個技能是一個資料夾，內含 `SKILL.md`：YAML 前置資料（`name`、`description`）加 Markdown 指示。
Claude 以 description 判斷何時適用，再讀內文。手動複製資料夾與用本安裝器效果相同。

## Writing your own / 自製技能

```
my-skill/
  SKILL.md          # required / 必需
  references/       # longer docs Claude reads when needed / 需要時才讀的文件
  scripts/          # code Claude runs / 可執行的程式
  assets/           # templates, icons / 範本、圖示
```

Keep `SKILL.md` under about 500 lines and put the detail in `references/`.
`SKILL.md` 盡量少於 500 行，細節放進 `references/`。

## Requirements / 系統需求

Node.js 18 or newer. No dependencies.
Node.js 18 或以上，無任何依賴套件。

## License / 授權

MIT. Each skill is the work of its own author; nothing here redistributes
Anthropic's own bundled skills.
MIT 授權。各技能版權屬原作者；本套件不包含 Anthropic 官方隨附的技能。
