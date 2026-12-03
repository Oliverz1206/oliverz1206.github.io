---
title: Keyboard
date: 2026-03-27 11:02:00 +0800
note_order: 2
categories: [Notes, "Tools & Workflow", "macOS"]
tags: [keyboard, macOS, linux, workflow, notes]
---

## A. Overview

这一篇笔记主要记录在 **Mac / Linux** 系统中，如何尽可能使用键盘完成日常办公与代码编辑，从而减少对鼠标和触控板的依赖。

整体上可以分成三部分：

- **编辑类通用操作**：大多数编辑器、IDE、终端、输入框中都比较通用
- **macOS 独有或更常用的操作**
- **Linux 独有或更常用的操作**

> 需要注意的是，不同软件会有少量差异。例如 VS Code、Cursor、JetBrains、Terminal、浏览器输入框，它们大部分操作相近，但不一定完全一致。
{: .prompt-tip }

---

## B. Common Editing Shortcuts

这一部分主要是最常用的“编辑类动作”，通常在 macOS、Linux、Windows 中都有相似逻辑，只是按键符号可能不同。

### 1. Basic Cursor Movement

最基础的一组操作是移动光标。它们并不复杂，但使用频率极高。

| Action       | macOS         | Linux / Windows      | Remark                   |
| ------------ | ------------- | -------------------- | ------------------------ |
| 左移一个字符 | `←`           | `←`                  | 最基础移动               |
| 右移一个字符 | `→`           | `→`                  | 最基础移动               |
| 上移一行     | `↑`           | `↑`                  | 多行编辑常用             |
| 下移一行     | `↓`           | `↓`                  | 多行编辑常用             |
| 跳到行首     | `Command + ←` | `Home` 或 `Ctrl + A` | 终端里 `Ctrl + A` 很常见 |
| 跳到行尾     | `Command + →` | `End` 或 `Ctrl + E`  | 终端里 `Ctrl + E` 很常见 |
| 按单词左移   | `Option + ←`  | `Ctrl + ←`           | 代码编辑特别常用         |
| 按单词右移   | `Option + →`  | `Ctrl + →`           | 代码编辑特别常用         |
| 跳到文档开头 | `Command + ↑` | `Ctrl + Home`        | 长文档很有用             |
| 跳到文档结尾 | `Command + ↓` | `Ctrl + End`         | 长文档很有用             |

例如你正在写：

```text
const veryLongVariableName = some_function_call(argument_one, argument_two)
```

如果想快速跳到 `argument_two` 前面：

- 使用左右方向键会很慢
- 使用 **按单词移动** 会快很多

---

### 2. Text Selection

只会移动还不够，真正高频的是“边移动边选中”。

| Action         | macOS                 | Linux / Windows    | Remark               |
| -------------- | --------------------- | ------------------ | -------------------- |
| 选中一个字符   | `Shift + ← / →`       | `Shift + ← / →`    | 最基础选择           |
| 选中多行       | `Shift + ↑ / ↓`       | `Shift + ↑ / ↓`    | 跨行操作             |
| 向左按单词选中 | `Shift + Option + ←`  | `Shift + Ctrl + ←` | 很常用               |
| 向右按单词选中 | `Shift + Option + →`  | `Shift + Ctrl + →` | 很常用               |
| 选中到行首     | `Shift + Command + ←` | `Shift + Home`     | 改整行前半部分时很快 |
| 选中到行尾     | `Shift + Command + →` | `Shift + End`      | 改整行后半部分时很快 |
| 全选           | `Command + A`         | `Ctrl + A`         | 通用                 |

例如有一行：

```text
result = old_function(parameter_a, parameter_b, parameter_c)
```

如果你想只选中 `parameter_b, parameter_c`：

- 先把光标移动到 `parameter_b` 前
- 再按 `Shift + Option + →` / `Shift + Ctrl + →` 多次

这样通常比鼠标拖拽更准。

---

### 3. Deletion Shortcuts

删除如果只会一直按退格，也会很慢。更高效的方法是“按单位删除”。

