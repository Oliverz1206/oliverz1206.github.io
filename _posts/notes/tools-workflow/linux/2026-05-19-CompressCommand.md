---
title: Linux Zip and Unzip Notes
date: 2026-05-19 10:00:00 +0800
note_order: 1
categories: [Notes, "Tools & Workflow", "Linux"]
tags: [linux, cli, zip, tar, gzip]
---

## 1. Basic Concepts

在 Linux 系统中，压缩包通常涉及两个概念：

- **打包 archive**：将多个文件或文件夹合并成一个文件，例如 `.tar`。
- **压缩 compression**：减小文件体积，例如 `.gz`, `.bz2`, `.xz`。

因此，`.tar.gz` 的含义是：

```bash
.tar      # 先将多个文件打包成一个 tar 文件
.gz       # 再使用 gzip 对 tar 文件进行压缩
```

常见格式可以简单理解为：

| Format             | Meaning                   | Common Command   |
| ------------------ | ------------------------- | ---------------- |
| `.zip`             | 打包 + 压缩               | `zip`, `unzip`   |
| `.tar`             | 只打包，不压缩            | `tar`            |
| `.tar.gz` / `.tgz` | tar 打包后使用 gzip 压缩  | `tar -z`         |
| `.tar.bz2`         | tar 打包后使用 bzip2 压缩 | `tar -j`         |
| `.tar.xz`          | tar 打包后使用 xz 压缩    | `tar -J`         |
| `.gz`              | 单文件 gzip 压缩          | `gzip`, `gunzip` |

> `.tar` 本身不一定压缩，它主要是把多个文件归档成一个文件。真正压缩通常由 `gzip`, `bzip2`, `xz` 等工具完成。
{: .prompt-info }

---

## 2. ZIP

### a. Compress files into zip

如果要将多个文件压缩成一个 zip 文件：

```bash
$ zip archive.zip file1.txt file2.txt
  adding: file1.txt (deflated 10%)
  adding: file2.txt (deflated 15%)
```

如果要压缩整个文件夹，需要加上 `-r`，表示 recursive：

```bash
$ zip -r archive.zip my_folder/
  adding: my_folder/ (stored 0%)
  adding: my_folder/a.txt (deflated 12%)
  adding: my_folder/b.txt (deflated 8%)
```

其中：

- `archive.zip` 是生成的压缩包名称。
- `my_folder/` 是需要压缩的文件夹。
- `-r` 表示递归处理目录中的所有文件和子目录。如果不加 `-r`，`zip` 通常只会记录目录本身，而不会把目录内部文件一起压缩进去。

### b. Unzip files

解压 zip 文件：

```bash
$ unzip archive.zip
Archive:  archive.zip
   creating: my_folder/
  inflating: my_folder/a.txt
  inflating: my_folder/b.txt
```

解压到指定目录：

```bash
$ unzip archive.zip -d output_dir/
Archive:  archive.zip
   creating: output_dir/my_folder/
  inflating: output_dir/my_folder/a.txt
```

其中：

- `-d output_dir/` 表示将文件解压到指定目录。
- 如果目标目录不存在，`unzip` 通常可以自动创建目录，但为了稳定起见，也可以提前使用 `mkdir -p output_dir` 创建。

### c. List contents without extracting

如果只想查看 zip 压缩包中的内容，而不解压：

```bash
$ unzip -l archive.zip
Archive:  archive.zip
  Length      Date    Time    Name
---------  ---------- -----   ----
      120  2026-05-19 10:00   my_folder/a.txt
      240  2026-05-19 10:00   my_folder/b.txt
---------                     -------
      360                     2 files
```

其中：

- `-l` 表示 list，只列出压缩包内容，不执行解压。

### d. Overwrite behavior

解压时如果目标目录已经存在同名文件，`unzip` 通常会询问是否覆盖：

```bash
replace output_dir/my_folder/a.txt? [y]es, [n]o, [A]ll, [N]one:
```

如果希望直接覆盖所有文件：

```bash
$ unzip -o archive.zip -d output_dir/
```

如果希望不覆盖已有文件：

