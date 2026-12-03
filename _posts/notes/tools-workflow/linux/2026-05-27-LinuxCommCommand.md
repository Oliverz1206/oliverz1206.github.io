---
title: Linux Common Commands Notes
date: 2026-05-27 23:00:00 +0800
note_order: 2
categories: [Notes, "Tools & Workflow", "Linux"]
tags: [linux, cli, shell]
description: Common Linux CLI commands including ls, chmod, grep, file viewing, pipeline, and shell differences.
---

## 1. Linux CLI 基础概念

Linux 中的很多操作都可以通过 CLI (Command Line Interface) 完成。相比图形界面，CLI 的优势在于可以快速完成文件查看、文件搜索、权限修改、批量处理和自动化脚本等任务。

一个典型命令通常由以下几部分组成：

```bash
command [options] [arguments]
```

例如：

```bash
$ ls -la /home/user
```

其中：

- `ls` 是命令本身
- `-la` 是选项，用于改变命令行为
- `/home/user` 是参数，表示操作对象

> Linux 命令中的选项通常有短选项和长选项两种。短选项通常使用一个 `-`，例如 `-a`；长选项通常使用两个 `--`，例如 `--all`。
{: .prompt-info }

---

## 2. ls：查看文件和目录

`ls` 用于列出目录中的文件和文件夹，是 Linux 中最常用的命令之一。

### a. 基础用法

#### i. 查看当前目录下的文件

```bash
$ ls
Desktop  Documents  Downloads  test.txt
```

如果不加路径，`ls` 默认查看当前所在目录。

#### ii. 查看指定目录

```bash
$ ls /home/user
Desktop  Documents  Downloads
```

也可以查看某一个指定路径下的内容。

#### iii. 查看隐藏文件

Linux 中以 `.` 开头的文件或文件夹是隐藏文件，例如 `.bashrc`、`.ssh`、`.config`。

```bash
$ ls -a
.  ..  .bashrc  .ssh  Desktop  Documents
```

其中：

- `.` 表示当前目录
- `..` 表示上一级目录
- `-a` 表示显示所有文件，包括隐藏文件

#### iv. 以详细格式显示

```bash
$ ls -l
-rw-r--r-- 1 user user  1024 May 27 10:00 test.txt
drwxr-xr-x 2 user user  4096 May 27 10:01 project
```

`-l` 表示 long format，会显示权限、所有者、文件大小、修改时间等信息。

每一行的格式大致为：

```text
权限  链接数  所有者  所属组  文件大小  修改时间  文件名
```

例如：

```text
-rw-r--r-- 1 user user 1024 May 27 10:00 test.txt
```

其中最前面的 `-rw-r--r--` 表示文件权限。

#### v. 同时显示隐藏文件和详细信息

```bash
$ ls -la
```

这是最常用的 `ls` 组合之一，用于查看当前目录下所有文件的详细信息。

#### vi. 以人类可读方式显示文件大小

```bash
$ ls -lh
-rw-r--r-- 1 user user 1.2K May 27 10:00 test.txt
-rw-r--r-- 1 user user 2.3M May 27 10:01 data.bin
```

其中：

- `-h` 表示 human-readable
- 文件大小会显示为 `K`、`M`、`G` 等单位

通常可以和 `-l` 一起使用：

```bash
$ ls -lh
$ ls -lah
```

#### vii. 按时间排序

```bash
$ ls -lt
```

`-t` 表示按修改时间排序，最新修改的文件会排在前面。

如果希望反向排序：

```bash
$ ls -ltr
```

其中 `-r` 表示 reverse。

这个命令常用于查看最近生成的日志或仿真结果：

```bash
$ ls -ltr results/
```

#### viii. 区分文件类型

```bash
$ ls -F
script.sh*  src/  link@
```

`-F` 会在文件名后添加符号：

- `/` 表示目录
- `*` 表示可执行文件
- `@` 表示符号链接

### b. 常见组合

| 命令      | 含义                                 |
| --------- | ------------------------------------ |
| `ls`      | 查看当前目录内容                     |
| `ls -a`   | 显示隐藏文件                         |
| `ls -l`   | 显示详细信息                         |
| `ls -lh`  | 显示详细信息，并让文件大小更容易阅读 |
| `ls -la`  | 显示所有文件的详细信息               |
| `ls -ltr` | 按时间排序，并将最新文件放在最后     |
| `ls -F`   | 在文件名后显示文件类型标记           |

> 如果只是日常查看目录内容，`ls -lah` 和 `ls -ltr` 是两个非常常用的组合。
{: .prompt-tip }

---

## 3. chmod：修改文件权限

`chmod` 用于修改文件或目录的权限。Linux 文件权限主要包含三类用户和三类权限。

### a. Linux 权限结构

#### i. 三类用户

Linux 文件权限通常针对三类对象设置：

| 符号 | 含义                          |
| ---- | ----------------------------- |
| `u`  | user，文件所有者              |
| `g`  | group，文件所属用户组         |
| `o`  | others，其他用户              |
| `a`  | all，所有用户，相当于 `u+g+o` |

#### ii. 三类权限

