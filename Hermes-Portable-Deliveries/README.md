# 项目交付目录

## 当前身份

- 项目：Hermes-USB-Portable
- 整体项目版本与源码分支：`beta-1.0.0`
- 对应历史安装包：`bete0.0.10.zip`，内部版本保留`bete0.0.10`
- 安装包大小：331475948字节
- SHA-256：`6dc90f1dad45085caa9fe5e81d5975c70bd57add703c1d3e7e965abc7e2db491`
- 安装包固定源码提交：`754c2b13b97d38f0e73627b0a785a0511d6e633d`，保存在包内`archives/project.bundle`，不是仓库分支的HEAD。

## 在另一台电脑获取源码

执行：

```sh
git clone --branch beta-1.0.0 --single-branch https://github.com/Zzgj/Hermes-USB-Portable.git
cd Hermes-USB-Portable
git rev-parse HEAD
```

无Git时，可打开该仓库的beta-1.0.0分支页面，选择Code → Download ZIP。默认main不是本次交付分支。

接手者先读`docs/AI_GUIDE.md`、`docs/project_plan.md`、`docs/p2/HANDOFF.md`，报告实际SHA与本机工作区状态。不要继承旧电脑的绝对路径、代理端口、凭据或执行授权。源码下载不包括node_modules、运行时或个人数据，不能直接当作安装完成。

## 安装包下载状态

**安装ZIP已公开发布并实下载校验通过。** 当前为[预发布 beta-1.0.0-release.1](https://github.com/Zzgj/Hermes-USB-Portable/releases/tag/beta-1.0.0-release.1)，整体项目版本与开发分支仍为`beta-1.0.0`。

- [下载 bete0.0.10.zip](https://github.com/Zzgj/Hermes-USB-Portable/releases/download/beta-1.0.0-release.1/bete0.0.10.zip)
- [下载校验文件](https://github.com/Zzgj/Hermes-USB-Portable/releases/download/beta-1.0.0-release.1/bete0.0.10.zip.sha256)
- 同页保留`verification.json`和`default.md`；后者与本机原`交付说明.md`字节一致。

Release固定源码为`af87386edd33069e22869e5bf08ce429b680cbf0`。新标签下的安装ZIP已完整下载，大小及SHA-256与原件一致；自动生成的源码ZIP共385个文件逐字节匹配该提交。Source code ZIP仍不是安装包；后续开发应获取同名开发分支，其后续文档提交不移动此发布标签。

原`beta-1.0.0`标签误指向旧main，保留但不再用于当前Release；禁止用它代替当前源码标签。用户授权的一次性任务已将Release改为Pre-release、保留原附件并校正标签，任务成功后移除临时工作流，不启用自动更新。

本目录只将白名单元数据提交Git。原始ZIP、已解压目录、本机整理记录和其他本地材料仍被忽略，避免意外公开私人路径或把二进制加入源码历史。

## 更新和版本记录

中文更新摘要见`release-notes-beta-1.0.0.md`。后续每批提交和发布说明使用中文，沿用既有任务编号；记录源码SHA、安装包摘要、已测/未测范围和接手者。`index.json`目前是交付描述，不是已经实现的自动更新协议，也不授予自动安装权限。
