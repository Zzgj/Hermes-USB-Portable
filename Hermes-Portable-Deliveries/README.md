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

**当前安装ZIP尚未上传GitHub Release，不能声称另一台电脑已经可以下载完整EXE安装包。** 当前GitHub网页登录尚未完成；SSH权限只用于已授权的Git推送，本次没有取得可用的Release发布认证。

用户已批准以`beta-1.0.0`预发布分发原始安装ZIP。待发布资产：

- `bete0.0.10.zip`
- `bete0.0.10.zip.sha256`
- 脱敏验证报告与中文说明

发布后必须重新读取资产清单，并实际下载核对大小和SHA-256，再更新`index.json`的发布状态。GitHub自动生成的Source code ZIP不是安装包。

本目录只将白名单元数据提交Git。原始ZIP、已解压目录、本机整理记录和其他本地材料仍被忽略，避免意外公开私人路径或把二进制加入源码历史。

## 更新和版本记录

中文更新摘要见`release-notes-beta-1.0.0.md`。后续每批提交和发布说明使用中文，沿用既有任务编号；记录源码SHA、安装包摘要、已测/未测范围和接手者。`index.json`目前是交付描述，不是已经实现的自动更新协议，也不授予自动安装权限。