| 符号 | 含义    | 对文件的作用 | 对目录的作用                   |
| ---- | ------- | ------------ | ------------------------------ |
| `r`  | read    | 读取文件内容 | 查看目录内容                   |
| `w`  | write   | 修改文件内容 | 在目录中创建、删除、重命名文件 |
| `x`  | execute | 执行文件     | 进入目录                       |

需要注意的是，目录的 `x` 权限非常重要。即使一个目录有 `r` 权限，如果没有 `x` 权限，也无法正常进入该目录。

### b. 权限显示方式

使用 `ls -l` 可以看到权限：

```bash
$ ls -l script.sh
-rwxr-xr-- 1 user user 1234 May 27 10:00 script.sh
```

最前面的 `-rwxr-xr--` 可以拆成四部分：

```text
-   rwx   r-x   r--
|    |     |     |
类型 user group others
```

其中：

- 第 1 位表示文件类型
  - `-` 表示普通文件
  - `d` 表示目录
  - `l` 表示符号链接
- 第 2-4 位表示所有者权限
- 第 5-7 位表示用户组权限
- 第 8-10 位表示其他用户权限

### c. 使用符号方式修改权限

#### i. 给文件所有者添加执行权限

```bash
$ chmod u+x script.sh
```

含义是给文件所有者 `u` 添加 `x` 执行权限。

之后可以执行：

```bash
$ ./script.sh
```

#### ii. 给所有用户添加执行权限

```bash
$ chmod a+x script.sh
```

或者：

```bash
$ chmod +x script.sh
```

两者在很多情况下效果类似，都是添加执行权限。

#### iii. 去掉其他用户的写权限

```bash
$ chmod o-w file.txt
```

#### iv. 设置用户组可以读写

```bash
$ chmod g+rw file.txt
```

#### v. 同时修改多类用户权限

```bash
$ chmod u+rwx,g+rx,o-rwx script.sh
```

含义是：

- 所有者拥有读、写、执行权限
- 用户组拥有读、执行权限
- 其他用户没有任何权限

### d. 使用数字方式修改权限

Linux 权限也可以用数字表示：

| 权限 | 数字 |
| ---- | ---- |
| `r`  | 4    |
| `w`  | 2    |
| `x`  | 1    |

将三种权限相加即可得到组合权限：

| 数字 | 权限  |
| ---- | ----- |
| 7    | `rwx` |
| 6    | `rw-` |
| 5    | `r-x` |
| 4    | `r--` |
| 0    | `---` |

#### i. 设置为 755

```bash
$ chmod 755 script.sh
```

`755` 表示：

```text
user:  7 = rwx
group: 5 = r-x
other: 5 = r-x
```

常用于脚本或程序文件。

#### ii. 设置为 644

```bash
$ chmod 644 file.txt
```

`644` 表示：

```text
user:  6 = rw-
group: 4 = r--
other: 4 = r--
```

常用于普通文本文件。

#### iii. 设置为 700

```bash
$ chmod 700 private_script.sh
```

`700` 表示只有文件所有者可以读、写、执行，其他用户没有任何权限。

#### iv. 递归修改目录权限

```bash
$ chmod -R 755 project/
```

`-R` 表示 recursive，会递归修改目录下所有文件和子目录。

> 使用 `chmod -R` 时需要非常谨慎，因为它会修改整个目录树中的文件权限。尤其不要随意对系统目录使用 `chmod -R 777`。
{: .prompt-warning }

### e. 常见权限建议

| 场景          | 推荐权限       |
| ------------- | -------------- |
| 普通文本文件  | `644`          |
| shell 脚本    | `755` 或 `700` |
| 私人配置文件  | `600`          |
| 私人 SSH 私钥 | `600`          |
| 普通目录      | `755`          |
| 私人目录      | `700`          |

例如 SSH 私钥通常需要：

```bash
$ chmod 600 ~/.ssh/id_rsa
```

否则 SSH 可能会认为私钥权限过宽，从而拒绝使用该私钥。

---

## 4. grep、find：搜索文件、目录和内容

在 Linux 中，搜索通常分为两类：

- 搜索文件名或目录名：常用 `find`
- 搜索文件内容中的关键词：常用 `grep`

### a. grep：搜索文件内容

`grep` 用于在文本内容中搜索关键词。

#### i. 在文件中搜索关键词

```bash
$ grep "error" log.txt
```

这会输出 `log.txt` 中包含 `error` 的所有行。

#### ii. 忽略大小写搜索

```bash
$ grep -i "error" log.txt
```

`-i` 表示 ignore case，因此 `error`、`Error`、`ERROR` 都会匹配。

#### iii. 显示行号

```bash
$ grep -n "error" log.txt
```

`-n` 表示显示匹配结果所在的行号。

#### iv. 递归搜索目录中的文件内容

```bash
$ grep -R "TODO" src/
```

`-R` 表示 recursive，会递归搜索 `src/` 目录下所有文件。

常用组合：

```bash
$ grep -Rni "error" .
```

含义是：

- `-R`：递归搜索
- `-n`：显示行号
- `-i`：忽略大小写
- `.`：从当前目录开始搜索