| Action         | macOS                          | Linux / Windows                   | Remark                          |
| -------------- | ------------------------------ | --------------------------------- | ------------------------------- |
| 删除前一个字符 | `Delete`                       | `Backspace`                       | 基础删除                        |
| 删除后一个字符 | `Fn + Delete`                  | `Delete`                          | mac 键盘上等价于 forward delete |
| 删除前一个单词 | `Option + Delete`              | `Ctrl + Backspace`                | 改变量名时特别快                |
| 删除到行首     | `Command + Delete`             | `Ctrl + U`（终端常见）            | 清空当前行前半段                |
| 删除到行尾     | 不完全统一，很多编辑器可自定义 | `Ctrl + K`（终端/部分编辑器常见） | 在 shell 中很常见               |

例如：

```text
this_is_an_old_variable_name
```

如果想把它删掉重写：

- 鼠标方式：拖选再删除
- 键盘方式：`Option + Delete` 或 `Ctrl + Backspace` 连按几次

---

### 4. Copy / Paste / Undo

这些是最基础的编辑操作，但配合前面的选择动作会形成完整闭环。

| Action | macOS                 | Linux / Windows                  | Remark           |
| ------ | --------------------- | -------------------------------- | ---------------- |
| 复制   | `Command + C`         | `Ctrl + C`                       | 通用             |
| 粘贴   | `Command + V`         | `Ctrl + V`                       | 通用             |
| 剪切   | `Command + X`         | `Ctrl + X`                       | 通用             |
| 撤销   | `Command + Z`         | `Ctrl + Z`                       | 通用             |
| 重做   | `Shift + Command + Z` | `Ctrl + Y` 或 `Ctrl + Shift + Z` | 软件不同会有差异 |

---

### 5. Line-Based Editing

写代码时，很多操作其实是“以行为单位”的，而不是字符单位。

| Action         | Common Shortcut                                         | Remark             |
| -------------- | ------------------------------------------------------- | ------------------ |
| 选中当前行     | 很多编辑器支持 `Command/Ctrl + L`                       | 不是系统统一快捷键 |
| 删除当前行     | 很多 IDE / 编辑器支持 `Command/Ctrl + Shift + K`        | VS Code 常用       |
| 向上移动当前行 | 很多编辑器支持 `Option + ↑` / `Alt + ↑`                 | 调整代码顺序很好用 |
| 向下移动当前行 | 很多编辑器支持 `Option + ↓` / `Alt + ↓`                 | 调整代码顺序很好用 |
| 向上复制当前行 | 很多编辑器支持 `Shift + Option + ↑` / `Shift + Alt + ↑` | 快速复制模板代码   |
| 向下复制当前行 | 很多编辑器支持 `Shift + Option + ↓` / `Shift + Alt + ↓` | 快速复制模板代码   |

例如在 VS Code / Cursor 中：

```text
const a = 1;
const b = 2;
const c = 3;
```

如果想把 `const c = 3;` 移到最上面，通常不需要剪切粘贴：

- 把光标放在这一行
- 直接用移动当前行的快捷键即可

---

### 6. Multi-Cursor and Multi-Edit

这一类操作一旦习惯，效率会非常高。

| Action             | macOS                  | Linux / Windows    | Remark                   |
| ------------------ | ---------------------- | ------------------ | ------------------------ |
| 在多个位置同时编辑 | `Option + Click`       | `Alt + Click`      | 还是需要鼠标，但非常高效 |
| 向下添加一个光标   | `Option + Command + ↓` | `Ctrl + Alt + ↓`   | 编辑器常见               |
| 向上添加一个光标   | `Option + Command + ↑` | `Ctrl + Alt + ↑`   | 编辑器常见               |
| 选中下一个相同单词 | `Command + D`          | `Ctrl + D`         | VS Code / Cursor 很常用  |
| 选中所有相同内容   | `Command + Shift + L`  | `Ctrl + Shift + L` | 批量改变量名方便         |

例如：

```text
user_name
user_name
user_name
```

如果要全部改成 `username`：

- 可以先选中一个 `user_name`
- 按 `Command + D` / `Ctrl + D` 连续扩选
- 或直接选中全部相同项后一起修改

