---
title: OpenSkills Notes
date: 2026-04-24 14:00:00 +0800
note_order: 4
categories: [Notes, "Tools & Workflow", "Development Tools"]
tags: [notes, openskills, cursor, codex, agent]
---

## 1. OpenSkills 是什么

OpenSkills 是一个用于管理 `SKILL.md` 的命令行工具。它的主要作用是将 Claude Skills 这类技能文件安装到本地，并生成或更新 `AGENTS.md`，从而让不同的 AI coding agent 可以读取这些技能。

简单来说：

- `SKILL.md`：某个具体技能的说明文件，例如 PDF 处理、文档处理、代码审查等。
- `.claude/skills/` 或 `.agent/skills/`：存放技能文件的目录。
- `AGENTS.md`：告诉 Cursor、Codex、Aider 等 agent 当前有哪些 skills，以及如何读取这些 skills。
- `openskills`：用于安装、更新、同步、删除这些 skills 的 CLI 工具。

> OpenSkills 本质上不是一个新的模型，也不是 MCP server。它更像是一个 `SKILL.md` 的包管理器和同步工具。
{: .prompt-info }

---

## 2. 安装前提：npx / Node.js

OpenSkills 通常通过 `npx` 运行，因此本机需要有 Node.js 和 npm。`npx` 一般会随 npm 一起安装。

可以先检查：

```bash
$ node -v
v24.11.1

$ npm -v
11.6.2

$ npx -v
11.6.2
```

如果这三个命令都存在，通常就可以直接使用：

```bash
$ npx openskills --help
```

如果是 macOS，并且希望之后由 Homebrew 管理 Node.js，可以使用：

```bash
$ brew install node
```

> 如果系统中已经存在官网安装版 Node.js，可能会和 Homebrew 版本冲突。此时需要先确认 `which node` 指向哪里，再决定是否卸载旧版本。
{: .prompt-warning }

---

## C. 基本安装与同步

### 1. 安装 Anthropic 官方 skills

最常见的安装方式是：

```bash
$ npx openskills install anthropics/skills
```

安装完成后，需要同步到 `AGENTS.md`：

```bash
$ npx openskills sync
```

同步后，项目根目录下通常会生成或更新：

```text
AGENTS.md
```

这个文件会记录当前可用的 skills，以及 agent 应该如何加载它们。

### 2. 一次性执行

也可以连续执行：

```bash
$ npx openskills install anthropics/skills
$ npx openskills sync
```

如果不想每次都确认，可以尝试：

```bash
$ npx openskills sync -y
```

---

## D. OpenSkills 的路径管理

OpenSkills 的核心问题是：skills 到底放在哪里。

### 1. 默认项目级安装

默认情况下，OpenSkills 通常会把 skills 安装到当前项目中，例如：

```text
your-project/
├── AGENTS.md
├── .claude/
│   └── skills/
│       └── ...
```

这种方式的优点是：

- skills 跟着项目走
- 可以被 git 管理
- 不同项目可以使用不同的 skills
- 更适合项目级的规则和工作流

缺点是：

- 每个项目都需要单独安装
- 如果很多项目都用同一套 skills，会有重复

### 2. Universal 模式

如果希望 skills 不只给 Claude Code 用，而是给 Cursor、Codex、Aider 等通用 agent 使用，可以使用 `--universal`：

```bash
$ npx openskills install anthropics/skills --universal
```

这种模式通常会使用：

```text
.agent/skills/
```

而不是：

```text
.claude/skills/
```

推荐理解为：

| 模式           | 常见路径          | 适合场景                                  |
| -------------- | ----------------- | ----------------------------------------- |
| 默认模式       | `.claude/skills/` | 主要给 Claude Code 使用                   |
| universal 模式 | `.agent/skills/`  | 给 Cursor、Codex、Aider 等多个 agent 共用 |

> 如果你主要是在 Cursor / Codex 中使用，`--universal` 会更符合“跨 agent 复用”的目标。
{: .prompt-tip }

### 3. 全局安装

如果希望 skills 安装到用户目录，而不是某一个项目目录，可以使用 `--global`：

```bash
$ npx openskills install anthropics/skills --global
```

常见的全局路径包括：

```text
~/.claude/skills/
```

如果配合 universal 模式，则可能使用：