#### v. 只显示匹配到的文件名

```bash
$ grep -Rl "main" src/
```

`-l` 表示只显示包含匹配内容的文件名，而不是显示具体匹配行。

#### vi. 排除某些目录

```bash
$ grep -Rni "error" . --exclude-dir=.git --exclude-dir=build
```

这会搜索当前目录，但排除 `.git` 和 `build` 目录。

#### vii. 排除某些文件类型

```bash
$ grep -Rni "error" . --exclude="*.log"
```

这会排除所有 `.log` 文件。

#### viii. 只搜索指定文件类型

```bash
$ grep -Rni "main" --include="*.c" --include="*.h" src/
```

这会只搜索 `src/` 目录下的 `.c` 和 `.h` 文件。

### b. find：搜索文件名和目录名

`find` 用于按照名称、类型、大小、修改时间等条件搜索文件系统。

#### i. 根据文件名搜索

```bash
$ find . -name "main.c"
```

含义是在当前目录 `.` 及其子目录中搜索名为 `main.c` 的文件。

#### ii. 忽略大小写搜索文件名

```bash
$ find . -iname "readme.md"
```

`-iname` 表示忽略大小写，因此 `README.md`、`readme.md` 都可以匹配。

#### iii. 搜索某种后缀文件

```bash
$ find . -name "*.c"
```

搜索当前目录下所有 `.c` 文件。

#### iv. 搜索目录

```bash
$ find . -type d -name "build"
```

其中：

- `-type d` 表示只搜索目录
- `-name "build"` 表示目录名为 `build`

#### v. 搜索普通文件

```bash
$ find . -type f -name "*.txt"
```

其中：

- `-type f` 表示普通文件

#### vi. 搜索并删除文件

```bash
$ find . -type f -name "*.o" -delete
```

这会删除当前目录下所有 `.o` 文件。

> 使用 `-delete` 前建议先不加 `-delete` 运行一次，确认匹配结果正确后再删除。
{: .prompt-warning }

#### vii. 搜索最近修改过的文件

```bash
$ find . -type f -mtime -1
```

含义是搜索最近 1 天内修改过的文件。

```bash
$ find . -type f -mmin -30
```

含义是搜索最近 30 分钟内修改过的文件。

#### viii. 搜索大文件

```bash
$ find . -type f -size +100M
```

含义是搜索大于 100 MB 的文件。

### c. grep 和 find 组合使用

#### i. 先找到文件，再搜索内容

例如只在 `.c` 文件中搜索 `malloc`：

```bash
$ find . -type f -name "*.c" | xargs grep -n "malloc"
```

其中：

- `find . -type f -name "*.c"` 找到所有 `.c` 文件
- `|` 将前一个命令的输出传给后一个命令
- `xargs` 将输入转换成后续命令的参数
- `grep -n "malloc"` 在这些文件中搜索 `malloc`

#### ii. 更安全地处理带空格的文件名

如果文件名可能包含空格，可以使用：

```bash
$ find . -type f -name "*.c" -print0 | xargs -0 grep -n "malloc"
```

其中：

- `-print0` 使用空字符分隔文件名
- `xargs -0` 按空字符解析输入

这种写法对复杂文件名更安全。

---

## 5. 查看文件内容

Linux 中有很多查看文件内容的方法。不同命令适用于不同场景。

### a. cat：直接输出整个文件

```bash
$ cat file.txt
```

`cat` 会将整个文件内容直接输出到终端。

如果文件很短，使用 `cat` 很方便；如果文件很长，使用 `cat` 可能会刷屏。

#### i. 显示行号

```bash
$ cat -n file.txt
```

`-n` 表示显示所有行的行号。

### b. less：分页查看文件

```bash
$ less file.txt
```

`less` 适合查看较大的文件，因为它不会一次性把整个文件全部打印出来。

常用操作：

| 按键       | 作用           |
| ---------- | -------------- |
| `Space`    | 向下翻页       |
| `b`        | 向上翻页       |
| `j`        | 向下移动一行   |
| `k`        | 向上移动一行   |
| `/keyword` | 向下搜索关键词 |
| `n`        | 跳到下一个匹配 |
| `N`        | 跳到上一个匹配 |
| `q`        | 退出           |

例如在文件中搜索 `error`：

```bash
$ less log.txt
/error
```

### c. head：查看文件开头

#### i. 查看前 10 行

```bash
$ head file.txt
```

默认显示文件前 10 行。

#### ii. 查看前 N 行

```bash
$ head -n 20 file.txt
```

显示前 20 行。

也可以写成：

```bash
$ head -20 file.txt
```

### d. tail：查看文件结尾

#### i. 查看最后 10 行

```bash
$ tail file.txt
```

默认显示最后 10 行。

#### ii. 查看最后 N 行

```bash
$ tail -n 20 file.txt
```

显示最后 20 行。

#### iii. 实时查看日志文件

```bash
$ tail -f log.txt
```

`-f` 表示 follow，会持续显示文件末尾新增的内容。这个命令常用于查看程序运行日志。

例如：

```bash
$ tail -f simulation.log
```

