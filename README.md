# <p align="center">🛸 Hermes Portable AI Workbench</p>

## 当前项目版本与跨电脑接手

当前整体项目版本为 **beta-1.0.0**，当前源码位于同名分支。仓库默认分支main尚未切换，下载时务必选择beta-1.0.0，不要把main的历史代码当作当前版本。

开发者可执行：`git clone --branch beta-1.0.0 --single-branch https://github.com/Zzgj/Hermes-USB-Portable.git`。也可在该分支页面使用Code → Download ZIP取得源码，但源码ZIP不含Windows运行时和安装包。

接手顺序：[AI接手指南](docs/AI_GUIDE.md) → [项目总计划](docs/project_plan.md) → [P2交接单](docs/p2/HANDOFF.md)。交付文件、下载状态及项目版本与历史安装包版本的映射见[交付目录](Hermes-Portable-Deliveries/README.md)。Windows安装器仍以原始bete0.0.10字节分发，不因整体项目版本变化而改写其版本或摘要。

**源码和安装ZIP均已可从GitHub获取。** [预发布 beta-1.0.0-release.1](https://github.com/Zzgj/Hermes-USB-Portable/releases/tag/beta-1.0.0-release.1)固定于`af87386edd33069e22869e5bf08ce429b680cbf0`；[下载独立EXE安装包 bete0.0.10.zip](https://github.com/Zzgj/Hermes-USB-Portable/releases/download/beta-1.0.0-release.1/bete0.0.10.zip)。安装ZIP已实下载校验，自动生成的Source code ZIP也已核对，但它不是安装包。原`beta-1.0.0`标签保留旧main身份，不作为当前源码入口；开发接手仍用同名分支。后续提交与发布说明采用中文；任务编号、实际测试证据和未完成项随现有交接文件传递。

<p align="center">
  <img src="https://img.shields.io/badge/Hermes_Agent-Portable-8A2BE2?style=for-the-badge&logo=ai" alt="Hermes Agent Portable">
  <img src="https://img.shields.io/github/license/NousResearch/hermes-agent?style=for-the-badge&color=2563EB" alt="License">
  <img src="https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux-059669?style=for-the-badge" alt="Platforms">
</p>

---

<p align="center">
  <strong>A portable AI operations workbench powered by Hermes Agent and remote model APIs.</strong><br>
  No local GGUF model runtime. Private data and generated state are kept outside Git in the selected portable workspace.
</p>

<p align="center">
  <a href="https://youtu.be/gL220WHXWeo" target="_blank">
    <img src="https://img.youtube.com/vi/gL220WHXWeo/maxresdefault.jpg" alt="Hermes Portable Setup Walkthrough Video" width="700" style="border-radius: 12px; box-shadow: 0 8px 30px rgba(0, 0, 0, 0.3); border: 1px solid rgba(255, 255, 255, 0.15);">
  </a>
  <br>
  <em>📺 <strong>Watch the Setup & Demo Video:</strong> Click the image above to watch the step-by-step walkthrough.</em>
</p>

---

## ✨ Key Features

*    **Zero Host Dependencies**: No pre-installed Python, Node.js, or package managers required on the computer. All runtimes are downloaded locally.
*    **Portable-first Runtime**: Keep the project, generated Runtime, and private Hermes home on a USB drive or external SSD. Windows 10/exFAT is verified; the broader host-write and cross-platform audit is still in progress.
*    **True Privacy & Isolation**: Your API keys (`data/.env`), conversations (`data/sessions/`), persistent memory, and custom skills are kept strictly within the portable folder.
*    **Interactive Console Launcher**: Includes a beautiful terminal UI dashboard with state-tracking for setup status, LLM providers, and background gateways.
*    **Full Hermes Capabilities**: Retains all features of [Nous Research's Hermes Agent](https://github.com/NousResearch/hermes-agent), including memory storage and reusable skill generation.

## 🚧 Current Development Status

Development is on `feat/portable-initializer`. The verified P0 baseline currently includes:

- A repeatable ordinary-directory initializer that preserves existing user data and never formats storage.
- A tracked Windows x64 component lock with exact versions, archive sizes and SHA-256 values, plus an auditable Hermes bootstrap commit that does not block later updates.
- A completed Windows 10/exFAT first install and repeat-launch baseline, plus component receipts for resumable repair.
- Dependency-free initializer, Runtime state, update state, launcher, and log tests on Windows PowerShell 5.1 and PowerShell 7.

The custom Stitch workbench UI, full CLI/TUI/Desktop/WebUI entry set, model/proxy manager, private Obsidian integration, driver repository workflow, and real printer installation are planned work and are not implemented yet. The inherited launchers remain available, but cross-platform portability and host-write behavior have not yet completed the new project audit.

See the Chinese [project plan](docs/project_plan.md) for overall phase status and the [AI onboarding guide](docs/AI_GUIDE.md) for project boundaries and the local Hermes lead prompt. Detailed P2 tasks are in the [progress guide](docs/p2/PROGRESS-GUIDE.md). The current USB acceptance sequence is in the [P0 RC2 acceptance guide](docs/p0/ACCEPTANCE.md).

---

## ⚡ Quick Start

Get Hermes running in seconds depending on your operating system:

### Windows (10 / 11)
Simply double-click the **`launch.bat`** file in this folder.
> *Note: On first run, it will launch a PowerShell window to download dependencies and configure your runtime environment.*

###  macOS & Linux
Open your terminal in this directory and execute:
```bash
chmod +x launch.sh
./launch.sh
```

> 💡 **macOS Double-Click Shortcut:** If you want to double-click in Finder to launch, rename `launch.sh` to `launch.command`. macOS recognizes `.command` files and opens them in Terminal automatically.

---

## ⚙️ How It Works (Under the Hood)

Hermes Portable solves the host-dependency issue by establishing a sandboxed runtime context pointing inwards.

```mermaid
graph TD
    A[User triggers launch script] --> B{Runtimes setup?}
    B -- No / First Run --> C[Download Portable Python 3.11 & Node.js 22]
    C --> D[Fetch the audited Hermes bootstrap and keep update metadata]
    D --> E[Create isolated virtual env using uv]
    E --> F[Install Python & Node packages locally]
    F --> G[Write runtime manifest and lock-bound ready.flag]
    B -- Yes / Ready --> H[Configure environment variables]
    G --> H
    H --> I[Set HERMES_HOME = data/]
    I --> J[Prepend portable bin/ paths to Env PATH]
    J --> K[Launch Terminal Dashboard Menu]
    K --> L[Start Chat / Background Gateway]
```

### The Isolation Design
1. **Custom Data Directory**: The launcher overrides `HERMES_HOME` to the local `data/` folder, forcing Hermes to write configuration and data locally rather than in `~/.hermes/`.
2. **Local Path Sandboxing**: The scripts download self-contained Python and Node.js binaries into `.cache/runtimes/` and prepend them directly to the active process `PATH`.
3. **Process-scoped Isolation**: Runtime paths and environment overrides are applied to launcher processes rather than installed system-wide. The P0 audit of AppData, Temp, services, registry, browser caches, and other possible host writes is not yet complete.

---

## 📁 Workspace Directory Structure

A clean, modular layout where runtime caches are separated from your personal configurations.

```yaml
hermes-portable/
├── launch.bat                 # Windows interactive launcher script
├── launch.sh                  # macOS & Linux interactive launcher script
├── scripts/
│   ├── setup-windows.ps1      # Windows first-run configuration script
│   └── setup-unix.sh          # Unix (macOS/Linux) first-run configuration script
├── manifests/
│   └── log-sources.json        # Machine-readable catalog for the future log UI
├── logs/                       # Workbench logs (generated, never committed)
│   ├── initializer/            # Structured environment reports
│   ├── launcher/               # Structured launcher events
│   ├── setup/                  # First-run setup transcripts
│   ├── doctor/                 # Doctor transcripts
│   ├── diagnostics/            # Update check/plan/apply transcripts and safe summaries
│   └── exports/                # Future redacted evidence bundles
├── data/                      # ⚠️ [BACKUP THIS] All your private files
│   ├── config.yaml            # Hermes LLM provider configurations
│   ├── .env                   # API Keys and active credentials
│   ├── sessions/              # Chronological chat histories
│   ├── memories/              # Persistent memory databases
│   └── skills/                # Learned custom skills
├── src/                       # Downloaded Hermes Agent source code
│   └── hermes-agent/
└── .cache/                    # Sandbox cache & binaries
    └── runtimes/              # Platform-specific portable interpreters
        ├── windows-x64/
        ├── macos-arm64/
        ├── macos-x64/
        ├── linux-x64/
        └── linux-arm64/
```

Hermes-owned logs and update receipts remain under `data/logs/`, while Runtime and source-state manifests remain next to the components they describe. The [P0 engineering reference](docs/p0/ENGINEERING.md) and its log catalog expose all of these locations as one logical source set without breaking upstream paths.

---

## 🗝️ Setup API Keys

To configure your language models, open and edit the environment variables in `data/.env`:

```env
# Add the keys for the providers you wish to use:
OPENROUTER_API_KEY=sk-or-v1-xxxxxxxxxxxxxxxx
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxx
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxx
```

Alternatively, you can select option **`[2]` (Setup / Reconfigure)** in the Launcher Terminal Menu to configure model providers interactively.

---

## 🧠 Model Runtime Policy

This project targets remote model APIs. Local GGUF models, llama.cpp, and a bundled Ollama runtime are intentionally outside the main product scope. Provider credentials and model routing will be managed through Hermes-compatible configuration and the planned workbench UI.

---

## 🖥️ Supported Platforms

| Operating System | CPU Architecture | Setup Status | Notes |
| :--- | :--- | :--- | :--- |
| **Windows 10 / 11** | x86_64 | 🚧 P0 in progress | Win10/exFAT first install and repeat launch verified; update/recovery matrix is the current acceptance gate |
| **macOS 13+** | Apple Silicon (ARM64) | ⚠️ Inherited / unverified | Upstream launcher exists; new portability audit not complete |
| **macOS 13+** | Intel (x86_64) | ⚠️ Inherited / unverified | Upstream launcher exists; new portability audit not complete |
| **Linux** | x86_64 / ARM64 | ⚠️ Inherited / unverified | Upstream launcher exists; new portability audit not complete |

---

## 📦 Cache & Runtime Footprint

The current Windows x64 full first-run setup was measured at about **1.5 GB total** after setup completed.

| Component | Measured / Expected Size | Notes |
| :--- | :--- | :--- |
| **Launchers & Scripts** | <1 MB | Metadata and setup automation scripts |
| **Windows x64 Runtime** | ~800 MB | Python, Node.js, uv, Git, ripgrep, venv, and downloaded archives |
| **Playwright / Local App Cache** | ~400 – 500 MB | Chromium browser cache used by Hermes web tools |
| **Hermes Source Code** | ~100 MB | Downloaded Hermes Agent source tree |
| **User Data** | ~10 MB → 2 GB+ | Grows as memory, logs, sessions, skills, and backups accumulate |

Recommended USB / external drive free space:

| Use Case | Free Space to Reserve |
| :--- | :--- |
| **One platform only** | **2 GB minimum**, **4 GB recommended** |
| **Windows + one Unix platform** | **4 – 6 GB recommended** |
| **Windows + macOS + Linux runtimes** | **8 GB+ recommended** |
| **Heavy long-term use with many sessions/backups** | **16 – 32 GB recommended** |

> ℹ️ *Each operating system and CPU architecture gets its own `.cache/runtimes/<platform>-<arch>/` folder, so using the same USB drive across Windows, macOS, and Linux will increase storage usage.*

---

## 🔄 Updating Hermes Agent

Hermes is updateable and is not permanently locked to the bootstrap version recorded in `manifests/runtime-components.windows-x64.json`. The bootstrap entry provides a known first-install state; the installed version may advance through the inherited launcher **Update Hermes** option or the official `hermes update` command.

The first install uses an audited stable Release as its bootstrap baseline. Later updates deliberately reuse the official updater, whose default target is `origin/main`: the portable launchers expose a read-only `--check`, show the read-only `--plan`, and require confirmation before applying the update. Hermes itself supplies the default quick state snapshot, dependency/config migration, syntax validation, code rollback, and update receipts under the portable `HERMES_HOME`. Python, Node.js, uv, Git, and other Runtime archives remain separately integrity-checked.

---

## 🔒 Security Advisory

> [!WARNING]
> **Your portable directory contains your identity.**
> Because `data/.env` stores raw API keys and `data/sessions/` contains logs of your conversations, anyone with access to your portable drive can access your accounts.
> 
> *   **Recommended Action**: Encrypt your USB flash drive or SSD using **BitLocker** (Windows), **FileVault** (macOS), or a cross-platform utility like **VeraCrypt**.
> *   Avoid storing large API balances or production keys on drives you carry daily.

---

## 🔍 Troubleshooting & FAQ

<details>
<summary><strong> First-run setup fails or times out</strong></summary>

*   Verify your internet connection (the setup downloads ~600 MB of data).
*   Some corporate/school firewall settings block Node.js CDNs or GitHub releases. Try configuring a VPN.
*   Keep `data/`, `knowledge/`, and `logs/`. Re-run `launch.bat`; the launcher and setup script verify required Runtime executables and rebuild only invalid components while retaining verified downloads.
*   On Windows, the local terminal also requires the bundled `git\bin\bash.exe`. A missing Git Bash executable must trigger Runtime Setup / Repair even when `git\cmd\git.exe` exists.
</details>

<details>
<summary><strong> macOS: "cannot be opened because the developer cannot be verified"</strong></summary>

*   Right-click `launch.sh` (or `launch.command`), choose **Open With** and select **Terminal**.
*   Alternatively, open terminal and strip macOS quarantine flags using:
    ```bash
    xattr -dr com.apple.quarantine /path/to/hermes-portable
    ```
</details>

<details>
<summary><strong> Windows Defender flags the launcher scripts</strong></summary>

*   This is a false positive caused by PowerShell scripts downloading files from remote sources (GitHub & Node.js servers).
*   Click **"More info"** on the Windows SmartScreen dialog, then click **"Run anyway"**.
*   The setup scripts are fully open-source and human-readable under the `scripts/` directory for your inspection.
</details>

<details>
<summary><strong> Hermes is running slowly from my flash drive</strong></summary>

*   Older USB 2.0 drives have slow read/write speeds, which bottleneck Python's modules import.
*   **Solution**: Upgrade to a **USB 3.0 / 3.1** drive, or an **external SSD** for optimal performance.
</details>

<details>
<summary><strong> Playwright / Web Browser tools are failing</strong></summary>

*   Some OS sandboxing policies restrict web browsers (Chromium/Firefox) from starting directly inside external/removable directories.
*   **Solution**: Copy the `hermes-portable` directory onto the local SSD and run from there.
</details>

---

## 📝 Credits & Attribution

*   **[Hermes Agent](https://github.com/NousResearch/hermes-agent)** — Powerful Agentic core created by [Nous Research](https://github.com/NousResearch).
*   **[python-build-standalone](https://github.com/indygreg/python-build-standalone)** — Portable Python interpreter compilation.
*   **[uv](https://github.com/astral-sh/uv)** — Blazing fast package installer and resolver.
# P0 RC2 集中验收版本

本分支提供源码测试包：Windows 双 PowerShell CI 通过后，在 Actions 下载 `Hermes-Portable-P0-RC2` artifact。解压并校验后按 [集中验收说明](docs/p0/ACCEPTANCE.md) 部署到现有测试实例；使用 `P0-Workbench.bat` 进入集中菜单。无需重新格式化或复制 U 盘。它是候选版，尚未代表整个 P0 完成；历史 RC1 说明不再作为本轮操作入口。