---

### 7. Search and Navigation in Code

真正减少鼠标，不只是编辑动作，还包括“跳转”。

| Action         | macOS                                    | Linux / Windows         | Remark                    |
| -------------- | ---------------------------------------- | ----------------------- | ------------------------- |
| 查找           | `Command + F`                            | `Ctrl + F`              | 当前页面/文件查找         |
| 替换           | `Command + Option + F` 或编辑器自定义    | `Ctrl + H`              | 软件略有差异              |
| 打开文件       | `Command + P`                            | `Ctrl + P`              | VS Code / Cursor 高频操作 |
| 跳到某一行     | `Control + G` 或 `Command + L`（看软件） | `Ctrl + G`              | 编辑器略有差异            |
| 跳到定义       | `F12` 或 `Command + Click`               | `F12`                   | IDE 中很常用              |
| 查看引用       | `Shift + F12`                            | `Shift + F12`           | IDE 中很常用              |
| 返回上一次位置 | `Control + -` 或 IDE 自定义              | `Alt + ←` 或 IDE 自定义 | 软件差异较大              |

> 在现代编辑器中，真正高效的工作流通常不是“滚动寻找”，而是“搜索 + 跳转 + 返回”。
{: .prompt-tip }

---

## C. Common Terminal Editing

如果你经常在终端里输入命令，这一组快捷键非常值得记住。

### 1. Shell Line Editing

| Action         | Shortcut   | Remark                |
| -------------- | ---------- | --------------------- |
| 到行首         | `Ctrl + A` | Bash / Zsh 常用       |
| 到行尾         | `Ctrl + E` | Bash / Zsh 常用       |
| 删除到行首     | `Ctrl + U` | 一下删掉前面所有内容  |
| 删除到行尾     | `Ctrl + K` | 保留前半段            |
| 删除前一个单词 | `Ctrl + W` | 很高频                |
| 清屏           | `Ctrl + L` | 等价于 `clear` 的效果 |
| 上一条命令     | `↑`        | 历史命令              |
| 下一条命令     | `↓`        | 历史命令              |
| 搜索历史命令   | `Ctrl + R` | 非常高频              |

例如你想重新执行以前输入过的：

```bash
ssh my-server -p 2222
```

可以直接按：

```text
Ctrl + R
```

然后输入：

```text
ssh
```

终端会自动在历史记录中反向搜索。

---

## D. macOS Specific Shortcuts

macOS 的特点是很多系统级操作做得比较统一，尤其适合键盘流切换窗口、切应用、Spotlight 搜索。

### 1. App and Window Switching

| Action             | Shortcut                | Remark                       |
| ------------------ | ----------------------- | ---------------------------- |
| 切换应用           | `Command + Tab`         | 最常用                       |
| 反向切换应用       | `Shift + Command + Tab` | 反向轮换                     |
| 同一应用内切换窗口 | `Command + \``          | 同一个软件多个窗口时非常好用 |
| 隐藏当前应用       | `Command + H`           | 临时收起当前 app             |
| 隐藏其他应用       | `Option + Command + H`  | 保留当前 app                 |
| 最小化当前窗口     | `Command + M`           | 收到 Dock                    |
| 关闭当前窗口       | `Command + W`           | 很常用                       |
| 退出当前应用       | `Command + Q`           | 与关闭窗口不同               |

> `Command + W` 是关窗口，`Command + Q` 是退应用，这两个一定要分清。
{: .prompt-warning }

---

### 2. Spotlight and System Search

| Action           | Shortcut          | Remark                   |
| ---------------- | ----------------- | ------------------------ |
| 打开 Spotlight   | `Command + Space` | 搜 app、文件、计算都很快 |
| 打开 Finder 搜索 | `Command + F`     | 在 Finder 内查找         |
| 新建 Finder 窗口 | `Command + N`     | Finder 中常用            |
| 新建标签页       | `Command + T`     | Finder / 浏览器常见      |
| 关闭标签页       | `Command + W`     | Finder / 浏览器常见      |

一个比较典型的工作流：