如果要退出，按 `Ctrl + C`。

### e. 查看文件的一部分

#### i. 使用 sed 查看指定行范围

```bash
$ sed -n '10,20p' file.txt
```

含义是查看第 10 行到第 20 行。

其中：

- `-n` 表示默认不输出所有行
- `'10,20p'` 表示打印第 10 到 20 行

#### ii. head 和 tail 组合查看中间部分

例如查看第 11 到 20 行：

```bash
$ head -n 20 file.txt | tail -n 10
```

含义是：

- `head -n 20 file.txt` 先取前 20 行
- `tail -n 10` 再取这 20 行中的最后 10 行

最终得到第 11 到 20 行。

---

## 6. 查询进程与管理进程

Linux 中的进程可以理解为正在运行的程序实例。每个进程都有一个唯一的 PID (Process ID)，系统通过 PID 来区分和管理不同进程。

常见的进程管理操作包括：

- 查看当前运行的进程
- 查找某个程序对应的 PID
- 终止某个进程
- 查看进程占用的 CPU、内存等资源
- 将程序放到后台运行
- 管理前台和后台任务

### a. ps：查看进程快照

`ps` 用于查看当前系统中的进程状态。它显示的是某一时刻的进程快照，而不是实时变化的信息。

#### i. 查看当前终端相关进程

```bash
$ ps
    PID TTY          TIME CMD
   1234 pts/0    00:00:00 bash
   1250 pts/0    00:00:00 ps
```

其中：

- `PID`：进程 ID
- `TTY`：进程所在终端
- `TIME`：进程已经使用的 CPU 时间
- `CMD`：启动该进程的命令

#### ii. 查看所有进程

```bash
$ ps aux
```

这是非常常用的进程查看命令。

输出中常见字段包括：

| 字段      | 含义             |
| --------- | ---------------- |
| `USER`    | 进程所属用户     |
| `PID`     | 进程 ID          |
| `%CPU`    | CPU 占用比例     |
| `%MEM`    | 内存占用比例     |
| `VSZ`     | 虚拟内存大小     |
| `RSS`     | 实际物理内存占用 |
| `STAT`    | 进程状态         |
| `START`   | 进程启动时间     |
| `TIME`    | CPU 累计使用时间 |
| `COMMAND` | 启动命令         |

#### iii. 查找某个进程

通常可以将 `ps aux` 和 `grep` 组合使用：

```bash
$ ps aux | grep python
```

这会列出所有命令中包含 `python` 的进程。

例如：

```bash
user  12345  99.0  2.1  123456  98765 pts/0  R  10:00  12:34 python train.py
```

这里的 `12345` 就是该进程的 PID。

> 使用 `ps aux | grep keyword` 时，结果里经常会包含 `grep keyword` 本身。这是因为 grep 命令本身也是一个正在运行的进程。
{: .prompt-info }

可以使用下面的写法避免匹配到 grep 自己：

```bash
$ ps aux | grep "[p]ython"
```

### b. pgrep：根据名称查找 PID

`pgrep` 可以直接根据进程名查找 PID。

#### i. 查找 python 相关进程

```bash
$ pgrep python
12345
12346
```

#### ii. 显示进程名和 PID

```bash
$ pgrep -a python
12345 python train.py
12346 python server.py
```

其中 `-a` 会显示完整命令。

这比 `ps aux | grep python` 更简洁。

### c. top：实时查看系统进程

`top` 用于实时查看系统进程和资源占用情况。

```bash
$ top
```

进入 `top` 后，可以看到 CPU、内存、负载以及进程列表。

常用按键：

| 按键 | 作用                |
| ---- | ------------------- |
| `q`  | 退出                |
| `P`  | 按 CPU 占用排序     |
| `M`  | 按内存占用排序      |
| `k`  | 输入 PID 后结束进程 |
| `h`  | 查看帮助            |

#### i. 查看占用 CPU 最高的进程

进入 `top` 后按：

```text
P
```

#### ii. 查看占用内存最高的进程

进入 `top` 后按：

```text
M
```

### d. htop：更友好的进程查看工具

`htop` 可以理解为更好用的 `top`，界面更加直观，也更方便选择和终止进程。

```bash
$ htop
```

如果系统没有安装，可能需要先安装：

```bash
$ sudo apt install htop
```

在 `htop` 中：

- 可以用方向键选择进程
- 可以按 `F9` 发送 kill 信号
- 可以按 `F6` 选择排序方式
- 可以按 `q` 退出

> 服务器上不一定默认安装 `htop`。如果没有 sudo 权限，可以继续使用 `top`、`ps`、`pgrep` 等系统自带命令。
{: .prompt-info }

### e. kill：终止进程

`kill` 用于向进程发送信号。虽然名字叫 kill，但它本质上是“发送信号”，不一定只是强制杀死进程。

#### i. 正常终止进程

```bash
$ kill 12345
```

默认发送的是 `SIGTERM` 信号，表示请求进程正常退出。

这种方式比较温和，程序有机会清理临时文件、保存状态或释放资源。

#### ii. 强制终止进程

```bash
$ kill -9 12345
```