```text
~/.agent/skills/
```

可以理解为：

```text
项目级路径：只对当前项目生效
全局路径：对多个项目都可以复用
```

### 4. 推荐路径选择

个人使用时，可以按如下方式选择：

| 需求                               | 推荐方式               |
| ---------------------------------- | ---------------------- |
| 某个项目需要专门的技能             | 项目级安装             |
| 多个项目都要使用同一套技能         | 全局安装               |
| 主要用于 Cursor / Codex / 多 agent | 使用 `--universal`     |
| 需要让项目成员共享                 | 项目级安装并提交到 git |
| 不希望污染项目仓库                 | 全局安装               |

---

## E. 查看、更新、删除 Skills

### 1. 查看已安装的 skills

```bash
$ npx openskills list
```

可能输出类似：

```bash
$ npx openskills list
Installed skills:

- pdf
- docx
- slides
- spreadsheets
```

### 2. 读取某个 skill

如果需要查看某个 skill 的具体内容，可以使用：

```bash
$ npx openskills read pdf
```

这会读取对应 skill 的 `SKILL.md` 内容。

> 对于 AI agent 来说，`read` 的作用是按需加载具体 skill 的完整说明，而不是一开始就把所有 skill 全部塞进上下文。
{: .prompt-info }

### 3. 更新所有 skills

```bash
$ npx openskills update
```

### 4. 更新指定 skill

```bash
$ npx openskills update pdf,docx
```

如果某个 skill 是从 git repo 安装的，`update` 会尝试从原始来源刷新。

### 5. 删除 skills

OpenSkills 提供交互式管理命令：

```bash
$ npx openskills manage
```

然后根据提示选择要删除的 skill。

如果你确定某个 skill 的目录，也可以手动删除。例如项目级安装时：

```bash
$ rm -rf .claude/skills/pdf
$ npx openskills sync
```

如果是 universal 模式：

```bash
$ rm -rf .agent/skills/pdf
$ npx openskills sync
```

如果是全局路径：

```bash
$ rm -rf ~/.claude/skills/pdf
```

或者：

```bash
$ rm -rf ~/.agent/skills/pdf
```

删除后最好重新同步：

```bash
$ npx openskills sync
```

> 不建议只删除 `AGENTS.md` 里的内容而不删除 skill 目录。这样容易造成路径和说明不一致。
{: .prompt-warning }

---

## F. AGENTS.md 的作用

`AGENTS.md` 是 OpenSkills 和各种 AI coding agent 之间的桥梁。

OpenSkills 安装 skills 后，会通过：

```bash
$ npx openskills sync
```

生成类似这样的内容：

```text
<skills_system priority="1">

## Available Skills

...
</skills_system>
```

这个文件的作用是告诉 agent：

1. 当前项目有哪些 skills。
2. 每个 skill 大概用于什么任务。
3. 当需要使用某个 skill 时，应该如何读取完整说明。
4. 可以通过 `npx openskills read <skill-name>` 加载具体 skill。

因此，`AGENTS.md` 更像是一个“技能索引”，而不是完整技能内容本身。

---

## G. 在 Cursor 中使用 OpenSkills

### 1. 项目级使用

在 Cursor 中，最自然的方式是在项目根目录安装：

```bash
$ cd your-project
$ npx openskills install anthropics/skills --universal
$ npx openskills sync
```

完成后项目中会出现：

```text
your-project/
├── AGENTS.md
└── .agent/
    └── skills/
```

然后用 Cursor 打开这个项目：

```bash
$ cursor .
```

或者直接在 Cursor 中打开该文件夹。

Cursor 会读取项目上下文和规则文件。对于跨工具共享的说明，`AGENTS.md` 是比较合适的位置。

### 2. 在 Cursor 中调用 skill

一般可以直接在 Cursor Chat 中描述需求，例如：

```text
Use the PDF skill to extract form fields from this file.
```

或者：

```text
请使用当前项目的 pdf skill，帮我分析 docs/example.pdf。
```

如果 Cursor 没有主动读取 skill，可以明确要求它：

```text
请先阅读 AGENTS.md，并根据其中的 OpenSkills 指令加载相关 skill。
```

更直接一点：

```text
请运行 npx openskills read pdf，然后按照该 skill 的说明处理这个 PDF。
```