```bash
$ unzip -n archive.zip -d output_dir/
```

其中：

- `-o` 表示 overwrite，直接覆盖已有文件。
- `-n` 表示 never overwrite，不覆盖已有文件。

---

## 3. TAR

### a. Understand tar options

`tar` 命令的参数经常被写在一起，例如：

```bash
$ tar -xjvf archive.tar.bz2
```

这里的 `-xjvf` 实际上等价于：

```bash
$ tar -x -j -v -f archive.tar.bz2
```

也就是说，多个短参数可以合并写在一个 `-` 后面。

常用参数含义如下：

| Option | Meaning   | Usage                              |
| ------ | --------- | ---------------------------------- |
| `-c`   | create    | 创建新的 tar 归档文件              |
| `-x`   | extract   | 从 tar 归档文件中解包文件          |
| `-t`   | list      | 查看 tar 归档文件内容              |
| `-v`   | verbose   | 显示详细处理过程                   |
| `-f`   | file      | 指定要读写的归档文件名             |
| `-z`   | gzip      | 使用 gzip，对应 `.tar.gz` / `.tgz` |
| `-j`   | bzip2     | 使用 bzip2，对应 `.tar.bz2`        |
| `-J`   | xz        | 使用 xz，对应 `.tar.xz`            |
| `-C`   | directory | 切换到指定目录后再解压或处理       |

因此：

```bash
-xvf   # extract + verbose + file，用于解包 .tar
-xzvf  # extract + gzip + verbose + file，用于解压 .tar.gz
-xjvf  # extract + bzip2 + verbose + file，用于解压 .tar.bz2
-xJvf  # extract + xz + verbose + file，用于解压 .tar.xz
-cvf   # create + verbose + file，用于创建 .tar
-czvf  # create + gzip + verbose + file，用于创建 .tar.gz
-cjvf  # create + bzip2 + verbose + file，用于创建 .tar.bz2
-cJvf  # create + xz + verbose + file，用于创建 .tar.xz
-tvf   # list + verbose + file，用于查看 .tar 内容
-tzvf  # list + gzip + verbose + file，用于查看 .tar.gz 内容
```

> `-f` 后面必须紧跟归档文件名。因此通常建议把 `-f` 放在合并参数的最后，例如 `tar -czvf archive.tar.gz folder/`。
{: .prompt-warning }

### b. Create a tar archive

`.tar` 是只打包不压缩的格式。常用命令如下：

```bash
$ tar -cvf archive.tar my_folder/
my_folder/
my_folder/a.txt
my_folder/b.txt
```

这里的 `-cvf` 可以拆开理解为：

```bash
-c    # create，创建新的归档文件
-v    # verbose，显示处理过程
-f    # file，指定输出文件名
```

### c. Extract a tar archive

解包 `.tar` 文件：

```bash
$ tar -xvf archive.tar
my_folder/
my_folder/a.txt
my_folder/b.txt
```

这里的 `-xvf` 可以拆开理解为：

```bash
-x    # extract，解包
-v    # verbose，显示过程
-f    # file，指定输入文件名
```

解包到指定目录：

```bash
$ mkdir -p output_dir
$ tar -xvf archive.tar -C output_dir/
```

其中：

- `-C output_dir/` 表示先切换到 `output_dir/`，再执行解包。
- `output_dir/` 必须提前存在，否则 `tar` 会报错。

### d. List contents without extracting

查看 `.tar` 文件内容：

```bash
$ tar -tvf archive.tar
drwxr-xr-x user/user         0 2026-05-19 10:00 my_folder/
-rw-r--r-- user/user       120 2026-05-19 10:00 my_folder/a.txt
-rw-r--r-- user/user       240 2026-05-19 10:00 my_folder/b.txt
```

其中：

```bash
-t    # list，列出归档文件内容
-v    # verbose，显示详细信息
-f    # file，指定输入文件名
```

---

## 4. TAR.GZ / TGZ

`.tar.gz` 是 Linux 下最常见的压缩包格式之一。它的本质是先用 `tar` 打包，再用 `gzip` 压缩。

### a. Create tar.gz

压缩文件夹为 `.tar.gz`：