`-9` 表示发送 `SIGKILL` 信号，会强制终止进程。

这种方式不会给程序清理资源的机会，因此不建议作为第一选择。

推荐顺序是：

```bash
$ kill 12345
$ kill -9 12345
```

也就是说，先尝试正常终止；如果进程没有反应，再使用强制终止。

#### iii. 查看常见信号

```bash
$ kill -l
```

常见信号包括：

| 信号      | 编号 | 含义                               |
| --------- | ---- | ---------------------------------- |
| `SIGTERM` | 15   | 请求进程正常退出                   |
| `SIGKILL` | 9    | 强制杀死进程                       |
| `SIGINT`  | 2    | 中断进程，类似 `Ctrl + C`          |
| `SIGHUP`  | 1    | 挂起信号，常用于让服务重新加载配置 |

### f. pkill：按名称终止进程

`pkill` 可以按照进程名直接终止进程，不需要手动查 PID。

#### i. 终止所有 python 进程

```bash
$ pkill python
```

这会给所有名称匹配 `python` 的进程发送默认终止信号。

#### ii. 强制终止所有 python 进程

```bash
$ pkill -9 python
```

> 使用 `pkill` 要非常谨慎，因为它可能一次终止多个匹配的进程。执行前最好先用 `pgrep -a` 确认匹配范围。
{: .prompt-warning }

例如：

```bash
$ pgrep -a python
$ pkill python
```

### g. jobs：查看当前 Shell 的后台任务

在当前终端中，可以将任务放到后台运行。`jobs` 用于查看当前 Shell 管理的后台任务。

#### i. 将命令放到后台运行

在命令末尾添加 `&`：

```bash
$ python train.py &
[1] 12345
```

其中：

- `[1]` 是 job 编号
- `12345` 是 PID

#### ii. 查看后台任务

```bash
$ jobs
[1]+  Running    python train.py &
```

#### iii. 将后台任务调回前台

```bash
$ fg %1
```

其中 `%1` 表示 job 编号为 1 的任务。

#### iv. 将暂停的任务放回后台运行

如果一个前台任务被 `Ctrl + Z` 暂停，可以使用：

```bash
$ bg %1
```

让它继续在后台运行。

### h. Ctrl + C、Ctrl + Z、fg、bg 的区别

在终端中管理程序时，几个快捷键和命令非常常见。

| 操作       | 含义                      |
| ---------- | ------------------------- |
| `Ctrl + C` | 中断并终止当前前台进程    |
| `Ctrl + Z` | 暂停当前前台进程          |
| `fg`       | 将后台或暂停任务切回前台  |
| `bg`       | 让暂停任务在后台继续运行  |
| `jobs`     | 查看当前 Shell 的后台任务 |

例如：

```bash
$ python train.py
```

如果按 `Ctrl + Z`，程序会被暂停：

```bash
^Z
[1]+  Stopped    python train.py
```

然后可以让它在后台继续运行：

```bash
$ bg %1
```

或者调回前台：

```bash
$ fg %1
```

### i. nohup：退出终端后继续运行

如果希望程序在退出 SSH 或关闭终端后仍然继续运行，可以使用 `nohup`。

```bash
$ nohup python train.py > train.log 2>&1 &
```

含义是：

- `nohup`：忽略挂起信号，使程序在终端退出后继续运行
- `python train.py`：要运行的程序
- `> train.log`：将标准输出写入日志文件
- `2>&1`：将错误输出也写入同一个日志文件
- `&`：放到后台运行

查看日志：

```bash
$ tail -f train.log
```

> 对于长时间运行的任务，例如训练模型、仿真、批处理脚本，`nohup + 日志重定向 + &` 是非常常用的组合。
{: .prompt-tip }

### j. disown：让后台任务脱离当前 Shell

如果一个任务已经在后台运行，但一开始没有使用 `nohup`，可以使用 `disown` 让它脱离当前 Shell。

例如：

```bash
$ python train.py &
[1] 12345
$ disown %1
```

这样即使当前终端退出，该 job 也不会再被当前 Shell 管理。

不过更稳妥的方式仍然是在启动任务时就使用：

```bash
$ nohup python train.py > train.log 2>&1 &
```

### k. 查看进程占用的端口

有时候需要查看某个端口被哪个进程占用。

#### i. 使用 lsof

```bash
$ lsof -i :8080
```

输出中可以看到占用 8080 端口的进程和 PID。

如果没有 `lsof`，可能需要安装：

```bash
$ sudo apt install lsof
```

#### ii. 使用 ss

```bash
$ ss -tulpn | grep 8080
```

其中：

- `-t`：显示 TCP
- `-u`：显示 UDP
- `-l`：显示监听端口
- `-p`：显示进程信息
- `-n`：不解析域名和服务名，直接显示数字端口

### l. 查看某个进程的详细信息

Linux 中每个进程的信息通常可以在 `/proc/<PID>/` 下查看。

例如查看 PID 为 `12345` 的进程：

```bash
$ ls /proc/12345
```

#### i. 查看进程当前工作目录

```bash
$ readlink /proc/12345/cwd
```