### 3. Cursor 中推荐的项目结构

如果你的项目本身已经有 `.cursor/rules/`，可以这样组织：

```text
your-project/
├── AGENTS.md
├── .agent/
│   └── skills/
├── .cursor/
│   └── rules/
│       └── project-style.mdc
└── src/
```

其中：

- `.cursor/rules/`：放 Cursor 专用规则，例如代码风格、项目架构约束。
- `AGENTS.md`：放跨 agent 都能理解的通用说明。
- `.agent/skills/`：放 OpenSkills 管理的 skill 文件。

> 简单理解：Cursor 专属规则放 `.cursor/rules/`，跨工具共享的 agent 说明放 `AGENTS.md`。
{: .prompt-tip }

---

## H. 在 Codex 中使用 OpenSkills

Codex 也可以使用 agent skills。常见方式有两种：

### 1. 显式调用

在 Codex CLI 或 IDE 中，可以通过 `/skills` 或 `$` 来提及某个 skill。

例如：

```text
/skills
```

或者：

```text
$pdf
```

然后让 Codex 根据该 skill 执行任务。

也可以直接写：

```text
Use the pdf skill to inspect this file and summarize the form fields.
```

### 2. 隐式调用

如果 skill 的 `description` 写得足够清楚，Codex 可以根据任务自动判断是否需要使用某个 skill。

例如某个 skill 的 description 是：

```yaml
description: Use this skill when reading, editing, or extracting information from PDF files.
```

那么当你要求 Codex 分析 PDF 时，它就有可能自动选择该 skill。

> Skill 的 `description` 非常重要。它决定了 agent 是否能在合适的时候自动选中这个 skill。
{: .prompt-info }

### 3. 配合 OpenSkills 使用

在 Codex 项目中也可以使用：

```bash
$ cd your-project
$ npx openskills install anthropics/skills --universal
$ npx openskills sync
```

然后确保项目根目录有：

```text
AGENTS.md
.agent/skills/
```

在 Codex 中可以要求：

```text
Read AGENTS.md first, then use the relevant OpenSkills skill for this task.
```

如果需要强制指定某个 skill：

```text
Run npx openskills read pdf and follow the loaded instructions.
```

---

## I. 全局 OpenSkills 使用方式

如果你希望在所有项目中都使用同一套 skills，可以全局安装：

```bash
$ npx openskills install anthropics/skills --global --universal
```

这类安装通常会把 skills 放到：

```text
~/.agent/skills/
```

之后在不同项目中，可以只生成或同步 `AGENTS.md`：

```bash
$ cd project-a
$ npx openskills sync

$ cd ../project-b
$ npx openskills sync
```

如果某个项目没有识别到全局 skills，可以手动确认路径：

```bash
$ ls ~/.agent/skills
```

或者：

```bash
$ ls ~/.claude/skills
```

### 推荐做法

如果你是个人使用，并且经常在不同项目中切换，可以采用：

```bash
$ npx openskills install anthropics/skills --global --universal
```

然后每个项目只保留自己的 `AGENTS.md` 或 `.cursor/rules/`。

如果你希望项目可复现、可分享，则建议使用项目级安装：

```bash
$ npx openskills install anthropics/skills --universal
$ npx openskills sync
```

---

## J. 自己安装本地 skill

除了安装 GitHub 上的 skill，也可以安装本地 skill。

假设你自己写了一个 skill：

```text
my-skills/
└── jekyll-note-writer/
    └── SKILL.md
```

可以安装：

```bash
$ npx openskills install ./my-skills/jekyll-note-writer
$ npx openskills sync
```

一个最小的 `SKILL.md` 可以类似这样：

```md
---
name: jekyll-note-writer
description: Use this skill when writing Jekyll Chirpy notes in the user's preferred markdown source format.
---

# Jekyll Note Writer

Use this skill when the user wants to write or revise notes for a Jekyll blog using the Chirpy theme.

## Requirements

- Output raw markdown source, not rendered markdown.
- Use Chirpy front matter.
- Keep explanations concise and structured.
- Use compact command examples with `$` for input lines.
```

> 自己写 skill 时，`name` 和 `description` 是最关键的。尤其是 `description`，应该明确说明什么时候使用这个 skill。
{: .prompt-tip }

---