```bash
$ tar -czvf archive.tar.gz my_folder/
my_folder/
my_folder/a.txt
my_folder/b.txt
```

这里的 `-czvf` 可以拆开理解为：

```bash
-c    # create，创建新的归档文件
-z    # gzip，使用 gzip 压缩
-v    # verbose，显示处理过程
-f    # file，指定输出文件名
```

也可以使用 `.tgz` 后缀，本质上和 `.tar.gz` 一样：

```bash
$ tar -czvf archive.tgz my_folder/
```

### b. Extract tar.gz

解压 `.tar.gz`：

```bash
$ tar -xzvf archive.tar.gz
my_folder/
my_folder/a.txt
my_folder/b.txt
```

这里的 `-xzvf` 可以拆开理解为：

```bash
-x    # extract，解包
-z    # gzip，使用 gzip 解压
-v    # verbose，显示处理过程
-f    # file，指定输入文件名
```

解压 `.tgz`：

```bash
$ tar -xzvf archive.tgz
```

解压到指定目录：

```bash
$ mkdir -p output_dir
$ tar -xzvf archive.tar.gz -C output_dir/
```

### c. List contents

查看 `.tar.gz` 中的内容：

```bash
$ tar -tzvf archive.tar.gz
drwxr-xr-x user/user         0 2026-05-19 10:00 my_folder/
-rw-r--r-- user/user       120 2026-05-19 10:00 my_folder/a.txt
```

这里的 `-tzvf` 可以拆开理解为：

```bash
-t    # list，列出内容
-z    # gzip，按照 gzip 格式读取
-v    # verbose，显示详细信息
-f    # file，指定输入文件名
```

---

## 5. TAR.BZ2

`.tar.bz2` 使用 `bzip2` 压缩。它通常比 `gzip` 压缩率更高一些，但速度可能更慢。

### a. Create tar.bz2

```bash
$ tar -cjvf archive.tar.bz2 my_folder/
my_folder/
my_folder/a.txt
my_folder/b.txt
```

这里的 `-cjvf` 可以拆开理解为：

```bash
-c    # create，创建新的归档文件
-j    # bzip2，使用 bzip2 压缩
-v    # verbose，显示处理过程
-f    # file，指定输出文件名
```

### b. Extract tar.bz2

```bash
$ tar -xjvf archive.tar.bz2
my_folder/
my_folder/a.txt
my_folder/b.txt
```

这里的 `-xjvf` 可以拆开理解为：

```bash
-x    # extract，解包
-j    # bzip2，使用 bzip2 解压
-v    # verbose，显示处理过程
-f    # file，指定输入文件名
```

解压到指定目录：

```bash
$ mkdir -p output_dir
$ tar -xjvf archive.tar.bz2 -C output_dir/
```

### c. List contents

```bash
$ tar -tjvf archive.tar.bz2
drwxr-xr-x user/user         0 2026-05-19 10:00 my_folder/
-rw-r--r-- user/user       120 2026-05-19 10:00 my_folder/a.txt
```

这里的 `-tjvf` 可以拆开理解为：

```bash
-t    # list，列出内容
-j    # bzip2，按照 bzip2 格式读取
-v    # verbose，显示详细信息
-f    # file，指定输入文件名
```

---

## 6. TAR.XZ

`.tar.xz` 使用 `xz` 压缩。它通常压缩率较高，但压缩和解压速度可能比 gzip 慢。

### a. Create tar.xz

```bash
$ tar -cJvf archive.tar.xz my_folder/
my_folder/
my_folder/a.txt
my_folder/b.txt
```

这里的 `-cJvf` 可以拆开理解为：

```bash
-c    # create，创建新的归档文件
-J    # xz，使用 xz 压缩，注意是大写 J
-v    # verbose，显示处理过程
-f    # file，指定输出文件名
```

> `-J` 是大写字母，用于 `.tar.xz`。`-j` 是小写字母，用于 `.tar.bz2`。
{: .prompt-warning }

### b. Extract tar.xz

```bash
$ tar -xJvf archive.tar.xz
my_folder/
my_folder/a.txt
my_folder/b.txt
```