#### ii. 查看进程启动命令

```bash
$ cat /proc/12345/cmdline
```

有时候输出会挤在一起，可以使用：

```bash
$ tr '\0' ' ' < /proc/12345/cmdline
```

#### iii. 查看进程环境变量

```bash
$ tr '\0' '\n' < /proc/12345/environ
```

这在调试环境变量、路径问题时可能有用。

### m. 常见进程管理组合

#### i. 查找并终止某个程序

```bash
$ pgrep -a python
12345 python train.py

$ kill 12345
```

如果正常终止失败：

```bash
$ kill -9 12345
```

#### ii. 查看 CPU 占用最高的进程

```bash
$ ps aux --sort=-%cpu | head
```

#### iii. 查看内存占用最高的进程

```bash
$ ps aux --sort=-%mem | head
```

#### iv. 后台运行程序并保存日志

```bash
$ nohup python train.py > train.log 2>&1 &
```

#### v. 实时查看运行日志

```bash
$ tail -f train.log
```

#### vi. 查看某个端口被谁占用

```bash
$ ss -tulpn | grep 8080
```

或者：

```bash
$ lsof -i :8080
```

#### vii. 终止占用某个端口的进程

先查 PID：

```bash
$ lsof -i :8080
```

假设 PID 是 `12345`：

```bash
$ kill 12345
```

如果无法正常结束：

```bash
$ kill -9 12345
```

### n. 进程状态 STAT 的简单说明

使用 `ps aux` 时，可以看到 `STAT` 字段。

常见状态包括：

| 状态 | 含义                                                |
| ---- | --------------------------------------------------- |
| `R`  | Running，正在运行或等待 CPU                         |
| `S`  | Sleeping，可中断睡眠，通常在等待事件                |
| `D`  | Uninterruptible sleep，不可中断睡眠，通常在等待 I/O |
| `T`  | Stopped，进程被暂停                                 |
| `Z`  | Zombie，僵尸进程                                    |
| `+`  | 位于前台进程组                                      |
| `s`  | session leader                                      |
| `l`  | 多线程进程                                          |

例如：

```text
S+
```

通常表示该进程处于睡眠状态，并且属于当前终端的前台进程组。

> 如果看到 `Z` 僵尸进程，说明该进程已经结束，但父进程还没有回收它的退出状态。通常需要处理其父进程，而不是直接 kill 僵尸进程本身。
{: .prompt-info }

### o. 使用建议

对于普通进程管理，推荐顺序是：

1. 使用 `pgrep -a keyword` 或 `ps aux | grep keyword` 找到进程
2. 使用 `kill PID` 正常终止
3. 如果无响应，再使用 `kill -9 PID`
4. 长时间任务尽量用 `nohup command > log 2>&1 &` 启动
5. 查看实时资源占用时使用 `top` 或 `htop`

不要直接对模糊关键词使用强制终止，例如：

```bash
$ pkill -9 python
```

因为这可能会杀掉所有 Python 程序，包括你不想终止的任务。

---

## 7. 管道、重定向和命令组合

Linux CLI 的强大之处在于可以把多个小命令组合起来完成复杂任务。

### a. 管道符 |

管道符 `|` 的作用是：将前一个命令的标准输出作为后一个命令的标准输入。

#### i. 基本例子

```bash
$ ls -l | grep ".txt"
```

含义是：

- `ls -l` 输出当前目录下文件的详细信息
- `grep ".txt"` 从这些输出中筛选包含 `.txt` 的行

也就是说，后一个命令处理的是前一个命令的输出结果。

#### ii. 查看日志中的错误并分页显示

```bash
$ grep -Rni "error" logs/ | less
```

含义是：

- 先在 `logs/` 中递归搜索 `error`
- 再用 `less` 分页查看结果

#### iii. 统计匹配结果数量

```bash
$ grep -R "TODO" src/ | wc -l
```

其中 `wc -l` 表示统计行数。

这个命令可以用于统计项目中有多少个 `TODO`。

### b. 重定向 >

`>` 用于将命令输出写入文件，并覆盖原文件内容。

```bash
$ ls -la > files.txt
```

这会将 `ls -la` 的输出写入 `files.txt`。

如果 `files.txt` 已经存在，原内容会被覆盖。

### c. 追加重定向 >>

`>>` 用于将命令输出追加到文件末尾。

```bash
$ echo "new line" >> log.txt
```

这会把 `new line` 添加到 `log.txt` 末尾，不会覆盖原内容。

### d. 错误重定向

Linux 中常见的输出流有：

| 编号 | 名称   | 含义     |
| ---- | ------ | -------- |
| `0`  | stdin  | 标准输入 |
| `1`  | stdout | 标准输出 |
| `2`  | stderr | 标准错误 |

#### i. 将错误输出写入文件

```bash
$ command 2> error.log
```

#### ii. 将标准输出和错误输出都写入文件

```bash
$ command > output.log 2>&1
```

含义是：

- `> output.log` 将标准输出写入文件
- `2>&1` 将标准错误也重定向到标准输出的位置

也可以使用较新的写法：

```bash
$ command &> output.log
```