1. `Command + Space`
2. 输入 `Terminal` 或 `Cursor`
3. 回车启动

这样比手动找图标要快很多。

---

### 3. Text Editing Keys Unique to macOS Habit

| Action          | Shortcut           | Remark                   |
| --------------- | ------------------ | ------------------------ |
| 单词间跳转      | `Option + ← / →`   | mac 中非常核心           |
| 到行首/行尾     | `Command + ← / →`  | 几乎所有原生文本框都支持 |
| 到文档开头/结尾 | `Command + ↑ / ↓`  | 很常用                   |
| 向前删一个单词  | `Option + Delete`  | 高频                     |
| 删除到行首      | `Command + Delete` | 高频                     |

如果你之前是 Emacs 用户，会发现 macOS 很多原生输入框还保留了一些经典控制键风格：

| Action         | Shortcut   |
| -------------- | ---------- |
| 到行首         | `Ctrl + A` |
| 到行尾         | `Ctrl + E` |
| 删除前一个字符 | `Ctrl + H` |
| 删除到行尾     | `Ctrl + K` |
| 下一字符       | `Ctrl + F` |
| 前一字符       | `Ctrl + B` |
| 下一行         | `Ctrl + N` |
| 上一行         | `Ctrl + P` |

这组在 **原生文本框、终端、部分编辑器** 里尤其顺手。

---

### 4. macOS Screenshot / System / Desktop

| Action           | Shortcut                          | Remark         |
| ---------------- | --------------------------------- | -------------- |
| 全屏截图         | `Shift + Command + 3`             | 直接保存       |
| 区域截图         | `Shift + Command + 4`             | 很常用         |
| 截图工具栏       | `Shift + Command + 5`             | 可录屏         |
| 打开设置搜索     | 先 `Command + Space` 再输入设置项 | 实际很高效     |
| 强制退出窗口面板 | `Option + Command + Esc`          | 类似任务管理器 |
| 切换输入法       | 通常 `Control + Space` 或自定义   | 依系统设置而定 |

---

## E. Linux Specific Shortcuts

Linux 更强调“桌面环境 + 终端 + 窗口管理器”的组合，因此快捷键会更依赖你使用的是 GNOME、KDE、i3、Hyprland 等什么环境。

下面先记录比较常见、相对通用的思路。

### 1. Terminal / Shell First Mindset

在 Linux 中，很多高效操作不是来自 GUI，而是来自：

- 终端
- shell 历史记录
- 快速启动器
- 平铺窗口管理器

如果你已经习惯了命令行，那么 Linux 往往比 mac 更适合纯键盘办公。

---

### 2. Common Desktop Shortcuts in GNOME / Similar Environments

| Action       | Common Shortcut               | Remark             |
| ------------ | ----------------------------- | ------------------ |
| 打开应用搜索 | `Super`                       | GNOME 很常用       |
| 切换窗口     | `Alt + Tab`                   | 通用               |
| 反向切换窗口 | `Shift + Alt + Tab`           | 通用               |
| 关闭窗口     | `Alt + F4`                    | 通用               |
| 切换工作区   | `Ctrl + Alt + ↑ / ↓` 或自定义 | 桌面环境相关       |
| 锁屏         | `Super + L` 或系统自定义      | 常见               |
| 打开终端     | 常见是 `Ctrl + Alt + T`       | 很多发行版默认这样 |

---

### 3. Linux Terminal Editing and Process Control

| Action       | Shortcut   | Remark                |
| ------------ | ---------- | --------------------- |
| 中断当前程序 | `Ctrl + C` | 最常用                |
| 暂停当前程序 | `Ctrl + Z` | 挂起到后台            |
| 发送 EOF     | `Ctrl + D` | 退出 shell / 结束输入 |
| 搜索历史命令 | `Ctrl + R` | 高频                  |
| 前一个单词   | `Alt + B`  | readline 常见         |
| 后一个单词   | `Alt + F`  | readline 常见         |
| 清屏         | `Ctrl + L` | 高频                  |

例如：

```bash
python train.py
```

如果程序跑错了需要立刻终止：