这里的 `-xJvf` 可以拆开理解为：

```bash
-x    # extract，解包
-J    # xz，使用 xz 解压，注意是大写 J
-v    # verbose，显示处理过程
-f    # file，指定输入文件名
```

解压到指定目录：

```bash
$ mkdir -p output_dir
$ tar -xJvf archive.tar.xz -C output_dir/
```

### c. List contents

```bash
$ tar -tJvf archive.tar.xz
drwxr-xr-x user/user         0 2026-05-19 10:00 my_folder/
-rw-r--r-- user/user       120 2026-05-19 10:00 my_folder/a.txt
```

这里的 `-tJvf` 可以拆开理解为：

```bash
-t    # list，列出内容
-J    # xz，按照 xz 格式读取
-v    # verbose，显示详细信息
-f    # file，指定输入文件名
```

---

## 7. GZIP

`gzip` 通常用于压缩单个文件。它和 `zip` 不同，默认不会保留原始文件，而是生成 `.gz` 文件并删除原文件。

### a. Compress a single file

```bash
$ gzip file.txt
```

执行后，当前目录下会得到：

```bash
file.txt.gz
```

原始的 `file.txt` 默认会被删除。

如果希望保留原始文件，可以使用 `-k`：

```bash
$ gzip -k file.txt
```

其中：

- `-k` 表示 keep，保留原始文件。

### b. Decompress gz file

解压 `.gz` 文件：

```bash
$ gunzip file.txt.gz
```

或者：

```bash
$ gzip -d file.txt.gz
```

其中：

- `-d` 表示 decompress，解压。

如果希望解压时保留 `.gz` 文件：

```bash
$ gzip -dk file.txt.gz
```

这里的 `-dk` 可以拆开理解为：

```bash
-d    # decompress，解压
-k    # keep，保留原始 .gz 文件
```

> `.gz` 通常只压缩单个文件。如果想压缩整个文件夹，一般需要先用 `tar` 打包，再使用 gzip，因此常见格式是 `.tar.gz`。
{: .prompt-info }

---

## 8. Common Options Summary

### a. tar options

| Option | Meaning                     |
| ------ | --------------------------- |
| `-c`   | create，创建归档文件        |
| `-x`   | extract，解包归档文件       |
| `-t`   | list，查看归档内容          |
| `-v`   | verbose，显示详细过程       |
| `-f`   | file，指定文件名            |
| `-z`   | 使用 gzip，对应 `.tar.gz`   |
| `-j`   | 使用 bzip2，对应 `.tar.bz2` |
| `-J`   | 使用 xz，对应 `.tar.xz`     |
| `-C`   | 指定解压目标目录            |

### b. zip / unzip options

| Command | Option | Meaning        |
| ------- | ------ | -------------- |
| `zip`   | `-r`   | 递归压缩文件夹 |
| `unzip` | `-d`   | 指定解压目录   |
| `unzip` | `-l`   | 查看压缩包内容 |
| `unzip` | `-o`   | 覆盖已有文件   |
| `unzip` | `-n`   | 不覆盖已有文件 |

### c. gzip options

| Option | Meaning               |
| ------ | --------------------- |
| `-d`   | decompress，解压      |
| `-k`   | keep，保留原始文件    |
| `-v`   | verbose，显示详细过程 |

---

## 9. Practical Examples

### a. Compress a project folder

假设当前目录下有一个项目文件夹：

```bash
my_project/
```

将其压缩为 zip：

```bash
$ zip -r my_project.zip my_project/
```

将其压缩为 tar.gz：

```bash
$ tar -czvf my_project.tar.gz my_project/
```

将其压缩为 tar.xz：

```bash
$ tar -cJvf my_project.tar.xz my_project/
```

### b. Extract downloaded source code

很多 Linux 源码包是 `.tar.gz` 或 `.tar.xz` 格式。例如：

```bash
$ tar -xzvf software-1.0.tar.gz
```

或者：

```bash
$ tar -xJvf software-1.0.tar.xz
```

如果希望解压到指定路径：

```bash
$ mkdir -p ~/software
$ tar -xzvf software-1.0.tar.gz -C ~/software/
```