### e. tee：同时输出到屏幕和文件

```bash
$ command | tee output.log
```

`tee` 会让输出同时显示在终端，并写入文件。

如果希望追加到文件：

```bash
$ command | tee -a output.log
```

这在保存编译日志、仿真日志时很有用：

```bash
$ make | tee build.log
```

### f. 命令连续执行

#### i. 使用 ;

```bash
$ command1; command2
```

无论 `command1` 是否成功，都会继续执行 `command2`。

#### ii. 使用 &&

```bash
$ command1 && command2
```

只有当 `command1` 成功时，才会执行 `command2`。

例如：

```bash
$ mkdir build && cd build
```

只有 `mkdir build` 成功后，才会进入 `build` 目录。

#### iii. 使用 ||

```bash
$ command1 || command2
```

只有当 `command1` 失败时，才会执行 `command2`。

例如：

```bash
$ grep "error" log.txt || echo "No error found"
```

如果没有找到 `error`，则输出 `No error found`。

### g. xargs：将输出变成参数

有些命令不能直接从管道读取文件名参数，这时可以使用 `xargs`。

```bash
$ find . -name "*.log" | xargs rm
```

含义是：

- `find . -name "*.log"` 找到所有 `.log` 文件
- `xargs rm` 将这些文件名作为 `rm` 的参数删除

更安全的写法：

```bash
$ find . -name "*.log" -print0 | xargs -0 rm
```

### h. 通配符

Shell 中可以使用通配符匹配文件名。

| 通配符  | 含义                    |
| ------- | ----------------------- |
| `*`     | 匹配任意长度字符        |
| `?`     | 匹配一个字符            |
| `[abc]` | 匹配 a、b、c 中任意一个 |
| `[0-9]` | 匹配一个数字            |

例如：

```bash
$ ls *.txt
```

列出所有 `.txt` 文件。

```bash
$ ls file?.txt
```

可以匹配：

```text
file1.txt
file2.txt
fileA.txt
```

但不会匹配：

```text
file10.txt
```

### i. 常见高级组合例子

#### i. 查找最近修改的日志文件

```bash
$ ls -ltr logs/ | tail
```

含义是按时间排序日志文件，并查看最后几个最新文件。

#### ii. 搜索当前目录下所有 C 文件中的关键词

```bash
$ grep -Rni --include="*.c" --include="*.h" "malloc" .
```

#### iii. 找出当前目录下最大的 10 个文件

```bash
$ find . -type f -exec du -h {} + | sort -h | tail -n 10
```

含义是：

- `find . -type f` 找到所有普通文件
- `du -h` 显示文件大小
- `sort -h` 按人类可读的大小排序
- `tail -n 10` 显示最大的 10 个

#### iv. 查看某个进程

```bash
$ ps aux | grep python
```

含义是列出所有进程，并筛选包含 `python` 的行。

#### v. 统计某类文件数量

```bash
$ find . -type f -name "*.py" | wc -l
```

含义是统计当前目录下 Python 文件的数量。

---

## 8. 不同终端的区别

Shell 是用户和操作系统之间的命令解释器。我们在终端里输入的命令，通常都是由 Shell 解析并执行的。

常见 Shell 包括 `bash`、`zsh`、`fish`、`csh` 等。

### a. bash

`bash` 是 Bourne Again Shell，是 Linux 中最常见的 Shell 之一。

特点：

- 兼容性好
- 服务器和 Linux 系统中非常常见
- 大量脚本默认使用 bash
- 学习资料和社区资源非常多

很多 shell 脚本开头会写：

```bash
#!/bin/bash
```

这表示使用 bash 来解释执行该脚本。

如果要写通用的 Linux 脚本，通常优先考虑 bash。

### b. zsh

`zsh` 是功能更丰富的 Shell。macOS 现在默认使用 zsh。

特点：

- 自动补全能力较强
- 可定制性很高
- 常与 Oh My Zsh 搭配使用
- 更适合日常交互式终端使用

例如很多用户会使用 zsh 来获得更好看的提示符、更方便的 Git 状态显示和命令补全。

不过，如果写需要在不同机器上运行的脚本，仍然建议使用 bash 或 POSIX sh，避免 zsh 特性导致兼容性问题。

### c. fish

`fish` 是 Friendly Interactive Shell，重点是交互体验。

特点：

- 默认自动补全体验很好
- 语法高亮友好
- 配置相对简单
- 对新用户比较直观

但是 fish 的脚本语法和 bash/zsh 不完全兼容。例如 bash 中常见的变量写法：

```bash
$ VAR=value
```

在 fish 中通常写成：

```fish
$ set VAR value
```

因此 fish 很适合作为日常交互终端，但不适合直接运行大部分 bash 脚本。

### d. csh / tcsh

`csh` 是 C Shell，语法风格接近 C 语言。`tcsh` 是 csh 的增强版本。

特点：

- 在一些老系统、EDA 工具或传统科研环境中仍然可能出现
- 有些老的环境配置脚本可能使用 csh/tcsh
- 现代通用脚本中使用频率相对较低

例如一些 EDA 工具可能会提供：