```text
Ctrl + C
```

如果你只是想先挂起它，再回来处理：

```text
Ctrl + Z
```

然后可以配合：

```bash
bg
fg
jobs
```

进行后台任务管理。

---

### 4. Window Manager Style Workflow

如果你想在 Linux 上追求“几乎不用鼠标”的极致体验，那么最典型的路线其实是：

- **GNOME/KDE + 快捷键优化**
- 或直接使用 **i3 / sway / Hyprland / awesome** 这类窗口管理器

这类系统通常支持：

- 完全键盘切窗
- 完全键盘分屏
- 完全键盘移动工作区
- 完全键盘打开终端
- 完全键盘关闭、交换、调整窗口

这比传统桌面环境更接近一种“操作系统级 Emacs / Vim 工作流”。

> 如果你之后想继续深入，Linux 里真正最优雅的纯键盘办公，往往不是记更多小快捷键，而是直接使用平铺窗口管理器。
{: .prompt-tip }

---

## F. Practical High-Frequency Workflow

下面给一个更实用的总结，优先记住最值钱的一批操作。

### 1. Editing Core Set

先只记这一组，已经能覆盖大部分写代码场景：

| Purpose         | macOS                     | Linux / Windows        |
| --------------- | ------------------------- | ---------------------- |
| 按单词移动      | `Option + ← / →`          | `Ctrl + ← / →`         |
| 按单词选中      | `Shift + Option + ← / →`  | `Shift + Ctrl + ← / →` |
| 到行首/行尾     | `Command + ← / →`         | `Home / End`           |
| 选中到行首/行尾 | `Shift + Command + ← / →` | `Shift + Home / End`   |
| 删除一个单词    | `Option + Delete`         | `Ctrl + Backspace`     |
| 全选            | `Command + A`             | `Ctrl + A`             |
| 查找            | `Command + F`             | `Ctrl + F`             |
| 打开文件        | `Command + P`             | `Ctrl + P`             |

---

### 2. Terminal Core Set

| Purpose        | Shortcut   |
| -------------- | ---------- |
| 到行首         | `Ctrl + A` |
| 到行尾         | `Ctrl + E` |
| 删除前一个单词 | `Ctrl + W` |
| 删除到行首     | `Ctrl + U` |
| 删除到行尾     | `Ctrl + K` |
| 搜索历史命令   | `Ctrl + R` |
| 清屏           | `Ctrl + L` |
| 中断当前命令   | `Ctrl + C` |

---

### 3. macOS Core Set

| Purpose       | Shortcut                 |
| ------------- | ------------------------ |
| 切换应用      | `Command + Tab`          |
| 同 app 切窗口 | `Command + \``           |
| Spotlight     | `Command + Space`        |
| 关闭窗口      | `Command + W`            |
| 退出应用      | `Command + Q`            |
| 强制退出      | `Option + Command + Esc` |

---

### 4. Linux Core Set

| Purpose         | Shortcut         |
| --------------- | ---------------- |
| 打开终端        | `Ctrl + Alt + T` |
| 切换窗口        | `Alt + Tab`      |
| 关闭窗口        | `Alt + F4`       |
| 打开搜索/启动器 | `Super`          |
| 中断程序        | `Ctrl + C`       |
| 挂起程序        | `Ctrl + Z`       |

---

## G. Final Notes

如果目标是“尽量少用鼠标和触控板”，本质上不是一次性背下所有快捷键，而是分阶段形成习惯：

1. **先掌握编辑类核心动作**：单词移动、选中、删除、到行首行尾
2. **再掌握终端核心动作**：`Ctrl + A/E/U/K/W/R`
3. **最后掌握系统级切换动作**：切 app、切窗口、打开文件、打开搜索

真正最值得养成的思路是：

- 不要用鼠标“找位置”，而要用 **跳转**
- 不要用鼠标“拖拽选择”，而要用 **按单位选中**
- 不要用鼠标“翻历史”，而要用 **搜索**

当这些动作形成肌肉记忆后，写代码、写文档、开终端、切窗口的流畅度会明显提升。