### c. Compress multiple selected files

```bash
$ tar -czvf backup.tar.gz report.pdf data.csv script.py
report.pdf
data.csv
script.py
```

或者使用 zip：

```bash
$ zip backup.zip report.pdf data.csv script.py
  adding: report.pdf (deflated 5%)
  adding: data.csv (deflated 30%)
  adding: script.py (deflated 20%)
```

### d. Exclude files while compressing

有时不希望把某些文件一起打包，例如排除 `.git` 和 `build` 文件夹：

```bash
$ tar --exclude='.git' --exclude='build' -czvf project.tar.gz my_project/
```

排除所有 `.log` 文件：

```bash
$ tar --exclude='*.log' -czvf project.tar.gz my_project/
```

其中：

- `--exclude='pattern'` 表示在打包时排除匹配该模式的文件或目录。

> `--exclude` 通常要写在需要打包的路径之前或前面部分，避免某些系统上匹配行为不符合预期。
{: .prompt-warning }

### e. Extract only one file from tar.gz

如果只想从压缩包里解压一个文件，可以先查看内容：

```bash
$ tar -tzvf archive.tar.gz
drwxr-xr-x user/user         0 2026-05-19 10:00 my_folder/
-rw-r--r-- user/user       120 2026-05-19 10:00 my_folder/a.txt
-rw-r--r-- user/user       240 2026-05-19 10:00 my_folder/b.txt
```

然后指定文件路径解压：

```bash
$ tar -xzvf archive.tar.gz my_folder/a.txt
my_folder/a.txt
```

### f. Compress without showing file list

如果不想显示详细过程，可以去掉 `-v`：

```bash
$ tar -czf archive.tar.gz my_folder/
```

这里的 `-czf` 表示：

```bash
-c    # create
-z    # gzip
-f    # file
```

解压时也可以去掉 `-v`：

```bash
$ tar -xzf archive.tar.gz
```

---

## 10. Recommended Usage

一般来说，可以根据场景选择不同格式：

| Scenario                             | Recommended Format |
| ------------------------------------ | ------------------ |
| 和 Windows / macOS 用户交换文件      | `.zip`             |
| Linux 项目备份或源码分发             | `.tar.gz`          |
| 追求更高压缩率                       | `.tar.xz`          |
| 只想把多个文件打成一个包，不关心压缩 | `.tar`             |
| 只压缩单个文件                       | `.gz`              |

在 Linux 中，最常用的组合通常是：

```bash
$ tar -czvf archive.tar.gz folder/
$ tar -xzvf archive.tar.gz
```

如果只需要记住一组命令，那么优先记住：

```bash
# 压缩文件夹
$ tar -czvf archive.tar.gz folder/

# 解压文件
$ tar -xzvf archive.tar.gz

# 解压到指定目录
$ mkdir -p output_dir
$ tar -xzvf archive.tar.gz -C output_dir/
```

---

## 11. Quick Reference

```bash
# zip 压缩文件夹
$ zip -r archive.zip folder/

# zip 解压
$ unzip archive.zip

# zip 解压到指定目录
$ unzip archive.zip -d output_dir/

# tar 打包
$ tar -cvf archive.tar folder/

# tar 解包
$ tar -xvf archive.tar

# tar.gz 压缩
$ tar -czvf archive.tar.gz folder/

# tar.gz 解压
$ tar -xzvf archive.tar.gz

# tar.gz 解压到指定目录
$ tar -xzvf archive.tar.gz -C output_dir/

# tar.bz2 压缩
$ tar -cjvf archive.tar.bz2 folder/

# tar.bz2 解压
$ tar -xjvf archive.tar.bz2

# tar.xz 压缩
$ tar -cJvf archive.tar.xz folder/

# tar.xz 解压
$ tar -xJvf archive.tar.xz

# 查看 tar.gz 内容
$ tar -tzvf archive.tar.gz

# 查看 zip 内容
$ unzip -l archive.zip

# gzip 压缩单文件并保留原文件
$ gzip -k file.txt

# gzip 解压
$ gunzip file.txt.gz
```
