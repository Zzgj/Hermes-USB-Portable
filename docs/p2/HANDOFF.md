# P2 单分支交接与剩余审查

## 当前接续：INSTALL-25 独立EXE窗口

跨电脑交接补充：整体版本和开发分支仍beta-1.0.0，后续提交与说明使用中文。用户已上传原安装包；随后批准一次性GitHub Actions校正Release，运行46825842881成功，发布页现为Pre-release，标签beta-1.0.0-release.1指向af87386edd33069e22869e5bf08ce429b680cbf0。四个附件身份不变；新地址实下载331475948字节ZIP，摘要与原件一致，源码ZIP的385个文件匹配固定提交。旧beta-1.0.0标签保留在旧main提交，不作为当前源码入口；main/默认分支未改。临时工作流随收口移除，索引更新为published-verified；未运行项目测试、未重建安装包或改真实实例。接收者应获取beta-1.0.0分支并回报实际HEAD，分支后续文档提交不移动发布标签；暂停原写入者后再开发，不继承旧机器路径、凭据或授权。本机旧evidence/与撤回legacy-inspect仍未提交，不在远端交付中。下方制包与源码整理段落是历史，发布状态以本段及PROGRESS-GUIDE的INSTALL-25为准。

用户已反馈bete0.0.10成功使用，最终明确指定新分支为beta-1.0.0并删除旧分支。保留main，旧分支先建立archive/pre-beta-1.0.0/下同名归档标签，再在新分支推送回读确认后删除；不把旧独有提交合入新版本。源码与原交付快照一致，除当前进度文档；不借此次同步重建ZIP或执行新测试。用户实机反馈与未验范围见PROGRESS-GUIDE。此前三分支工作流由本次明确的分支整理指令取代，旧流程记录仅供历史参考。

已完成bete0.0.10独立EXE窗口的开发侧交付：最终ZIP/提取回归/实际打包入口Linux检查通过，deleg_55a41b21最终r2静态审查通过。精确路径、SHA与证据唯一见PROGRESS-GUIDE顶部INSTALL-25。下一门是Windows实机安装与同包续装，不重建已核验ZIP、不覆盖旧包/旧现场、不发布Release。包内文档是收口前源码快照，最终状态由交付侧车记录。以下INSTALL-24为历史已交付记录。

## 当前接续：INSTALL-24 图形安装向导

已交付收口：deleg_d8ecbd2c静态通过，lead重核316冻结源码/交付固定提交及ZIP身份，候选构建dist未进入源码bundle；侧车及合成预览图已保存。最终路径/身份/测试见PROGRESS-GUIDE顶部。下一门是Windows实际启动与安装验收，不重建已核验ZIP、不覆盖旧G盘。以下待审查为历史状态。

本轮已完成bete0.0.9最终ZIP核验、提取源码全回归及实际打包服务/页面Chrome九项合成交互检查，详细身份与证据唯一见PROGRESS-GUIDE顶部。独立静态审查deleg_d8ecbd2c待回交；收到结果先核身份，勿重跑已过矩阵或覆盖已核验ZIP。无在途展示层写者；lead已补各阶段条和关闭期间迟到请求拒绝。旧候选及失败日志全部保留，Windows真实启动/安装待验。以下“实现中”是接手前状态。

用户已明确授权安装前端实现及相关操作，详细范围、当前实现与集中验证矩阵唯一见PROGRESS-GUIDE顶部。核心HTTP/进度投影/安装接线由lead负责；deleg_03d76571仅写workbench/installer-ui/index.html与style.css，其他写者不得覆盖这两文件。备份profile scratch installer-gui-65w9z95e；当前未完成验证，不交付新候选。保留bete008及旧失败现场，不放宽恢复门，不发布远程服务或Release。

## 当前接续：INSTALL-23 Python安装修复（2026-11-30）

已收口交付：deleg_3a6a7bf4限定静态通过，受审源码/交付源码/ZIP身份再次核对一致，侧车交付说明及verification.json已写。bete0.0.8可交Windows安装测试，具体路径与身份见PROGRESS-GUIDE顶部；不重复构建已核验ZIP。Windows实际安装/同包续装仍待验，旧G盘保留，不支持跨版本恢复。以下审查“待回交”为历史。

本轮最终ZIP已实际制包、独立字节核验并在提取源码完成全矩阵：bete0.0.8/cdbb7259230d6bc0b81818972ef7e8e8b2d4ec3b；具体ZIP路径、摘要及证据唯一见PROGRESS-GUIDE顶部。固定内核真实元数据在已有Python3.11下离线锁检查新策略exit0、旧策略exit1。独立静态审查deleg_3a6a7bf4待回交，未交付放行、Windows完整安装未验；不要重复制包或重跑已完成矩阵。旧G盘现场与旧包保持原样，不支持跨版本恢复。下段为实现阶段历史。

用户暂不能操作Windows，要求开发侧修复并交付安装文件，不再索要现场操作。bete007实机失败，暂停其继续安装；旧包/失败目录保留。新任务状态唯一见PROGRESS-GUIDE顶部INSTALL-23。dev/lead仍cc71e98711fa8c11385ea04a14fb1ecc112105b0加WIP；对照bete007投影仅三份进度文档发生既有变化，其余305清单内源码一致，已备份到profile scratch installer-python-repair-iw4kjksl/before。已用本机uv0.11.13离线合成项目复现UV_NO_CONFIG丢弃exclude-newer导致锁不一致，并验证显式配置可避免此错误；不是用户Windows失败的直接stderr证据。候选bete008核心实现由lead修改；集中验证/独立审查/制包未完成，不能交付旧ZIP冒充新修复。跨版本恢复仍未实现，不覆盖bete007现场。

## 历史：INSTALL-22 依赖诊断与受控续装

最终交付门已关闭：deleg_cff38eaf限定静态复审通过，收到结果后源码及ZIP摘要再次核对一致；bete0.0.7可交付Windows测试，路径和证据见PROGRESS-GUIDE顶部。侧车说明及verification.json已更新，ZIP不变。下一步仅用户Windows新目录安装/同包RESUME验收，不重复制包、不对旧bete006现场运行；未完成的Windows验收和旧恢复能力仍明确保留，release_ready=false。以下“等待复审”是历史。

已获批并完成最终ZIP独立核验和提取源码全回归：bete0.0.7源码415146344e27d2c1811feaa1f625b69ae172505d，ZIP摘要ef9152fa2579e4303e906c8be57e4e89e130f5b653629f6b52141673a71d89d4。Node704通过/3跳过，Python包21通过、worker12通过/3Windows跳过，validate19及build通过。制品在桌面Hermes-Portable-Deliveries/bete0.0.7-win10-41514634，侧车验证记录及说明已写；最终独立静态审查deleg_cff38eaf回交后才能收口交付。Windows实机未验、旧bete006不恢复不覆盖，release_ready=false。详细身份/命令/日志见PROGRESS-GUIDE顶部，不再执行下面旧“待批准”流程或重建已有ZIP。

当前交付目标：用户选择“先交付新安装及同包续装，旧现场继续保留”。bete0.0.7候选已从CLI/bootstrap及交付源码撤回旧识别，更新指南；305文件冻结在profile scratch installer-bete007-bsabqyya/source，身份8c902921a4edbf83ab9f804e9bf02d048b6a2d1e682ec3ac229022a40449265f，独立只读审查deleg_1c439adc在途。已报完整测试/本地制包/最终ZIP核验批次，但确认界面超时，尚未批准或执行；用户批准后按PROGRESS-GUIDE顶部范围连续完成，不重新询问接管及交付场景。无新ZIP，旧reader是撤回非修复，旧现场不动。

新增旧识别功能审查结果为需返工（deleg_501d1d99），替代下段“在途”。lstat检查和完整路径打开之间的祖先替换可能造成越界读取；lead已只读核对，未执行竞态复现。不得交付或对真实旧目录运行INSPECT-LEGACY，原通过矩阵不覆盖其专项行为；后续需安全相对读取或打开前拒绝、明确CLI退出契约，并报批专项回归。生产未改，任务细节只见PROGRESS-GUIDE顶部。

最新接手：用户已明确“接管”，现有旧现场只读识别及接线均保留。固定候选profile scratch installer-takeover-iy7mh7yu/candidate-1，身份4a260298c6031c8de5b19e157f94c1821a1fd301edd67e4bdad98bc599311f74。lead实际执行报备矩阵：Node77通过、worker12通过/3Windows跳过、builder8通过，均exit0；完整命令与日志在同父candidate-1-logs。新增旧识别专用测试不在原矩阵，未执行；deleg_501d1d99只读审查在途。旧现场仍仅只读识别、不可续装；未生成新包、未运行真实依赖或Windows测试。任务详细证据见PROGRESS-GUIDE顶部，以下旧“未测试/待批准”和r3在途文字仅为历史。

复审已完成：deleg_3825ac64对candidate-r3三项整改给出源码复审通过，实际恢复及npm/Windows行为待验证。lead已核对当前恢复模块摘要与r3一致。此状态替代下段“在途”；尚无测试执行证据，旧bete006兼容未完成，不放行真实恢复。详细证据仅见PROGRESS-GUIDE的INSTALL-22。

当前候选：candidate-r3，身份56fbcd1a74432b95030396ed80d34c5f3137b15f924e12ff01bccaccab1538da。lead已写入r2审查三项问题的修复及回归源码：完整目标命名空间/固定空目录、work scratch和npmrc检查、限同树普通文件与精确web workspace链接的兼容策略。deleg_3825ac64只读复审在途，未执行测试；原集中测试申请范围不变，候选改为r3，仍待总监批准。旧bete006现场适配未完成，不得放行真实恢复。任务详细状态只见PROGRESS-GUIDE的INSTALL-22顶部；下段r2身份及审查在途描述为此前记录，不代表当前修复状态。

最新用户请求为修复Python依赖失败诊断并支持复用失败现场，不再安排换目录完整重装。唯一任务状态见PROGRESS-GUIDE顶部INSTALL-22。新协议续装已接通在线入口/组装器/builder，诊断与跨层回归源码已补，尚未执行；旧bete0.0.6现场专用兼容仍未实现。candidate-r2固定身份eff730ee79047c37a6ffa84e64799fcdb86cc46abd7d4c5cb5e49ea10691f5ad；deleg_dbe3b20f只读实现审查在途，集中隔离验证命令已列入进度待总监批准。原工作区备份和两候选在profile scratch installer-resume-hq0kiwwl。用户Windows E:\hermes及准备目录必须保留，不提供绕过目录/锁/就绪屏障的临时命令；没有新交付ZIP，不沿用旧通过数。

## 当前接续：Windows 联网安装诊断与 Clash 容错