## K. 常用命令总结

| 目的               | 命令                                                            |
| ------------------ | --------------------------------------------------------------- |
| 安装 skills        | `npx openskills install anthropics/skills`                      |
| universal 模式安装 | `npx openskills install anthropics/skills --universal`          |
| 全局安装           | `npx openskills install anthropics/skills --global`             |
| 全局 + universal   | `npx openskills install anthropics/skills --global --universal` |
| 同步到 AGENTS.md   | `npx openskills sync`                                           |
| 自动确认同步       | `npx openskills sync -y`                                        |
| 查看已安装 skills  | `npx openskills list`                                           |
| 读取某个 skill     | `npx openskills read <skill-name>`                              |
| 更新所有 skills    | `npx openskills update`                                         |
| 更新指定 skills    | `npx openskills update skill-a,skill-b`                         |
| 交互式删除/管理    | `npx openskills manage`                                         |

---

## L. 推荐使用策略

对于个人开发，比较推荐：

```bash
$ npx openskills install anthropics/skills --global --universal
```

这样可以让多个项目共享同一套 skills。

对于重要项目或团队项目，比较推荐：

```bash
$ npx openskills install anthropics/skills --universal
$ npx openskills sync
```

这样项目本身包含 skills 配置，更容易复现。

对于 Cursor 项目，可以使用：

```text
AGENTS.md        # 跨工具共享说明
.cursor/rules/   # Cursor 专用规则
.agent/skills/   # OpenSkills skills
```

对于 Codex 项目，可以重点保证：

```text
AGENTS.md
.agent/skills/
```

然后在 Codex 中通过 `/skills`、`$skill-name`，或者自然语言显式要求使用某个 skill。

---

## M. 常见问题

### 1. OpenSkills 和 MCP 是一回事吗？

不是。

MCP 更像是模型和外部工具/数据源之间的标准通信协议。OpenSkills 则主要是管理 `SKILL.md` 这类说明文件，并让 agent 知道什么时候读取这些说明。

简单对比：

| 项目       | 作用                                    |
| ---------- | --------------------------------------- |
| MCP        | 让 agent 调用外部工具、数据库、软件接口 |
| OpenSkills | 让 agent 加载特定任务的操作说明         |
| AGENTS.md  | 给 agent 的项目级说明入口               |
| SKILL.md   | 某个具体技能的详细说明                  |

### 2. OpenSkills 安装后为什么还要 sync？

因为安装 skill 只是把文件放到了本地目录中，而 `sync` 会更新 `AGENTS.md`。

如果不执行：

```bash
$ npx openskills sync
```

agent 可能不知道有哪些 skills 可以使用。

### 3. 删除 skill 后为什么还要 sync？

因为 `AGENTS.md` 中可能仍然保留着旧 skill 的索引。删除后重新同步可以避免 agent 读取不存在的 skill。

### 4. 全局安装是否一定更好？

不一定。

如果是个人常用工具，全局安装更方便。如果是项目专用技能，项目级安装更清晰，也更容易随项目一起迁移。

### 5. Cursor 中应该用 `.cursor/rules` 还是 `AGENTS.md`？

两者不冲突。

- `.cursor/rules` 更适合 Cursor 专用规则。
- `AGENTS.md` 更适合跨 agent 的通用说明。
- OpenSkills 主要通过 `AGENTS.md` 暴露 skills。

### 6. Codex 是否能直接使用这些 skills？

可以，但前提是 Codex 能读取项目中的 `AGENTS.md`，并且能通过说明调用对应 skill。实际使用时，可以在 prompt 中明确写：

```text
Please read AGENTS.md first, then use the relevant skill.
```

或者：

```text
Run npx openskills read <skill-name> before doing this task.
```

---

## N. 一个推荐的初始化流程

对于一个新项目，可以使用下面的流程：

```bash
$ cd your-project
$ npx openskills install anthropics/skills --universal
$ npx openskills sync
$ npx openskills list
```

如果输出正常，则项目结构大致为：

```text
your-project/
├── AGENTS.md
├── .agent/
│   └── skills/
└── ...
```

之后在 Cursor 或 Codex 中打开项目，并在任务中说明：

```text
请先读取 AGENTS.md，并在需要时使用相关 OpenSkills skill。
```

这样就完成了基本配置。