```bash
source setup.csh
```

这类脚本需要在 csh/tcsh 环境下运行，不能直接用 bash 执行。

### e. 不同 Shell 的选择建议

| Shell    | 适合场景                                |
| -------- | --------------------------------------- |
| bash     | 通用 Linux 脚本、服务器环境、兼容性优先 |
| zsh      | 日常终端使用、macOS、希望更强补全和美化 |
| fish     | 交互体验优先、不主要写 bash 脚本        |
| csh/tcsh | 兼容老工具、部分 EDA 环境脚本           |

> 简单来说，如果是写脚本，优先使用 bash；如果是日常终端使用，可以选择 zsh 或 fish；如果某些工业软件只提供 csh/tcsh 配置脚本，则按工具要求使用对应 Shell。
{: .prompt-tip }

### f. 查看当前使用的 Shell

```bash
$ echo $SHELL
/bin/zsh
```

这会显示当前用户默认 Shell。

也可以查看当前进程实际运行的 Shell：

```bash
$ ps -p $$
```

### g. 切换 Shell

查看系统中可用的 Shell：

```bash
$ cat /etc/shells
```

切换默认 Shell：

```bash
$ chsh -s /bin/zsh
```

或者切换到 bash：

```bash
$ chsh -s /bin/bash
```

修改后通常需要重新登录终端才会生效。

---

## 9. 常用命令速查表

### a. 文件查看

| 命令                  | 用途           |
| --------------------- | -------------- |
| `cat file.txt`        | 输出整个文件   |
| `less file.txt`       | 分页查看文件   |
| `head file.txt`       | 查看前 10 行   |
| `head -n 20 file.txt` | 查看前 20 行   |
| `tail file.txt`       | 查看最后 10 行 |
| `tail -n 20 file.txt` | 查看最后 20 行 |
| `tail -f log.txt`     | 实时查看日志   |

### b. 文件和目录搜索

| 命令                           | 用途                     |
| ------------------------------ | ------------------------ |
| `find . -name "file.txt"`      | 按文件名搜索             |
| `find . -iname "readme.md"`    | 忽略大小写搜索文件名     |
| `find . -type d -name "build"` | 搜索目录                 |
| `find . -type f -name "*.c"`   | 搜索 `.c` 文件           |
| `grep "error" log.txt`         | 在文件中搜索关键词       |
| `grep -Rni "error" .`          | 在当前目录递归搜索关键词 |
| `grep -Rl "TODO" src/`         | 只显示包含关键词的文件名 |

### c. 权限修改

| 命令                      | 用途                             |
| ------------------------- | -------------------------------- |
| `chmod +x script.sh`      | 给脚本添加执行权限               |
| `chmod 755 script.sh`     | 所有者可读写执行，其他人可读执行 |
| `chmod 644 file.txt`      | 普通文本文件常用权限             |
| `chmod 600 ~/.ssh/id_rsa` | SSH 私钥常用权限                 |
| `chmod -R 755 dir/`       | 递归修改目录权限                 |

### d. 命令组合

| 命令                 | 用途                         |
| -------------------- | ---------------------------- |
| `cmd1                | cmd2`                        | 将 cmd1 输出传给 cmd2  |
| `cmd > file.txt`     | 输出写入文件并覆盖           |
| `cmd >> file.txt`    | 输出追加到文件               |
| `cmd 2> error.log`   | 错误输出写入文件             |
| `cmd > out.log 2>&1` | 标准输出和错误输出都写入文件 |
| `cmd                 | tee log.txt`                 | 同时显示输出并写入文件 |
| `cmd1 && cmd2`       | cmd1 成功后执行 cmd2         |
| `cmd1                |                              | cmd2`                  | cmd1 失败后执行 cmd2 |

---

## 10. 实用建议

### a. 不确定命令作用时先查看帮助

大多数命令都支持 `--help`：

```bash
$ ls --help
$ grep --help
```

也可以使用 `man` 查看手册：

```bash
$ man ls
$ man chmod
$ man grep
```

在 `man` 页面中，按 `q` 退出。

### b. 删除和递归操作前先确认

例如删除 `.o` 文件前，可以先查看匹配结果：

```bash
$ find . -type f -name "*.o"
```

确认无误后再执行：

```bash
$ find . -type f -name "*.o" -delete
```

### c. 优先使用相对安全的命令组合

例如搜索内容时，推荐先使用：

```bash
$ grep -Rni "keyword" .
```

如果结果过多，再添加限制条件：

```bash
$ grep -Rni "keyword" . --exclude-dir=.git --exclude-dir=build
```

### d. 理解每个小命令，再组合使用

Linux CLI 的核心思想是：每个命令只做好一件事，然后通过管道和重定向组合起来。

例如：

```bash
$ find . -type f -name "*.log" | xargs grep -n "error" | tee error_summary.txt
```

这条命令实际上由三步组成：

1. 找到所有 `.log` 文件
2. 在这些文件中搜索 `error`
3. 将搜索结果显示在终端，并保存到 `error_summary.txt`

掌握这种组合方式后，很多复杂操作都可以通过简单命令拼接完成。