最新交付改为bete0.0.6（cd41974d），修复PortableGit usr/bin/[.exe路径兼容、运行时检查前移和真实Git数值进度，已完成限定验证、独立静态复审和最终ZIP核验；详见PROGRESS-GUIDE的INSTALL-21。旧bete0.0.5已发生Windows库存失败，暂停使用，不沿用下文“可验收”结论。新包仍待Windows验收，不覆盖或自动续装旧失败目录。

修正版bete0.0.5已完成固定源码验证、制包核验及deleg_70f4028a限定独立静态复审，未发现返工阻塞；最终身份/证据见PROGRESS-GUIDE顶部INSTALL-20。下一步是用户Windows新目录验收，不重复开发侧已通过批次。交付目录为桌面Hermes-Portable-Deliveries/bete0.0.5-win10-e0d158bd，内含安装说明；实际Windows/Clash未验，不将保留准备目录视为已脱敏材料。

用户在旧 bete0.0.3 安装器 source 阶段等待约半小时后失败；仅有 failed-preserved/source/treeExited=true，不能认定唯一根因。按用户新要求接续优化每步诊断和本次显式 Clash 代理，保留 E:\.hermes-online-J9RAqA 与旧 ZIP，不覆盖重装。原集中隔离验证/本地制包许可继续适用，不外推至真实安装、模型或发布。

修复源码在 dev/lead 的原 HEAD 加 WIP，备份及冻结位于 profile scratch `installer-network-finish-s0c0w2zw`；首轮51项Node通过、Python worker7通过/3Windows跳过、builder8通过，均退出0，仅代表各自冻结源码。准备 bete0.0.5 新装候选，独立静态审查及最终制品验证按 PROGRESS-GUIDE 顶部 INSTALL-20 收口。代理为输入的无凭据 loopback HTTP 地址，不继承其他电脑端口，不修改全局配置；网络类失败且完整进程树确认退出才允许一次新目录代理回退。

## 当前交付：Windows 10 新目录部署与更新集中验收

用户已选择创建新版本包用于Windows 10／U盘部署，并批准先前列明的隔离测试、最多三轮缺陷修复复验及本地制包验收批次。此选择解除下方历史“不测试”暂停要求；不另行等待每条命令确认。当前基线为dev/lead的cc71e98711fa8c11385ea04a14fb1ecc112105b0加已保留WIP，隔离源码及执行记录位于profile scratch的win10-release-zk89crs8。唯一任务状态见PROGRESS-GUIDE顶部UPDATE-19。

执行范围：相关Node更新/安装/入口回归，Python打包和reader模拟，validate、TypeScript/Vite build、显式批准的合成浏览器检查，固定源码制包、最终清单/哈希核验以及隔离新装/更新/恢复验收。不运行真实模型、不安装本机新依赖、不触碰旧盘或旧ZIP、不推送或发布；Windows原生执行由用户在新目录完成。复验不无限循环，每类问题最多三轮后暂停报告。

交付路线为bete0.0.3新装联网包，带已核验runtime材料及固定项目源码bundle；后续Hermes内核和依赖仍需联网。项目源码从无历史隔离提交封装，不能把未发布SHA当成GitHub可获取来源。另做bete0.0.4同代码版本递增演练更新，验证shell-v1而不冒称已发布远程Release。旧bete0.0.1迁移writer不在本次新装交付放行范围。

用户已再次明确确认其他写入方停止、由lead接管当前改动；原测试许可继续有效，不重复询问。接管后冻结并复验的交付源码为56c727a3923d38660f872085d5c6eafde6ac2d7d，实际新包位于桌面Hermes-Portable-Deliveries/bete0.0.3-win10-56c727a3。原仓库仍为base加WIP，不能将隔离提交报成dev/lead HEAD。当前详细测试与包身份见PROGRESS-GUIDE的UPDATE-19；限定独立静态审查已通过并由lead核对快照未变，Windows用户验收仍待回交。最终ZIP不因后续进度文档更新而覆盖重制。

## 历史：在线更新代码优先阶段（暂停已由本次批准解除）

### 当前指令：外壳更新代码优先，暂停全部执行验证

用户明确要求先完成外壳更新代码、不进行测试。此指令覆盖此前阶段执行许可：不运行测试、构建、语法检查、探针、制包或真实实例命令，也不委派执行验证。仅源码阅读、编辑、来源文档查阅和工作区备份；结果标为实现待验证，不继承63项旧结果到新代码。

最新接续入口为PROGRESS-GUIDE顶部 `P2-SHELL-UPDATE-18`：已收口工作台安装状态/下载门/默认关闭定期检查、CLI错误指引、安装前入口与既有bootstrap一致性校验、迁移联合库存布局及外置备份回读。只补写相关回归源码，未执行；下一步是集中验证准备与审批，不再把同一轮拆成普通覆盖小批次，也不自动运行或生成交付包。之前MIGRATION-17状态仍作为一次性迁移实现说明。

代码接续已落盘：新增shell-migration-cli/plan/transaction/writer-transport及build-shell-migration-recovery-kit，完成既有Windows writer的目录句柄、外置日志排他租约与目标seal接线；shell-update-cli新增独立检查下载选项。详细状态仅维护PROGRESS-GUIDE顶部MIGRATION-17。本次没有新测试/新制品；编辑工具自动返回的lint/LSP不等于主动执行项目检查或通过验收。外置恢复限定中断事务，创建归属缺证时保留并拒绝，不支持任意已完成版本降级。

接续代码将事务日志改为schema=2，增加有序控制文件释放记录及阶段/意图校验；不兼容或自动转换早期未验证schema=1日志。CLI与工具说明已接入状态允许方向及分原因提示；status仅读取外置日志，不证明目标可用或重启条件成立。详情和待验证范围仍唯一维护在PROGRESS-GUIDE的MIGRATION-17，本轮继续不执行验证。

本次实现边界：保留既有shell-v1更新链，补外置旧版迁移入口、Windows句柄维护/写入适配、外置备份与逐文件事务恢复、与现有bootstrap/installed库存接线。旧版不支持新停机协议，不冒用空锁/PID证明停机；采用显式准备维护后正常重启，再以同机保守uptime回退条件继续的离线迁移流程。不会在开发时执行重启或写真实安装。工具须从目标以外可信运行时/目录启动，限定本地NTFS、受信本机非克隆环境；不支持任意敌对同用户并发写者。新路径保持显式开发许可门，待集中验证及实机验收后再决定交付；旧ZIP和测试包不覆盖。外置恢复日志只包含白名单程序字节，不读取/备份私人配置、会话、知识库或运行时，不改变release_ready。

### MIGRATION-16进行中：Windows五项原生隔离检查已用户回交，迁移未实现

当前覆盖接续：已审生产不变，直接测试新增初始化/reader临时目录关闭故障及同时存在的两个操作隔离，五文件63项通过，identity 143b3de1a854ecbcd4c978e372ea5555143f9a0008b12122f895251142ea6a2b。新增测试deleg_3f52ff8c独立静态复审通过，lead已重核当前身份；证据maintenance-coverage-5/review-closure.md及PROGRESS-GUIDE顶部。此次是补验证而非新增维护/升级功能，不用63项代替Windows维护或真实停机验收。

当前接续：path-3复审deleg_7e438edf指出的临时句柄close失败证据丢失已修复；单操作失败锁存的修正版五文件58项通过，deleg_903f11ee独立静态复审限定通过。固定identity 91cae4f38367a600edef791da31ee7a54fa103933be45c172c40634c7bfcd34f，lead已重核当前生产/测试hash一致。详情唯一维护于PROGRESS-GUIDE顶部，证据maintenance-close-4/review-closure.md，前版55项不算完整验收。路径核对仍仅检查点观察，不证明原子排他或停机；Windows维护/writer/外部恢复仍未完成。

最新接续：两项指定问题已由lead修复并完成52项隔离回归，固定identity ffc06db70cb59a8385dcad887e2a7b53837cdee6445748dc6b100a37d055a319，deleg_6ae9497b独立静态复审限定通过，lead已重核当前字节与冻结一致，详见maintenance-ownership-2/review-closure.md。迁移阻塞改为独占创建的普通文件，兼容固定旧mkdir拒绝契约，取消仍保留记录；check失败证据invalid锁存。以PROGRESS-GUIDE顶部及maintenance-ownership-2证据为准；下方旧审查与47项结果属于前版。完整维护、Windows与恢复门未关闭，不进入真实迁移写入。

接续入口：已有Linux实验维护准入候选完成一轮返工，细节与唯一任务状态见PROGRESS-GUIDE的“维护准入候选返工”。abort自动清锁已撤回，取消保留标记并要求独立恢复；close失败不得报aborted。联合47项通过仅归属固定新快照，旧45项39过6失败不追认为通过。修正版独立复审待回交，停止证明、Windows维护、writer及恢复仍未实现，不向用户旧盘提供执行步骤。

2026-11-01收到用户Windows执行记录：固定ZIP 1cf972dac8f758573fe38ecf88ba99cd8f4e908c92ccd08517a1cc3995093ea1校验门通过，Python3.10.9模块加载exit0，原生工具limited-native-checks-passed、五项完整、exit0、cleaned=true。结合此前用户环境回报为Node24.14.0/win32/x64、Python64位、本地NTFS。lead解析附件并复核本地原ZIP及六项当前源码字节一致，脱敏回执见native-user-1；不是lead在Windows自测，cleaned为runner报告，未独立读取远端现场。正常读取、阻塞标记、私密receipt路径、篡改代码及默认Windows拒绝这五项不再待验，不重复要求用户运行。旧版真实安装迁移、重解析点竞态/别名/强杀、维护停机/writer/断电恢复仍未验或未实现。Python3.11门槛并非硬性依赖；仅本候选在3.10.9的上述场景得到证据。默认门与canApply/release_ready=false不变。下文Windows尚未执行均为历史。

验收工具复审已回交：deleg_deaf321a在已读范围无确定阻塞，可作为Windows原生隔离验收候选交接，不能作为迁移版本。lead重核三个新增文件与冻结相同，持久ZIP仍为1cf972dac8f758573fe38ecf88ba99cd8f4e908c92ccd08517a1cc3995093ea1。执行前必须选择独立、获批的本地NTFS测试父目录及可信完整外部解释器；runner本身不禁止把真实安装目录作为scratch父目录，不可把操作前提说成技术隔离保证。删除失败可能只留部分现场；原生成功/异常清理分支尚未动态验证。无需重跑Linux37项或重制原ZIP；下文待回交为历史。

最新：原生隔离验收工具已实现并实际制包，**Windows执行仍未发生**。入口只接收外部可信Python与测试父目录，自建合成旧安装，不接收真实安装根目录。新制包/拒绝分支测试连同迁移回归37/37；实际制包及独立ZIP核验通过，88文件、358340字节，SHA256=1cf972dac8f758573fe38ecf88ba99cd8f4e908c92ccd08517a1cc3995093ea1。候选保存在桌面Hermes-Portable-Deliveries/migration-native-test-kit-1cf972da/，不是升级包、不含运行时；需要可信外部完整Node/Python安装。证据native-kit-1，冻结identity=3060b90a4d154d30469f00eb46ac27636872d14fe70779db1069466a46bfa457；deleg_deaf321a只读审查待回交。工具自身Windows成功路径待执行，不能把Linux拒绝/制包通过算原生通过；不会因此放行迁移writer。原生重解析点竞态、路径别名、强杀、停机与迁移恢复也不在本工具五项初始检查覆盖内。

清理诊断增量已收口：deleg_e0ddde51限定静态通过，无新增必需返工项；lead重核transport/测试两文件与identity 61a35b9545f8eed9ffb290130b9e797e3cdff7150fdab7b50a2911d2bbf83dd7冻结一致。33项是lead既有执行，复审只查阅日志；旧基线两失败详情由lead直接记录，复审未完整读到，不冒充双重核验。open失败后即便直接进程退出，仍保守返回清理未确认，不能推导泄漏或完整树已退出。当前不重跑、不改生产；原生验收及维护停机/迁移writer/外部恢复仍未关闭。下文deleg_e0ddde51待回交为历史。

最新接续：现场已含清理诊断修正和四新增测试，lead保留并冻结验证。新测试配旧生产代码14项12过2失败，确切复现open失败遗漏清理状态；修正版合并迁移回归33/33、exit0、0跳过，源码不变，未重跑未修改的Python。identity=`61a35b9545f8eed9ffb290130b9e797e3cdff7150fdab7b50a2911d2bbf83dd7`，证据 `windows-cleanup-2`；实际Node v26.7.0。真实spawn用例只有Linux缺失可执行文件ENOENT、无PID，其余故障为计数模拟。deleg_e0ddde51增量只读复审待回交；保留Windows原生、词法路径别名及迁移writer/维护停机/外部恢复阻塞。下文“下一批需处理open吞close”已进入修正验证，不能继续当作未开始，也不能据此宣称原生交付通过。

复审最新：deleg_b7090fb3已回交限定静态意见，未确认可直接定性的越界读取缺陷，但不批准Windows交付；lead重核5个代码/测试文件与已审冻结相同。默认拒绝、实验只读与canApply=false边界保留。下一批需处理open握手失败吞掉清理未确认状态、补足kill后无close/流错误后有效帧/spawn失败回归；可信外部解释器安装是前提，root短名/盘符别名未形成身份隔离证据。Windows ABI、真实NTFS及完整spawn→Python→inspect仍待原生验证。未修改生产代码或重跑测试；下文“待回交”为历史。

2026-10-30最新增量：新增Windows父句柄相对读取host、受限stdio传输及检查器显式实验选项；默认Windows分支不变。仅可信外部完整Python安装与外部工具目录、仅本地NTFS，不从目标runtime/PATH发现解释器，UNC/exFAT拒绝，不要求格式化。实验选项不是用户实盘操作指引；DLL ABI、实际重解析点/目录替换与子进程退出尚无Windows原生证据，不能称Windows安全读取门已关闭。迁移writer、维护停机与外部恢复仍未完成，canApply/release_ready仍false。

沿用总监阶段内开发/隔离验证授权，本批两命令各一次：`python3 -I -B tests/test_shell_migration_windows_reader.py` 和 `node --test tests/shell-migration-materials.test.mjs tests/shell-migration-inspect.test.mjs tests/shell-migration-windows.test.mjs`。冻结identity=`dd41de2e245d90f831b17e137d7596274bb6c9b2e7c272b7fe9c124265471289`；Python11、Node29通过、均0跳过，实际Linux/Node26.12.1/Python3.14.9，不能沿用旧环境版本。Python为fake API/参数构造，Node新增host为计数模拟进程；旧Linux真实fd用例仍在合并批次。源码前后不变，当前5个代码/测试文件与冻结一致。证据 `evidence/p2-shell-migration-16/windows-reader-1/`。统计收集器初次按TAP解析spec日志失败，未写证据且未重跑测试；改解析原日志后归档。deleg_b7090fb3已派限定只读静态复审，待回交。无依赖安装/模型/真实盘/发布，旧交付原字节未动。

材料封装最新结论：deleg_44c47532已完成限定静态复审，无确定阻塞；lead核对三文件身份一致，并确认固定候选四项入口均小于128KiB。一般化大小限制、并发路径替换和资源峰值/异常格式覆盖等限制见PROGRESS-GUIDE，不能把可信本地制包边界外推到真实目标或恶意并发环境。无需重复已有19项；迁移writer仍待实现。

最新增量：迁移材料封装与6项回归已完成，连同检查器19/19通过；用原PACKAGE-15包实制材料并独立核验50项shell/13项bootstrap。证据materials-1、精确身份与本地候选见PROGRESS-GUIDE；deleg_44c47532正在只读审查。材料绑定不等于安全迁移执行，canApply/writerAvailable均false，不要直接解码覆盖旧盘。下一步先处理审查，再推进Windows受限读取与离线维护/外部恢复边界。

最新：deleg_6bbc705a静态复审已完成，限定范围无确定阻塞；lead已重新核对三文件与固定快照一致，清理修正收口。13项为lead动态证据，静态复审不冒充自测。真实关闭失败的释放保证、复合故障覆盖等限制见PROGRESS-GUIDE。下面“复审进行中”为历史；迁移writer与Windows支持仍未实现。

deleg_6ac7acb0已完成，剩余close异常漏清理由lead修正；统一逐一尝试关闭后固定错误上报，新增三项测试后隔离13/13通过。精确identity和限制见PROGRESS-GUIDE/inspect-3证据；deleg_6bbc705a正在独立只读复审。检查器仍不是迁移writer，未放行Windows或真实盘。下文10项/早期审查进行中为历史。

原审查发现父目录替换导致可能先根外读取后拒绝，已删除原路径reader，改Linux目录句柄逐层NOFOLLOW读取；10项隔离回归通过，包含实际目录替换和根外open/read计数。Windows没有安全原生reader，明确拒绝，不允许使用上一版进行真实盘检查。精确冻结与证据见PROGRESS-GUIDE的读取竞态修正段；deleg_6ac7acb0复审进行中。下文7项及首次审查状态为历史。

新增shell-migration-inspect.mjs及固定旧版80项参考清单，支持--inspect但无apply；测试证据与精确冻结见PROGRESS-GUIDE的MIGRATION-16。成功检查始终canApply=false，不代表内核/runtime已验或旧管理服务已退出。旧launch-managed空闲管理服务无新session锁，不能从旧锁缺失放行迁移。deleg_7eed23fe仅读审查中，不运行测试。后续先处理审查，再设计离线维护与外部恢复机制；禁止使用现有shell JSON直接覆盖旧版bootstrap。真实盘未读写，不发布。

### 当前接续：PACKAGE-15本地制品已验证，禁止直接升级旧bete0.0.1

总监已授权本阶段全部操作，无需逐项重复确认。本阶段新增完整清单回归修正后45/45通过；实际CLI制包（含tsc/Vite）、独立50文件核验、同一JSON字节在合成协议1旧安装上的应用/确认/回滚/中断恢复均通过。精确身份、失败记录及限制以PROGRESS-GUIDE的P2-SHELL-PACKAGE-15与 `evidence/p2-shell-package-15/` 为准。源码固定于隔离本地提交d604a3a8887aa1410b8ef72208ff298d57cb8ad1，不是项目远程提交，Git bundle与JSON保存在桌面 `Hermes-Portable-Deliveries/bete0.0.2-shell-candidate-c2004b68/`。没有更新真实实例、发布Release或改变release_ready。

下一门：现有bete0.0.1无shell-v1，不能将外壳JSON充当旧版迁移包；需要兼容的协议1实装基线或独立保数据迁移桥，再完成真实发布来源与Windows/U盘验收。本阶段成功不等于旧盘免重装升级已经可用。

### 浏览器v3单次验证（已批准执行并通过）

2026-10-29总监批准后，在下述冻结上仅执行所列浏览器命令一次，退出0、methodVersion=3、10项检查完成。Chrome正常退出code0/signal=null/closed=true，cleaned=true；源码前后哈希不变。浏览器认证撤销403、旧实例协议404、错误提示及无自动重试均通过；固定错误JSON由额外单次回环请求独立验证（diagnosticHttpCalls=1，不冒充原浏览器响应体）。无GitHub、安装或模型调用，未重复其他测试。证据 `evidence/p2-shell-recovery-14/browser-v3/`。本轮关闭合成adapter下的真实浏览器/HTTP检查门，不覆盖真实更新制品、跨版本升级或Windows/U盘；此前失败日志保留，历史失败原因不追认。以下申请为历史，授权已消费。

v2已完成Chrome启动/正常退出和部分业务检查，失败为private-failure阶段CDP_REJECTED。只读核对生产客户端在HTTP错误时主动取消正文；v2却依赖Network.getResponseBody保留该正文。尚无具体CDP拒绝原文，不追认因果。v3仅调整测试取证：保留浏览器真实409/固定错误提示/无自动重试断言，再通过单独计数的一次回环HTTP请求验证真实管理路由返回精确固定错误JSON；明确不是原浏览器响应正文，也不是应用自动重试。不改生产取消逻辑、不跳过隐私检查。

冻结profile scratch `shell-browser-v3-6h5wr66v/source`，identity SHA256=`7803e2e30d61a32d782cfab83704b73a872d002247625594e3a218d8b1e888b6`。申请在source/workbench单次 `SHELL_UPDATE_BROWSER_APPROVED=1 node tests/shell-update-browser-check.mjs`；TMPDIR仍为profile scratch，复用现有依赖，约数分钟及1GB内临时空间，自有Chrome/回环服务和合成更新adapter，无外网/模型/安装/真实U盘/发布。失败停批，不复跑已通过Node/Python/构建。新测试实现已保存，未执行。

### RECOVERY-14修正后重验（获批执行，浏览器准备失败停批）

2026-10-29总监批准后，下列第2–6项各执行一次：Node130/130、Python20/20、validate19组件、tsc/Vite构建均退出0；浏览器脚本退出1，failure=chrome，仅完成新前端编译，尚未发起更新HTTP请求或进入业务检查。脚本报告cleaned=true、closeCalls=1、managedStarts=0，无GitHub/安装/模型执行；stderr被原脚本忽略，具体Chrome/CDP失败原因尚未确认，不能据此认定产品更新逻辑失败。源码前后身份一致，未重跑/新增诊断启动。证据 `evidence/p2-shell-recovery-14/attempt-2/`。前次导入映射失败及新增close屏障用例已在此次Node回归通过；浏览器门禁仍未关闭。下文申请为历史，不能视为再次执行授权。

总监要求修复开发后，仅修正并增强 `merge-handoff.test.mjs` 与 `shell-update.test.mjs`；生产源码保持原测试冻结字节。新冻结为profile scratch `shell-recovery-repair-plv0eu7k/source`，identity.json SHA256=`2049257deb248344112e0e5239d94e8f9ed0c3c765b99759ce1a5540bb4fd91e`，base仍为 `cc71e98711fa8c11385ea04a14fb1ecc112105b0`。旧失败证据原样保留，不将127项历史通过移记到新冻结。

申请在新冻结source/workbench按下方原命令第2–6项顺序各执行一次：Node定向（含两个修正测试）、Python、validate、build、浏览器；不重复生产未变的第1项语法检查。复用已有依赖、统一profile scratch，预计数分钟至十余分钟、约1GB；仅合成材料/进程和回环HTTP/自有Chrome，无GitHub、Windows查询/重启、模型、真实U盘、依赖安装或Release发布。非预期失败立即停批，不自动重跑。新增测试断言尚未执行，不称修复已验证。

### RECOVERY-14集中验证（获批执行，第2项失败停批）

总监已批准下列单次批次，2026-10-29实际第1项退出0、第2项退出1（Node128项：127通过、1失败、0取消/跳过），按约定停止，第3–6项未执行。失败为merge-handoff测试装载ShellUpdatePanel时缺少 `../data/mockData` 映射，报 `ERR_UNSUPPORTED_RESOLVE_REQUEST`；生产与测试源码未因本次执行改变，未修后重跑。证据 `evidence/p2-shell-recovery-14/attempt-1/results.json`。下文“待批准/未执行”仅为原申请记录，不作为重跑授权；修正与下一次执行须另报范围。

执行候选为profile scratch `shell-recovery-verify-b7pflmrv/source`，identity.json SHA256=`40318c17d3c2678a10f523a2636d659754dbf59297ba8dfcc79fba4561ff2910`，base=`cc71e98711fa8c11385ea04a14fb1ecc112105b0`。相对已审冻结仅两份测试和HANDOFF/PROGRESS文档变化；生产源码原字节一致。`deleg_a5a414b9`已回交，限定生产增量无新增确定阻塞；两处测试夹具适配已修但尚未执行/独立复审。本段覆盖下文该审查“已派发/待回交”的历史状态。新增本段只登记冻结身份，不改变候选源码。

只在修正后冻结的隔离source/workbench中执行，复用本仓库既有且manifest/lockfile一致的依赖，不安装。统一TMPDIR为 `/home/zgj/.hermes/profiles/usb-project-lead/cache/scratch`。以下每条各一次，非预期失败立即停批，不自动修后重跑；原日志、源码身份和退出码保留。静态修正复审有阻塞时不启动该批。

1. `node --check ../scripts/build-shell-update.mjs`
2. `node --test tests/shell-update*.test.mjs tests/native-entry-manager.test.mjs tests/lifecycle-boundaries.test.mjs tests/launcher-zh.test.mjs tests/online-install.test.mjs tests/native-experiment.test.mjs tests/installer.test.mjs tests/merge-handoff.test.mjs tests/package.test.mjs tests/portable-layout.test.mjs tests/native-package-contract.test.mjs`
3. `python3 -B -m unittest discover -s tests -p 'test_online_package*.py' -v`
4. `npm run validate`
5. `npm run build`
6. `SHELL_UPDATE_BROWSER_APPROVED=1 node tests/shell-update-browser-check.mjs`

预计数分钟至十余分钟，隔离源码/构建/日志及浏览器临时目录预留约1GB；第2项有合成材料/命令/内核/主机观察和本机回环HTTP，第6项启动自有Chrome和回环管理服务并自行清理，浏览器更新服务为替身。不会访问GitHub发布源、执行Windows二进制/注册表查询或重启、调用真实模型、修改真实实例/U盘/私人配置、安装依赖或发布Release。此批不包含实际安装包/更新包构建和Windows验收，不以全套产品回归通过表述定向测试。仍待总监明确批准。

RECOVERY-14初审 `deleg_be5252c9` 已回交，结论及修正见PROGRESS-GUIDE。本轮续接保留已落地实现，未重复开发或执行测试；修正后冻结为profile scratch `shell-recovery-final-lr79dihg/source`，identity.json SHA256=`ada2e177675f98bab3feaa899be44f960390d7024d8caf93210a00b9bcd13a93`，base仍为 `cc71e98711fa8c11385ea04a14fb1ecc112105b0`。增量静态复审 `deleg_a5a414b9` 已派发，检查启动登记/关闭租约、真实rename交错回归、首装host清单与UI修正；只读、不代测、不运行Windows观察。回交前不记通过，上列集中验证仍待总监批准。冻结后本段仅补记审查身份，不改变冻结生产源码。

当前续作 `P2-SHELL-RECOVERY-14` 已写入保守重启残锁隔离、持久启动确认/回滚状态和真实CLI确认接线，详情及限制只维护PROGRESS-GUIDE顶部。新host观察仅Windows运行时只读查询MachineGuid并存哈希，不写注册表或上传；本机没有执行该命令。锁恢复不是对所有未知锁放行，缺损/旧格式/跨机与不能证明uptime回退的记录仍拒绝。测试和Windows真实观察均未获本批执行许可；下一步是固定快照只读复审，然后统一报告精确集中验证批次，不按“开始吧”推导无限测试或真实清锁权限。

总监确认其他会话已停止写入，lead独占接管现有WIP。base=`cc71e98711fa8c11385ea04a14fb1ecc112105b0`；原始受控快照identity=`54a47345b7cff2e0e3fe5609b97f8bed1b76185d1c9f408a1ee19950af5593fb`，源码快照为profile scratch内shell-update-takeover-puj2novk/source。独立审查deleg_39f81cfd只读原快照，不代测、不改主仓库。

当前代码包含核心事务、固定GitHub源下载/重核、管理HTTP与UI、独立Update-Shell.bat、首次安装状态登记及相关回归；lead继续修复并收敛，实际进展和未关闭边界仅以PROGRESS-GUIDE顶部为准。旧bete0.0.1的测试/ZIP证据不能覆盖本批，下一版原型为bete0.0.2，release_ready=false。当前不运行测试/构建、不发布Release、不修改旧U盘/真实配置。完成生产调用链和独立审查后统一列明Node/Python/类型/构建/浏览器与故障路径的隔离范围，再申请总监执行决定；不能现在按旧命令试跑。

## bete0.0.1交付批次：回归/制包/获批重核完成，Windows待验

总监批准单次修正版核验后，原ZIP完整核验实际退出0。包字节/源码未改、未重建，最终持久副本回读哈希一致；产物身份、路径、6194/6193文件计数及检查项以PROGRESS-GUIDE顶部和 `evidence/p2-bete001/package-verified/` 为准。初次失败归因于核验器过宽缓存禁入，原日志仍在package-attempt；下面失败停批/待批准段落均为历史。当前候选可作制品审查，不据此放行Windows真实安装；updateCapability=unavailable，release_ready=false，没有创建Release或更新旧盘。

第2项已完成：固定源码 `f44dc1d271527eda8c53aa5dbee30444b0cde1e0`、dev/lead推送及远端回读、真实builder退出0。第3项独立核验退出1，原因是核验器错误地全面禁止官方Python归档预置缓存；首个拒绝文件已只读确认来自匹配锁定身份的原归档。已保留原脚本/日志和ZIP，没有重跑或改包。详情及精确身份见进度顶部与 `evidence/p2-bete001/package-attempt/`。等待修正版核验单次重跑批准，原批次不能用来无限重跑；Windows门禁不变。

总监已批准本节批次，第1项各执行一次且全部退出0：语法检查、Node53/53、Python20/20，均无跳过/失败，源码身份不变。证据 `evidence/p2-bete001/`。下文“等待批准/未测”是此前记录，不重复申请或重跑；继续原批次第2/3项，非预期失败停批。此批准不延伸为Windows安装或GitHub Release发布。

独立复审 `deleg_73dd8532` 已完成，限定修正增量无静态阻塞；lead核对涉及文件与修正版冻结身份一致。没有执行测试/构建/安装；以下一次批次继续等待总监决定，静态通过不是发布批准。

审查后修正版覆盖初始冻结：identity SHA256 `1fdf474a99ca384eeec0aad18c554f6e4e139ff25bd30f2fc6d579c10ec77788`。恢复旧P2共享白名单，首次安装从tracked manifests传递版本；补native-experiment/package回归及Python bool schema拒绝。原有测试命令已覆盖这些改动，执行仍待批准；初始静态审查发现与处置见进度顶部。禁止对旧冻结直接执行并归因到修正版。

总监确认GitHub Release分发，取消旧U盘安装包获取，要求直接生成 `bete0.0.1.zip`。精确名称保留，不改成beta。基线 `352f279c9d52ead08cfec7f0486976ad8124b946`；冻结identity SHA256 `99b6461e468d3d9d5037bf80e33a2a6cb75078bd99f715efa9479467e043e046`。本机独立子Agent `deleg_2561d6cb` 仅静态审查，不代测；新增版本接线尚未执行验证。

申请一次集中验证/制包批次，各命令一次，非预期失败停批，修正和重跑另报范围：

1. 冻结副本cwd=workbench：`node --check scripts/install-online-experiment.mjs`；`node --test tests/online-install.test.mjs tests/native-experiment.test.mjs tests/experiment-command.test.mjs tests/native-package-contract.test.mjs tests/package.test.mjs tests/portable-layout.test.mjs`；`python3 -B -m unittest discover -s tests -p 'test_online_package*.py' -v`。标准库和现有Node，合成归档/命令替身，不执行Windows程序或联网安装。
2. 静态审查和回归无阻塞后，将精确源码固定到dev/lead开发提交，按照既有授权同步并回读origin身份；未证实远端可取得提交时不声称在线安装来源可用。新干净提交副本运行 `python3 -B workbench/scripts/build-online-package.py --repository <固定提交目录> --archives /home/zgj/.hermes/profiles/usb-project-lead/cache/scratch/online-runtime-archives-v0mxhh0j --output <新建专用输出目录>`。复用已锁定的五份材料，不重新下载或安装。
3. 独立检查ZIP CRC、路径/链接/大小写冲突、精确清单/大小/哈希、版本bete0.0.1与源码身份、bootstrap字节/导入闭包、启动器CRLF、供应商投影与空npm配置省略，保存日志与结果；通过后复制到桌面持久交付目录，保留SHA256和明确Windows待验说明。

预计隔离回归数秒、制包核验数分钟，专用磁盘数GB；不碰旧U盘/真实实例/个人配置，不启动服务或模型，不改变release_ready，不发布GitHub Release。此批不实现外壳更新器，版本清单明确updateCapability=unavailable；仅生成新基线不能宣称已解决后续原地升级。总监的生成请求已收到，但新增lead验证仍先报告并等待批准。

## 当前本机工作：P2-ONLINE-BUILD-13（完整builder回归19项通过）

总监要求reviewer不可用期间先推进其他本机开发/测试。暂停远端查重重发，不用Wine替代原生Windows验收。本批基线 `352f279c9d52ead08cfec7f0486976ad8124b946`，新增 `workbench/tests/test_online_package_build.py`，生产实现不变。用实际build调用串起校验/提取/空配置投影/清单/ZIP；仅Git身份读取用严格替身，runtime为合成非可执行文件。详情和状态只在PROGRESS-GUIDE顶部维护。

此批已获总监批准并实际执行：冻结基线+新测试在profile scratch；cwd=workbench；一次 `python3 -B -m unittest discover -s tests -p 'test_online_package*.py' -v`。19通过、0失败/跳过，退出0，源码身份不变；日志及完整记录见 `evidence/p2-online-build-13/`。只用标准库与少量合成临时材料，无依赖安装、网络、Git子进程、供应商程序、Hermes/模型、监听服务或真实实例。未重跑、未重新制包、未推送。新增测试未独立复审；旧候选包的Windows未验状态不变。

## 当前交付：P2-09-ONLINE-INSTALL-12（候选包已核验，Windows待验）

本节已批准的修正版回归和制包批次均实际完成，没有扩大到Windows执行。包固定源码为 `837caf5709f62ddfadd904532cbc01443cb0dfb4`；builder退出0，最终ZIP独立核验通过，精确包名/大小/SHA256和检查项见 `evidence/p2-online-install-12/package/verification.json`。后续文档/证据提交不改变包内源码身份。下方待批准/待制包描述均为历史过程，不再重跑。

下一门禁不是继续重复Linux单测，而是取得Windows supervisor/worker原生隔离证据，再安排全新独立目录的真实首次安装及入口交互。公司本次查重502未送达，没有自动重发、更新Hermes或假定对方已执行。候选包可交付审查，实际安装尚未放行；默认setup/旧实例/正式集成不变。

总监已批准本节集中批次。lead在冻结 `online-delivery-fix-k5dm3pmb` 的完整隔离副本实际完成下列第1、2项，各命令一次：语法退出0，Node50/50，Python13/13；旧executor加新断言为预期退出1（9通过/1失败，明确缺少-B）。生产与测试身份前后未变；四文件独立静态复审为 `deleg_26c38b26`。证据见 `evidence/p2-online-install-12/final-fix/results.json`。本段覆盖下方“待批准/未运行”的历史过程记录，不是新增无限重跑许可。下一步仅执行已批准第3项制包与解包核验，失败停批；Windows真实安装未授权于本批、技术门禁未解除。

最终复审 `deleg_fe09b53d` 发现官方空 npm 配置与私人配置拒绝冲突，以及 bootstrap Python 缓存污染。lead 已修 `build-online-package.py` / `experiment-command.mjs` 并补 `test_online_package.py` / `experiment-command.test.mjs`；具体边界见 PROGRESS-GUIDE 顶部。下方历史50/10及旧制包批准不作为新增四文件回归已通过的证据。拟新增一批验证，须总监决定后执行，每条一次、非预期失败停批：

1. 固定本轮完整 base+overlay 在 profile scratch；工作目录 workbench，执行 `node --check scripts/experiment-command.mjs` 与 `node --test tests/online-install.test.mjs tests/native-experiment.test.mjs tests/experiment-command.test.mjs tests/native-package-contract.test.mjs tests/package.test.mjs tests/portable-layout.test.mjs`；外部命令仍为替身，无 Windows 程序、网络或模型。
2. 同树 `python3 -B -m unittest discover -s tests -p test_online_package.py -v`；只操作自有合成归档/临时目录。另在上一份完整冻结源码上仅覆盖更新的 executor 测试，运行 `node --test tests/experiment-command.test.mjs`，验证旧参数缺少 `-B` 的断言失败；记录预期红灯，不自动重跑。
3. 静态复审与上述回归通过后，按原第4项冻结干净 dev/lead 提交并制包，独立解包核对全清单/哈希/CRC、bootstrap闭包与入口，新增检查官方空 npm 配置只在包中被省略且原归档不变；实际制包命令仍为下方第4项。仅Linux制包核验，约需专用磁盘数GB，不执行供应商二进制，不修改个人配置或真实实例。

新源码测试/制包均未在本轮执行；Windows原生监督器及真实首装门禁继续单列，修正通过不自动解除。

用户已确认新独立 Windows 目录／空 U 盘、首次联网方案，允许专用隔离材料下载、依赖安装及构建；新增 lead 测试仍单独审批。基线 `c1b19f5dbf05de4c8ac08690021e6c8c094d86ee`，ENTRY-11 WIP 保留。新增实现与状态只记 PROGRESS-GUIDE 顶部，包内首用说明源为 `docs/p2/ONLINE-TEST-START.md`。公司历史401并未被本轮处理，不声称远端 Windows 审查已经恢复。

交付链：构建器消耗五份已下载且与默认 runtime 清单 hash/size 一致的官方归档，输出带独立 bootstrap runtime 和 `Install-Online.bat` 的包；目标机读取精确清单，拒绝未列文件和变化字节，经交互确认才使用自有材料目录。监督器执行 Git SFX、HTTPS 固定源码获取及现有 assembler，环境不继承凭据；最终回读 ready/实验清单/组装收据和两套入口资产，不只信 stdout。失败保留目录、分类收据和未知状态，无自动重试／清锁／覆盖。在线项目提交必须先在 origin 可获取；builder 从干净固定提交导出源码，不把当前 WIP 假装成 HEAD。

冻结八文件的 `deleg_adc47f2a` 只读审查已回交；隐式父目录大小写别名问题已修正并通过批准回归，两文件修正增量尚未独立复审。总监已批准以下集中验证与制包批次；前三项已实际完成：旧快照新增别名用例预期退出1，三条语法检查退出0，Node50/50和Python10/10通过。证据见 `evidence/p2-online-install-12/results.json`，第4项尚未执行。批次失败停批，不自动扩大或重跑：

1. 固定 base 加完整受控 overlay 导出到 profile scratch；cwd=workbench，执行 `node --check scripts/install-online-experiment.mjs`、`node --check scripts/material-path.mjs`、`node --check scripts/prepare-native-experiment.mjs`。
2. `node --test tests/online-install.test.mjs tests/native-experiment.test.mjs tests/experiment-command.test.mjs tests/native-package-contract.test.mjs tests/package.test.mjs tests/portable-layout.test.mjs`：合成材料、计数命令替身及既有监督器替身，不执行 Windows 程序或联网安装。
3. `python3 -B -m unittest discover -s tests -p test_online_package.py -v`：合成 tar/zip 的解包、链接／别名／穿越／既存目录拒绝；不下载、不执行供应商二进制。
4. 审查和回归门通过后冻结 clean dev/lead 提交，执行 `python3 workbench/scripts/build-online-package.py --repository <固定源码目录> --archives <已校验材料目录> --output <新的专用输出目录>`；实际输出源码SHA、ZIP和SHA256。独立解包 ZIP，检查 CRC、完整文件清单／哈希、启动器与导入闭包和固定源码身份，归档原始退出码及包身份。此项仅 Linux 制包／解包，不替代 Windows 首装、npm/uv真实兼容与 CLI/Dashboard 交互。

当前不改默认安装清单，不放宽 native baseline，不合入正式集成、不部署旧实例、不变更 release_ready。实际 Windows apply 还须完成适用的独立审查与原生监督验证；不能仅凭用户允许下载/安装而把既有技术门禁算通过。

## 当前未提交开发：P2-09-ENTRY-11（集中验证已通过）

基线 `c1b19f5dbf05de4c8ac08690021e6c8c094d86ee`。lead 独占工作区，保留 ENTRY-10 证据不覆写；本批源码/测试精确overlay和执行记录在 `evidence/p2-entry-diagnostics-11/results.json`。范围为 `control-server.mjs` 原生操作失败投影、`native-entry-adapters.mjs` 固定资产缺失归类、native-entry domain/hook、NativeEntryPanel、SettingsPage、mockData 原生文案及对应回归。不改 native host/Job、实例锁、恢复标记、原生启动命令、依赖、上游或真实配置。

接口增量：仅原生 POST 操作 catch 的 HTTP409 可附加 `X-Native-Entry-Reason`，值来自精确有限白名单；原 JSON `{error:'NATIVE_ENTRY_OPERATION_FAILED'}` 保持不变。客户端不消费错误正文，不显示原始 header/error；未知或非409响应的诊断头丢弃。诊断只解释请求，不授权重试，也不修改 `{kind,state}` 的含义。旧客户端可忽略此头，新客户端遇旧服务器使用固定通用提示。异步 ready 失败原因不在本批新增协议内。

独立静态审查已于2026-10-24回交无可证实阻塞，生产源码未变；三个测试文件随后补充覆盖建议，未独立复审其增量。总监批准后，下列四条命令已在隔离树各执行一次，均退出0：Node105/105、validate18、新构建、浏览器v2共10项且清理确认。下列步骤是本次执行范围记录，不是未来无限重跑或新增实机权限：

1. 在固定 base 加本批全部源码/测试 overlay 的自有 scratch 树中运行 `node --test tests/native-entry-client.test.mjs tests/native-entry-panel.test.mjs tests/native-entry-control.test.mjs tests/native-entry-adapters.test.mjs tests/native-dashboard-health.test.mjs tests/native-entry-session.test.mjs tests/native-entry-manager.test.mjs tests/native-owned-process.test.mjs tests/control-server.test.mjs tests/control-failure.test.mjs tests/merge-handoff.test.mjs tests/native-package-contract.test.mjs tests/package.test.mjs`，cwd 为 workbench。先审阅用例副作用，失败记录原日志，不自动扩大或重复。
2. 同树执行 `npm run validate`、`npm run build`；已有 manifest/lockfile 相符依赖可复用，不安装。构建失败不得运行旧 dist 的浏览器检查。
3. 新构建上执行 `node tests/native-entry-browser-check.mjs`（methodVersion=2），使用自有临时 browser profile 和现有 Chrome；真实 loopback HTTP、合成 native adapter，无真实 Hermes/模型/Windows 进程。只清理由本批创建的资源，清理不确认则保留目录并记失败。

本次没有重跑、安装依赖或扩大到全量npm test；源码、日志与构建资产哈希已归档。Windows worker/Job 与真实 Dashboard/CLI 验收仍分列，不将本地合成或未运行断言记通过；不更新真实实例、不正式集成或发布。

## 当前开发交付：P2-09-DASHBOARD-ENTRY-10

用户要求先推进 Dashboard；lead 独占 dev/lead，实现生产启动就绪及 open 前的页面检查。base=`66a6ebbb62f36e0cadca0b7001b93a736819e6c3`，五文件精确 overlay 和实际命令见仓库根 `evidence/p2-dashboard-entry-10/results.json`，固定提交由 Git 交付回报。新增 `native-dashboard-health.mjs` / `native-dashboard-health.test.mjs`，修改 `native-entry-adapters.mjs`、`package-policy.mjs`、`native-entry-adapters.test.mjs`；不修改上游、UI接口、原host、锁、默认安装清单或依赖。

契约：认证 RPC 必须先通过；Dashboard 在启动就绪和每次显式 open 前，还需同 owned 端口的 HTTP 首页身份/结构及入口 JS/CSS GET 完整响应检查。固定 bootstrap 对应上游 28044757，不支持未知版本、不静默放宽认证。页面与入口资源共用同一有界截止，传播外部取消；无自动重启、无外域/redirect、无凭据输出。页面 bootstrap 对应进程 token，但资源传输成功不证明 JavaScript 执行、所有动态依赖或真实业务交互。

本机最终九文件 Node 64/64、两份语法检查、validate18/build、合成适配器的现有浏览器7项通过；原始失败和中间版本日志与最终版本分开。2026-10-23 独立静态纠错复审回交：撤回工具显示截断引起的语法误报，五文件原始身份与已测 overlay 一致；所审范围未发现可证实的剩余阻塞，没有执行新测试。页面探测的截止不包含 RPC 的独立超时。公司验证仍保留最近一次401通信阻塞记录，不推定消息已送达。下一门禁为 Windows 原生进程与真实上游入口验证，以及受控安装材料；不把 Linux 合成 passed 或静态复审当已可实机打开。

## 当前交付：P2-09-EXPERIMENT-EXECUTOR-09（lead 接管，待独立/Windows 验证）

本节覆盖下方实验组装旧执行器描述。总监已要求 lead 接管代码开发；lead 在 dev/lead 基线 `846d34a226fbbd6fcd7e031a1b0924f7733ace5f` 实现并验证实验组装命令监督。六个源码/测试文件及测试身份见 `evidence/p2-experiment-executor-09/results.json`，最终提交身份以实际 Git 交付为准，不用移动分支替代固定结果。employee 保持暂停，不派发重叠实现；核心由 lead 编写，reviewer 不并发改本机 dev/lead。

- 生产新增 `workbench/scripts/experiment-command.mjs`、`experiment-command-worker.py`，修改 `prepare-native-experiment.mjs`。原 native-entry-host、协议与 Windows Job 结构未改；监督器在 Job 外，worker 与业务后代在 Job 内。worker 收据只提供 stdout/命令退出码，不能提供整树退出证明；Node 必须额外核实私有协议及 host close。超时 EOF、未知保留、无自动重试，stderr 丢弃，stdout 最多 16 MiB，失败只返回固定类别。`--plan` 现在也通过输入 Python/Git 监督查询身份，并写自有 scratch 临时收据；它不创建目标、不安装，但不是纯元数据检查。
- 新测试 `experiment-command.test.mjs`、`test_experiment_command_worker.py` 及原 `native-experiment.test.mjs` 覆盖串行 await、未知停止后禁止后续阶段、超时/协议/收据失败和 ready.flag 失败收据纠正。Linux 实际证据：Node 定向 39 通过；worker Python 4 通过/3 跳过；既有 host Python 3 通过/2 跳过；validate/build 退出 0。详细命令/日志在证据目录，不继承到 Windows。
- reviewer 下一步固定结果只读审查上述六文件和直接调用的 native host/protocol，重点查 stdout 与监督协议隔离、EOF/宽限期、晚到 close、未知目录保留、worker overflow 和最终 readiness。不要改核心或伪造 Windows 平台通过；先返回本机固定身份、工作区、Python/Node及测试根可用性，再安排 Windows 原生命令，不能在真实 E 盘或个人实例试安装。
- Windows 待验证命令（独立 workbench、现有受控 Python）：`python -B -m unittest discover -s tests -p test_experiment_command_worker.py -v`、`python -B -m unittest discover -s tests -p test_native_entry_host.py -v`，以及 results.json 的六文件 Node 命令。Python 命令使用核实过的实际可执行路径，不凭别名推断；无依赖安装、无 Hermes/模型、无真实 runtime 更新。原生用例仅合成命令，需记录进程/reader退出与目录清理，不能将 Linux skip 算 Windows 通过。

真实 apply 仍受材料来源、依赖兼容及 Windows 证据门禁约束。此工作包不是完整首次安装发行包，不修改 main/upstream、不推进正式集成、不部署或改变 release_ready。当前进度只记 PROGRESS-GUIDE，不另建平行进度报告。

## 当前 lead 实现：P2-09-NATIVE-EXPERIMENT-08（待批准隔离验证）

基线 `63a9900541bcdbbc65c2162afe7c3dc5fc3c5fd0`。新增 `workbench/scripts/prepare-native-experiment.mjs` 及 `workbench/tests/native-experiment.test.mjs`，由 lead 编写，尚未执行语法检查或测试；不是可运行交付批准，不修改默认 setup、默认 manifest、adapter 或正式集成。employee 保持暂停，reviewer 可只读审阅此固定交付；暂无新测试/安装授权。

实现范围是“已批准本地材料 → 全新实验根”的组装入口，而不是联网获取 runtime 的完整首装器。配置 JSON 要求 project/source/runtime/inventory/target 五个绝对路径、projectCommit 完整 SHA；project 必须为运行脚本所属仓库，source 为固定 28044757 干净 Git 树。runtime 输入只复制 python/node/uv/git/bin 白名单下的 inventory 文件，不复制旧 venv、home 或个人配置。inventory 的 schema=1、kind=approved-local-runtime、componentLockSha256 对应项目默认运行时清单、files 含 path/size/sha256；这个清单只证明操作人批准的本地字节身份，不能替代官方归档来源审查，实际 runtime 材料尚未交付或批准。

CLI 为 `node workbench/scripts/prepare-native-experiment.mjs <CONFIG> --plan|--apply-experimental`。plan 会校验文件哈希并调用所提供 Git 读取身份，但不创建目标；apply 才独占创建新目录、写阻塞标记、独立克隆两个固定源码、在最终路径用 uv locked sync 创建新 venv、分别 npm 构建 workspace web 与工作台、复制 P0/P2 文件、写实验专用 manifest/收据，真实 guard 通过后最后写 ready.flag。不执行默认 setup、不切换既有实例内核、不运行 Hermes/模型/浏览器；安装脚本和依赖构建仍是可执行第三方代码，不是沙箱，未来实际执行需单独授权。失败保留新目录与阻塞标记，不自动清理/回退/重试。

**仍待审查/验证**：真实 Windows uv/npm/依赖 lock 兼容性、受控 runtime 的来源与完整性、子进程超时后整个安装进程树的确认（当前 execFileSync 不证明后代全部退出，失败根必须保留）、异常最终收据与 marker 路径、实际入口交互。未关闭前不得运行真实 apply 或声称实机已准备好；运行环境获取与原生验收仍不属于本批 mock 结果。

拟报总监的 lead 隔离批次（批准后才执行，cwd=workbench，每条一次）：`node --check scripts/prepare-native-experiment.mjs`；`node --check tests/native-experiment.test.mjs`；`node --test tests/native-experiment.test.mjs tests/package.test.mjs tests/portable-layout.test.mjs`。沿用本 profile TMPDIR；新测试通过计数替身代替全部 Git/uv/npm/Python 子命令，只创建和删除自有合成临时目录，已有两文件仅合成文件/环境契约；不安装、不联网、不构建真实资产、不执行 Windows 二进制、不读取真实实例。失败暂停，不自动扩大或重跑。reviewer 静态结论不替代该必要 lead 验证。

## 当前状态覆盖：PREP-07 材料已接收，实验部署核心归 lead

公司材料固定 ddd039db70bcb59f28d619d8336180268ed0b226；下方 PREP-07 派单已结束，employee 保持暂停，不继续猜测安装方案。ACCEPTANCE 中 T4 被顶部 lead 裁决冻结：默认 29112bef setup 不能满足 28044757 原生适配器，尚缺版本一致的实验准备链。选择全新独立测试根，不就地升级、不修改默认 P0 安装、不放宽 SHA/锁/恢复门禁；该开发设计不是安装或真实测试授权。reviewer 仅只读核对裁决及来源，不执行 T4、不新增文档返工提交。

lead 核心范围：明确独立实验清单与 portable-layout/receipt 关系、固定 source 与干净 venv、工作台/原生 Dashboard 两类预构建资产来源及校验、全新目标拒绝覆盖与失败保留。未实现前不能宣布可安装；新增依赖/下载/安装/构建/测试仍按总监门禁。固定上游 Python/workspace 事实及已有 CLI 参数订正见 ACCEPTANCE 本轮裁决。

## 当前派单：P2-09-REAL-ACCEPTANCE-PREP-07（实机验收准备，不执行部署）

固定源码基线 `fd2e0ea571d724d8ddc8060e073745220141fe51`：lead 已合入公司 `04ac238472c9697c8229b0f977b80c9e76b2f6a6`；workbench 整树与公司固定结果无差异，仅开发整合，不新增测试通过声明。GUARD-CALLERS-06 已收口，历史暂停仅对此工作包解除。

- employee 为 dev/company 唯一写者，保护旧未跟踪 patch；核对工作区及祖先关系后在独立目录受控快进至固定基线，异常停报。仅允许修改 `docs/p2/ACCEPTANCE.md`，增加实机验收准备章节并修正五条故障用例并非全部保留目录的旧措辞；禁止修改源码、依赖、进度、个人配置。reviewer 只读审阅，不并发写公司分支。
- T1 版本与资产矩阵：依据固定源码、manifest、打包与启动脚本逐项列出 P0/P2 启动器、固定 Hermes 内核、Node/Python、原生 Dashboard dist、工作台 dist 的要求、依据路径及检查方式。历史 E 盘版本报告只能列为未重新核验的历史信息，不能假设现存或兼容，不读取真实 E 盘/个人配置。
- T2 两种部署前提：分别给出独立空测试目录和已有便携实例的前提、拟写路径、需要的下载/安装/构建及恢复方式。列清哪些已有脚本能完成、哪些缺实现；不得用手工降级内核或仅覆盖 P2 文件冒充完整迁移。涉及核心缺口交 lead，不自行实现。备份明确 data/配置/会话的保留边界，敏感材料不进 Git，不生成包含私人数据的包。
- T3 验收矩阵：覆盖真实 CLI 输入及退出、原生 Dashboard 就绪/打开/实例身份、同 home 模式互斥、显式停止与进程树退出、失败后禁止自动重试、重启及数据保留。每项列实际入口、观察证据、失败停止条件、清理对象及是否需要模型费用；模型请求单独可选并待批准，不以合成测试替代。未知命令标待核实，不编造工具接口。
- T4 一次性审批清单：给出拟执行的完整命令/手动步骤、目标路径占位符、预计资源、联网和文件副作用、备份及回退点、应由谁执行。本批只形成待批准方案，绝不实际运行这些命令，不启动服务/浏览器/Hermes，不安装、不构建、不打包、不更新真实实例。
- 验收方式：employee 与 reviewer 各对固定结果执行一次 `git diff --check fd2e0ea571d724d8ddc8060e073745220141fe51 <result>`，并独立只读核对上述矩阵与仓库来源；这不是应用测试，不运行旧四文件命令。reviewer 给出“方案可提交总监审批 / 需返工 / 待环境信息”，不能报实机通过。交付固定 base/result、文件清单、检查命令退出码、明确未知项和审批清单；正常推送 dev/company 并远端回读，employee 随后暂停。

lead 负责最终部署架构与核心差距裁决；收到准备材料后统一向总监申请实际验证范围。正式集成、release_ready、E 盘部署权限均不改变。

## 当前开发：P2-09-GUARD-CALLERS-06（剩余两类 caller，集中补证）

日志传输批次已结束，不再为 README 开新测试。用户要求继续推进：employee 仅对本任务解除暂停，作为 dev/company 唯一开发者；reviewer 组织独立复验，lead 保留生产修复责任。固定开发 base 为 `ad0f8dffdaa2a0e134e3d766c124258a5635865a`（组合已验源码后的文档提交）。公司当前 `64d32cc7229800d5f4a37e8de338d452068f862e` 是其祖先；先核对远端、工作区和祖先关系，在独立开发目录对 dev/company 执行受控 `git merge --ff-only ad0f8dffdaa2a0e134e3d766c124258a5635865a`，不 reset/rebase，不动旧 patch，不覆盖他人现场；不符合条件就停。

- 允许仅新增 `workbench/tests/legacy-managed-guard-order.test.mjs`、修改 `docs/p2/ACCEPTANCE.md`；所有生产源码、已有测试、guard manifest/哈希、依赖、进度只读。复用 R2 的有界驱动设计和 cleanup 保留语义，不退回 kill 后立即 reject、固定 sleep 或未经确认删目录。内置 API 注入仅在自有 Node 子进程，动态导入前安装，作用域限定本批完整规范路径，钩子命中次数必须断言。
- **T1 managed 调用链**：实际调用 `startHermesInstance`，传入真实 `assertPortableEntryGuard` 回调及本批合成 source/home；python 参数可用现有 Node 可执行文件满足文件类型检查，但禁止实际执行该参数。设置受控 cp.spawn/spawnSync 计数拦截，任何业务启动立即记录并抛固定错误，绝不创建 Python/Hermes。以锁 owner 写入完成后的屏障分别篡改协调文件、放置 `updates/hermes-restore-active.json`（区别于已有安装标记前置检查）；断言 guard 所在 callback 进入时锁及 owner 已存在、错误类型对应、业务 spawn 为 0、异常字节保留、仅本批锁释放并可重获。预置外部锁时拒绝且 owner 不变。不得将传入回调本身当成真实 launch-managed 调用已执行：这项动态证据只覆盖 startHermesInstance→startManagedInstance→真实 guard；launch-managed 的组装静态核对与真实启动器验收分开。
- **T2 legacy 调用链**：在原生 Windows 上实际调用导出的 `launchLegacy(['--root',fixtureRoot,'--',...])`，至少覆盖 CLI 与 dashboard 两个分支进入 guard 后的拒绝，不只测 runLockedLegacyEntry 的测试自带 prepare。在临时根按 portableWindowsOptions 的真实格式创建明确标记为 synthetic 的最小文件/收据，四个协调文件从固定源码复制，不执行、不借用 E 盘，不安装 runtime。持锁后注入 restore marker 或启动器篡改，验证 guard 先于 adapter 检查/业务 spawn，拒绝后本批锁释放、证据保留；预置外部锁保持不变。所有子进程 API 的非测试启动须计数并拦截，防止固定版本校验意外调用真实 Git/Python。非 Windows 明确 skip 该组，不改生产平台判断，不用 process.platform 伪装成原生证据。缺少可在不改生产前提下实现的隔离点则交回具体阻塞，不放宽门禁。
- **T3 覆盖说明**：逐案例列实际导入函数、屏障命中、锁/owner 观察、spawn 计数、拒绝/释放/保留断言及平台。成功 CLI/真实 Dashboard/控制台输入/真实启动器不在本批；即使全部通过也不能写“原生入口可用”。记录最初实现已满足还是发现真实缺陷，禁止制造假红；生产缺陷由 lead 处理。
- 唯一执行命令（独立 workbench）：`node --test tests/legacy-managed-guard-order.test.mjs tests/legacy-entry.test.mjs tests/managed-native.test.mjs tests/portable-guard-order.test.mjs`。使用已有 Node 标准库，允许自有 Node 夹具子进程/临时文件锁，不监听、不跑 Python/Hermes/模型，不安装、不构建、不碰真实 E 盘；非测试进程请求必须被拦截。同根因最多三轮，清理异常停批、保留现场。employee 完成后固定提交并暂停，reviewer 在独立固定结果 worktree 先审钩子和清理，再运行相同命令；不自行追加探针或重跑。
- 回交完整 base/result、两文件清单、平台/实际命令/退出码、逐用例与清理证据、未测范围。脱敏测试日志与完整哈希通过已有证据归档通道在明确交接后追加，禁止群长文传输，不并发写同一分支；源码按三分支授权推送 dev/company 并回读。生产核心、正式集成、依赖和 E 盘部署不在本批权限内。

## 当前证据交付：P2-09-EVIDENCE-GIT-05

用户明确要求文件通过 GitHub 推送交付，停止反复在群内粘贴长日志。源码和脱敏执行证据都使用既有三分支 Git 通道；不新增分支，不将 Git 传输当成新测试或部署授权。

- reviewer 已交付既存证据归档 `evidence/p2-dev-combine-04`，固定提交 `432bcfe8cf590de3c9d362a16ea376699199b54a`，路径 `evidence/p2-dev-combine-04/`，共 8 日志及 README。lead 已实际 fetch；不要求重复迁移/推送同一材料，也不把该归档变为第四个源码开发分支。原拟 dev/company 临时接管未执行，不再派发；employee 保持暂停。
- 八份日志已逐一读取并核对：7 份 Git blob 原字节 SHA-256 与 README 一致；07 Python 日志 blob 为 LF，发布字节 SHA-256 是 `68192080f24fd7b1365d9425fadd3c0044f8601a18e373aa7e6c151e200e7566`，还原 CRLF 后才匹配 README 所报 `277ec3411f16773d6831d38b9ea1b4080ce8229b99171711a876e29dbc7e7943`。这属于已定位的换行格式差异，不需重跑测试。
- reviewer 仅获本次既存归档 README 的元数据补正范围：区分 Git 发布字节哈希与原 CRLF 日志哈希；补全九文件和六文件 Node 命令（不能仅写 node --test），注明历史 WIN 的 windows-job-host.py 执行前磁盘哈希缺失及日志来源。正常追加提交，不改日志字节、不改源码、不新增分支、不重跑、不强推。群内只回完整结果 SHA 和路径，lead 再读取对应文件。
- 归档身份与测试身份分开：COMBINE 测试源码为 `6a0daaaf0576c594ec58f652be027e5d5a6394e5`，WIN 为 `aa4c6360b800e247fb95f971a23cea237fce1b6b`。证据归档不是安装包，也不授权合并正式分支或更新 E 盘。后续脱敏证据文件继续走明确授权的 Git 通道，长日志不在群内反复粘贴。

## 当前派单：P2-09-DEV-COMBINE-04（开发分支组合验收）

lead 已将公司固定 `64d32cc7229800d5f4a37e8de338d452068f862e` 合并到 dev/lead，组合源码为 `6a0daaaf0576c594ec58f652be027e5d5a6394e5`，第一父为 `122c6124954e7ca2a3799328cba6e83021e2b5cc`。这是待组合验证的开发检查点，不是正式集成。合入的五文件逐字节等于公司固定提交，lead 的三文件浏览器修复保持 aa4c636 原字节，生产 scripts/src、启动器、依赖及 release_ready 均未改变。

执行主体 @code-reviewer；employee 保持暂停，无新编码任务。先保护本机已有 patch、核对 remote/工作区，再 fetch origin dev/lead，在独立 detached worktree 固定上述组合源码。读取本任务单与进度顶部；不得在 dev/company 主工作区覆写文件，不能把各分支历史绿灯拼成组合通过。

1. **组合审阅**：核对两父身份、incoming 五文件、保留的三文件浏览器修复；确认没有生产/依赖/发布门变化。已收口功能不重新扩大范围，只检查组合冲突和调用契约。
2. **定向组合验证**：使用现有 Node/已核对兼容依赖，在独立 workbench 执行 `node --test tests/native-entry-client.test.mjs tests/native-entry-panel.test.mjs tests/merge-handoff.test.mjs tests/native-package-contract.test.mjs tests/package.test.mjs tests/portable-native-entries.test.mjs tests/portable-guard-order.test.mjs tests/native-entry-manager.test.mjs tests/s1-browser-driver.test.mjs`；随后 `npm run validate`、`npm run build`，新构建成功后分别运行 `node tests/native-entry-browser-check.mjs`、`node tests/entry-control-browser-check.mjs`、`node tests/s1-browser-check.mjs`。每条一次，失败暂停受影响路径，清理异常停批，不改代码、不自行重跑。无全量 npm test、Python/native host 或真实入口执行。
3. **证据交付**：保存完整固定 SHA、测试前后源码清单、依赖依据、新 dist 清单与哈希、每条命令/退出码/完整日志及清理结果。短摘要明确 Linux socket 子断言在 Windows 未运行，真实 HTTP/浏览器使用合成 adapter，不是 Hermes/CLI/U盘实机证据。可访问附件或分段原始日志均可，不把公司本地路径称为附件。

临时根使用目标实例允许的 scratch，浏览器使用已核实的 CHROME_BIN，依赖复用期间禁止并发修改；不安装、不读取私人配置、不调用模型、不操作 E 盘、不合并正式集成。另将 WIN-NATIVE-VERIFY-02 已有证据以短摘要加原日志补交，不重跑该旧批；其缺口不由本批 Node/浏览器结果替代。

## 当前员工工作包：P2-09-GUARD-ORDER-03

用户要求继续推进。本批是与 WIN-NATIVE-VERIFY-02 证据补交独立的测试覆盖开发，不据此关闭该批或进入正式集成。@usb-project-employee 仅对本任务解除暂停，作为 dev/company 唯一写入者；@code-reviewer 组织复验与证据整理，不接管写入；核心实现归 lead。

- 固定 base：`2ffcb087027a060e14fa746ee28d5fd2f28cc1df`。lead 已回读远端 dev/company 为该 SHA，并核对该树 workbench/scripts 与 `aa4c6360b800e247fb95f971a23cea237fce1b6b` 无差异。不要合并 dev/lead 或替换主工作区；本机基线不符或出现重叠写入时先停。
- 允许文件仅新增 `workbench/tests/portable-guard-order.test.mjs` 和修改 `docs/p2/ACCEPTANCE.md`；禁止改所有生产脚本、guard JSON/哈希、启动器、依赖、既有测试、进度文件。只补实际生产 `createPortableNativeEntries` 的持锁 guard 时序，不宣称顺带覆盖 legacy/managed 其他入口。
- T1：复制固定基线的四个协调文件至本批合成便携根（不执行启动器），调用真实 createPortableNativeEntries、manager/session、guard 与 acquireInstanceLock，仅注入无业务进程的 adapter。在隔离 Node 子进程中、动态导入前设置受控内置文件 API 钩子，命中真实锁 owner 写入完成之后、guard 校验之前的明确屏障；按完整规范路径限定，必须断言钩子命中恰一次，不能用固定 sleep。记录 guard 读取受控协调文件时实例锁及 owner 已存在，不用只在 adapter.prepare 内争锁的断言冒充 guard 本身的时序证明。
- T2：同一受控屏障下分别新增恢复标记、篡改协调启动器；断言对应拒绝、adapter.prepare/start 均为 0、标记或篡改字节保留、本批锁释放后可重获。另验证匹配组合接受、prepare/start 各一次且持锁、显式停止后可重获，以及预置他人锁时拒绝且 owner 字节不变。不能预先放标记冒充持锁窗口注入，不能改 manifest 让测试变绿。检查失败处理仍来自生产 caller；仅有独立 guard 单测不足。已有实现正确则报告补覆盖，不制造假红灯。
- T3：在 ACCEPTANCE 增补逐案例的生产调用点、注入点、可观测断言与证据层级；明确仅 portable native 组装路径，不将通过扩展成 legacy/managed 时序全覆盖或 Windows/真实实例验收。
- 验证只用已有 Node 标准库：`node --test tests/portable-guard-order.test.mjs tests/portable-native-entries.test.mjs tests/native-entry-manager.test.mjs`。允许本批自有临时文件锁与隔离 Node 子进程，不监听、不启动 Python/Hermes/模型、不读 E 盘或个人配置、不安装、不构建。源码内存钩子只在自有子进程生效；退出/清理必须有界、先确认自有子进程结束再删临时根，不全局 kill、不写生产文件。缺环境、清理异常或需改生产立即报告；同根因最多三轮，reviewer 不自行扩权重跑。
- employee 交固定结果后暂停，reviewer 在独立固定结果 worktree 实际运行同一定向命令，回交 base/result、两文件清单、完整日志及完整哈希、用例与清理证据、失败/跳过/未测范围。允许正常提交推送 dev/company 并远端回读；不改 dev/lead 或正式集成。完整脱敏证据通过附件传递，短摘要只列结果，避免群长消息截断。

## 当前派单：P2-09-WIN-NATIVE-VERIFY-02（隔离验证，不部署 E 盘）

用户要求继续推进。执行主体为 @code-reviewer，负责固定版本的隔离 Windows 验证和证据汇总；@usb-project-employee 保持暂停，不同时写入或构建；核心缺陷仍由 lead 处理。本批不修改源码、不整合分支、不运行真实 Hermes/模型、不更新或降级 E 盘，不安装依赖。此前浏览器复验接收状态见 PROGRESS-GUIDE 顶部；不重复浏览器批次。

- 固定源码：`aa4c6360b800e247fb95f971a23cea237fce1b6b`，只用新建的独立 detached worktree，不用 dev/company 主工作区替换文件。保护既有 patch；执行前记录完整 HEAD、tracked/untracked 清单、测试及其直接导入生产模块的完整 SHA-256。先核对已安装 Node/Python 可执行文件及版本、Windows 版本和本实例允许的临时根；不得从另一台机器继承路径。
- **T1 新 native host 原生 Windows 证据**：在独立 workbench 以核实过的现有 Python 可执行文件执行 `-m unittest discover -s tests -p test_native_entry_host.py -v` 一次。该文件现有 3 个 mock/管道契约测试与 2 个原生 Windows 测试分别报告。原生项为 `test_normal_direct_exit_confirms_descendant_exit_before_closed`、`test_parent_pipe_eof_confirms_entire_tree_exit`：断言 started/closed 帧、直接子与后代句柄均退出、父 EOF、退出码及 reader 清理。不得把导入失败、超时或原生用例跳过算通过；此处执行真实 Windows Job/自有合成 sleeper，不运行 Hermes 或真实控制台交互。
- **T2 锁与退出证据的 Node 契约**：执行 `node --test tests/native-entry-session.test.mjs tests/native-entry-manager.test.mjs tests/native-process-protocol.test.mjs tests/native-owned-process.test.mjs tests/managed-native.test.mjs tests/legacy-entry.test.mjs` 一次。先读测试与直接调用者，区分临时真实文件锁、mock 传输/进程、真实子进程；不添加生产路径探针。此命令通过不自动关闭三处 guard 持锁调用时序的全部动态缺口，须按实际测试断言逐项映射，有缺口只列缺口。
- **T3 合并证据与后续缺口**：对照 T1/T2 列已覆盖、不适用及未覆盖；列 CLI 键盘输入、真实 Dashboard 健康/打开、真实 P0 启动器和同 home 模式切换、便携数据保留仍需什么证据。原 `test_windows_job_host.py` 不纳入本轮，旧 host 历史结果不能替代新 host；无需 npm 全量、validate/build、浏览器、安装器或真实 E 盘操作。
- 使用本批自有临时目录和合成数据，TMPDIR/TMP/TEMP 绑定目标实例许可的 scratch；只终止本批持有句柄的进程，禁止全局 taskkill、清真实锁、读个人配置或扫描进程命令行。每条命令一次，失败即暂停受影响路径；清理异常则暂停整个执行批次并保留证据，不以删除目录或强制移除 worktree冒充进程已回收。缺环境报告待环境验证，不安装、不换基线、不擅自修改测试或重跑。
- 回交完整固定 SHA、实际命令（含 Python 路径）、退出码、完整日志及其完整 SHA-256、逐用例通过/失败/跳过、测试前后源码清单、owned 进程/reader/临时根清理证据。日志仅保留合成测试输出，脱敏后通过可访问附件交付，不以公司本地路径或缩略哈希代替；不上传配置、Runtime、node_modules。保留证据后按正常流程移除自有 worktree，不默认强制删除未知文件。结论必须区分原生 Job 行为、合成接口契约和未做的真实实例验收。

## 当前派单：P2-09-BROWSER-FIX-REVIEW-01

本节取代下方历史当前派单。开发/修复主体为 lead，独立审查主体为 @code-reviewer；@usb-project-employee 保持暂停，无需重复实现。遵循既有三分支授权发布到 dev/lead，不合并 dev/company，不推进正式集成。

- 固定 base：`6cfa496c5bc924574054d4f7e66a24bd9647b81a`；源码 result：`aa4c6360b800e247fb95f971a23cea237fce1b6b`。源码提交只有三个测试文件：`workbench/tests/native-entry-browser-check.mjs`、`workbench/tests/s1-browser-driver.mjs`、`workbench/tests/s1-browser-driver.test.mjs`。三个 Git blob 已与批准批次的实测快照逐字节核对一致；后续任务单提交仅文档，实际发布身份由推送后远端回读给出。
- 先核对本机仓库/remote/脏文件，再 fetch origin dev/lead；在独立 detached worktree 读取固定 result，不切换、覆盖或合并 employee 的 dev/company 工作区。先读 AI_GUIDE 顶部、PROGRESS-GUIDE 顶部及本节。没有取得精确源码不得回报已开始审查。
- **T1 三文件静态审查**：核查临时根确在目标实例允许的 scratch 下，不继承个人浏览器配置、不退回系统 /tmp、不禁用 sandbox；核查临时根在所有分配/启动失败路径的清理及证据保留、Unix socket 测试清理、native 生产页面断言没有放宽。不要把非 Linux 提前 return 当 Linux socket 绑定已运行；该子断言在非 Linux 未覆盖，须明确报告。同样不要把源码正则断言当实际调用证据，实际调用证据来自浏览器执行。
- **T2 有界独立复验**：沿用已批准的隔离验证范围，使用已有 Node/依赖，在独立 workbench 执行 `node --test tests/s1-browser-driver.test.mjs`、`npm run validate`、`npm run build`，新构建成功且已有可用 Chrome 时再执行 `node tests/native-entry-browser-check.mjs`、`node tests/entry-control-browser-check.mjs`、`node tests/s1-browser-check.mjs`，每条最多一次。浏览器通过 CHROME_BIN 指定目标机已核实的可执行文件，不套用 lead Linux 路径；TMPDIR/TMP/TEMP 绑定对应实例允许的短 scratch 根，不嵌套在长证据目录。先检查依赖/脚本副作用，缺环境则报告待环境验证，不安装、不循环重跑、不运行全量测试或真实 Windows 入口。只启动自有浏览器、合成回环服务及测试临时锁，不读真实 data/Runtime/配置、无模型调用。失败或清理异常即暂停受影响路径并回交；reviewer 不改源码或推送。
- **T3 Windows 门禁准备（只读）**：基于固定源码列后续集中验收方案：真实启动器→CLI/Dashboard、键盘交互、同 home 互斥、正常退出/异常断线/整树回收、显式停止、P0/P2 匹配与数据保留。列已有测试可覆盖项、缺失项、所需环境和命令/副作用，交 lead 汇总；本任务不授权执行启动器、安装、模型、真实 U 盘或用户实例操作，也不要求用户现在分散实测。
- 回交：完整 base/result、逐文件审查结论、实际命令/cwd/退出码、平台及通过/失败/跳过/未覆盖子断言、清理结果、残余风险和 Windows 集中方案。lead 历史实测为定向 17/17、validate 18 组件、build、浏览器 7/12/19 项全部退出 0，不冒充 reviewer 本轮执行。最终结论区分静态通过、隔离复验通过与待环境验证；该测试夹具修复不等于原生 Windows 或正式发布通过。

## 最新员工任务：P2-09-NATIVE-PACKAGE-03

### 执行主体与额度安排

- **开发 Agent 主体：@usb-project-employee**；本批唯一代码写入者，分支 dev/company。
- **独立复验主体：@code-reviewer**；组织测试及返工，不默认接管写入。
- **架构/范围与阶段决策主体：@usb-project-lead**；本批仅派单、审查证据，不重复员工开发或组长全量复验。
- 按用户新的额度安排，后续每份任务单均明确开发 Agent 主体、审查主体、允许文件、基线和验证范围；常规执行优先交 employee。模型名称/版本由执行实例实际核对回报，不根据换模推断能力或扩大权限。核心机制与安全接口仍由 lead 锁定，任何超范围修改先升级确认。

用户要求下发下一批。employee 在 dev/company 从固定 base `9e5c0df9b920f40b79691bd2173a78c43e39d98a` 开始；lead 已实际 fetch 并读取 R1 差异，功能性返工点已对齐，27 项通过是 reviewer 执行证据而非 lead 重跑。R1 面板 failed 用例中“Open is visually available”注释与 disabled 实现不符，为非阻塞说明问题，本批不借机改生产。下方 COVERAGE-02/R1 作为历史，当前不再重复实现页面。

### 目标与允许文件

验证原生入口生产模块在 P2 增量包中的完整性，以及该增量包依赖匹配 P0 启动器的事实，避免“包白名单有名字”被误报成“安装后可启动”。只开发自动测试和指引，不做真实打包发布/安装。允许新增 `workbench/tests/native-package-contract.test.mjs`，修改 `docs/p2/ACCEPTANCE.md`；禁止修改所有生产 scripts/src、包白名单、guard JSON、启动器、依赖、其他测试与进度文件。

### 一个工作包的三个子任务

1. **T1 实际源码的 staging 契约**：使用现有 `stageP2Package`，从固定源码工作区只复制 packageFiles 白名单中的真实文件到本批临时 repo；仅 dist/index.html 及一个 dist/assets 合成文件可用明确标注的 fixture，不构建/运行业务。断言输出逐文件字节/大小/SHA-256 与输入一致；native host、协议、adapter、manager、legacy/guard JSON 等完整存在；manifest 无重复、release_ready=false。不能把所有源码写成字符串 fixture 冒充生产内容验证。
2. **T2 分包与一致性失败路径**：动态导入 staging 输出的真实 `portable-entry-guard.mjs`，以本批临时目标 root/data 调用；从固定基线复制匹配的 launch.bat/open-hermes.ps1/start-web-workbench.ps1 到临时目标（不执行）以证明匹配组合通过。对仅有 P2 输出而缺 P0 启动器、旧/篡改启动器、缺失 legacy 协调文件、恢复标记和 gateway.pid 分别断言拒绝；验证 marker 原文保留、未自动创建/清除实例锁。检查 launch.bat 等 P0 文件不在增量包内，不能通过修改白名单/guard 哈希让失败变绿。测试不生成真实进程，不启动监听，不调用安装器。LF/CRLF 等价以临时文件覆盖；平台不能创建链接时明确跳过相关额外场景，不调整系统权限。
3. **T3 操作前提与证据层级**：在 ACCEPTANCE 补充增量包≠完整启动外壳、需要匹配 P0 文件、失败时不清锁/不自动修复/不安装的指引，逐项关联 T1/T2。修正旧矩阵中已改名的 R1 用例引用，并明确 failed/unknown 仍可经确认显式停止。没有 Windows 运行、模型或浏览器证据的项继续未勾选，不声明已生成可部署包。

### 验证、协作与回交

- 只使用已存在 Node 与标准库；在工作区或独立受控副本 `workbench` 执行 `node --test tests/native-package-contract.test.mjs tests/package.test.mjs tests/portable-native-entries.test.mjs`。这批无 npm ci/install、无构建、无浏览器、不需借用 node_modules；缺 Node 即报告，不安装。
- 所有 fixture 在本批自有临时根；仅从源码白名单读入，禁止读真实 data/Runtime/个人配置。注册清理，失败保留必要证据，不删除未知目录。敏感性验证只能内存或独立临时副本。已有实现满足测试则记补充覆盖，不制造虚假红灯。
- 核心生产问题由 lead 修复；遇到接口变化、缺依赖或真实环境操作需要立即报告，不以补测试为名扩大范围。同一根因最多三轮。reviewer 组织返工，employee 回交固定 commit 后暂停，reviewer 在独立副本实际运行同一定向命令，不并发写同一目录。
- employee → reviewer → lead 回交完整 base/result、两文件清单、实际命令/退出码、逐用例断言与失败/跳过、临时根清理结果、存储/隐私影响。通过后 employee 正常推送 dev/company 并远端回读；不得改 dev/lead 或正式集成。lead 不同时编辑员工这两文件。浏览器 setup 诊断、原生 Windows 监督/交互与核心审查问题仍是独立门禁，本任务不替代这些工作。

## 当前派单：NATIVE-01 固定源码审查与补充测试开发

本节取代下方历史“当前派单”。用户已要求推送源码并同步下发 reviewer 审核与 employee 开发任务；不增加第四个审查分支，沿用 dev/lead、dev/company、feat/portable-initializer。正式集成不推进。

### 固定代码与获取

- 审查 base：`d8f64a8fe831d4db277c221c9bcf47d87be2b882`；源码 result：`41387cdbbea4250482db97d094cd4b2602c8ebef`，在 dev/lead 发布。此后任务单提交仅文档，不改变该源码身份。
- result 包含 19 个修改、25 个新增文件；全部 44 个 Git blob 已与此前交付归档逐字节核对一致。完整清单使用 `git diff --name-status d8f64a8fe831d4db277c221c9bcf47d87be2b882 41387cdbbea4250482db97d094cd4b2602c8ebef`，不要只审 tracked WIP 或移动分支尖端。
- 实际证据：Node 全量 417 通过、零失败/跳过；Python 仅 native host 定向 3 通过、2 个 Windows 用例跳过；validate 18 组件和构建通过。三个浏览器脚本均在准备阶段失败，尚无页面业务断言通过。开发检查点不是已验版本，旧浏览器通过不覆盖本次。
- 先核对本机 repo/remote/HEAD/工作区，保护未提交内容，再 `git fetch origin dev/lead`，确认上述完整 SHA 可读取。reviewer 用单独 detached worktree，只读审查 result。不要覆盖 employee 正在写入的目录，也不将本机路径当成跨电脑传输。

### Reviewer：P2-09-NATIVE-01-STATIC-REVIEW

目标是固定 base..result 的独立静态审查，不要求等待浏览器问题修复。范围覆盖上述 44 文件及其直接调用者：监督协议/Windows Job 归属、共享锁、legacy 入口、管理 API、生产组装/打包、客户端及页面。

1. 核查创建时 Job 归属和继承句柄；普通 host exit 不可代替整树证明；错误、协议截断、流异常及超时保留 unknown/锁。CLI 控制台与 Dashboard 健康检查证据分开。
2. 核查旧 launch/Gateway/config/doctor/更新路径有无绕过，版本 guard 与 P0/P2 分包是否导致不可达或不一致；固定 Hermes 版本和资产缺失不能隐式安装/构建。
3. 核查认证/Origin/无正文接口、管理与 native 互斥、停止重试、错误投影；客户端身份代际、卸载、迟到响应、accepted 后重核、风险确认及无自动重启。
4. 区分生产缺陷、测试夹具缺陷、覆盖缺口和环境待验；浏览器 setup 失败不能被泛化为页面通过或已证实业务故障。

本任务只读，不修改源码、不运行浏览器/真实实例/模型；如需执行新增验证先报范围。回交 result SHA、所审路径、按严重度排序的问题、文件行号、触发前提/证据、建议及未测项。静态结论只能写“静态审查通过/需返工”，不能冒充测试验收；此任务不授予 reviewer 写 dev/company 权限。

### Employee：P2-09-NATIVE-COVERAGE-02（一个工作包）

页面最小实现已由 lead 补齐，不重复按钮开发。本批独立开发补充回归测试及验收指引，不依赖 reviewer 静态审查完成，不改核心接口或实现。

- 源码开发基线锁定 `41387cdbbea4250482db97d094cd4b2602c8ebef`。lead 核对远端 dev/company 为 `5b6c9ed56e250dc5411a84210bc5d88c47d47fab`，且为源码 result 的祖先；employee 须本机重核。工作区干净且祖先关系仍成立时，在独立开发工作区的 dev/company 执行 `git merge --ff-only 41387cdbbea4250482db97d094cd4b2602c8ebef`；若有额外提交、分叉或脏文件，停止回报，不 reset/rebase/强推。只推 dev/company，不改 dev/lead。
- 允许文件仅：`workbench/tests/native-entry-client.test.mjs`、`workbench/tests/native-entry-panel.test.mjs`、`docs/p2/ACCEPTANCE.md`。本任务执行期间 lead 不并发编辑这三文件。不得修改 src/scripts、原生 host、锁、服务接口、package.json、依赖或浏览器脚本；发现生产缺陷提交最小复现，由 lead 修复。
- **T1 请求/状态回归**：使用现有 TypeScript 转译与 node:test 导入真实 domain/hook，补齐正文悬挂时取消、分块累计超限、非法 UTF-8/截断 JSON、403/409/500 不泄露响应正文；显式状态读取在动作应答后失败必须 unknown；同身份旧回调、身份往返及卸载后旧响应不可覆盖新状态或启动请求。按明确屏障控制异步，不用固定 sleep 猜顺序；计数断言零越权动作/无自动重试。
- **T2 展示交互回归**：在实际 NativeEntryPanel 的事件回调层检验未确认无动作、确认后仅一次、动作消耗确认、刷新清除确认、pending/未认证/failed 隐藏旧成功并限制动作、CLI 不能打开 Dashboard。可用合成 React hook/JSX 调度器，不复制生产判断；明确这种测试不是浏览器点击或 Windows 验收。不修改组件以迎合测试；必要的跨身份重挂由 SettingsPage key 负责，独立面板测试不能冒充已覆盖。
- **T3 验收指引**：只在 ACCEPTANCE 新增 NATIVE-01 场景矩阵/操作说明，列设置页认证→显式状态读取→风险确认→启动→再次读取→Dashboard 打开→明确停止；注明 CLI 进程创建不等于交互可用、同 home 互斥、外部旧入口拒绝、未知状态不清锁、P0 启动器匹配前提。区分自动合成证据、待 Windows 实机和待模型验证，保留历史记录，不填虚构通过。
- 冻结测试契约：`requestNativeEntry(identity,action,signal)` 仅 status/cli/dashboard/stop/open；status 为 `{kind:null|cli|dashboard,state:idle|starting|running|stopping|unknown}`；hook 返回 status/pending/failed/canInspect/refresh/act。组件 props 以固定 result 的 readonly NativeEntryPanelProps 为准，不接收令牌或 URL。对现有实现满足的场景如实记覆盖补充，不能制造虚假先红。
- 允许的开发/组长复验：在各自独立 workbench，使用已安装依赖执行 `node --test tests/native-entry-client.test.mjs tests/native-entry-panel.test.mjs tests/merge-handoff.test.mjs`、`npm run validate`、`npm run build`。无浏览器、无真实锁/进程/模型/实例；无安装。reviewer 静态审核与 employee 编码可以分目录并行，employee 回交后暂停，reviewer 再对固定公司 result 实际执行这些命令。
- 同一失败最多三轮；清理异常、缺依赖、需改生产/接口立即停止受影响路径。employee 先向 reviewer 交固定 base/result、三文件完整差异、用例敏感性证据、命令/退出码、失败/未测范围和清理情况；reviewer 实测后给通过/需返工/待环境验证及残余风险，再向 lead 汇总。两者使用同机固定提交复验即可，按三分支授权由 employee 发布经复验的 dev/company，禁止并发写同一目录。未审通过允许明确标注失败的开发检查点，不合入正式集成。

## 当前三分支交接（取代下方历史单分支派单）

用户已批准以 `6e2f64ae947117f6ccbf1efda1b55cb0e2394e4f` 为共同基线：lead 创建并发布 `dev/lead` 的能力 API/面板接线工作；employee 创建 `dev/company` 并保存 CLI-BASELINE-03 三文件返工，保留退出码失败用例；reviewer 读取两分支的固定提交复审并向 lead 汇总。正式集成分支 `feat/portable-initializer` 暂不推进，Windows 退出码缺陷未关闭，不将开发检查点当作发布。

lead 本次保护并逐字节保留 15 个原 WIP 文件后创建分支。本次为源码传输与规则更新，没有重新运行应用测试/构建；此前 360 项和浏览器证据是历史验证，reviewer 应审查最终发布 SHA。提交后两侧分别回交 branch/base/result、文件清单、失败/未测范围及远端回读。授权与组织细则以 AI_GUIDE 顶部为准。

## 当前派单：P2-CLI-BASELINE-03（一个工作包、三个子任务）

- 用户补充：lead 可直接向 employee 下发原始任务并同步 reviewer；日常进度/返工仍 employee → reviewer → lead。本工作包集中交付，不逐补丁反复派单。基线 `6e2f64ae947117f6ccbf1efda1b55cb0e2394e4f`，分支 `feat/portable-initializer`；公司可立即基于已有基线执行，不依赖负责人尚未发布的 API/页面接线代码。
- 唯一实现者 employee；reviewer 组织测试及返工后汇总。公司共享目录不得并发编辑/构建。允许文件仅：新增 `workbench/tests/entry-lock-concurrency.test.mjs`；修改 `workbench/tests/test_windows_job_host.py`；在 `docs/p2/ACCEPTANCE.md` 新增本工作包的开发侧验收矩阵（保留旧证据）。不改 package.json、任何生产 scripts/src、现有面板测试、其他文档或配置。
- **T1 同 home 锁并发与隔离测试**：调用生产 acquireInstanceLock，使用本批临时 home 与已有 Node，自有子进程以 IPC/管道屏障同时争抢。两个独立进程同 home 恰一成功、另一个 INSTANCE_LOCKED，失败者不改 owner；持有者显式释放后可重取；不同 home 可同时持锁；owner 被替换后释放拒绝且替换内容保留。不得复制锁实现、只用固定 sleep 同步、以 PID 失活回收，不能扫描或清理真实锁。测试退出前回收本批子进程，再清理本批临时根。
- **T2 Windows Job Host 隔离补证**：扩充现有 unittest，保留 host 终止及管道 EOF 两个用例；增加直接子正常退出而孙进程仍在时的清理和退出码传播、关闭 A 不影响独立自有 B、containment 拒绝时不产生业务子进程。使用已有可确认的 Python 标准库和合成 sleeper；真实 Windows handles 判定进程结束，超时不能算通过。mock 的失败注入与真实 Job 测试分层报告；不安装 Python、不借用 E 盘 data/真实 Hermes、不读取配置。只终止本批创建且持有句柄的测试进程，无法确认清理则阻塞，不全局 taskkill。无原生 Windows/Python 环境则明确阻塞/跳过，不改 Linux skip 为通过。
- T2 的生产局限必须保留：windows-job-host.py:82 的子 stdin 为 DEVNULL，owned-process 是无头健康探测服务监督，均不能据此宣布交互式 CLI 完成；测试不能伪造终端输入支持，也不由员工改宿主代码绕过。核心接口和交互终端方案由 lead 负责。
- **T3 验收矩阵**：逐项记录 T1/T2 的测试名、源码调用位置、合成或真实 Windows 层级、实际命令/退出码/证据与未测项；另列 CLI 后续门禁：终端交互输入、同 home 模式切换、旧 launch/Gateway 路径协调、身份不明拒绝启动、断线未知、不自动重试、正常退出完整进程树回收。已通过的旧模型/历史正文反馈不重复派给用户；不得把开发侧测试写成 E 盘验收。
- 顺序：先保护现场并核对基线/已有测试 → 写可暴露问题的测试 → T1/T2 独立完成 → 汇总 T3 → employee 暂停 → reviewer 在同一受控快照复验。既有实现已满足新增测试时如实写覆盖补充；导入错误不是行为红灯。若暴露生产缺陷，员工交最小复现给组长，组长上报 lead，禁止越界修复或删除断言。
- 验证范围：公司在 workbench 运行 `node --test tests/entry-lock-concurrency.test.mjs tests/instance-lock-recovery.test.mjs`、用已核实 Python 执行 `tests/test_windows_job_host.py`，随后 `npm test`、`npm run validate`、`npm run build`；每项命令独立记录退出码，Python 路径不猜测。reviewer 每批必须实际验证，缺环境则待环境验证；lead 本轮只读检查和派单，不执行测试，阶段复验另报总监决定。
- 统一回交：完整基线/结果身份、三文件清单、测试证据、失败/跳过/未测矩阵、接口/存储/隐私影响、清理结果及建议；结果未提交就明确说明，无提交 SHA 不造数。每个失败路径最多三轮，不能无限试验。提交推送/真实实例部署须另获批准；负责人当前未发布代码的独立复审继续等待传输授权，不把本任务当该批复审。

## 最新交接（2026-10-14）

公司 VIEW-02 的两文件提交 `6e2f64ae947117f6ccbf1efda1b55cb0e2394e4f` 已获取、独立复跑并快进接入主工作区；原 7 个 WIP 文件备份并逐字节保留。负责人已完成语义修正、客户端校验/请求隔离及 SettingsPage 新 API 接线，本地验证结果见 PROGRESS-GUIDE 顶部。源码仍未提交推送，不能按 6e2f64a 部署负责人修改。

公司 employee/reviewer 暂停写入，原 VIEW-02 派单转为历史；不要求公司重复实现或以群内摘要审定尚未取得的负责人代码。当前实现仅资产检查，统一锁和 CLI 交互监督未完成；没有 E 盘更新或新发布授权。

## 当前开发：P2-ENTRY-CAP-02 / P2-ENTRY-VIEW-02

- 用户已要求开始开发及下发任务。固定 base 为 `980d42c46e207be63528c103531ff2472d9ae1a8`，分支 `feat/portable-initializer`；本机原三份文档修改保留。负责人写核心，employee 仅在公司独立工作区写下述两个新文件，不共享目录并行构建，不并发推送。本批开发不自动授权提交推送、安装依赖或更新 E 盘。
- **负责人 CAP-02**：新增 `scripts/entry-capabilities.mjs` 并实际接入 control-server 的 `GET /api/entry-capabilities`；旧 `/api/entries` 不改。固定 schemaVersion=1，五类 kind 为 workbench/cli/tui/dashboard/desktop；assetState 为 present/missing/invalid/unknown，dependencies 固定 unverified，runtime 固定 unknown，launch 固定 `{allowed:false,reason:'LIFECYCLE_NOT_INTEGRATED'}`。不提供任意路径/命令/URL，不读取配置/正文，不探测端口，不启动进程；仅观察服务端既有根下固定资产元数据，根内符号链接保守拒绝。资产存在不证明命令、版本或依赖兼容。
- 新 GET 接口沿用管理认证/Origin/Host 门禁，无请求参数或正文，最多 8 个并行读取，5 秒截止；断开/关闭取消且不占启动停止 busy 锁；响应固定白名单投影，不泄露原始异常。CLI 交互监督和统一入口锁尚未实现，绝不启用启动按钮。
- **Employee VIEW-02 唯一允许新增**：`workbench/src/components/EntryCapabilitiesPanel.tsx`、`workbench/tests/entry-capabilities-panel.test.mjs`。先补失败测试，再写独立纯展示组件；不改任何现有文件，不调用网络或启动器，不添加依赖，不接入 SettingsPage/hook/server。负责人后续负责客户端 decoder、请求身份与页面接线。
- 冻结组件契约：命名导出 `EntryCapabilitiesPanel`；导出 `EntryCapabilityRow`，字段仅 kind（上述五类）、assetState（上述四态）；props 为 `rows:readonly EntryCapabilityRow[]|null`、`loading:boolean`、`failed:boolean`、`canInspect:boolean`、`onInspect:()=>void`。不收令牌、路径、URL或任意错误正文。canInspect=false 时优先显示需认证并隐藏旧结果；其次 loading、failed、rows=null，均不展示旧成功；成功态展示结果。按钮名称“检测入口”，仅 canInspect 且非 loading 时可用；所有模式均无启动/打开动作。依赖未验证、运行状态未知、生命周期未接入须明确说明，present 仅表示资产存在。
- 验收：五类中文标题分别为本工作台、CLI、TUI、原生 Dashboard、Desktop；四种资产状态不得合并为未安装/可用；未认证、加载、失败即便传旧 rows 也不得显示旧成功；空初始态明确；按钮禁用条件正确且不自动调用 onInspect；不得出现命令/路径链接或启动按钮。测试必须导入实际组件，静态渲染不冒充浏览器交互验证。使用现有 React/TypeScript 与 node:test；定向、npm test、validate、build 分别回交退出码，失败/跳过如实列出。
- **Reviewer**：先只读审查上述冻结契约；employee 回交暂停后对其两文件差异和测试敏感性独立验证，不代写核心或并行修改同一目录。负责人未发布的核心源码尚不可在公司复审，不根据群内摘要宣布其通过。
- 回交基线、文件清单、先红后绿证据、命令/退出码、失败/未测项、接口/存储/隐私影响与无越界写入确认；尚未提交时明确结果 SHA 无。代码传输依用户要求经获批 GitHub 提交及精确 SHA，不提供公司本地路径或默认推送授权。同一路径最多三轮失败后报告阻塞，扩大范围先停。

## 四入口方案决定（负责人方案，实施分批验收）

依据 CONTRACT-01A 回交及负责人对 open-hermes.ps1、instance-lock.mjs 的核对，采用“先分清检测语义，再建立协作入口互斥与受控生命周期，最后启用动作”的顺序，不从浏览器直接执行 PowerShell/bat。此节是设计决定，不代表实现或实机验证完成，也不扩大安装、真实实例更新及发布授权。

- 五个展示对象：本工作台、CLI、TUI、原生 Dashboard、Desktop；Gateway 作为相关后台服务风险项，不自动新增产品入口。旧 web 字段兼容解释为本工作台，不直接改名破坏旧响应；新增语义须先锁定版本化接口与未知版本拒绝策略。
- 文件存在、依赖检查、允许启动、运行健康分别表示；缺资产/版本不支持/尚未探测/被占用/结果未知不能混为未安装。路径目录存在不等于依赖可用，禁止自动安装。
- 入口动作由管理服务按固定枚举映射固定适配器；前端不能提交任意命令、参数、路径或 URL。保留认证、Origin、规范路径约束、安全错误投影及请求去重；CLI/TUI 需要本机交互终端，不能用静默后台 Python 或新增浏览器 shell 冒充入口完成。
- 同一规范化 home 的本项目受控入口采用互斥模式切换：P2 管理服务本身可保留，P2 托管实例与备用入口不可并发。停止旧实例需要明确用户操作，确认自有进程树退出并释放本批所有锁后才允许显式启动新模式；失败/断线/未知不自动切换、重试或回收锁。
- 现有锁只协调遵守协议的入口；不能仅凭 manager idle、PID 不存在、检查一次目录或新入口获得锁断言无其他使用者。启用前须将相关便携启动路径纳入共同所有权/锁契约，含 Gateway 与配置写入路径的兼容审计；无法确认的外部旧入口不提供强行启动。避免父包装器与子进程重复取得同一锁，锁由覆盖完整实例生命周期的唯一监督者持有。
- 停止需验证本次进程身份和进程树，优先支持的正常退出；不直接复用 taskkill /T /F，不全局杀进程，不自动清真实锁。正常退出与 Windows 终端宿主/子进程所有权无法验证的模式保持禁用并显示原因。
- 首个候选是 CLI，但仅在固定源码命令、Windows 终端交互、互斥及完整生命周期均有证据后启用；TUI/Desktop/原生 Dashboard 按资产和适配证据逐项开启，不承诺同时完成。新模式不复用 P2 RPC 连接状态来伪造连接成功。
- 核心契约、启动适配、锁/进程监督和安全验证由负责人亲自实施；公司后续仅在接口冻结后承接限定展示层及补充测试，当前不启动新的公司代码批次。最低回归包含已有 P2 实例拒绝、双击一次启动、非自有进程不可停、启动失败/断线未知、父退出子存活不释放锁、缺资产/错误版本拒绝、正常退出后可再次启动、不同 home 隔离。先合成与隔离验证，再集中 Windows 验收。

## 当前任务：P2-ADAPTER-CONTRACT-01A（四入口证据盘点）

- 基线 `980d42c46e207be63528c103531ff2472d9ae1a8`，分支 `feat/portable-initializer`；群聊任务单即正式交接，不要求拉取负责人未提交的文档。此前公司暂停仅对本批只读工作解除。
- Employee：只读盘点仓库启动器、入口检测、兼容清单及其明确固定的 Hermes 源码身份。分别列出 CLI、TUI、原生 Dashboard、Desktop 与本工作台的真实入口定义、参数/工作目录/实例 home 传递位置、依赖与 Windows 适用性、是否创建进程/监听/读写配置，以及未知项；每项提供相对文件:行号和固定 SHA。找不到源码就报告缺证据，禁止猜命令或使用宿主个人安装替代便携目标。仅查非敏感源码和清单，不读取 data、配置、会话或进程命令行；不下载、不安装、不运行启动器或真实模型。
- Reviewer：对同一清单独立只读核查引用、CLI/TUI 是否同一入口、工作台与原生 Dashboard 是否混淆，以及是否涉及另起实例/数据目录冲突；列出漏项和最低验收案例，不并发构建或代写实现。
- 本批不改任何源码/测试/接口，不提交推送，不更新 E 盘，不改变锁或审批。负责人仅维护 HANDOFF/PROGRESS-GUIDE/project_plan；核心适配接口、认证/路径白名单、进程与锁生命周期由负责人亲自设计实现，不委派公司执行。
- 验收：五类对象各有带固定版本的源码证据或明确未知标记；将文件存在、依赖满足、可启动、运行健康四层分开；不得由 entry kind/path 推导任意命令或 URL。回交基线、实际只读命令/退出码、证据矩阵、缺口、无写入确认及下一建议；只读批次结果 SHA 与基线相同。群内回交脱敏矩阵，不提供公司本地文件路径作为交付。最多一轮盘点加一轮补证，缺源或需扩权即停止该项。
- 后续：负责人据证据锁定第一个可安全实施的入口及接口，再下发限定展示层/补充测试批次；本任务不等于四入口实现完成。

## 最新整合交接（2026-10-13）

用户已授权双方提交推送及负责人检查合并；当前代码合并提交为 `2cd4c0aa3a6d55ded3e406c36f71c02c017775c6`，包含负责人 `4ff953c31335ada8581afd541bb6acaa8d0cdbf6` 与公司 `d0c5fb388887f542417e4a10dbb079508d874e1a`。最新实现、测试和剩余门禁只见 PROGRESS-GUIDE 顶部整合节。下方 WIN/HISTORY 派单与“不提交”限制为原批次历史，不覆盖本次明确授权。

公司实现者继续暂停写入；独立审查以最终交付 SHA 为目标，先保护已有补丁和未跟踪文件，不强制覆盖。同步源码不等于更新真实便携实例；本批没有 E 盘部署、真实锁清理或发布授权。

## 当前接续说明（2026-10-13，优先于下方历史派单）

HISTORY 修复已提交推送为 7a85c864cb39f9859fe9f3bb0863ff0b747b6d35，并完成远端回读；公司双方报告已同步，原四文件修改由实现者保存补丁与 stash。用户随后要求继续下发任务，本轮只启动下方 WIN-BASELINE-01，取代先前“暂不追加任务”的安排。公司旧补丁/stash 不恢复、不删除，不因本次派单自动获得提交推送、依赖安装、真实实例更新或发布权限。负责人本轮只维护项目文档，不与公司并行改实现。

### P2-S1-WIN-BASELINE-01：Windows 恢复标记回归定位与测试夹具修复

- 固定基线：`7a85c864cb39f9859fe9f3bb0863ff0b747b6d35`；分支 `feat/portable-initializer`。唯一测试代码写入者为公司实现者，审查者先只读；负责人维护文档。当前群聊任务单作为正式交接，不要求拉取本机尚未提交的派单文档。
- 目标：定位 `lifecycle-boundaries.test.mjs` 的 `startup rechecks recovery marker under its newly acquired lock before spawning`，区分子进程/注入/断言夹具失败与真实生产保护缺陷；只在确认为夹具问题时完成最小测试修复，不凭 Windows 标签认定根因。
- 允许修改：`workbench/tests/lifecycle-boundaries.test.mjs`；确有必要时新增专用 `workbench/tests/lifecycle-recovery-fixture.test.mjs`。生产 scripts/src、package.json、锁文件、项目文档均只读，不顺带改 HISTORY/四入口。若需修改启动、锁、恢复、Windows Job Object 或其他生产机制，交回最小复现，由负责人直接实现，禁止越界代修。
- 先红灯：在相同基线上复跑原失败，记录命令/cwd/真实进程退出码/Node 与 Windows 版本；最小化脱敏诊断应区分 spawnSync error/status/signal、测试注入是否命中、是否到达 spawn、预期拒绝是否发生、marker 是否存在、锁是否释放。不要仅重复 `1 !== 0`，也不要直接公开原始 stderr、环境变量、路径或令牌。
- 调查线索而非已定根因：生产 hermes-instance 对 home/source 做 realpath，测试注入点比较 mkdir 路径是否严格等于拼接 home；需在 Windows 运行证实路径等价与注入是否命中。禁止简单全路径转小写、吞掉 ENOENT 或制造 marker 存在来掩盖失败。
- 契约/验收：恢复标记必须在取得本实例锁的过程中注入，生产持锁复核随后拒绝；spawn 调用计数为 0；marker 原内容保留；仅本批所获锁释放；测试子进程正常退出。不能改成启动前预放标记测试，不能删除断言、跳过该 Windows 用例、放宽安全保护或只增加 timeout 使其假绿。若修复注入 helper，补独立断言防止注入失效被误报通过。
- 验证：既有依赖、合成临时目录与自有子进程；先跑原定向红灯，再跑修复后 `node --test tests/lifecycle-boundaries.test.mjs`（以及新增专用测试）、直接 `node --test tests/*.test.mjs`、`npm test`、`npm run validate`、`npm run build`。逐条记录真实退出码；退出 0 与失败数量矛盾必须查清，不能算通过；POSIX 跳过与其他失败分别列出。生产未改不要求用户实机试零散补丁。
- 审查者：先对同一基线只读核对注入位置、断言敏感性和退出码链；实现者回交并暂停后，在隔离环境验证补丁，禁止在共享目录并行构建/切换/写文件。审查关注补丁是否仍能捕获“持锁前新增 marker 却到达 spawn”的真实回归，而非仅测试 fixture 自己。
- 回交：基线/结果身份（本批不提交，写明补丁）、完整文件清单、原失败与修复后命令/退出码、诊断证据和失败/跳过/未测范围、接口/存储/隐私影响；必须传递包含新增文件的补丁实际附件及 SHA-256，不能仅给公司机器路径。审查者给通过/返工/待环境验证及证据。本批不 commit/push/stash pop，不上传依赖或私人数据。
- 预算：一个独立批次，同一路径最多三轮诊断/修复；未知工作区变更、新依赖、提权、真实服务/模型、生产缺陷或超出允许文件即暂停受影响操作并报告。只清理本批自有临时目录/进程，不修改个人配置或真实 U 盘。

更新：2026-10-12。共享开发分支：`feat/portable-initializer`，远程为 `Zzgj/Hermes-USB-Portable` 的 origin，不是 upstream。
此前 SYNC 批次已同步至 c346ab4；用户随后在群聊要求下发开发任务并更新文档。当前正式下发 HISTORY-01，其他新增需求按总计划登记；不更新真实实例、不发布 RC，不将此前单次推送授权扩展到后续批次。
沿用单分支顺序写入：多 Agent 可同时做只读分析，但同一批只有一名实现写入者。若要改为独立任务分支并行开发，需先明确分支归属与合并责任；本轮没有创建新分支或自动联系公司 Agent。

## 0. 当前接手摘要与首批任务

### 基线和同步

- 推送前远端基线：`b11bd5a7847766c8fd5eb200df2f6ca095ded474`；本地已有提交至 `b986738fac8e5cc594d04891f0bbfca429ba1762`，另有中文启动批次与文档修改。本轮将它们纳入提交并同步；最终 result SHA 以本轮交付消息和远端回读为准，不在提交内容中自引用 SHA。
- 每名 Agent 先核对本机 `git status --short`、`git branch -vv`、`git remote -v`。工作区干净且确认 origin 正确后，执行 `git fetch origin`、`git switch feat/portable-initializer`、`git pull --ff-only origin feat/portable-initializer`，再核对 `git rev-parse HEAD` 与负责人交付 SHA。无本地分支时，可在核对远端后创建跟踪分支；有未提交修改或分叉则停止，不 reset、不强推。
- Git 是源码同步，不是 U 盘运行实例更新。不要在装有 data/Runtime 的实际 U 盘目录直接 pull 代替受控更新；不要同步个人配置、令牌、内网地址、会话、node_modules 或 Runtime。
- 已交付 ONLINE-ZH 包是打包时的源码快照，并非本轮提交的逐字节归档；本轮没有重新打包，原包 SHA-256 仍见 PROGRESS-GUIDE。完整首装 builder 当时位于本机 scratch，不在仓库内；不要把 build-p2-package.mjs 的增量包当空盘首装包。

### 建议三方职责（尚未自动派发）

| 角色 | 首批职责 | 写入边界 |
|---|---|---|
| 本地负责人 | 锁定 base/result、接口与安全边界，独立审查、回归和整合 | 公司实现期间不并行改实现 |
| 公司实现 Agent | 承接下方 HISTORY-01，先复现和补失败测试，再修复 | 经确认后作为该批唯一写入者 |
| 公司验证 Agent | 用同一精确基线独立复现、准备脱敏证据、核对实际环境 | 初期只读；测试代码变更需交给唯一写入者或另行顺序接管 |

### 首批：P2-S1-HISTORY-01（本轮群聊正式下发）

- base SHA：`c346ab4595ab4e3326f0b6f3c2f4bfd555c96835`。分支 `feat/portable-initializer`。唯一实现与测试代码写入者为 @usb-project-employee；负责人本轮只更新文档，之后冻结文档等待回交。公司双方不改这些文档，不提交/推送，回交含新增文件的完整受控补丁。群聊任务单即本轮交接，不要求拉取负责人尚未提交的文档。
- 用户症状：可列出旧会话；点击“只读查看最近 50 条”后历史内容一闪消失，多次点击后无反应；没有可见错误，主聊天仍可正常发送。用户实测失败，本机尚未复现，根因未确认，不预设是 CORS、认证或数据丢失。
- 目标：以无敏感内容的合成会话复现，修复正文持续显示/重复打开/错误可见性问题；不增加旧会话恢复执行。
- 允许范围：`workbench/src/hooks/useLiveChat.ts`、`workbench/src/domain/session-history.ts`、`workbench/src/pages/LiveChatPage.tsx`，必要的相关文案和专用测试；必要时扩展既有浏览器夹具/检查入口但不放宽其他断言。任务状态和证据由负责人统一登记。发现需改内核、生产管理服务、依赖或外部接口时先报告。
- 契约：历史只读；不恢复会话、不发送历史给模型；保留认证、固定本机端点、响应大小限制、纯文本投影、请求取消与迟到结果隔离；不得将正文/令牌写日志。
- 验收：成功正文持续显示到显式关闭；再次打开/切换会话正确；空历史明确；HTTP拒绝/超时/无效数据错误可见并可重试；关闭或换连接后的迟到响应不回填；主聊天不受影响。必须有生产调用点及实际页面回归，不能只测试 decoder。
- 开发侧仅使用已有依赖和隔离合成数据，真实公司模型/数据/主机操作仍按用户权限执行；不索取用户完整会话或配置。三次同一路径失败后报告阻塞，不无限重试。
- 回交 base/result SHA、完整新增/修改清单、实际命令与退出码、首次失败与修复后证据、未测项、接口/存储/隐私副作用；未提交时必须提供含新增文件的完整受控补丁。没有验收证据不得关闭该项。
- 其他 S1 余项与公司实测状态只在 PROGRESS-GUIDE 最新节维护；本批不同时开展模型配置 UI、会话续聊或 S2/S3 重构。

#### 开发侧验证与独立审查

- 允许已有依赖下的隔离合成测试、scratch 产物、dist 构建及自有 loopback 服务/浏览器；不安装、不调用真实模型、不读取私人会话、配置或操作真实 U 盘。先审脚本副作用；只清理本批自有进程与目录。
- 实现者先记录基线失败的精确测试名、断言、命令/cwd/退出码与跳过原因；不能仅凭 Windows 标签确定根因。再记录 HISTORY 首次红灯和修复后的定向、全量、validate、build、实际页面结果。每条独立记录退出码，缺浏览器写明待环境验证，不能跳过成功。
- P2-S1-HISTORY-AUDIT-01：@code-reviewer 对相同 base 先只读核对真实调用链及错误/迟到响应/关闭/重复打开案例，回交文件:行号和缺口矩阵；没有补丁也可做此项。收到实现补丁后，核对完整文件集和基线，再在不影响实现现场的隔离环境回归；本地共享目录内不得并发构建、切换或修改。
- 审查预算：一轮只读矩阵；补丁到齐后一轮独立验证，缺证据列明而非无限重试。实现同一路径最多三次失败后报告。未知现场变更、敏感权限、新依赖或范围外缺陷即暂停受影响操作。
- 回交后实现者暂停，负责人给出通过/需返工/待环境验证，再下发下一批精确基线。代码通过不等于 S1 收口、Windows 验收或发布。

## 1. 顺序交接规则

1. 本机核对干净工作区、远端和实际 HEAD，给出任务单及 base SHA。
2. 公司先核对工作区、分支和基线；同步已获授权且工作区干净后才切换唯一分支、执行 `git pull --ff-only`。分叉、未知修改或同步后基线不符时停止报告，不覆盖。
3. 公司开发期间，本机不修改或推送该分支；必要范围变化先确认。
4. 公司完成测试后按授权提交、正常推送，回交 result SHA，然后暂停写入。
5. 本机在同步与验证授权范围内拉取并审查精确的 base..result，独立复跑验证；返工追加提交，不重写历史。
6. 审查结束再下发下一批及新 base SHA。同一时刻只有一个写入者。

存在未知未提交文件、分叉或推送被拒绝时停止核对；禁止强推、硬重置和清理未知目录。
审查通过不等于发布，也不授权真实系统操作、模型费用或私人数据访问。
两台机器通过 Git 同步源码，不复制 node_modules/Runtime/会话/令牌到公共盘。

沟通入口不替代执行证据，双方遵守 [AI 指南的通用协作规则](../AI_GUIDE.md#双方通用协作规则)。
收到明确且已授权的任务后实际调用工具接手；无法开始时报告阻塞，不只回复“开始执行”。
群聊与私聊接续前核对是否已有执行者，不重复启动。同步仓库不会替换已部署的 SOUL.md；
接手时重新读取指南，角色规则冲突须报告并在授权后修正，不能假定旧会话已加载新规则。

## 2. 本轮整合记录

- 外部交付：dff159bed2c275d1b6a9c7c0c04c5b7bddf58bda。
- 本机检查点：190cc892d931d27926b97bc0c8d6abf28a6d1e03。
- 两者合入唯一分支并保留提交历史；交接分支删除后仍可按 SHA 查阅。
- 保留本机管理令牌隔离、prepare-capability、确认后二次重核和轮次卡片关联。
- 保留外部独立模块/测试及有用的 Profile/Skill 副作用说明；独立模块存在不代表生产功能接通。
- 修复学习来源 props、文案与请求失效接线；增加学习来源投影和设置页渲染测试。
- 移除设置页定时器模拟“检查完成”；未接入的更新与入口检测明确不可用。
- 不接入虚构恢复时间或固定“无未完成工具”状态，保留通用恢复风险提示。
- 文档仍使用总计划+AI 指南+阶段目录，旧回交报告从 Git 查看，不复活重复导航。

## 3. 原审查问题的真实状态

| 编号 | 问题与处置 | 剩余事项 |
|---|---|---|
| R1 | 卡片目录/准备接错服务；整合采用独立管理服务与令牌 | 不同端口/令牌浏览器及目标实例复验 |
| R2 | 执行仅信任缓存指纹；整合保留确认后二次读取重核 | 文件变化、换实例、断线、防重放整合复验 |
| R3 | 更新/入口检测伪造结果；改为明确未接入且禁用 | 真实双通道更新和入口后端仍待实现 |
| R4 | 持久化仅有工具模块，未形成实例库 | 确认便携目录、白名单字段、迁移及接入 |
| R5 | Skill 目录摘要不等于机器/依赖环境指纹 | 定义真实适用环境和证据绑定，不能授信旧结果 |
| R6 | 恢复使用虚构时间/安全状态；未采用该接线 | 核对真实恢复契约，未知状态与副作用确认 |

此外：证据工具模块的额外字段投影/敏感数据风险需解决后才能接入。
学习提示准备不等于 Skill 已生成或业务验证成功。
Windows installer/大小写测试的历史失败本轮未复核，不能用 Linux 全绿关闭。
P0 最终验收、P2 Windows 服务树停止/迁移、真实模型审批仍待对应证据。
`release_ready:false` 保持不变；本次不是 RC 或完整 P2 交付。

## 4. 下一批任务

S0 保存与整合已完成，两处构建错误已修复，不要重复创建检查点分支。
负责人先查看 [当前进度](PROGRESS-GUIDE.md)，选择一个小批次：
- 复验现有卡片/学习接线的浏览器失败与迟到响应路径；
- 或先明确能力/证据实例存储契约，再实现最小白名单投影和接入。
有依赖的批次按顺序完成，不以“完成 P2”作为无边界任务。

## 5. 任务与回交模板

```text
任务 ID：
分支：feat/portable-initializer
base SHA：
当前唯一写入者：
目标和允许修改范围：
禁止事项、接口/数据契约：
验收案例、测试环境与授权：
执行预算、重试上限与暂停条件：
当前状态及执行证据（已接收/已开始/部分完成/阻塞/待审查）：
交付 result SHA：
新增/修改文件及副作用：
工作目录 | 命令 | 退出码 | 证据 | 未覆盖范围：
单元/静态/构建：
合成浏览器/隔离接口：
真实模型/Windows/U盘（未做明确写未测）：
已知问题与负责人重点审查位置：
阻塞事实、尝试次数及所需资源/授权（无则写无）：
仍在运行的任务/进程及归属（无则写无，未知如实标注）：
已推送并暂停写入，等待审查：
```

每批只更新 PROGRESS-GUIDE、VALIDATION 和必要总计划，不新增重复长期报告。
集中包前对照 [ACCEPTANCE](ACCEPTANCE.md)，核对源码、构建、白名单、兼容性与哈希。
