# P2 当前进度与任务

## P2-INSTALL-25：独立EXE安装窗口（开发侧交付完成，已获用户成功使用反馈）

发布收口：用户完成四个附件上传后，lead实下载核验通过，发现旧标签beta-1.0.0指向main且Release标为Latest。用户随后明确批准一次性任务：提交02ee56c39583ff4f0a7a8277582ecaee368128b0中的临时工作流经GitHub Actions运行46825842881成功，仅修改Release元数据，现为Pre-release，新标签beta-1.0.0-release.1固定源码af87386edd33069e22869e5bf08ce429b680cbf0；原标签、main和附件保留。新地址安装ZIP再次完整下载，331475948字节及SHA256 6dc90f1dad45085caa9fe5e81d5975c70bd57add703c1d3e7e965abc7e2db491一致；源码ZIP CRC通过且385个文件逐字节匹配固定Git提交，校验脚本exit0。证据位于profile scratch release-corrected-6u19s9ia/result.json，公开任务记录为https://github.com/Zzgj/Hermes-USB-Portable/actions/runs/46825842881 。临时工作流随收口移除；下载索引与中文说明同步更新，不保留常驻发布写权限任务。此次未执行项目测试或安装、不改生产实现、不重建ZIP；完整实机恢复/升级门及release_ready=false不变。

### 开发侧交付与源码整理历史

下列“未发布”等表述属于原制包阶段，当前发布状态以上方收口记录为准。

源码同步范围：用户最终指定beta-1.0.0，保留main；旧开发/交付/证据分支先归档为archive/pre-beta-1.0.0/下同名标签，新分支推送及归档回读后再删除。当前上传范围为98个已验证快照内的新增/修改文件（含当前进度与AI接手指南文档）；本地旧实验evidence目录及撤回的legacy-inspect源码/测试保留不上传，不删除未知WIP。此项仅Git源码整理，不改变原ZIP或release_ready。

2026-12-02用户反馈：bete0.0.10“成功使用”。记为用户报告的实机成功反馈；未提供逐项验收清单，不推定同包续装、异常退出、更新回退或全部跨实例场景已通过。用户要求创建GitHub新分支保存当前修改并精简旧分支；本次发布范围为已验证交付快照的源码/测试及当前进度文档，不包含个人配置、运行时、旧实验快照或已撤回的installer-legacy-inspect。固定ZIP不变，不创建正式Release。

收口状态：最终r2静态审查deleg_55a41b21通过，明确修正初审遗漏的resources父目录问题；lead收到后重核325冻结文件、最终ZIP及七命令记录身份一致。独立审查仅静态，不冒充测试。交付为桌面Hermes-Portable-Deliveries/bete0.0.10-win10-754c2b13/bete0.0.10.zip，331475948字节，SHA256 6dc90f1dad45085caa9fe5e81d5975c70bd57add703c1d3e7e965abc7e2db491。本地无历史源码754c2b13b97d38f0e73627b0a785a0511d6e633d，冻结身份346df1aac34709fa778be0d1352d359210b907f3c61ec72e2b9e2983fbf794c2；325文件包含在已核bundle，未push或正式发布。侧车verification.json与交付说明.md已保存；包内进度文档为收口前快照，不为补历史文字重建ZIP。

实际证据：最终ZIP CRC/6281成员/6280清单、6181原runtime文件、72个Electron供应商投影文件、6个供应商归档、11模块入口闭包及x64 GUI PE头均通过。ZIP提取源码npm test为726项723过3跳；Python打包21过、worker12过3Windows跳、配置4过、桌面PE3过，validate19组件与TypeScript/Vite build均exit0，源码未漂移。实际包宿主Linux Electron合成安装四项及实际main无安装启动/正常关闭另一次检查均exit0、error=null、closed=true，随后完整包文件集合/摘要未变；不把headless截图用于进度演示或Windows验收。证据唯一位于profile scratch installer-desktop-nxnz_evy：final-verification.json、candidate-r2-delivery-identity.json、extracted-final-checks、native-packed、native-packed-entry。

保留失败：首轮完整制包在app.mkdir()因resources父目录不存在报ENOENT，已修parents=True并重制成功；首次最终核验未考虑原builder对VBS的CRLF投影而失败，修核验器后通过，ZIP未改。旧制包日志delivery-3dbvf1lu/build.log、verify-final-failed-vbs.py及原生失败记录均保留。以下为本批实施/批准范围和历史状态，不再代表待执行任务。下一门仅Windows实际启动/安装/同包续装；保留旧现场，不重建已核验包。

用户明确选择独立窗口方案并要求继续，沿用安装前端任务相关操作授权。核心由lead实现：固定Electron宿主、隔离renderer、精确回环路由、安装期拒绝关窗、确认服务退出后关闭、单包单实例、关闭Promise及桌面制包器。bete0.0.10保留既有Python解析修复和同包恢复门，旧ZIP与失败现场不动，不支持跨版本续装，不发布Release。基线dev/lead cc71e98711fa8c11385ea04a14fb1ecc112105b0加既有WIP；原现场快照与失败日志保留在profile scratch installer-desktop-nxnz_evy。

本批收尾范围：冻结白名单源码，隔离执行npm test、三个既有Python测试组及桌面制包测试、validate/build、真实Linux Electron窗口合成回调验证；用已核本地运行时制新ZIP，检查CRC/全清单/供应商字节/固定Git bundle及入口闭包，再对提取源码执行回归。只创建scratch/新交付目录和自有测试进程，不联网安装依赖、不运行Windows真实安装、不改真实实例。保留失败记录，不无限重试。独立静态审查与最终包验收未完成前不报交付成功。

历史原生测试：native-1/2 sandbox准备失败，native-3在主模块顶层await app.ready时超时；已撤入口顶层等待。native-4退出0不能证明用例通过，随后修正错误退出；native-5功能检查完成但headless显示为1px，截图不可作可视化证据。当前测试夹具明确提供1280x900虚拟显示边界并拒绝空截图，后续功能验证结果见上方收口记录，截图不作进度验收。Linux测试专用sandbox helper使用已有系统helper，不放宽交付renderer沙箱。Windows启动、完整安装/监督/续装及应用签名仍未验收；release_ready=false。

## P2-INSTALL-24：本机图形安装向导（开发侧交付完成，Windows待验）

交付收口：deleg_d8ecbd2c限定静态审查通过，无确定阻塞；审查未执行测试。收到结果后lead重核316冻结源码与交付固定提交一致、ZIP摘要不变。候选目录的三个dist构建产物不在清单中，已核固定提交路径集严格等于316项，未把这些产物夹带进源码bundle。交付目录已写verification.json、交付说明.md及三张明确标注合成验证的界面截图。bete0.0.9可交Windows图形安装测试；Windows原生启动/完整安装与续装仍待验。下段审查“待回交”由本条关闭，不重复测试或制包。

本轮收口候选：保留继承的candidate-r1/r2/r3/r4/final及所有失败日志。无在途HTML/CSS写者，live roster核对为空；接手工作区与candidate-final清单315文件一致。lead补各阶段独立进度条和断线停止动画，并实际复现/修正HTTP请求体读取期间关闭服务仍可启动任务：100-continue握手回归旧代码返回202（预期409）退出1；body await后再次检查closing，最终全回归通过。新快照delivery-candidate，316文件identity a8ca01bb65eb9eee974e8412c5fbac0c44632dfff936390bfd45240eb2bad19c。核心改动由lead执行；已派只读独立审查deleg_d8ecbd2c，待回交，不提前放行。

实际制品：本地无历史提交c9700cb111bb5ebba838d382d32038bfb86b8295，桌面Hermes-Portable-Deliveries/bete0.0.9-win10-c9700cb1/bete0.0.9.zip，172996288字节，SHA256 f1aada32e6785ead321caf9e0ebf0872fe3aaa90b0ac10fb0e3b81920b811eed。最终ZIP CRC、6204成员/6203清单、316源码、6181runtime、5供应商归档、真实bundle检出、HTML/CSS/JS及VBS/BAT入口字节均通过。ZIP提取源码实际执行npm test（721项718过/3跳）、Python打包21过/worker12过3Windows跳/配置4过、validate19组件及TypeScript/Vite build，六命令exit0；源码及ZIP回读未漂移。

真实Chrome+回环HTTP合成安装器检查：冻结源码和最终ZIP中实际服务/页面各通过9项，含未确认不安装、真实回调计数进度、分阶段条、未知总量、刷新不重发、断线未知/停动画、脱敏失败、再次确认续装、390px无横向溢出和关闭自有服务，退出0、cleaned=true。明确是替身安装回调，不是Windows依赖安装。已直接查看浏览器截图，界面深色薄荷绿、左配置右进度，截图标明合成验证。证据唯一位于profile scratch installer-gui-65w9z95e：delivery-candidate-identity.json、delivery-identity.json、final-verification.json、extracted-final-checks、browser-delivery、browser-packed。旧r1全回归失败及r2/r3浏览器失败保留，不算本次通过。Windows VBS/Explorer、完整安装/续装仍待实机，release_ready=false。

用户明确要求简约科技感前端与分部分实时进度，并授权本任务全部相关操作；本次产品范围优先级覆盖此前“先Windows验收再UI”的顺序，但不关闭Windows安装门。保留bete008及G盘旧现场。当前dev/lead基线cc71e98711fa8c11385ea04a14fb1ecc112105b0加既有WIP，307文件已备份到profile scratch installer-gui-65w9z95e/before；未fetch/push。核心本机HTTP/状态投影/真实进度接线由lead亲自实现；仅HTML/CSS展示由deleg_03d76571独立文件范围负责。

范围：零新增依赖的静态安装UI+包内Node本机服务，复用installOnlineExperiment及原监督/恢复门；随机会话令牌、严格Host/Origin、单次确认/防重复、断线未知、禁止运行中关闭服务，不提供未经验证的取消/清锁。八阶段状态、文件实际计数、Git工具进度、无总量不估算百分比。VBS无控制台入口和GUI BAT备用入口，不冒称原生EXE；只监听127.0.0.1，不开放远程监听。新增bete009候选，不支持跨版本恢复。

本批集中验证：冻结源码后node --test tests/installer-gui.test.mjs tests/online-install.test.mjs及npm test；Python打包/worker/config测试；npm run validate/build；显式INSTALLER_GUI_BROWSER_APPROVED=1的真实浏览器+回环HTTP合成安装器交互（生产页面，无真实依赖安装）；固定源码本地制包及最终ZIP字节/供应商/项目bundle/图形资源闭包校验。最多三轮同范围修复复验。只使用已有依赖/Chrome，写profile scratch和新交付目录，不触碰真实实例、不运行模型、不发布、不覆盖旧ZIP。Windows VBS/Explorer启动及真实联网安装仍待实机验收，不能以合成浏览器替代。

## P2-INSTALL-23：Python解析策略与缓存写入修复（开发侧交付完成，Windows待验）

交付收口：deleg_3a6a7bf4限定独立静态审查通过，无确定阻塞；审查未执行测试，不把lead回归计为审查方自测。收到结果后lead再次核对受审307源码与交付源码清单一致、ZIP摘要不变。同目录已写交付说明.md与verification.json，明确新装/同包续装、旧G盘保留及Windows待验。bete0.0.8作为开发侧已验证的安装测试包交付，不宣称已解决旧现场唯一根因或Windows安装已通过；下段“审查待回交”记录由本条关闭。

2026-11-30接续：重核candidate-r1全部307源码与清单、工作区一致，冻结身份ba5cbaca8572013a005f608f7871deec21cdc44326cedd2cda03233e5a52cfd0。保留既有实现及日志，未覆盖其他WIP。本轮用已有Python3.11.15和uv0.11.13对固定内核真实pyproject/uv.lock离线核验：旧UV_NO_CONFIG=1触发移除exclude-newer后的重解析，因空缓存exit1；显式策略lock --check exit0（255 packages），元数据前后不变。证据pinned-lock-final-results.json。它证明固定元数据配置修复，不是Windows/包内uv0.11.19完整安装通过，也不是用户旧失败的直接stderr证据。

本轮实际生成本地无历史交付提交cdbb7259230d6bc0b81818972ef7e8e8b2d4ec3b，未改主工作区HEAD、未push。ZIP：桌面Hermes-Portable-Deliveries/bete0.0.8-win10-cdbb7259/bete0.0.8.zip，172947718字节，SHA256 0a8d9e73fa33dd25834f4a6645f2cc1350a2439ccf1649d87964ac48db1f659d。最终ZIP CRC/6197成员/6196清单文件/307源码/6181runtime/5供应商归档与真实bundle检出全部通过。从最终ZIP提取源码重新执行：Node709项706过/3跳，Python包21过、worker12过/3Windows跳、配置4过，validate19及TypeScript/Vite build均exit0；源码与ZIP复核未漂移。证据均在profile scratch installer-python-repair-iw4kjksl：delivery-identity.json、final-verification.json、extracted-final-checks。独立只读审查deleg_3a6a7bf4已派出，待回交后决定交付；本包仅新装及同包合格失败续装，不修复/覆盖旧G盘现场，Windows真实安装尚待验收，release_ready=false。以下实现阶段的“未测试/未制包”保留为历史，不代表本段当前状态。

当前请求：用户暂不能继续Windows诊断，要求修复Python依赖安装并给可安装文件。沿用前面报备的集中修复/隔离回归/构建/制包范围，最多三轮同范围修复复验，不安装本机新依赖、不调用模型、不修改真实实例、不覆盖旧ZIP、不发布Release。新源码身份冻结后再执行完整矩阵及独立审查。Windows实际依赖安装仍保留待验，不能宣称已修好用户现场。

现场证据：bete007两层退出已确认，python-dependencies/COMMAND_FAILED/1，恢复blocked；用户只读差异记录total=117、shown=30，其中29修改/1新增均为运行时Python Lib/__pycache__，其余未显示。禁止直接豁免所有pyc或修改checkpoint。旧工作区305文件投影已备份于profile scratch installer-python-repair-iw4kjksl/before；接手仅三份文档与007交付不同，没有覆盖其他继承WIP。

已执行缺陷调查：读取固定内核28044757aabd34010bd9f5f3e3f82b0906b46241的pyproject.toml及uv.lock；存在exclude-newer=14 days和逐包例外。已有uv0.11.13在无依赖合成项目离线运行：正常生成锁exit0，UV_NO_CONFIG=1下lock --check退出1（明确 removal of global exclude newer），显式配置退出0。日志synthetic-config-results.json。固定真实元数据的lock --check因本机只有Python3.14.4、内核要求<3.14退出2，未到锁核验，不当作产品缺陷。未安装新解释器或执行实际依赖安装。uv0.11.19上游解释器探测源码使用-I -B；本次禁止写缓存还须覆盖自己的版本探测及继承构建环境。

已写候选：installer-python-config.py把固定源码的三类uv策略精确投影为独立TOML；组装器使用显式UV_CONFIG_FILE、UV_NO_CONFIG=false并保留--locked/--extra all；PYTHONDONTWRITEBYTECODE=1、自己Python调用-I -B、UV_LINK_MODE=copy。worker修正真实uv“lockfile at … needs”分类，并补配置/安装失败类别；恢复拒绝固定原因保留到outcome及外层回执。新增/补充Python配置、worker、生产组装调用和缓存仍受保护回归。候选版本bete0.0.8，不含旧reader；仅新装/同包续装，跨版本恢复未实现。测试、独立审查及最终ZIP核验待执行；新包尚不存在。

## 历史 P2-INSTALL-22：依赖错误诊断与受控续装（bete007实机失败，停止沿用可安装结论）

本批交付收口：deleg_cff38eaf限定静态复审通过，旧识别撤回、安装器依赖闭包、同包续装入口及指南核心流程无已知执行安全阻塞。lead收到结果后再次核对305份受审源码摘要及最终ZIP SHA256一致；侧车verification.json与交付说明.md已更新通过状态，ZIP字节未变。bete0.0.7可作为Windows新装及同包续装验收测试包交付；非正式发布，旧bete006现场保留、不恢复不覆盖，Windows/真实依赖/Clash仍待验收。包内指南.events简写已在外部说明纠正；包内旧进度“当前”字样属于冻结快照历史，外部说明明确本次状态。下方“复审在途”已由本段结论替代。

用户已批准本批完整验证及制包。接续发现同一冻结源码已有checks-1全矩阵exit0日志、本地无历史提交415146344e27d2c1811feaa1f625b69ae172505d和bete0.0.7 ZIP；保留原产物未覆盖。新runner首次因checks-1目录已存在在执行测试前退出1，属防覆盖触发，不记产品测试失败。随后lead实际补做最终ZIP独立核验exit0及提取源码全矩阵（extracted-checks）：Node707项704通过/3跳过/0失败，Python包21通过、worker12通过/3Windows跳过，validate19组件、TypeScript/Vite build均exit0；执行后源码清单无漂移。完整记录在profile scratch installer-bete007-bsabqyya/final-verification.json及extracted-checks/results.json和0至4.log。没有依赖安装、联网下载、模型或Windows实例操作。

实际制品：桌面Hermes-Portable-Deliveries/bete0.0.7-win10-41514634/bete0.0.7.zip，172939602字节，SHA256 ef9152fa2579e4303e906c8be57e4e89e130f5b653629f6b52141673a71d89d4。CRC/完整路径命名空间/6197 ZIP成员与6196清单文件/305源码/6181运行时/5份供应商归档及真实bundle检出全部通过；最终ZIP提取后的测试与构建已实际执行，不只验证仓库源码。交付目录另有verification.json及交付说明.md；后者澄清包内指南简写.events实际为progress.json.events。未改ZIP字节，无真实Release发布；Windows/真实npm和uv/Clash/完整安装与同包续装仍待实机验收。限定静态审查最终回交deleg_cff38eaf在途，尚未给出最终交付放行通知。下方“待批准/未制包”属历史。

交付范围已由用户明确选择：先交付新安装及同包续装，旧bete006现场继续保留。本批候选bete0.0.7撤回旧识别import/CLI选项及bootstrap清单，交付源码不含旧识别模块和专用测试；工作区及接管备份仍保留原文件，不声称修复了旧reader或实现旧恢复。更新新装/RESUME步骤及attempt回执说明，新增撤回入口断言。固定305源码位于profile scratch installer-bete007-bsabqyya/source，身份8c902921a4edbf83ab9f804e9bf02d048b6a2d1e682ec3ac229022a40449265f，source-identity.json记录完整文件。deleg_1c439adc只读交付差异审查已派发。

新集中批次已报总监：npm test/validate/build，Python在线打包helper+caller和worker测试，复用已有依赖及锁定归档，隔离本地Git固定、build-online-package.py制包，最终ZIP完整性/路径/供应商字节/真实bundle检出及提取后安装续装回归，同范围最多三轮修复复验；预计数分钟至数十分钟，可能启动合成回环服务，不安装依赖/联网下载/模型/真实实例/远程发布。确认界面timed_out，未收到批准，新批测试及制包尚未执行，尚无新ZIP。不要把上一候选测试结果转记为本候选通过；等待用户批准该报备批次即可继续，不重复询问已明确的新装交付范围或写者接管。

旧识别审查已回交（deleg_501d1d99）：需返工。lead只读重核当前识别模块与在线入口摘要均与审查candidate-1一致，并确认record的逐级lstat与完整路径open分离；末级O_NOFOLLOW不能绑定已检查的祖先，存在并发替换祖先后的越界读取缺口，路径式readdir也未绑定对象。本次未执行竞态复现，不宣称用户现场遭遇该问题。INSPECT-LEGACY不得交付或用于用户真实目录，已有77项等通过结果不覆盖此功能。修复限定为平台合格的句柄/描述符相对无跟随读取；无法提供的平台应在目标文件打开前拒绝，不扩大为旧恢复执行器。另需明确CLI退出契约：当前recognized-blocked/blocked/cancelled均正常返回且默认exit0，仅表示程序返回，不能当作检查通过或可恢复；需补真实CLI分支与竞态读取计数回归并单独报批。审查确认安全投影、永不授予续装、CLI不落入安装分支及bootstrap闭包无新增漏项，旧记录形状与bete006生成源码相容；Windows/终端/最终归档行为均未验证。生产未改，未新增执行；下段“审查在途”已由本结论替代。

接管与集中验证：用户在发现r3以外源码变化后明确“接管”，已接管保留全部现有文件。新发现的改动是旧bete006只读识别模块installer-legacy-inspect.mjs及测试，以及在线CLI INSPECT-LEGACY分支、builder/bootstrap清单接线；并不是可恢复旧现场的执行器。其返回始终resumeAllowed=false，不补造checkpoint、不运行旧脚本。旧版实际续装仍未实现。

本批实际执行此前报备的三条集中命令（五组Node、worker Python、builder Python），使用现有解释器、profile scratch隔离夹具，无联网/依赖安装/真实模型/Windows现场操作。固定源码460文件，HEAD仍cc71e98711fa8c11385ea04a14fb1ecc112105b0加WIP；快照身份4a260298c6031c8de5b19e157f94c1821a1fd301edd67e4bdad98bc599311f74，路径profile scratch installer-takeover-iy7mh7yu/candidate-1；运行前摘要核对、运行后快照及工作区全清单核对无漂移（本段证据文档编辑在核对之后）。Node77/77通过，worker15项中12通过/3Windows跳过，builder8/8通过，三个命令各自exit0，首轮无失败无需重跑。完整命令、退出码及日志在candidate-1-logs/results.json和0.log/1.log/2.log。测试仅证明隔离夹具及部分本机执行器路径，uv/npm/Git下载是替身，不代表Windows安装或真实依赖产物兼容。

接管新增的installer-legacy-inspect.test.mjs不在此前五组Node测试范围，本次未执行，不能计入77项。新增识别模块/CLI/bootstrap的独立只读审查deleg_501d1d99已派发；恢复模块沿用相同字节r3的三项源码整改静态通过结论。当前状态：新协议集中隔离回归通过；新增旧现场只读识别待独立审查及专项验证；旧现场续装执行器未实现；Windows/U盘和真实依赖验证未完成，无新ZIP/提交/推送/发布。下方“测试待批准/未执行”均为此前记录，由本段实际执行证据替代，不能沿用到本候选。

candidate-r3独立复审deleg_3825ac64已回交：三项整改源码复审通过，未发现新增明确阻塞；实际恢复及npm/Windows行为仍待验证。审查方报告已核对固定manifest全部文件摘要；lead另外只读核对当前恢复模块SHA256为36e63a3f90d4e0eaf05663274346aac58118c219bd0cde5dc4df40b5be06c520，与r3记录一致。此结论仅关闭r2三项源码整改审查，不是测试通过或实盘放行；双方均未执行本批测试。集中测试仍待总监批准，旧bete006兼容仍未实现，无新交付包。下方“复审已派发”为此前记录。

本轮修复已写入（未测试）：目标检查改为完整允许路径树，拒绝固定树外的额外文件/目录；固定快照同时记录空目录，生成目录根不能被普通文件替代。恢复检查补work/tmp、work/profile普通非链接目录，以及empty-npmrc空普通文件检查。生成依赖链接不再全部拒绝：仅允许同一生成树内指向普通文件的链接，或名称与固定web/package.json一致、精确指向内核web目录的workspace链接；不递归跟随链接，拒绝越界、根替换、目录循环和错名workspace链接。该实现是有界文件系统检查，不是对恶意同权限进程的原子隔离，也未证明所有实际npm/uv产物兼容。对应新增回归源码覆盖额外文件/空目录、目录变文件、scratch/profile重定向、npm配置污染、workspace正确/错误链接、越界和循环、同树bin链接；bin符号链接用例在Windows显式跳过，不冒充原生验收。native组装夹具同步创建实际所需的scratch/profile/npmrc。

当前固定候选candidate-r3，458文件身份56fbcd1a74432b95030396ed80d34c5f3137b15f924e12ff01bccaccab1538da；相对r2改动仅恢复模块、两份测试及进度/交接文档。生产核心由lead编写，deleg_3825ac64只读复审已派发，未授权测试。下方集中验证命令范围保持不变，执行候选须替换为candidate-r3并记录实际身份；目前仍待总监批准。没有执行测试/构建/依赖安装，无新ZIP，不修改bete006和用户Windows现场；旧bete006专用兼容恢复仍未实现。以下r2审查为历史阻塞依据，是否关闭由r3复审与适用测试判定，不能沿用旧结论或将源码修复写成验证通过。

独立实现审查deleg_dbe3b20f已回交，结论“需返工”，不是通过。lead只读复核当前installer-recovery.mjs及执行路径：①固定树之外的src/.cache等普通额外文件仍未被完整路径白名单拒绝；②inspectRecovery未复核work/tmp，在线入口仍将其传给执行器mkdtemp，存在链接重定向写入缺口；③生成目录也拒绝全部链接，与workspace安装可能产生的目标内junction存在兼容冲突。前两项源码路径已确认，第三项实际固定依赖产物及Windows复现尚未验证，不能将假安装测试视为其证据。candidate-r2仅改测试回执路径，生产相同，仍受这些阻塞影响；不得交付或用于真实现场恢复。下一修复须明确目标完整允许命名空间、准备目录scratch类型检查及固定依赖合法链接契约，补相应回归后重新冻结身份。拟修复补丁首次因上下文不唯一被工具整体拒绝，无生产文件修改；尚未修复、未运行测试。上文/下文实现描述是意图和部分机制，不代表这些门禁已完整实现。原集中隔离测试申请仍待总监决定，若批准可用于缺陷复现和同范围修复验证，不构成实盘恢复许可。

最新实现：lead新增installer-recovery.mjs并接入在线入口、组装器和联网包builder。候选加入显式INSTALL/RESUME选择；新协议包绑定完整清单摘要、项目提交、内核基线、运行时库存和目标，恢复前重核原材料与目标固定树（含Git元数据），允许限定生成目录但拒绝链接/额外固定文件/个人配置。每次attempt独占创建且只追加，领取新attempt即消耗旧资格；内层assembler二次独占领取，未知退出和缺记录不回退旧资格。仅内外监督均确认且非外层超时/监督异常的依赖或构建失败可发布resumable。恢复重跑依赖/检查/构建，跳过runtime复制和源码获取；payload、就绪发布和已完成实例拒绝恢复。旧bete006缺少协议记录仍明确拒绝，专用兼容恢复尚未实现，不能用新候选覆盖用户E:\hermes。

新增回归源码覆盖有界诊断跨层、append-only资格消耗、并发领取、二次未知失败、不同包/库存/目标变更、链接、旧现场拒绝，以及在线协调器和真实组装函数的合成续装调用。测试中的Git/uv/npm为替身；尚未执行，不代表Windows续装通过。builder包含新增bootstrap模块；对既有回执路径fixture同步调整。固定候选位于profile scratch installer-resume-hq0kiwwl/candidate-r2，458文件身份eff730ee79047c37a6ffa84e64799fcdb86cc46abd7d4c5cb5e49ea10691f5ad（不是Git提交）。candidate-r1身份c5b6b98e26d0cde5300482247549d530fce053da18042859ec23feb56d98f088，仅相差online-install测试的一处回执路径；生产相同。独立只读实现审查deleg_dbe3b20f已派发，已同步r2差异，未授权其执行测试。

待总监决定的集中验证：在candidate-r2/workbench运行 `node --test tests/installer-recovery.test.mjs tests/installer-network.test.mjs tests/experiment-command.test.mjs tests/native-experiment.test.mjs tests/online-install.test.mjs`、`python3 -I -B tests/test_experiment_command_worker.py`、`python3 -I -B tests/test_online_package_build.py`。使用现有解释器，TMPDIR限定profile scratch；会写隔离夹具/日志并运行合成子进程，不联网、不安装依赖、不调用模型、不动真实实例或旧ZIP、不制正式交付包。若批准，本批限定最多三轮同范围修复复验；新增范围再报。独立审查与测试均未关闭前不宣称已修好/可交付。

用户回交bete0.0.6：更换电脑后运行时复制、库存、固定内核获取/检出/身份核对通过；用户判断原复制问题来自原电脑USB口。新失败在python-dependencies，COMMAND_FAILED/exit1，外层最终确认命令树退出；尚未取得具体依赖错误，不能认定代理或依赖兼容性为根因。用户已确认新电脑代理端口正确，要求修复诊断和失败后复用。

本批接手：dev/lead HEAD cc71e98711fa8c11385ea04a14fb1ecc112105b0加继承WIP；只读核对origin/upstream与本地跟踪关系，未fetch/push。原456文件备份与SHA256清单在profile scratch installer-resume-hq0kiwwl/before及identity-before.json；接手时现有交付中可对照的workbench/scripts、tests字节无差异。保留旧ZIP及用户Windows现场，不读取凭据、不安装依赖、不更新真实实例。

已修改诊断生产链：worker以有界重叠窗口扫描整个stderr，保留固定类别而非仅在退出时分析末尾8192字节；增加锁文件、可选依赖组、解析、平台、构建、下载类别，JS执行器与中文报告白名单同步。追加跨块/长日志/优先级/隐私/成功退出不误报回归源码。没有运行测试或构建；编辑工具自动lint不作为验证证据，历史通过数不继承。

此前设计阶段：限定已确认退出的依赖/构建失败，重核安装身份、运行时和源码，独占恢复操作，保留缓存与中断启动屏障；未知退出、payload部分发布、任意已有实例不得放行。旧bete0.0.6没有新的恢复checkpoint，需单独解决兼容现场准入，不能把新版本协议直接套到用户E:\hermes。新协议调用已按顶部进展接通但未验证，当前无替换包，不建议用户重装。

deleg_dc66945d只读设计审查已回交，非实现批准、未测试。lead对照已读实际源码确认：在线入口执行work/project内的固定组装器，旧project并无续装能力，不能用覆盖脚本破坏固定身份；内外两层失败/退出证明不能互相替代；旧failure/result独占创建且吞写失败，直接复用会保留旧尝试记录。实现门：完整包/项目/内核/库存/目标绑定，每次独立attempt，锁内先消耗旧恢复资格后执行，未知退出保留锁；验证将执行的目标副本与额外配置/可执行文件，不只校验原材料；仅依赖和构建失败允许恢复，payload及后续拒绝。旧bete006兼容须独立精确适配，不能伪造checkpoint、以PID消失补历史退出证明或直接运行旧目录脚本。

诊断新增跨层回归源码：六种依赖类别经worker回执→JS执行器必须先有监督退出确认；六种类别均不授予自动代理回退权限，投影不包含原始stderr。首次补丁因定位上下文不唯一被工具拒绝，未修改文件；重读对应段后成功应用。仍未执行测试。

## P2-INSTALL-21：运行时路径兼容与真实Git进度（开发侧收口，待Windows验收）

deleg_6724ff68限定独立静态复审通过；保留非阻塞风险：progress.next写入/替换失败可能使该命令后续进度停更，不改变执行成败或退出证明。替换包bete0.0.6固定源码cd41974df8f12b91bd12436499347c94e996a2be，仅在已验源码上更新版本与说明。最终ZIP独立核验exit0，6196成员/6195清单文件，303源码、6181供应商runtime文件、五原归档及真实Git bundle检出均核对。路径桌面Hermes-Portable-Deliveries/bete0.0.6-win10-cd41974d/bete0.0.6.zip，SHA256=4e8c5dc905d32441eb1b7feab9519cb7dc4770699bd5235db62a3ed2bc02cf0b。Windows/Clash原生显示及安装仍待用户验收；旧包和失败目录未覆盖，不提供未经验证的续装。

用户bete0.0.5实机在runtime-inventory失败，暂停该包继续安装。对锁定PortableGit原始归档只读检查9518成员，旧字符规则唯一拒绝usr/bin/[.exe；归档SHA256为bea006a6cc69673f27b1647e84ab3a68e912fbc175ab6320c5987e012897f311。路径规则增加方括号，保留相对路径/设备名/尾点空格等限制；完整运行时库存检查前移到联网前。Git fetch/checkout显式--progress，worker只投影已知阶段和数值，外层读取独立进度文件，不将进度作为退出或完成证明。普通等待仍明确不是下载百分比。

冻结及证据位于profile scratch installer-progress-uszh6mul，identity.json与source及工作区源文件核对一致。已有集中日志Node58/58、Python worker9通过/3Windows跳过、打包21/21，均exit0。另实际执行本地Git fetch进度采集，得到receiving 100%、102/102和字节/速度，exit0；无联网、无Windows执行。首次本地夹具遗漏生产LC_ALL=C导致无英文进度文件，保留失败现场；仅修夹具环境后成功，生产原已固定C。deleg_6724ff68只读独立复审待回交。尚未制成替换ZIP，旧包不会因源码修复而自动更新；uv/npm无可靠总量时不得伪造百分比。

## P2-INSTALL-20：逐步诊断与 Clash 代理修复（开发侧收口，待Windows验收）

最终修正版冻结为e0d158bd50d1354e787a54f7c886e0461783d486，303源码文件；candidate-r2及logs-r2保存在下述scratch。实际日志：Node684项，681通过/3跳过/0失败；Python打包21通过；worker7通过/3Windows跳过；validate19组件、TypeScript/Vite构建均exit0。ZIP位于桌面Hermes-Portable-Deliveries/bete0.0.5-win10-e0d158bd/bete0.0.5.zip，SHA256=52c60800480cc02cb6118e9a70fbc5d5c960c4dd179ef5a628b5be7aa1a7fa2e。最终制品核验6196成员/6195清单文件、6181供应商runtime文件、五原始归档及包内bundle固定源码检出通过；非Windows执行。

deleg_70f4028a独立只读静态复审指定五生产文件及对应测试，通过、无返工阻塞；未执行测试，未完整重审原生监督器。lead回交后重核303源码及ZIP摘要一致。Windows Job监督退出、实际Clash回退与uv/npm联网仍待用户验收，release_ready=false。安装说明已放交付目录，旧ZIP和失败现场不覆盖；未知退出保留的原始stdout不保证脱敏，禁止整体回传准备目录。以下“待收口”是此前过程记录，由本段最终结果替代。

**独立静态审查返工：** deleg_bb426117指出组装外层累计30分钟会截断正常多步执行、诊断文件建立前的拒绝原因可能丢失。lead据当前源码确认并修复：普通命令30分钟不变，组装显式scope采用2小时总预算；CLI保持失败exit1，同时输出严格白名单小型失败帧，仅在外层监督确认进程树退出后解析，不采信帧作为退出证明。加入虚拟时钟30分钟/2小时边界、真实CLI坏JSON、早期代理/入口范围/进度通道冲突及帧隐私/未知退出测试。首次候选56dde8c1与其ZIP保留但不放行；本轮新冻结、复验及独立复审待收口。

旧 bete0.0.3 用户 Windows source 阶段失败，根因证据不足；旧UPDATE-19的开发测试不代表实机通过。本批保留所有旧材料，细化安装步骤与10秒等待心跳、白名单错误类别/退出码/进程树状态，增加组装前检查的外置诊断及快步骤事件记录。Git固定提交先直连、45秒服务预检、60秒低速保护、网络类失败且命令树退出确认后最多一次显式本机代理回退；不重用失败目录、不清锁、不关TLS、不改全局Git。uv/npm显式代理与有限内部重试独立接线。单命令仍有30分钟总时限，心跳不是进度证据，不承诺任意网络成功。

本轮基线cc71e98711fa8c11385ea04a14fb1ecc112105b0加既有WIP；before/source-r1身份与日志保存在 profile scratch `installer-network-finish-s0c0w2zw`。首轮实际执行：四文件Node51/51；Python worker7通过/3Windows跳过；online builder8/8，退出码均0。包括真实本机Python合成失败子进程，但安装器Git/uv/npm命令为注入夹具，不是Windows/Clash端到端证据。候选版本bete0.0.5，独立静态审查、最终冻结回归与制包验收尚待收口；不更新真实实例或发布，release_ready=false。

## 当前工作：新版本Windows 10部署包，集中验证与制包

### P2-SHELL-UPDATE-19：bete0.0.3新装与shell-v1更新验收

用户明确选择新版本新目录部署、Windows 10／U盘，并批准隔离验证、最多三轮修复复验和本地制包验收。历史代码优先暂停不再适用于此批次；旧盘、真实模型、依赖安装、推送及Release发布仍不在范围。

- 初始冻结：base cc71e98711fa8c11385ea04a14fb1ecc112105b0加WIP，301源码文件，scratch `win10-release-zk89crs8/identity-initial.json`；复用已有node_modules，未安装依赖。
- 初始隔离Node记录为189项、186通过/3失败，失败涉及包内源码bundle获取；随后观察到源码漂移，已保留原快照与日志。用户明确确认其他会话停止并由lead接管；不以mtime推断作者，不将初始结果套到新源码。
- 接管后冻结：复制前、复制后与原目录复查的301文件清单一致，隔离无历史提交 `56c727a3923d38660f872085d5c6eafde6ac2d7d`，identity为 `e49da2c5f8af39087c2f58f2745370820db0bd315348ef3b61e09bce80c5e4f4`，记录 `win10-release-zk89crs8/identity-accepted.json`。安装器强制固定project.bundle、禁止远程项目回退；builder限制无历史干净源码并回核身份。未修改项目分支历史或推送。
- 当前实际执行：相关Node189/189；完整Node668项、665通过/3平台跳过/0失败；Python打包21/21、reader模拟11/11；validate19组件、TypeScript/Vite构建exit0；真实Chrome+回环HTTP合成更新服务10项通过，Chrome正常exit0、cleaned=true。三项Node跳过为legacy CLI/dashboard guard与锁的原生调用检查，不记为Windows通过。
- 保留的验证准备失败：隔离单提交库不含旧迁移fixture历史，首次接管套件147通过/5文件级失败；将MIGRATION_GIT_SOURCE指向原仓库固定历史后通过，未改生产代码。首次制包因依赖symlink被Git视为未跟踪而拒绝；只在隔离库info/exclude排除该依赖链接，源码身份未变。制品验收脚本首次漏传入口guard的home参数，修正脚本后通过；不是生产缺陷修复。
- 已生成并独立核验bete0.0.3联网新装ZIP：172881528字节、6195 ZIP成员/6194清单文件；SHA-256 `270a43595c9f0f7b943a7b51920cf7fc5ded2e0592f346c3daf9230c3b14a43b`。五个原始runtime档案逐一校验，6181 runtime文件与锁定供应商字节一致；从最终ZIP取出bundle实际Git校验/fetch/checkout，301源码与固定身份一致。路径为桌面Hermes-Portable-Deliveries/bete0.0.3-win10-56c727a3；独立静态审查结果见下条。
- 同目录update-bete0.0.4内演练更新已生成，提交 `fd1105082dcc1f291b57ae2d48047ce9da04c4b1`，50载荷文件，SHA-256 `97f7bd9b16125cbe38316041310e7a7bfcf48b7742f824c5057f83dd7b3766df`。与新装源码仅版本清单不同。最终ZIP取出的真实CLI/更新模块与实际构建资产，已通过最终更新JSON的离线导入/确认、确认后回滚、中断恢复、篡改拒绝四项；核验配置/会话/Skills/知识/runtime/kernel合成哨兵字节保留。kernel观察和manager-ready为注入，不是Windows启动或真实模型验证。
- 独立只读审查deleg_336be838已回交：已读范围静态通过、待环境验证，无实质返工阻塞；不涵盖network/service、完整native manager/adapter/control-server和windows-job-host等未读范围。lead回交后重新核对301文件快照及两个最终制品哈希一致。交付目录内Windows10-安装与更新验收.md及verification/independent-review.md已收口，可交用户在新目录安装验收；不宣称Windows已正常可用。新日志与原失败证据保留在scratch/logs并复制到交付verification目录。真实GitHub Release未发布，不宣称线上发布下载闭环已完成。
- release_ready=false；本批不放行bete0.0.1迁移，不把已有reader测试归给未验证的Windows writer。Windows 10新装、页面/CLI/Dashboard实际使用和U盘文件系统验收待用户执行。

## 历史：外壳更新代码优先，执行验证暂停阶段

### P2-SHELL-UPDATE-18：更新入口与迁移调用链代码收口，集中验证待安排

本轮目标限定为已有外壳更新流程的完整接线，不扩展内核更新或P2其他功能。lead已接续完成下表代码；源码准备进入集中验证阶段，**不是可运行交付或release_ready通过**。用户此前“不进行测试”的要求仍有效，本轮没有执行测试、语法检查、构建、浏览器、Windows程序、制包、联网下载或真实安装更新。

| 流程 | 当前实现与本轮收口 | 验证状态 |
|---|---|---|
| 工作台检查/下载 | 既有固定Release服务继续复用；面板展示安装状态、固定失败原因和确认/恢复指引，按安装版本一致性及允许状态控制下载；hook直接回调也执行同一界面准入判断，服务仍最终重核 | 最新源码未运行 |
| 定期检查 | 将既有hook接到显式默认关闭的复选框，仅本页/当前认证身份有效；不自动下载/安装，已有候选时暂停检查，断网退避 | 定时/切换/卸载仍待集中验证 |
| 独立CLI在线/离线 | 在线选项确认下载前重核安装状态，保留独立pin离线导入；补固定中文失败指引与非法菜单拒绝，不回显原始异常 | 新CLI未运行 |
| 安装后的启动接线 | `applyShellBundle`在创建备份和写入程序前，核对新包/保留文件组合中的入口guard与已安装不可替换bootstrap，拒绝“外壳升级后入口校验不匹配”的组合；不将普通外壳包当引导层更新器 | 源码可见缺口已补；不是故障复现或回归通过 |
| bete0.0.1一次性迁移 | 延续MIGRATION-17外置prepare/apply/recover/status；新增保留资产+新载荷联合Windows路径布局校验，准备阶段用恢复解码器回读外置材料/plan/state后才建立首个目标阻塞 | Windows writer、重启与中断恢复仍未验 |
| 交付材料 | 已有固定源码shell/materials/recovery-kit组装入口；材料说明改为“不含writer，需另行验收的外置工具”，不再误称writer源码不存在 | 未执行builder，未生成或发布新制品 |

回归源代码同步：补充引导层不兼容/受控入口失配拒绝、CLI在线暂存而不安装、未确认版本阻止下载、错误字段投影及UI安装门/默认关闭自动检查的断言；更新轻量fixture的入口库存和浏览器fixture的installation接口/GET断言。**只编写断言，没有执行任何用例，不能计入通过数量。** 没有新增依赖、扩大工具权限或触碰用户数据；旧bete0.0.1及旧候选原字节不变。

当前后续门集中为：补齐迁移事务/原生writer故障场景验证材料 → 获准后固定源码统一执行相关回归、结构/类型检查与构建 → 独立审查及Windows独立安装目录迁移/恢复 → 固定新制品与来源核验。不得把“继续完成”自动解释为恢复测试许可，不逐小补丁要求用户重测旧五项。发布/真实旧盘升级仍不在本次范围；源码备份与结果身份保存在profile scratch的 `shell-completion-code-nkoq1rut`，不把Git HEAD当成包含这些未提交改动的版本。

### P2-SHELL-MIGRATION-17：外置迁移与恢复代码链已接入，未执行

用户明确要求先完成外壳更新代码、不再测试。lead保留工作区既有writer初稿与transport扩展，接续完成源码接线；本轮没有运行测试套件、构建、探针、制包、Windows程序或实例更新，没有委派验证。编辑工具返回的自动lint/LSP诊断不作为项目验证证据。此前63项和原生五项仅属于旧范围，不能覆盖本批代码。

实现范围：
- `scripts/shell-migration-cli.mjs`：外置prepare/apply/recover/status入口、严格参数、逐操作交互确认与固定错误类别；写入API与CLI保留显式development-only门，不嵌入旧ZIP或默认启动菜单。
- `scripts/shell-migration-plan.mjs`：复用固定材料解码与旧安装识别，生成白名单旧程序备份/目标哈希，拒绝未知既存目标，保留未替换资产并构建shell-bootstrap与shell-installed库存。支持范围限定旧receipt与新载荷各不超过256项、单文件8MiB，总程序新旧字节96MiB；不复制用户数据或运行时。
- `scripts/shell-migration-transaction.mjs`：先完整保存外置材料/plan/state，再写维护阻塞；同机正常重启后按既有uptime回退规则继续，不把空锁/PID当停机证明。持有原生目标与外置日志会话，逐文件记录归属与写入意图；应用/恢复均调用真实writer传输，而非只有注入回调。恢复从外置旧字节完成，不导入目标程序。发布库存后核对目标结果、关闭载荷句柄，最后移除三个自有控制文件；marker最后删除。目标seal确认后、外置日志排他句柄释放前记录完成。
- `scripts/shell-migration-writer-transport.mjs` 与 `scripts/shell-migration-windows-writer.py`：可信外部Python、有限stdio协议、Windows句柄相对访问、目标祖先/目录固定、排他文件句柄、按同一句柄写入/截断/flush/回读/删除。外置日志使用独立的持久文件+原生排他打开，避免两个协调器并发覆盖状态；该文件不靠PID或人工清锁回收。目标与备份还比较目录句柄祖先身份以拒绝重叠。临时目录句柄与reader根祖先数组分开，不改变reader根定位。
- `scripts/build-shell-migration-recovery-kit.mjs`：外置工具完整模块清单与固定干净Git源码组装入口，含限制说明；代码已写，本轮未执行组装、没有新工具包或新ZIP。
- `scripts/shell-update-cli.mjs`：新增选项8，从固定GitHub来源检查并确认下载；复用现有服务/校验/暂存链，下载后选1安装，不再必须先打开工作台才能获取在线包。该CLI属于bootstrap；既有制品不变，后续须重新冻结材料，不能宣称旧候选已含新选项。

设计边界与剩余门：这是受信本机、非克隆/快照回退、无人并发手工改写的本地NTFS开发候选。旧版缺少停机协议，因此采用“正常退出→准备维护→正常重启→外置迁移”，不实现强杀或自动重启；准备时uptime不足120秒拒绝，重启回退条件不满足不提供强制跳过。外置备份是可信本机恢复状态，不是可下载导入的授权文件。文件创建成功但返回身份尚未落盘时崩溃会保守拒绝自动认领；部分写入只有身份已持久化且进入writing/restoring阶段才允许恢复。空目录与时间戳不作回滚承诺；完成迁移后的任意降级不属于此中断恢复入口。内核/运行时未执行、未升级，其真实兼容性仍待验。材料信任、ABI/文件系统、重启时序、失败/断电、真实旧安装与设备、完整回归和独立审查均未验证；不声称可交付或全部故障可自动恢复。release_ready=false保持。

本批状态为代码链已编写、验证暂停；下一步不自动启动测试。旧只读/Linux维护证据继续保留，不再把下文“没有writer”当当前源码状态，也不将有writer代码误记为Windows维护通过。代码仍为dev/lead未提交覆盖层，未合并、推送、部署或发布。

**代码优先接续：中断收尾与操作提示（未执行验证）。** 源码阅读发现原 releasing 分支会直接跳过任何缺失控制文件，无法区分已执行删除与无记录消失。本次新增有序 `releasedControls`，删除前保存确切意图，删除后保存进度；仅接受已记录释放或对应删除意图的缺失，已释放对象重新出现则拒绝。事务日志升为 `schema=2`，不自动转换此前未验证的schema=1；同时检查阶段/意图/文件身份/完成结果的一致性。重入改变阶段前清除上一轮意图，避免旧意图与新阶段组合持久化；恢复方向一旦进入收尾就不能切回迁移方向。上述为代码行为设计，不是断电/并发运行结论。

CLI与外置工具说明同步接线：status返回 `suggestedActions` 并明确 `external-journal-only / targetVerified=false / restartEvidenceChecked=false`；交互确认前拒绝日志不允许的方向。准备中断、需继续恢复、需迁移收尾、归属不明、日志变化及关闭未确认给出不同中文提示，不鼓励清锁或盲目重试。prepare的独立SHA参数先做严格格式拒绝。工具组装说明包含状态—方向表和日志版本限制；builder仍未运行。接手时已对上一源码检查点逐项比对，无漂移；本轮修改前备份位于profile scratch的 `shell-recovery-code-only-9jj5g9hw/before/`。没有新增测试、构建、语法检查、委派验证或实机动作；后续集中验证须覆盖释放前后中断、缺失/重现控制文件、非法日志、方向限制和中文提示，旧绿测不继承。

### P2-SHELL-MIGRATION-16：旧版只读识别已实现，迁移写入未实现

**63项覆盖批次已收口。** deleg_3f52ff8c对固定五项测试增量静态复审通过，无需返工；lead回交后重核生产、测试及原identity与已审版本一致。63项仍为此前lead执行，本次只归档回执，不重跑、不改生产/测试。并发用例确实在A失败锁存后才执行B.abort；新增覆盖成立，但不涵盖OS实际close失败、任意夹具故障/超时清理或全部元数据。完整边界见maintenance-coverage-5/review-closure.md。下文待回交属于历史；不继续以非阻断覆盖建议扩展返工循环，下一功能边界仍由lead承担可靠停机与Windows维护，尚未开放真实目标写入。

**维护清理剩余覆盖增量：63项通过，新增测试待独立复审。** 本批仅改直接测试，不改已审生产SHA256 `810f504f8c4099eac4c8cf63b82201f3f292924e8495c668134da8588ee39ca7`。新增五项补齐上轮列出的具体空缺：初始化data临时目录与receipt文件close失败、reader stat目录与中间目录close失败、两个同时存在的维护操作隔离。并发用例将A临时关闭卡在显式屏障，B同时check成功，A失败锁存并abort拒绝后B才abort成功；不是只验证先后两个独立运行。按fixture dev/ino与open flags选中故障句柄、断言故障命中、关闭尝试次数、初始化零控制写入及记录保留。

node --check exit0；固定快照五文件63/63、0skip、exit0，Linux/Node v24.15.0，源码前后不变。identity=`143b3de1a854ecbcd4c978e372ea5555143f9a0008b12122f895251142ea6a2b`，证据 `evidence/p2-shell-migration-16/maintenance-coverage-5/`；新增断言直接在不变生产上通过，未制造红测或宣称新生产修复。deleg_3f52ff8c仅审固定测试增量，待回交；原生产静态结论保留，不继承到新测试。故障仍为真实关闭owned Linux句柄后注入拒绝，不证明真实OS close失败资源状态；并发仅同一Node事件循环的独立操作，不是任意多进程排他。本批没有扩展功能或开放Windows维护，不重制ZIP、不安装/联网/模型/真实实例/提交推送；下一功能门仍为可靠停机与Windows维护，再进入writer和外部恢复。

**临时句柄清理证据修复独立静态复审收口。** deleg_903f11ee对固定identity `91cae4f38367a600edef791da31ee7a54fa103933be45c172c40634c7bfcd34f`限定通过，未发现本次修复新增阻断；lead回交后实算当前生产/测试hash同已审版本。58项仍为此前lead执行，复审仅阅读原日志，本次未重跑或修改生产。单操作不可逆close失败锁存、ancestry/reader接入、held全量尝试与重复abort不重试均获静态确认。保留未单独动态覆盖项：初始化临时close失败、reader stat/中间目录close失败、并发多操作隔离；已有顺序独立操作通过不能冒称并发隔离验收。真实OS close失败资源状态、Windows维护/真实停机/writer/恢复均未验收。完整回执见maintenance-close-4/review-closure.md；下文修正版复审待回交为历史，本次修复门关闭，不开放真实迁移。

**路径检查复审阻塞已修复，58项隔离回归通过，修正版复审待回交。** 接续保留已存在的maintenance-path-3实现及55项日志，读取deleg_7e438edf完成记录后确认其结论为需返工：临时祖先句柄close失败没有纳入后续abort的清理证据，可能误报closeConfirmed=true。lead检查同类confined reader临时句柄并一起修复：在单次维护操作内建立不可逆cleanupUnconfirmed锁存，ancestry/reader/held关闭统一接入；仍逐个尝试关闭持有句柄，但历史失败不能被后续成功覆盖，abort拒绝且state=close-unconfirmed、closeConfirmed=false，重复abort不重试，保留阻塞记录。不是新恢复能力。

新增3项分别注册的故障测试，旧生产21项18过3失败、exit1；确切为两项check失败后abort未拒绝，以及abort临时关闭失败后状态仍retained，非导入失败。同一新测试文件配修正版：两条node --check exit0，五文件58/58、0skip、exit0，Linux/Node v24.15.0；附重复调用、保留字节和不同操作之间不串用失败锁存的断言。identity=`91cae4f38367a600edef791da31ee7a54fa103933be45c172c40634c7bfcd34f`，生产SHA256=`810f504f8c4099eac4c8cf63b82201f3f292924e8495c668134da8588ee39ca7`，源码前后不变，证据 `evidence/p2-shell-migration-16/maintenance-close-4/`。deleg_903f11ee仅审固定修正版，尚未独立批准。故障注入先实际关闭自有Linux句柄再抛错，验证保守状态而非真实OS close失败；无新依赖/网络/模型/真实实例或Windows执行。仅修改维护模块和直接测试；不重制ZIP、不提交推送。下文path-3待回交已被上述需返工及新修复取代，55项通过不追认为完整验收。完整停机/Windows维护/writer/外部恢复与断电仍未关闭。

**输入根/祖先路径身份检查增量：实现及隔离验证完成，独立复审待回交。** 固定旧root句柄仍可访问被移走的安装树，不能据此推定原输入路径仍受阻断。lead在maintenance保存每级祖先的parent/name与初始dev/ino；首个控制创建前、锁写入后marker创建前、check/abort中重新逐边无链接打开并核对身份，临时句柄finally关闭；识别变化即拒绝或锁存invalid，保留原控制记录。仅修改维护模块与直接测试，不更改外部接口/依赖/Windows默认拒绝，也不实现writer。

新增3项测试先配旧生产：18项15过3失败、exit1，分别命中根替换后准入仍成功、锁写后祖先替换仍创建marker、根替换后check仍成功；非准备失败。旧版复合循环在首个失败处停止，不声称其中后续ancestor分支也已执行。修正版原断言不变，含root/ancestor分支全部执行；两条node --check exit0，五文件联合55/55、exit0、0skip，实际Linux/Node v24.15.0，源码前后不变。identity=`b2b982bb898aa59b61cd9dc7b3c7906701f14948a8b2f30e8302ad63a97eace9`，base仍cc71e98711fa8c11385ea04a14fb1ecc112105b0。源码/日志/命令在 `evidence/p2-shell-migration-16/maintenance-path-3/`；deleg_7e438edf仅审固定新快照，待回交。只在owned合成目录做真实Linux重命名，不改TMPDIR本身或真实安装，无联网/模型/安装/进程停机。

本增量只证明检查点可达性，不是跨操作原子保证：仍不能防止检查后再改名、瞬时移走后恢复(ABA)或任意同用户持续写者。不可把此结果写成“祖先竞态全部关闭”或持续排他/旧进程已退出。完整安全停机、Windows维护、writer、外部恢复和断电门均保留；不更新原ZIP、旧盘，不提交推送或发布。

**两项指定修复独立静态复审收口。** 接续时现场已有下述修正版与完整执行证据，保留原字节，不重复实现或重跑。deleg_6ae9497b已完成对固定identity `ffc06db70cb59a8385dcad887e2a7b53837cdee6445748dc6b100a37d055a319`的只读复审，结论为两项指定问题可关闭，限定通过、未发现新增确定阻塞；不是完整维护或发布批准。lead再次核验原identity哈希、295项冻结文件，以及工作区生产/测试文件同已测归档字节；解析原日志确认13项10过3失败与修正版52/52、0skip，复审没有代测，此次未新增测试执行。回执见 `evidence/p2-shell-migration-16/maintenance-ownership-2/review-closure.md`。本批两项修复关闭；根/祖先可达性、Windows维护、旧进程退出证明、writer与恢复仍另列待办。下文待复审为历史。

**两项维护阻塞已实现修复并完成隔离验证，待固定版本独立复审。** 用户要求进行修复，lead仅修改维护模块及直接测试。创建方式改为O_CREAT|O_EXCL|O_NOFOLLOW一次创建并取得普通文件描述符，向该描述符写入migration barrier；不再mkdir后重新打开目录，不会认领替换目录写owner.json。固定旧版f44dc1d的mkdir锁遇该文件EEXIST拒绝，真实旧managed/native manager调用链配合计数合成adapter已验证拒绝；现存目录锁原样保留。新阻塞文件不是可释放的旧owner锁，未来恢复必须区别处理；本批不提供恢复。check证据与生命周期分离，checking期间不报已阻断、失败invalid锁存，恢复原标记字节也不允许重核恢复为verified。abort仍保留所有记录，不自动清锁；不把verified观察当持续排他或停机证明。

先用新三项断言配修复前生产执行：13项10过3失败、exit1；确认替换目录实际被写入owner.json，以及缺少invalid/checking证据状态，非准备失败。修正版两条node --check均exit0；五文件联合迁移回归52/52、exit0、0skip，Linux/Node v26.7.0，源码前后无变化。基线仍cc71e98711fa8c11385ea04a14fb1ecc112105b0，冻结identity=`ffc06db70cb59a8385dcad887e2a7b53837cdee6445748dc6b100a37d055a319`，生产SHA256=`8c05150f88caf1c8cfa5512fab9a9d2967efac17f1ca771fffdc7d33807d7d25`，完整命令/失败日志/新旧源码见 `evidence/p2-shell-migration-16/maintenance-ownership-2/`。新增并发用例覆盖check先开始、abort先开始、重复abort共用Promise；创建前外来文件/目录/链接、创建后替换目录及部分写失败均覆盖。最终测试含表示适配与补充断言，不冒称和baseline测试整文件相同。

本批仅owned临时夹具/固定本地Git，无新依赖、联网、真实模型、Windows或真实安装操作。已向deleg_6ae9497b提交固定新快照只读复审，未回交不记独立批准。下方“两项仍暴露”为上一版审查记录，不能覆盖本轮已执行修复证据，也不能用本轮52项推定完整维护已验收：根/祖先重命名可达性、持续排他、旧进程退出、Windows维护、writer、外部恢复及断电仍未关闭。没有修改已交付ZIP、提交推送或开放真实盘迁移。

**维护候选静态回交：需返工。** deleg_a5ee138b实际审查的是旧源码SHA256 `9b91851148f63a487336d6749f0d30352daa422d28c63890c1c65523773ab346`，不是47项已测修正版；lead核对当前与冻结修正版均为 `28106814c5f41710c435ff2a304188b4415ed505117fd7c8094821863b7b1e47`。审查期间向修正版的steer未成功，不能将旧审查算成修正版复审。删除竞态的危险路径已撤回，但另两项经lead核对仍暴露：mkdir→open之间替换普通锁目录会被认领；check拒绝后未失效状态，status仍可能宣称入口阻断。两项尚无动态复现，不把静态推导写为已测失败。现有47项通过仅保留原范围，不能关闭这两项阻塞。详细逐项裁决见 `evidence/p2-shell-migration-16/maintenance-repair-1/review-reconciliation.md`。下一批先处理控制记录创建归属、证据失效状态与并发回归；阻塞关闭前不推进依赖它的迁移写入，不开放真实维护。下文复审待回交仅指修正版尚未获独立批准，旧版审查已收到。

**维护准入候选返工：撤回自动清锁，保留恢复阻塞。** 接续保留工作区已有 `shell-migration-maintenance.mjs` 与测试，不将其冒称本轮从零实现。找回前轮冻结 `a8d15b4ea026e650247ed1d13b5095d2e4d58d8ac59d0cca12eca635f74332ae`：45项39过6失败，六项均因隔离源缺少docs/project_plan.md而ENOENT；旧失败日志已保留。前轮静态审查指出abort最后校验与名称删除之间存在替换窗口，以及句柄close失败仍报告aborted；lead本轮取消该危险删除路径，而不是重复增加一次检查。abort现在只校验/关闭句柄，保留锁和marker，状态retained、recoveryRequired=true；close失败锁存close-unconfirmed，重复调用不重新清理。此为撤回不安全能力，不是安全取消/恢复已完成。

新增/调整断言先配旧实现运行：10项7过3失败、exit1，命中保留策略、实际删除调用3次及close错误状态，不是导入失败。完整新快照联合五文件命令（详见 `evidence/p2-shell-migration-16/maintenance-repair-1/`）47/47、exit0、0skip，实际Linux/Node v26.7.0，源码前后不变；新identity=`255a79a1bd146ea1e946fc259d7ca193bcc739d85910f66703c67e1a0b154da4`，base仍cc71e98711fa8c11385ea04a14fb1ecc112105b0。仅owned合成目录与本地Git，无安装/网络/模型/真实实例；未改已交付原生ZIP。独立修正版复审待回交。候选只在Linux实验调用，旧guard/managed/native manager拒绝得到限定测试；Windows拒绝分支是平台模拟，不是原生维护验证。无公开CLI，无停机证明，无writer。控制记录创建阶段目录项替换、根路径可达性、Windows维护、外部恢复及断电均未关闭；不得据此进入真实迁移写入或令release_ready=true。

**Windows原生隔离五项通过（用户执行回交）：** 2026-11-01收到PowerShell转录附件；转录本身未给执行时间，不以附件文件名推定精确执行时刻。用户对固定ZIP SHA256=`1cf972dac8f758573fe38ecf88ba99cd8f4e908c92ccd08517a1cc3995093ea1`完成校验，Python3.10.9模块加载exit0；`check-shell-migration-native.mjs --approved --python <外部可信Python> --scratch <owned测试父目录>`返回method=MIGRATION-16-native-inspector-1、limited-native-checks-passed、五项完整且无重复、exit0、cleaned=true，canApply/release_ready=false。此前用户提供环境为Node v24.14.0/win32/x64、Python64位、本地NTFS。原始私有转录不入仓库；lead从附件解析实际JSON、退出码，核对本地原ZIP及当前六项源码一致，脱敏回执与转录哈希归档 `evidence/p2-shell-migration-16/native-user-1/`。

此次关闭限定的正常生产读取链路、阻塞标记保留、私密receipt路径拒绝、收据随代码改写仍拒绝、默认Windows入口拒绝五项环境检查。它不再只是Linux mock，但明确是用户执行回交，不是lead远端自测；cleaned=true是runner报告，未独立读取Windows报告原文件或检查目录。成功路径清理获得该限定报告，不推广为异常清理全部通过。先前Python3.11最低门槛过于保守，3.10语法/实际模块加载后，本候选五项已在用户3.10.9环境运行，不要求为此升级解释器，也不推定任意Python版本兼容。没有执行原bete0.0.1安装/完整升级，没有关闭reparse竞态、路径别名、强杀、维护停机、迁移writer或断电恢复；默认Windows实验门及canApply/release_ready=false不变。不重复分派这五项，后续开发侧处理剩余边界与迁移实现。下文尚无Windows执行为历史。

**原生验收工具静态复审收口：** deleg_deaf321a已回交，已读范围内无确定阻塞，限定可交接给获批Windows/本地NTFS隔离环境，不是原生验收或迁移通过。lead重核三个新文件同冻结、持久ZIP哈希仍为`1cf972dac8f758573fe38ecf88ba99cd8f4e908c92ccd08517a1cc3995093ea1`。复审没有重算历史hash、没有执行测试，且预算内未读Python reader与reference内容；不追加底层原生安全/完整清单独立背书。非阻塞限制：独立scratch父目录与完整可信Python安装是操作前提，runner未技术禁止scratch位于真实安装内；不能称恶意并发沙箱。rm失败可能仅保留部分现场，retainedFixture不保证完整；Windows成功删除/异常保留尚无动态证据。已有37项及archive核验仍归属lead，既有ZIP无需因上述说明重建；原生环境门、重解析点/别名/强杀、维护停机/writer/断电恢复未关闭。下文待回交为历史。

**原生隔离验收工具候选：** 新增 `scripts/check-shell-migration-native.mjs`、`scripts/build-shell-migration-native-kit.mjs`、`workbench/tests/shell-migration-native-kit.test.mjs`。工具调用实际inspect→Windows transport→外部Python→WindowsAPI，输入仅为显式批准、可信外部解释器及已有测试父目录；新建owned合成安装，不接受真实安装根目录，失败保留合成现场、不以未知进程状态授权删除。拟执行五项：正常只读链路、锁标记保留、私密收据路径拒绝、改写收据仍拒绝静态代码篡改、默认Windows入口仍拒绝。**这些原生案例尚未执行**，工具不覆盖reparse竞态/路径别名/强杀/停机/writer/断电；成功也保持canApply/release_ready=false。

制包使用固定旧Git提交的80项静态字节、当前6项源码/清单及说明，逐项独立hash匹配；不执行fixture旧入口，不复制真实配置/runtime，不安装或下载。冻结identity=`3060b90a4d154d30469f00eb46ac27636872d14fe70779db1069466a46bfa457`，`migration-native-kit-01ogsb7a/source`；一次合并 `node --test --test-reporter=tap tests/shell-migration-native-kit.test.mjs tests/shell-migration-windows.test.mjs tests/shell-migration-inspect.test.mjs tests/shell-migration-materials.test.mjs` 为37/37、exit0、0跳过，源码不变。新测试只验证实际制包/源字节/固定fixture/篡改拒绝/不覆盖/平台与批准门禁，以及打包CLI在Linux拒绝且不创建fixture；不是Windows成功链路验证。

随后实际builder CLI exit0生成87项载荷；独立 `verify-and-archive.py` 实制ZIP并核验完整文件集/逐项大小SHA/固定reference/80项Git原字节/6项冻结源码，exit0。ZIP 88文件、358340字节，SHA256=`1cf972dac8f758573fe38ecf88ba99cd8f4e908c92ccd08517a1cc3995093ea1`，持久目录 `/home/zgj/桌面/Hermes-Portable-Deliveries/migration-native-test-kit-1cf972da/`，附非升级包说明与校验值。无捆绑Node/Python，需可信外部完整安装，不可使用待迁移盘内runtime。证据 `evidence/p2-shell-migration-16/native-kit-1/`，共享命令记录替换本机source/scratch前缀，原日志本地保留。deleg_deaf321a限定只读复审待回交；制作了可转交的原生检查工具，但没有关闭Windows环境门，更未实现停机/迁移writer/外部恢复，不更新真实盘或发布。

**清理诊断增量复审收口：** deleg_e0ddde51限定静态通过、无新增必需返工；lead重新核对transport与测试两文件同已审冻结，identity=`61a35b9545f8eed9ffb290130b9e797e3cdff7150fdab7b50a2911d2bbf83dd7`。复审确认open失败保留清理未确认及白名单cause，read/stat固定错误投影未见泄露，既有终止/等待/失败锁存逻辑未改，四新增用例调用真实生产连接器而非复制实现。33/33来自lead既有日志，复审未执行；复审仅见旧baseline退出记录、未完整读到两失败详情，该红测结论仍明确归属lead直接执行与查阅。保留语义限制：open失败先abort，即使随后收到close也保守报告MIGRATION_CLOSE_UNCONFIRMED，不代表确定泄漏。未覆盖完整Windows路径校验→Python→inspect，原生ABI/NTFS/别名/维护停机/迁移writer与外部恢复仍阻塞真实迁移。此轮仅记录静态收口，不重跑测试或修改生产，下文复审待回交为历史。

**清理诊断修正接续验证：** 本轮接手时工作区已含transport的固定原因cause/握手失败清理不确定性修正及四项新增测试；保留既有代码，未重复覆盖，不以先前快照的测试结果冒充当前验证。当前冻结identity=`61a35b9545f8eed9ffb290130b9e797e3cdff7150fdab7b50a2911d2bbf83dd7`（scratch `migration-cleanup-followup-5i9720sr/source`）。先在独立小快照把新测试配旧windows-reader-1生产代码：`node --test --test-reporter=tap tests/shell-migration-windows.test.mjs` 14项12过2失败、exit1，确切命中握手失败/真实缺失可执行文件spawn错误类别断言，不是导入失败；该结果为旧缺陷复现，不算通过。随后当前冻结执行 `node --test --test-reporter=tap tests/shell-migration-windows.test.mjs tests/shell-migration-inspect.test.mjs tests/shell-migration-materials.test.mjs`，33/33、exit0、0跳过，源码前后不变。各命令仅一次，实际Linux/Node v26.7.0，未沿用上轮环境版本。

修正使open阶段无法确认清理时返回MIGRATION_CLOSE_UNCONFIRMED，cause仅保留白名单类别；保守判定不等于直接进程仍存活或原生树已退出。新增生产调用回归覆盖握手失败+kill无close、close幂等+kill无close、stdin/stdout错误后迟到有效关闭帧、真实ENOENT spawn失败（owned临时目录、没有子进程PID）。事件故障仍为模拟；真实spawn失败仅Linux，不能推广为Windows子进程/ABI/NTFS验收。Python未改未重跑，默认拒绝、canApply/release_ready=false及无writer不变。证据 `evidence/p2-shell-migration-16/windows-cleanup-2/` 保留旧失败、新通过、精确混合基线和日志哈希；共享日志仅替换本机scratch前缀，原日志本地保留。deleg_e0ddde51已派针对两文件增量的只读复审，待回交；下一依赖门仍是Windows原生证据与维护停机/外部恢复，不放行旧盘。

**Windows候选静态复审回交：** deleg_b7090fb3只读冻结源码/测试，未执行测试或核验微软原生API文档；未确认可直接定性的越界读缺陷，认可默认拒绝/实验启用/只读结果的源码边界，但**不批准Windows工具交付**。lead核对冻结identity及5个当前代码/测试文件完全一致。Python11/Node29仍只是此前lead执行证据，不改记独立动态通过。复审指出：transport第81行open失败会吞掉close异常，无法向调用者区分清理未确认；仅保证检查不成功，不保证全部失败路径释放进程。外部路径判断基于词法root，短名/盘符别名的同位置问题待Windows用例，完整Python安装可信性是前提而非验证结果。尚缺kill后仍无close、流错误后有效关闭帧、真实spawn失败用例；fake CloseHandle失败仅在模拟删除句柄后抛错。下一有界修正应处理清理状态表达和上述模拟故障覆盖，不借此放行原生；实际DLL ABI/文件系统/完整spawn→Python→WindowsAPI→inspect及真实进程退出仍为交付阻塞。本次只记录复审，不改实现、不重跑测试；下文待回交描述为历史。

**2026-10-30 Windows只读候选（实现/隔离验证，原生待验）：** lead新增 `scripts/shell-migration-windows-reader.py`、`scripts/shell-migration-windows-transport.mjs`，并接到检查器显式 `--experimental-windows-reader-python` 选项；默认Windows仍拒绝。外部完整可信Python安装以`-I -B`启动外部host，禁止自动使用旧盘runtime/PATH；仅本地NTFS，UNC/exFAT/目标内工具路径拒绝。Native调用设计为单组件RootDirectory相对FILE_OPEN、OPEN_REPARSE_POINT、只读权限，检查重解析点/文件身份/硬链接/读取前后元数据，持有祖先句柄；stdio具序号、限长、预算、超时、固定错误类别和直接子进程close确认。未提供write/apply；外部工具路径检查不是恶意本机并发替换沙箱，须信任整个解释器安装和工具目录，不仅python.exe。

冻结 `migration-windows-reader-pddolm84/source`，identity SHA256=`dd41de2e245d90f831b17e137d7596274bb6c9b2e7c272b7fe9c124265471289`，项目base仍`cc71e98711fa8c11385ea04a14fb1ecc112105b0`（base不含未提交实现）。在冻结workbench各执行一次：`python3 -I -B tests/test_shell_migration_windows_reader.py` 11/11；`node --test tests/shell-migration-materials.test.mjs tests/shell-migration-inspect.test.mjs tests/shell-migration-windows.test.mjs` 29/29，均exit0/0跳过，源码前后不变，当前5个代码/测试文件与冻结一致。实际Linux、Node26.12.1、Python3.14.9；TMPDIR为profile scratch、旧版本Git对象仅读。证据 `evidence/p2-shell-migration-16/windows-reader-1/`。统计收集器最初用TAP正则解析spec输出失败；保留原测试日志、不重跑，修正统计解析后归档。

新增测试覆盖生产Python reader的模拟父目录替换/根外读取计数、限额/硬链接/变化/清理及stdio，生产Node连接/解码/序号/超时/坏帧/异常退出；Python native调用只检查ctypes参数构造，Node新host为EventEmitter/Writable计数模拟，**不是Windows API、实际子进程或Windows文件系统验证**。跨平台门仍未关闭：原生ABI/完整CLI成功调用、真实NTFS重解析点和目录替换、进程退出与受信工具部署未验；exFAT不支持且不得要求用户格式化。不要向旧盘部署候选或把实验选项当成已批准实盘检查。`canApply=false`、`writerAvailable=false`、`release_ready=false`；旧管理服务停机/旧入口阻断、迁移writer与外部恢复仍待实现。deleg_b7090fb3只读静态复审已派发待回交，不计独立动态通过。下文“Windows实现未开始”为历史，只有实验候选实现前进，原生验收没有前进。

**材料静态复审收口：** deleg_44c47532回交，在可信稳定本地Git材料库、独立pin输入、非真实目标目录的制包范围内无确定阻塞，未发现迁移授权路径；lead重新核对三文件与已测已审快照一致。复审非阻塞项保留：材料未统一入口128KiB上限、路径检查非抗并发替换沙箱、资源限制非严格峰值内存界、部分异常格式/大小边界未覆盖。另只读检查现有材料四项入口大小为22553/2153/3675/5646字节，均在运行时128KiB限制内，因此不因泛化边界差异撤销该固定候选的字节核验；不推广为任意输入均可运行。19项动态证据仍来自lead，复审未执行测试。材料候选仍不是可安装迁移包，writer/维护停机/Windows边界保持未完成。下文“复审进行中”为历史。

**迁移材料封装（已实现/隔离验证，静态复审待回交）：** lead新增 `scripts/shell-migration-materials.mjs`、`scripts/build-shell-migration-materials.mjs` 和6项生产调用回归。将固定旧参考清单、已独立pin的原外壳JSON、从其精确Git提交读取的13项bootstrap绑定成一个材料对象；非生成shell字节逐项对Git核对，入口guard重核，拒绝混版/缺项/重复/私密路径/哈希变化/覆盖已有输出。Git读取禁用replace对象，修改中的checkout不作为可信来源。始终canApply=false、writerAvailable=false；不提供目标安装目录参数，不提供迁移writer。

冻结identity=`3d940c391ebb9f44c0c6c7a00371e9ec1c1d5869b69a6e4da0d23aeb95cb67ae`，`node --test tests/shell-migration-materials.test.mjs tests/shell-migration-inspect.test.mjs` 19/19通过、0跳过、源码未变。随后实际CLI使用PACKAGE-15原JSON和隔离源码提交d604a3a8887aa1410b8ef72208ff298d57cb8ad1生成材料，退出0；独立Python核验嵌入shell原字节、旧参考、13项Git bootstrap及guard通过。候选1874086字节、SHA256=`fbfa6cb4689f833658b17d61f382a62a73367df477009e22833df1d5df29dcd5`，含50项shell和13项bootstrap；桌面交付目录 `migration-materials-candidate-fbfa6cb4/` 已保存禁止安装说明。原bete0.0.1.zip和PACKAGE-15 JSON未改。证据 `evidence/p2-shell-migration-16/materials-1/`。独立静态审查deleg_44c47532进行中。可信材料仍取决于独立发布者渠道，sidecar不是信任源；此候选不是迁移工具，Windows读取/维护停机/外部恢复writer仍未实现，不放行真实盘。

**清理修正复审收口：** deleg_6bbc705a已回交：限定静态范围无确定阻塞，三个新增测试直接命中生产reader。lead重新核对identity及当前reader/inspector/测试三文件，与已测已审快照一致；接受本次清理修正，不扩展为迁移桥通过。动态13/13来自lead执行，复审者未运行测试。残余边界：close拒绝不保证真实fd已释放；清理异常会覆盖原始读异常；祖先句柄随路径深度增长；withFile中途打开失败叠加close失败仅静态覆盖。保留这些限制，不为非阻塞证据补充反复重跑。下一依赖门仍为受控离线维护、Windows安全读取及外部恢复writer，不允许真实迁移。

**句柄清理修正：** 接续读取已完成的deleg_6ac7acb0记录，确认其静态认可目录替换修正但指出close异常后漏清理。lead已保存修改前四文件快照，root祖先句柄改为全部登记持有，根打开失败、后代读取finally及reader.close统一逐一尝试清理，最后仅抛MIGRATION_CLOSE_FAILED；单个失败不阻断其他句柄的close。修正版identity=`c4aaae96dadb62f02db29d3040e18f638b3f556b83bdbf1fd065ff8918338b79`，隔离13/13通过、0跳过、源码前后不变，证据 `evidence/p2-shell-migration-16/inspect-3/`。三个新增测试调用实际reader，close故障在真实关闭之后注入，证明错误上报及剩余清理尝试，不声称OS实际拒绝关闭时所有句柄必然释放。独立只读复审deleg_6bbc705a已派发，待回交；未改Windows拒绝、canApply=false、无writer边界，也未重新运行先前已通过的外壳包/浏览器测试。下文deleg_6ac7acb0“进行中”为历史状态。

**读取竞态修正：** 独立静态审查deleg_7eed23fe指出旧noLinks/lstat/open分离存在父目录替换窗口；先前7项不能证明根外零读取，撤回该边界的覆盖结论。lead新增Linux专用shell-migration-reader.mjs，从根目录逐层O_DIRECTORY/O_NOFOLLOW打开目录，通过自有/proc/self/fd句柄读取后代，检查器不再对目标使用原路径read。不支持的平台（含Windows）在目标打开前报MIGRATION_CONFINED_READER_UNAVAILABLE，无不安全fallback；导出检查函数也只抛固定原因码。修正版隔离10/10通过、0跳过，identity=`2efb9cbea781c85c462af33170adbbfefe14761a48c1e53bf642683e387ff6d7`，证据 `evidence/p2-shell-migration-16/inspect-2/`。新增真实fs.open边界目录替换（打开前/后）均确认注入，根外合成文件open/read为0；模拟win32只验证拒绝分支，不是Windows执行。独立复审deleg_6ac7acb0进行中。仍非Windows可用检查工具，更非迁移writer。

总监要求继续下一阶段，优先保数据迁移，不要求格式化或重装。核对旧固定f44dc1d源码：bete0.0.1无shellProtocol；旧launch-managed在管理服务空闲时不持有新协议session锁，故“无实例锁”绝非“服务已退出”。不得直接套用shell-v1事务覆盖bootstrap，不能从PID不存在/收据内容推导停机安全。

新增lead核心 `scripts/shell-migration-inspect.mjs`，只有外部工具 `--inspect <绝对目标根目录>`，没有apply入口。参考清单 `manifests/shell-migration-bete001.json` 从旧固定提交80项实际静态文件生成并在检查器固定SHA256；逐项检查安装收据、旧静态字节/逻辑LF、资产收据一致性、runtime记录、已知中断/锁标记及链接/硬链接拒绝。禁止receipt路径访问data、凭据或任意文件，不导入目标代码、不执行目标runtime、不写目标。资产收据不是签名，运行时/内核真实性和停机未证实；成功只返回identity-observed、始终canApply=false。

隔离测试7/7通过，0跳过，源码前后未变；identity=`8525c385a3072d441689189f4f85b778a79310fabf29e0dafd5baae3c81c2932`，证据 `evidence/p2-shell-migration-16/inspect-1/`。覆盖无写入/不泄露、改写收据仍拒绝篡改静态代码、私密/越界路径、现有锁不回收、符号链接、缺项/坏JSON和CLI拒绝apply。测试旧静态字节从本地f44dc1d Git对象读取，安装/资产/runtime记录为合成材料，非真实U盘。独立只读审查deleg_7eed23fe进行中，未宣称独立通过。

尚未完成：受控离线维护边界（阻止旧入口/已加载旧管理服务并发）、固定可信迁移包、bootstrap与shell清单原子发布/断点恢复及外部独立恢复工具、Windows实机验证。检查器不是迁移桥，不放行真实写盘；上一阶段bete0.0.2 JSON与旧包字节均未改。

### P2-SHELL-PACKAGE-15：完整清单回归与本地制品验证完成，未发布

总监授权本阶段全部操作、不再逐项确认；仅用于本阶段开发、隔离验证、制品准备与记录，不外推真实实例/U盘更新或正式发布。首轮45项44通过/1失败为新增测试向confirmShellUpdate误传版本字符串；接口实际要求事务/状态摘要/版本完整身份，修正测试后45/45通过，无跳过，生产校验未改。首轮日志保留。

已测快照identity=`6965b656cd65e67c9961d9c641552dcc5e3726fae3a05e02d44233d250a5c3d7`。为不改写项目工作分支，将该快照固定为**隔离本地仓库**提交 `d604a3a8887aa1410b8ef72208ff298d57cb8ad1`（不是origin已发布源码）。初次制包前置检查发现依赖symlink未被目录式exclude匹配，builder尚未启动；仅修正隔离仓库本地exclude后实际CLI制包一次，TypeScript/Vite及制包退出0、源码干净不变。独立Python核验50文件、逐项SHA/大小/源字节、清单完整性、相对模块依赖及前端资源引用通过。

实际产物 `hermes-shell-bete0.0.2.json`，1315697字节，SHA256=`c2004b68f889f9453dfbbc7b5ec80d3eef807beb33eef397598e125cb63458e2`。同一原字节又通过真实离线读取/应用、确认、显式回滚、中断恢复及完整旧清单/哨兵保持检查。接收端为合成协议1旧版本bete0.0.0，内核身份与control-ready观察为合成；不是bete0.0.1升级、真实内核启动或Windows/U盘验收。临时安装目录已清理。

本地审查候选保存到桌面交付目录 `bete0.0.2-shell-candidate-c2004b68/`，含JSON、校验和、来源记录、限制说明及已验证isolated-source.bundle，以免scratch回收丢失来源。证据 `evidence/p2-shell-package-15/`。已交付bete0.0.1不支持shell-v1，**禁止将本候选直接装到旧盘**；在线Release来源/标签核验、兼容的协议1实装基线/旧版迁移桥和Windows实机尚待。项目工作分支HEAD仍为cc71e987；新测试/记录尚未提交推送，未合入正式分支、未发布。下文“待批准/未执行”均保留为历史申请。

**完整清单制包调用链（新增测试，待批准执行）：** 新增 `workbench/tests/shell-update-package.test.mjs`，读取实际packageFiles允许清单与不可替换bootstrap源码，调用真实createShellBundle → loadOfflineUpdate → applyShellBundle，补4项：全清单逐字节应用/启动登记确认、显式回滚全量旧状态、写入新资产后中断再恢复、离线固定哈希拒绝变更字节。校验bootstrap/data/runtime/vendor合成哨兵不变；不读取任何真实用户资料。版本bete0.0.2→bete0.0.3、前端资产、项目commit及内核观察为明确合成夹具，不是实际bete0.0.3发布，不是bete0.0.1升级桥，也不是CLI干净提交制包或原生启动证据。生产代码未改，未执行。冻结 `shell-package-chain-_42k8vte/source`，identity=`37888baf518a3a3e3b617e511b6171248e454ccb0d97d4607da165715278978d`；申请一次 `node --test tests/shell-update-package.test.mjs tests/shell-update-service.test.mjs tests/shell-update.test.mjs`（cwd为冻结workbench，TMPDIR为profile scratch），仅临时文件/合成进程与依赖接缝，无网络/安装/模型/真实U盘。失败停批。CLI实际更新制品仍需另行固定干净源码并制备核验，不使用HEAD冒充WIP源码身份。

**最新验证状态（2026-10-29）：** 浏览器v3获批单次执行通过，methodVersion=3、10项检查完成、退出0；冻结identity=`7803e2e30d61a32d782cfab83704b73a872d002247625594e3a218d8b1e888b6`，源码前后不变。Chrome正常退出0/无signal、cleaned=true。已覆盖实际编译页面、认证门禁/撤销、更新检查、暂存非安装提示、无版本、错误隐私投影和旧协议404；错误JSON是单独计数的一次回环请求验证，不是原浏览器响应正文。shellUpdates仍为合成adapter，未访问GitHub、执行安装或模型。证据 `evidence/p2-shell-recovery-14/browser-v3/`。此前Node130/Python20/validate19/构建为attempt-2的历史结果，本轮不重跑；下文“浏览器未验/失败”是保留历史，不再表示本轮状态。真实更新包、跨版本链路及Windows/U盘验收仍待，未提交推送发布。

总监已明确其他会话停止修改、由lead独占接管。实际基线 `cc71e98711fa8c11385ea04a14fb1ecc112105b0`；完整继承WIP先保存到profile scratch，接管identity SHA256 `54a47345b7cff2e0e3fe5609b97f8bed1b76185d1c9f408a1ee19950af5593fb`。保留已有网络/事务/服务/CLI/页面/首次安装接线与测试，不另写替代系统。继承源码声明下一测试基线bete0.0.2；不替换或重命名已交付bete0.0.1.zip，也未分配GitHub Release。

lead已亲自修正：响应体停滞时取消必须结算；session锁release幂等；已安装状态严格校验源码SHA、必需文件及父目录别名；恢复journal与前后状态逐项绑定，缺失/截断/错误哈希不得清除阻塞；人工确认后再次核对发布来源与缓存；未知声明协议不得降级启动。补充真实service/network/staging/apply调用链的合成边界回归，以及journal拒绝/会话锁回归。所有新增断言均尚未执行。

独立静态审查 `deleg_39f81cfd` 分别检查继承快照的核心生命周期和网络/页面/交付接线；不得将其结论当作修改后版本或实测结果。当前未运行测试、构建、安装或更新真实实例。待消化审查并补齐接口后冻结统一批次，按lead门禁向总监申请一次集中验证，不沿用旧制包批准。

续接只读核对发现工作区已含不可替换 `shell-update-start.mjs`、入口租约传递、marker绑定journal摘要和原子发布、相对assets支持以及制包前重建。已保留这些实现，不按压缩摘要中较早的失败patch重复覆盖。再次保存当前受控源码至profile scratch的 `shell-update-resume-2_8_mkki/source`，identity=`1c092a676d3ca9c7f370f97c7927973318b81f850c093d46a198863f83f1a707`；这仅是编辑前保存，不是验证证据。

本次继续实现：不可替换入口在加载可替换模块前核对完整已安装文件哈希；恢复时核对本次未替换但仍保留的旧文件，损坏不能宣称恢复完成；离线导入同一JSON更新包，通过用户从独立核实发布者渠道取得的SHA-256固定字节，不自动信任同包sidecar，确认后重新读取并复核，复用在线安装的锁/白名单/事务。补充实际入口锁先于加载、导入失败释放、legacy共享实例锁、启动前拒绝损坏资产、恢复保留文件、离线来源拒绝与真实apply回归。结构性journal测试重算合成marker摘要，避免所有用例都只命中最前面的摘要检查。制包类型检查与现有npm build的 `--noEmit` 一致。首次安装说明、页面离线提示同步到bete0.0.2开发状态；所有断言未执行。

独立静态复审 `deleg_73e040bf` 检查冻结identity=`681f7e12e60af2e83730fe7387026c397cb23105909b78e8ba2d138e5e810f5e`，确认Web PowerShell分支仍直调可替换legacy模块，缺少租约而确定拒绝协议1启动。lead对照实际caller确认后修正 `start-web-workbench.ps1`：先走不可替换bootstrap；缺失bootstrap但版本声明协议时，拒绝旧路径降级。同样补齐P2 PowerShell入口的缺失bootstrap门禁。只读计算入口逻辑LF哈希发现guard清单仍含旧launch/legacy身份，已随本次Web入口改动同步三个精确哈希；这是安装一致性登记，不是签名或运行验证。

按复审指出的覆盖缺口，`missing-old-file`改为删除非必需的retained文件，避免先被必需index校验截断；新增真实native-entry-manager采用bootstrap锁租约、确认退出后释放、启动未知保锁及错误租约拒绝的合成断言。PowerShell新增断言仅检查源码调用顺序，不冒充Windows执行。复审只覆盖修改前冻结；本次修正和补测仍未独立复审、未执行，真实CLI交互/完整launcher租约链仍待。初次联合patch因上下文不唯一失败且没有写入，重读后已成功应用；没有因此运行任何测试。

### P2-SHELL-RECOVERY-14：重启后保守恢复与启动确认，源码待审待测

**浏览器v2单次重验：** 总监要求继续下一步后，lead仅给browser runner补充启动阶段时间点、固定错误码、Chrome关闭状态与本地有界stderr（最多32768字符，原文不进入公开JSON），方法版本升为2，未改生产源码或增加重试。冻结identity=`d5b94899f34e425b06c0a877e4bab79e83ba3b2806bbcb465a9197c58d7c6637`；一次浏览器命令退出1，源码前后不变。此次Chrome建页/连接/加载实际App成功，正常退出code0、signal=null，cleaned=true。已完成编译、未认证禁用、真实HTTP检查、下载暂存提示和无可用版本这5项检查；随后在private-failure阶段遇到CDP_REJECTED，后续身份撤销/旧实例等未完成，立即停批。已观察check接口409，阶段含Network.getResponseBody，但未保留具体协议拒绝原因，不能断言页面泄密或生产更新失败。无GitHub/安装/模型请求。证据 `evidence/p2-shell-recovery-14/browser-v2/`；本次缩小故障范围，但不能追认上次chrome阶段失败根因，也不是整套浏览器通过。

**Chrome专项诊断：** 总监要求检测启动后，2026-10-29仅执行一次隔离空白页诊断，复用已测冻结的CDP驱动和相同启动参数，保留有界stderr。实测Browser.getVersion返回Chrome/151.0.7922.173，CDP连接及about:blank求值成功；本次未复现无法启动。stderr存在DBus连接报错，但这些报错没有阻止本次CDP/空白页检查，不能据此认定此前浏览器失败根因。正常关闭未获确认，驱动最终对本次自有Chrome使用SIGKILL，不能将退出码0/cleaned=true解释为正常退出；随后只读检查未见携带本次profile/temp路径的Chrome进程且两目录已删除。没有读取个人浏览器资料、访问外部页面或重跑更新业务浏览器测试。诊断证据 `evidence/p2-shell-recovery-14/chrome-start-1/`；此前runner失败原因和浏览器业务验收仍待，不重复已通过Node/Python/构建。

**修正版获批执行覆盖：** 2026-10-29在冻结identity `2049257deb248344112e0e5239d94e8f9ed0c3c765b99759ce1a5540bb4fd91e` 上，原第2–6项各一次。Node130/130（0失败/取消/跳过）、Python20/20、validate19组件、tsc/Vite构建通过，均退出0；前次Settings导入映射失败与新增异步关闭保锁断言已取得本次通过证据。浏览器脚本退出1，停在chrome准备阶段，仅新前端编译完成，更新status/check/stage调用均0；不能说浏览器业务验证通过。脚本报告cleaned=true、服务close一次，无模型/GitHub/安装执行。原runner丢弃Chrome stderr，原因尚未确认，不推定为产品缺陷或某一历史环境故障。严格停批，无自动重跑或额外浏览器诊断启动。源码前后哈希一致；精确命令/退出码、脱敏日志、构建资产及源码身份归档 `evidence/p2-shell-recovery-14/attempt-2/`，保留attempt-1失败历史。此段覆盖下文“尚未执行/未修复”的历史状态；浏览器、真实制品与Windows/U盘门禁仍未关闭。

**停批后修正：** 总监要求继续修复开发后，lead补齐 `merge-handoff.test.mjs` 的ShellUpdatePanel文案导入映射；保留全部未认证禁用/非伪成功断言，增加外壳真实入口文案与未下载状态断言。转译测试装载器对未映射的相对静态导入/重导出提前报出文件和specifier，避免再次用嵌套data URL输出整份转译源码，并新增拒绝用例。另补实际bootstrap→launcher的有界close屏障回归，在关闭pending时直接检查入口锁仍被持有，释放屏障后才可重新获取锁；仍为合成监听/浏览器，非Windows实机。仅修改这两份测试，生产源码不变，未修改原失败冻结或日志，未执行任何重跑。下一次统一验证范围为原第2–6项各一次，不重复第1项语法检查；需另行批准，不把开发指令作为自动重跑授权。

**集中验证执行覆盖：2026-10-29总监批准后，在冻结identity `40318c17d3c2678a10f523a2636d659754dbf59297ba8dfcc79fba4561ff2910` 上执行第1/2项各一次。** builder语法检查退出0；Node定向128项中127通过、1失败、0取消/跳过，退出1，立即停批。失败为 `merge-handoff.test.mjs` 的未连接Settings静态渲染：测试data-URL转译器给ShellUpdatePanel遗漏 `../data/mockData` 导入映射，实际报 `ERR_UNSUPPORTED_RESOLVE_REQUEST`，尚未到达页面断言。这是已观察的测试装载失败，不是更新事务失败或页面业务通过。只读定位完成，未修改修复、未重跑；Python、validate、build、browser四项未执行。源码执行前后哈希一致；本次没有Windows查询/重启、GitHub请求、真实模型、真实U盘操作或发布。原始日志保留scratch，脱敏日志、精确命令/退出码及源码清单归档 `evidence/p2-shell-recovery-14/attempt-1/`。本段覆盖以下历史“尚未执行”表述；整批未通过，修正和后续执行另报批准。

总监“开始吧”后继续本批开发，未将其视为尚未列明命令的测试许可。编辑前再次保存完整受控快照 `shell-recovery-before-_amoyudy/source`，identity=`3fa2dc5bf1c4a6e8b8cd62bda559370f9696d0b86c33895971352c93b21adbee`。未运行项目模块、测试、构建、实例或模型。

- 残锁记录改为绑定根路径、锁作用域、随机nonce和本机观察值；Windows通过只读 `reg.exe query` 取得MachineGuid，与主机名组合后仅保存哈希，同时记录 `os.uptime()`。不写注册表、不保存原始标识、不上传。普通native实例锁在协议1根下也转到同一不可替换锁实现，旧根保持原格式。
- 新增显式CLI选项5：仅在同一Windows安装、同一路径且当前系统运行时长比锁记录低超过60秒时，隔离旧锁到确定性、非空、永不自动删除的同级审计目录。先验证全部锁，再逐项重核身份；不以PID/墙上时钟/人工确认替代证据，不强杀进程。此为**保守子集**：旧格式、owner未写完的锁、跨机/路径变化、运行时长条件不足、克隆/虚拟机快照回退及网络共享不在自动恢复范围，仍需人工审查，不能宣称任意崩溃恢复已闭合。仅隔离残锁，不代替选项2的文件恢复。
- 新增持久启动状态：`awaiting-start` → 真实管理监听建立后 `control-ready` → 正常停止后用户显式确认 `confirmed`；回滚记录 `restored`。服务启动不冒充页面或模型成功。未确认前阻止下一次更新，保留回滚对象；CLI选项6确认，选项7查看状态。确认绑定精确事务和installed-state哈希，迟到确认不能跨代。真实launcher登记失败后须先关闭已建服务，关闭失败保留锁。
- 补齐batch入口分支：存在新bootstrap时优先使用，发行基线缺bootstrap时拒绝直接Python回退；保留无版本清单的旧P0/P2路径。入口清单同步逻辑LF哈希，launch.bat保持CRLF。
- 新写回归包括：同机uptime回退/跨机与无证据拒绝、旧锁记录保留、未知第二锁时零隔离、新锁竞态、未确认禁止叠加更新、错误租约拒绝、确认与回滚状态；实际交互CLI函数在合成终端确认期间修改离线文件须拒绝apply。测试使用合成host/内核和自有临时文件，不是Windows或真实重启证据；原helper两次读取用例已改名，避免混称CLI确认覆盖。首装fixture跟随完整BOOTSTRAP_PATHS，避免漏掉新增start/host模块。

实现依据只读查阅Microsoft GetTickCount64说明及libuv v1.51.0 `src/win/util.c` 的 `uv_uptime`（调用GetTickCount64）；未执行Windows采样，尚须核对包内固定Node及实际重启行为。网页提取工具不可用后改用公开源码读取，没有安装或修改工具配置。

独立复审 `deleg_be5252c9` 已回交：核心在声明支持范围的合作入口下未发现确定互斥/恢复误放行缺陷，非执行通过；交付审查发现首装回读硬编码清单遗漏host及UI测试把常驻离线说明误当staged提示。lead已修：独立installer清单加入host并导出只读契约供与BOOTSTRAP_PATHS逐项比较，保持首装ZIP不依赖尚未获取的项目模块；补损坏host实际caller回归。UI改为断言staged专属note区域出现/消失，不删除身份隔离断言；文案与readonly Props对齐既有结构检查规范，测试加载真实文案。

补齐审查提出的执行证据缺口的测试源码：在两恢复者都通过最终重核后，用有界屏障控制真实rename交错，新锁出现后第二次rename须失败且隔离旧记录原字节保留；实际bootstrap→实际launch函数调用链覆盖登记失败、close成功释放／close失败保锁、正常停止后显式确认。为此加入仅本地函数参数的依赖注入，不从HTTP接收这些参数；默认生产依赖不变。launcher回归的监听/浏览器/系统前置为替身，不冒充真实HTTP监听或Windows，测试尚未执行。修正后的快照及统一验证批次见HANDOFF；新增生产测试接缝与文案增量仍需静态复审。

修正后增量静态复审 `deleg_a5a414b9` 已回交：限定生产修正未发现新增确定阻塞，但发现默认测试中的两处旧夹具未适配租约释放。lead核对后仅改测试：`lifecycle-boundaries.test.mjs` 的生产shutdown提取器注入shellSession并计数，断言control关闭失败不释放、重试成功后依次释放租约/关闭输入；`launcher-zh.test.mjs` 的旧连续字符串断言适配正确的关闭顺序，没有删除生产释放调用。两文件加入HANDOFF统一定向批次，避免定向绿灯遗漏默认回归。生产源码保持复审字节不变，新测试增量未经执行/独立复审。bootstrap→launcher合成测试证明范围仍不包含真实监听，也未以暂停close直接证明全部异步释放时序。

剩余门禁：冻结后的集中回归/类型/构建/浏览器验证、实际更新制品和跨版本全链路、Windows重启/文件占用/断电与真实首装验收。目录项持久化、缺损owner锁恢复仍是明确限制，原子替换不是Windows断电保证；克隆/快照/网络共享只是不支持的适用前提，并没有自动检测排除这些环境。持久安装确认状态目前由CLI选项7显示，Web仅检查/下载状态。当前没有新的可安装交付，旧U盘及bete0.0.1.zip未操作；release_ready=false。

## 当前交付请求：bete0.0.1制包与独立核验完成，Windows仍待验

总监批准后，修正版核验器对原ZIP实际执行一次，退出0；没有重建或修改包。6194个ZIP文件（含清单）、6193个载荷文件，CRC、路径/类型/大小写、精确清单/逐文件大小与哈希、版本/源码原字节、bootstrap相对导入闭包、CRLF启动器、私密文件策略、五份锁定供应商材料逐字节投影与精确空npm配置省略全部通过。官方Python缓存同样按原归档字节校验，没有放宽多余文件/变化字节拒绝。

持久交付：桌面 `Hermes-Portable-Deliveries/bete0.0.1/bete0.0.1.zip`，172067660字节，SHA256 `6dc89e319fb74a7ccad806d11e5889a80982a791b9a43d8bbbec570b895245c5`；复制后已回读哈希一致。同目录有校验文件、verification.json和交付状态说明。源码仍为 `f44dc1d271527eda8c53aa5dbee30444b0cde1e0`。证据 `evidence/p2-bete001/package-verified/`；初次核验失败记录保留，不覆写。本段覆盖下方失败停批/待重跑历史状态。

这是首次联网安装候选，不是旧实例更新包；Windows监督器/真实安装与交互仍未验，暂不要运行Install-Online.bat。外壳更新器未实现（updateCapability=unavailable），release_ready=false；未创建GitHub Release、未更新真实实例或旧U盘。

源码提交 `f44dc1d271527eda8c53aa5dbee30444b0cde1e0` 已推送origin/dev/lead并远端回读一致。干净独立worktree的真实builder执行退出0，生成 `bete0.0.1.zip`，SHA256 `6dc89e319fb74a7ccad806d11e5889a80982a791b9a43d8bbbec570b895245c5`。但独立ZIP核验退出1：核验脚本一律拒绝__pycache__/pyc，首个拒绝项是runtime/python/Lib/__pycache__/__future__.cpython-311.pyc。后续只读核对确认Python原归档仍匹配锁定size/hash，首个拒绝项与原归档原字节一致；不能把官方预置缓存误判成bootstrap运行污染。

已按失败停批约定停止，无重跑、无改包。日志/退出码/源码及核验脚本身份见 `evidence/p2-bete001/package-attempt/`。修正版独立核验脚本已写好但未执行：仅允许runtime/python下的官方缓存经过后续完整vendor逐字节投影校验，bootstrap缓存仍拒绝；精确清单仍拒绝多余文件。此前未执行到的完整清单/供应商等检查不得记通过。包仅已生成，不是已验证交付或Windows可用包。

追加待批准范围：同一固定ZIP、不重建、不改生产源码，执行一次 `python3 -B <原制包目录>/verify_archive_v2.py`，使用新的extracted-v2目录，保存独立日志及退出码；通过才复制到桌面持久交付目录。仍不联网安装、不运行Windows程序/模型、不更新真实实例或发布Release。若再次失败继续停批。

总监已批准集中验证与制包批次。修正版冻结上三条命令各一次实际完成：Node语法检查退出0，六文件Node回归53/53、Python helper/caller20/20，均无失败或跳过、退出0，源码前后身份不变。证据见 `evidence/p2-bete001/results.json` 与对应日志；此段覆盖以下本批“待批准/未执行回归”历史状态。仅Linux隔离、合成命令/归档，不是Windows或真实依赖安装。下一步为同批已批准的固定干净提交、dev/lead同步、真实制包及独立ZIP核验；包尚未生成，不宣称完成。

修正增量独立复审 `deleg_73dd8532` 结论：静态通过，无本轮增量返工阻塞。lead已核对复审涉及八文件的工作区字节与修正版冻结identity一致。复审确认旧P2必选项/恢复契约不扩大，首次安装版本由tracked manifests复制，schema严格类型及针对性断言成立。仅源码审查，不是运行通过：新增回归、制包及Windows验收均未执行，继续等待总监对已列集中批次的批准，不自动推进测试或发布。

独立静态审查 `deleg_2561d6cb` 指出共享packageFiles扩展会使历史P2包/恢复清单缺少新版本文件而被拒绝，也可能在旧内核上覆盖首次安装版本身份。lead核对调用方后已移除该扩展；package-policy、build-p2-package、install-p2-package三份文件与基线原字节一致。首次安装继续通过真实tracked manifests复制版本文件；补正native-experiment的ls-files替身并增加落盘逐字节断言，P2包测试显式保证该身份文件不进入增量包。同时统一Python schema数值1校验，拒绝true，并补边界断言。修正版冻结identity `1fdf474a99ca384eeec0aad18c554f6e4e139ff25bd30f2fc6d579c10ec77788`；尚未运行回归或制包，不以修正代码等同已验关闭。

总监确认推荐分发方式，明确不需要获取旧U盘安装包，直接生成新安装包，名称严格为 `bete0.0.1`。此要求覆盖下方旧盘识别前置和分发待选描述；不格式化、不访问旧盘，不把桥接迁移作为本批阻塞。

实际接手HEAD仍为 `352f279c9d52ead08cfec7f0486976ad8124b946`。工作区已有版本清单、builder命名、installer版本与源码/落盘一致性校验、package-policy版本文件传递及对应Python/Node测试增量；本轮保留并核对，不把既有19项通过继承到变更后源码。版本为测试渠道，updateCapability仍unavailable，外壳升级实现未完成。新包不能冒充支持在线升级或Windows已验。

本批验收目标：固定源码提交；版本在发布清单、ZIP根目录/文件名、包清单和安装回执中一致；来源/落盘版本不一致须失败；复用既有锁定材料生成新ZIP并核验精确清单、源码字节、CRC和哈希。首次联网流程仍需固定源码可从origin获取，开发分支同步不等于发布Release。先独立静态审查，再由总监决定新增lead隔离验证/制包批次；未执行前不记通过。暂不重装任何真实实例，不新增依赖或运行Windows二进制/模型。

## 当前优先任务：P2-SHELL-UPDATE-14（需求与现状核对，未实现）

总监要求优先解决已部署U盘每版格式化/重装的问题，完成外壳更新和批次版本标识；询问本机Linux服务器与GitHub分发选型。本轮只读核对基线 `352f279c9d52ead08cfec7f0486976ad8124b946`，保留ONLINE-BUILD-13未提交测试与证据。SettingsPage更新按钮仍禁用；update-check仅领域模型；install-p2-package已有白名单、实例锁、哈希校验、备份及中断恢复基础，但不是完整可信在线升级器，不据此对未知旧实例放行。

优先工作包目标：旧实例只读识别 → 外壳版本/来源/兼容契约 → 固定制品检查与暂存 → 显式确认、停止证明与备份 → 白名单文件替换及启动检查 → 失败恢复/中断恢复 → 更新页真实状态。核心由lead亲自负责，生产实现与测试尚未开始。

- 分层边界：不格式化，不清空目标，不覆盖个人配置/凭据/Skills/会话/知识和用户数据，不默认更新Hermes或Python/Node/依赖；内核不兼容时明确阻止，仅另行规划最小迁移。旧版无更新器时需要一次经过验证的桥接安装，不要求全盘重装。
- 分发建议待总监确认：Linux开发构建；GitHub Release提供固定版本制品/清单/来源证明；离线导入复用同一验证器。禁止U盘直接git pull开发分支；未经授权不启用本机监听或公网服务器，不发布Release。来源校验不能只依赖与包一同下载的自述哈希。
- 版本策略待锁定：每个独立验收交付批次对应唯一版本、固定源码SHA、包哈希、更新说明和兼容范围；区分测试/稳定渠道。同版本不换字节，失败或未验开发检查点不自动进入用户更新渠道。尚未分配或发布新版本号。
- 必测场景：正常跨版本升级、用户数据逐字节保留、活动/未知进程拒绝、重复/并发请求、损坏或错误来源、路径穿越/链接、低磁盘空间、下载中断、写入失败、进程终止、恢复及升级后启动失败。Linux合成回归与Windows/U盘断电/文件占用验收分开，lead执行前仍列明批次报批。
- 待取得：旧U盘原安装包名或可见版本（不含配置/凭据）；必要时提供只读布局/身份诊断。未取得真实身份前不能称可直接原地升级；本轮未操作真实U盘、未运行测试、未改变现有候选包。

## P2-ONLINE-BUILD-13：本机完整builder回归，获批19项通过

用户明确公司reviewer暂不可用，先开发测试其他内容。本批暂停远端请求和依赖Windows的执行，选择与其隔离的完整打包调用链覆盖。基线 `352f279c9d52ead08cfec7f0486976ad8124b946`，仅新增 `workbench/tests/test_online_package_build.py`，不改生产源码、依赖、包或release_ready。

新增六个用例实际调用生产build：输出ZIP/manifest/省略记录/源码字节/外层校验；最后一份归档尺寸或哈希异常须在所有提取前拒绝；已有输出保护；源目录内输出拒绝；dirty源拒绝；非空供应商配置保留失败现场、不输出ZIP。材料全为明确标注的合成归档，Git为严格命令替身；不执行Git子进程、供应商二进制、安装或联网。成功用例使用真实bootstrap源码字节但不执行这些模块；不证明真实Git获取、供应商兼容或Windows行为。

总监批准后，lead在冻结隔离副本实际执行一次 `python3 -B -m unittest discover -s tests -p 'test_online_package*.py' -v`（cwd=workbench）：19通过、0失败、0跳过，退出0；包含旧helper13项和新增完整caller6项。源码执行前后身份一致，未扩大范围或重跑。精确命令、源码身份和日志见 `evidence/p2-online-build-13/results.json`。本次为lead执行证据，新增测试尚未独立复审；生产代码和旧ZIP未改变，不继承为Windows验收通过。本批新增测试/文档/证据尚未提交推送。

## P2-09-ONLINE-INSTALL-12：候选ZIP已制成并核验，Windows执行仍待

当前交付：源码已固定为 `837caf5709f62ddfadd904532cbc01443cb0dfb4`，获批builder执行退出0。`Hermes-Portable-Online-Test-837caf5709f6.zip` 为172289446字节，SHA256 `52cecef1e3bb83d19b6445925f5e9b57ebb4d0038b8ada69daa3038e6877dca5`。独立CRC、路径/类型/大小写、精确清单、解包后6192载荷文件大小与哈希、bootstrap源码/静态导入闭包、批处理CRLF、私人文件策略与供应商原字节投影检查全部通过；ZIP共6193文件含manifest。实际调用完整build并确认省略记录及原归档不变，关闭上一轮完整builder输出证据缺口。证据见 `evidence/p2-online-install-12/package/`。

本段覆盖以下历史“未提交/未制包”记录。包已保存在本机持久交付目录，包内是固定源码说明快照；外围交付状态保留Windows未验门禁。不是离线包，不是正式发布，不把静态闭包或解包通过说成Windows可运行。公司查重未送达；Windows原生监督器、真实uv/npm安装构建及CLI/Dashboard交互尚无本批执行证据，实际安装门禁未解除，release_ready=false。正式集成和真实实例未改。

当前状态覆盖：总监批准后，lead在冻结修正版独立副本完成Node50/50、Python13/13及语法检查，均退出0；旧executor对应新增参数断言如期退出1，证明能检出缺少-B，非Windows缓存实机复现。源码执行前后身份一致，四文件独立静态审查已通过。精确命令、源码及原始/脱敏日志哈希见 `evidence/p2-online-install-12/final-fix/results.json`。未联网安装、未执行Windows二进制或模型。以下为历史发现及修正过程；最终ZIP与Windows验收尚未完成，下一项为同一批准批次内的固定提交制包/解包。

2026-10-25 最终冻结快照的独立只读复审 `deleg_fe09b53d` 确认父目录别名修正及 bootstrap 导入闭包，但发现锁定 Node 官方归档含空 `node_modules/npm/.npmrc`，会触发现有私人配置拒绝，导致安装停在 source 阶段。lead 已亲自只读核对该归档成员为0字节；这是确定材料/代码冲突，不是已运行 Windows 故障复现。另确认 supervisor 用 `-I` 而无 `-B`，正常可写包内可能生成未列入清单的 Python 缓存，影响包重复使用。

本轮仅修 builder 的材料投影（只省略锁定归档提取副本中这个精确路径的空普通文件，非空/链接/缺失拒绝，清单记录省略身份，原归档不变）及 executor 两层 Python 的显式 `-B`；不放宽协调器/组装器的私人配置禁入规则。补充对应 Python 边界用例及生产 spawn 参数断言。四文件修正已由 `deleg_26c38b26` 独立只读复审：生产增量静态通过、未发现确定新增阻塞；lead已核对四文件当前字节与冻结身份一致。回归尚未执行，历史50/10不覆盖此修正；旧证据保留，不覆写。Python新增回归仅覆盖真实helper，完整build调用顺序及manifest输出仍须最终制包/解包检查；JS只断言真实executor生成参数，不作为Windows执行后无缓存证据。新增验证批次见 HANDOFF，待总监批准。最终ZIP尚未构建，不能宣称可安装交付。

公司本次查重投递后台退出1、HTTP502，另提示本机 Hermes source update 未完成；没有送达/Windows验证证据，不自动重发或执行 Hermes 更新。与本机修正独立，不作为停止本机开发的理由。

用户选择全新独立 Windows 测试目录／空 U 盘、首次联网安装，并明确允许在专用隔离目录下载固定公开源码和依赖、安装依赖及构建；不覆盖旧实例、不读取私人配置、不调用模型。新增 lead 验证批次仍先报总监批准。目标是带初始化入口的实际测试包，不是将增量工作台 ZIP 冒充空盘安装。

基线仍为 `c1b19f5dbf05de4c8ac08690021e6c8c094d86ee`，保留已验证但未提交的 ENTRY-11 WIP。新增 `install-online-experiment.mjs`、`build-online-package.py`、`material-path.mjs` 及 Node/Python 回归，补充实验组装的路径契约和启动器存在断言。构建器拟从干净固定提交和已校验官方归档打包 Python/Node/uv/ripgrep、PortableGit SFX 及监督器；Windows 入口经用户明确确认后，在新的材料目录中监督解压 Git、获取精确项目/内核提交，再调用已有新根组装器。依赖安装与两套前端构建仍在 Windows 新根进行，包不是离线成品，不自动启动 Hermes。

材料实际进展：五份 runtime 归档已下载到 profile 专用 scratch，逐份 SHA-256 和字节数与仓库清单一致；Python、Node、uv 的发布方校验材料已读取且包含对应锁定哈希。这是下载身份核对，不是二进制可运行性验收。只读归档检查确认固定 Python 中有三条带空格／括号的 setuptools 资源，原组装路径语法会拒绝；新增路径 helper 允许这些普通相对文件名，同时拒绝 Windows 设备别名、穿越、反斜杠、ADS 和尾部点／空格。

本机子 Agent `deleg_adc47f2a` 已回交八文件独立静态审查，指出隐式父目录大小写别名未拒绝；lead 已修正逐级名称/类型登记并补回归。总监批准集中验证后，在旧 builder 上运行新增用例实际退出1（ValueError未抛出）；修正版三条 Node 语法检查均退出0，六文件 Node 回归50/50、Python归档回归10/10通过，源码执行前后身份一致，无网络安装或Windows二进制执行。原始及脱敏日志、源码身份见 `evidence/p2-online-install-12/results.json`。修正后两文件增量尚未独立复审，当前未生成 ZIP、未提交推送本批、未进行 Windows 安装。旧 ENTRY-11 的105项不覆盖这条新安装链。保持 `release_ready:false`，保留 Windows Job/交互与依赖兼容门禁；不得称当前已交付可安装测试版。

## P2-09-ENTRY-11：入口失败诊断与恢复引导，获批集中验证通过

2026-10-23 用户要求继续完成阶段性任务、最后一起测试。本批以已交付 `c1b19f5dbf05de4c8ac08690021e6c8c094d86ee` 为基线，lead 继续补齐原生入口的失败可理解性，不启动新的模型配置或 TUI/Desktop 实现。下方 ENTRY-10 的通过结果只属于其固定版本，不能继承给本批修改。

实现范围：原生操作 HTTP 409 在精确白名单匹配时附加 `X-Native-Entry-Reason`，保持已有状态码、JSON 错误体、认证/Origin、互斥及状态响应契约不变。客户端只接受白名单头，不读取错误正文；403/404/普通409/传输或取消分别映射本地固定诊断。hook 经既有身份代次栅栏传至 SettingsPage/NativeEntryPanel，以中文说明版本不兼容、资产缺失、锁占用、页面未就绪和停止未确认等情况。未知错误不输出原文；任何诊断都不证明 idle 或安全退出，不自动刷新、重试、重启、清锁、安装或回退。缺失的固定资产路径统一转为 `NATIVE_ASSET_INVALID`；其他文件系统错误不推定原因。idle 下的停止和被禁用的刷新 handler 增加实际拦截。

已编写并纳入本次集中执行的回归：HTTP 头投影和错误体兼容；错误正文不读/取消；精确匹配与伪装代码拒绝；诊断不放宽启动门禁；刷新/身份切换清除旧诊断；面板安全文案及 idle 停止；资产缺失/类型错误；浏览器打开失败后的显式刷新和准备拒绝提示。浏览器方法升为 v2，旧 v1 通过记录保留，本次 v2 结果以新日志为准，不继承旧版结论。

2026-10-24 独立静态审查 `deleg_8a02bfd6` 回交：限定12文件及直接调用链未发现可证实阻塞；两端16项白名单一致，身份与请求栅栏、错误正文隔离、旧接口兼容无新增源码阻塞发现。lead 已对照审查哈希与保存的原始快照核实身份。针对覆盖建议只补三个测试文件，未改已审生产源码：新身份请求保持 pending 时结算旧成功/失败、手动时钟触发超时分类、禁用刷新 handler、全白名单源码一致性、合并原因头及成功响应头、仍显示诊断时撤销身份。补测增量未被上述静态审查覆盖，已纳入随后总监批准的集中执行。

总监批准后，lead 于2026-10-24 在独立 base+overlay 源码树实际执行 HANDOFF 四条命令各一次：Node定向105通过、0失败/取消/跳过；validate18组件；tsc/Vite新构建；浏览器methodVersion=2的10项通过，cleaned=true、hermesModelExecuted=false，四条退出码均0。执行前后源码身份一致，复用manifest/lockfile一致的现有依赖，没有安装。源码哈希、精确命令、退出码、构建资产哈希及脱敏日志见 `evidence/p2-entry-diagnostics-11/results.json`。本批保持未提交，不将旧HEAD说成已含本批实现；未执行全量npm test或独立语法检查命令，也未把编辑期语言服务诊断当测试。

此结果关闭本批Linux集中验证门，不等于P2阶段整体完成。ENOTDIR竞态/其他文件系统错误注入、浏览器旧错误迟到仍非本批直接执行证据；旧响应隔离新增用例是 hook 合成调度。当前只覆盖同步操作拒绝及请求错误的诊断，异步 ready 拒绝仍按原契约呈现 unknown，不编造其历史故障原因。Windows 真实 Dashboard/CLI、运行时材料和安装门禁仍保留；正式集成、真实实例及release_ready未变。

## P2-09-DASHBOARD-ENTRY-10：优先推进 Dashboard，页面就绪接线已验证

2026-10-22 用户要求先继续 Dashboard 入口，暂不等待公司网关修复。lead 基于 `66a6ebbb62f36e0cadca0b7001b93a736819e6c3` 亲自补齐生产 adapter 的启动就绪及打开前检查：保留认证 RPC，再检查同进程 token 的 Dashboard 首页/bootstrap/root、预构建 module 与 stylesheet 资源；新 `native-dashboard-health.mjs` 已加入生产打包白名单。固定上游 `28044757aabd34010bd9f5f3e3f82b0906b46241` 的 web_server.py 与 web/index.html 已通过本地 Git 对象只读核对，不修改上游/默认 P0/依赖/共享锁。

检查只向该 owned 端口的 127.0.0.1 发 GET，不发送凭据请求头/URL，不跟随重定向，不访问页面声明的外域、编码或穿越路径。首页最多 2 MiB，最多 16 个入口资源，单资源 16 MiB、资源累计 32 MiB；默认 5 秒截止覆盖首页、资源头与正文。资源 GET 与固定上游 CSS 路由一致，不能假定 HEAD 可用。缺页、headless 页面、身份不匹配、HTML fallback、空 JS、超限、响应停滞和取消均不允许按页面就绪继续。停止后旧检查迟到成功也不能打开浏览器。这只证明入口 HTTP 内容可获取，不执行或证明整套 Dashboard JS、动态 chunk、插件或真实交互可用。

实际先红后绿：旧 adapter 的新增缺页用例退出 1；开发中 GET-only 夹具暴露 HEAD 假设后修正，历史日志单列。最终五文件 overlay 在独立源码副本两份语法检查、九文件 Node **64/64**、validate **18 组件**、build 全部退出 0；构建后 native-entry-browser-check **7 项通过**、cleaned=true、hermesModelExecuted=false。HTTP 用例实际调用生产 adapter+页面检查器，但 RPC/进程/浏览器打开为替身；浏览器脚本使用合成 native adapter，不冒充原生 Dashboard 运行。精确命令、源码/上游身份及脱敏日志在 `evidence/p2-dashboard-entry-10/results.json`。

2026-10-23 本机独立纠错复审已回交：撤回此前测试文件第21行语法阻塞，原始字节不含所报截断表达式，属于工具显示脱敏/截断误判；五文件与暂存区、上述 manifest 及实测副本一致，未为此改写正确源码。在五文件及所读直接调用链范围内未发现可证实的剩余阻塞。该复审仅静态检查和身份核对，没有重跑测试，不是公司 reviewer 的动态审批。页面的5秒截止不包含先行 RPC 的独立超时。

本批可作为已完成本机隔离验证和独立静态审查的开发检查点交付，不能视为实机可用或发布批准。Windows 原生进程与真实 Dashboard 实例、完整资产构建/安装及实机交互仍待，正式集成与 release_ready 不变。既有执行器独立审查和通信失败记录保留于下节，不要求用户重复测试本机合成用例。

## P2-09-EXPERIMENT-EXECUTOR-09：lead 接管执行器，Linux 隔离验证通过

2026-10-21，总监要求 lead 接管代码开发并授权本轮操作。基线 `846d34a226fbbd6fcd7e031a1b0924f7733ace5f`；原有 CLI-only 验证文档 WIP 已单独备份保留。lead 亲自新增 `experiment-command.mjs` / `experiment-command-worker.py`，将实验准备的 Git、版本查询、uv/npm 全部改为串行 await 的监督执行；复用未修改的 `native-entry-host.py` 创建时 Job 归属、整树退出和排空证明。worker 只写有界私有 stdout/退出码收据，不转发 stderr；Node 必须同时取得有效 closed 帧及 host close 才能读取结果、清理该命令目录或推进下一步。超时先发送 EOF，宽限期仍无证明则仅终止自有 host、报未知并保留目录，绝不以 kill 返回值证明整树已退。

新增回归先暴露异步接线缺口（两项在源码身份阶段失败，不能称进程树缺陷复现）；另实际复现 ready.flag 发布碰撞后收据仍误写 prepared 的问题，已修正为恢复阻塞标记并更正失败收据。组装失败日志新增 `commandTreeExited` 三态字段（true/false/null），不把普通验证错误伪装成退出证明。默认 P0、原生 host、正式集成、依赖及 release_ready 均未修改。

实测对象为上述 base 加 `evidence/p2-experiment-executor-09/results.json` 中六文件 overlay 哈希，执行目录为自有 scratch 的独立源码副本。两份 Node 语法检查退出 0；六文件 Node 定向 **39/39**，退出 0；Python worker **4 通过、3 Windows 项跳过**，退出 0；既有 native host **3 通过、2 Windows 项跳过**，退出 0；`npm run validate` 18 组件、`npm run build` 均退出 0。仅复用已存在且 manifest/lockfile 一致的依赖，无安装。完整命令、退出码及日志哈希在上述 results.json，原始失败与最终通过日志分开保存；发布日志只替换本机绝对路径，不改断言或退出码。未执行全量 npm test、浏览器或真实 Windows/安装/模型/实例。

本批只关闭 Linux 合成与构建验证，不声称 Windows 安装进程树已实测。本机独立只读子 Agent 已返回六文件及 native host/protocol/Job 直接调用的静态审查：未发现可由源码证实的阻塞缺陷；没有执行测试，此结论不是公司 reviewer 的 Windows 审批。lead 已核对六文件与实测 overlay、提交 `66a6ebbb62f36e0cadca0b7001b93a736819e6c3` 的 blob 哈希一致。该提交已推送并远端回读，后续接手工作区干净。

公司投递已确认阻塞：早先接管通知返回 HTTP 502；固定版本复验任务返回 HTTP 401 `Invalid gateway API key (API_SERVER_KEY)`，不能视为任务已送达或 Windows 验证已启动。旧连接消息另报等待回复超时，可能在连接恢复后送达，不盲目重发。下一门禁为恢复公司受认证通信（凭据只在对应机器本地处理，不在聊天传递），或由用户人工转交 HANDOFF 顶部固定版本任务；取得 Windows worker+host 原生证据及受控材料后才形成真实 CLI 实验执行批次。真实 apply 仍冻结，不把宽泛授权当成已满足材料、兼容与恢复前提。

## CLI-only 固定版本：lead 获批隔离验证通过，真实执行仍冻结

总监批准三条命令后，lead 从干净 `846d34a226fbbd6fcd7e031a1b0924f7733ace5f` 导出独立源码副本，在本 Profile scratch 中实际执行各一次：`node --check scripts/prepare-native-experiment.mjs`、`node --check tests/native-experiment.test.mjs`、`node --test tests/native-experiment.test.mjs tests/package.test.mjs tests/portable-layout.test.mjs`，三条退出码均为 0；定向测试 15 通过，0 失败/取消/跳过/todo。CLI-only 跳过上游 web workspace、保留工作台准备及非法 scope 拒绝的合成断言通过；被记录的四份源码文件执行前后哈希一致。

证据目录：`/home/zgj/.hermes/profiles/usb-project-lead/cache/scratch/cli-only-verification-b_ibfi_5/`，含固定源码归档、三份原日志及 `results.json`；测试日志 `03.log` SHA-256 为 `633691782700bbc1f9c4b50681eb079b1355be1ba2de25090395d3a3c73357c9`。这是本机证据路径，不是公司侧已收到的附件。未重跑、未执行真实 Git/uv/npm/Python 安装命令，未联网、安装、构建真实资产、启动 Hermes 或触碰真实实例；新脚本中的子命令全部使用计数替身。

本条覆盖下方“最新两项测试尚未执行”的历史状态，仅关闭此固定版本的 lead 隔离验证门。尚不代表 reviewer 对本版独立复验或实机验收通过；材料来源、安装进程树异常收尾、Windows 依赖与 CLI 键盘交互仍未关闭。真实 apply、正式集成和发布继续冻结，release_ready 不变。

## CLI 优先里程碑：不再等待原生 Dashboard 构建

用户追问何时能打开 CLI，当前验收目标收窄为工作台点击原生 CLI → 新控制台出现 → 键盘输入可用 → 正常退出并确认锁释放；不是浏览器内嵌终端，也不以 synthetic started 代替交互通过。尚无足够依据承诺完成日期，不能将上一批 13/13 当实机完成。

lead 已只读确认 native-entry-host.py 的 cli 分支使用 CREATE_NEW_CONSOLE，不走非 cli 的 DEVNULL 分支；这消除了“CLI 是否直接被 DEVNULL 接管”的源码疑点，不证明 Windows 键盘实际可用。本轮新增实验准备 entryScope=cli 模式：保留工作台构建与所有版本/锁/新目标门禁，只跳过上游 Dashboard workspace 安装和构建，收据明确 cli 范围。默认 cli-and-dashboard 行为不变。新增两项合成测试，尚未执行，不继承旧源码通过结果。

仍阻塞真实执行：材料来源、固定环境是否已存在、安装进程树异常收尾。reviewer 下一步仅在已授权公司项目仓库及既有专用隔离测试目录核对可复用材料的路径/固定 Git 身份/文件存在性，不扫用户目录、不读凭据、不执行 Python/npm/安装器、不读真实 E 盘；只报可用/缺失/未知，不启动实机。lead 新源码的原三条隔离命令需总监重新批准，每条一次；不得借 reviewer 复验绕过 lead 门禁。

## NATIVE-EXPERIMENT-08：lead 批准范围内隔离验证通过，实机仍冻结

从 63a9900 开始新增实验准备 CLI 与配套合成测试，不再仅停留在部署文档。实现本地明确批准材料的身份核对、新目标独占创建、固定 28044757 源码/新 venv、工作台与 Dashboard 两套构建、实验 manifest/收据和末尾 readiness 接线；不触及默认 P0 或真实 E 盘。完整输入契约及命令范围见 HANDOFF 顶部。

总监批准后，lead 在干净固定源码 `3bf5b8e0be302316ac545b27b3c08091415f69fc`、cwd=workbench 执行三条命令各一次：`node --check scripts/prepare-native-experiment.mjs`（退出 0）、`node --check tests/native-experiment.test.mjs`（退出 0）、`node --test tests/native-experiment.test.mjs tests/package.test.mjs tests/portable-layout.test.mjs`（退出 0，13 tests/pass，0 fail/cancelled/skipped/todo）。使用本 profile scratch；新测试的 Git/uv/npm/Python 全为计数替身，没有安装、联网或真实构建/启动。测试日志原字节 SHA-256 为 `0f084d61181f0e6a3ee8e279bc5199cb1c39ac91817a5b8fc585e9aa70687890`；两份语法检查日志为空，退出码单独记录。原日志与 results.json 保存于 lead scratch 的 `native-experiment-08-evidence-ea_q5dry/`，这只是本机证据位置，不是跨机附件。

reviewer 已报告固定 3bf5b8e 的只读审阅无阻塞发现；未声称 reviewer 独立执行该测试。当前仅语法与合成隔离验证通过，真实 apply 仍禁止，安装进程树超时确认、材料来源、Windows 依赖兼容性和入口实机验收尚未关闭。该入口需要本地已审 runtime 材料，不是从空介质自动下载一切的完整发行包；release_ready 不变。本次无源码修复、无重跑、无扩大执行范围。

## 实机准备材料接收，部署链仍阻塞（lead 接管）

已审公司准备材料 `ddd039db70bcb59f28d619d8336180268ed0b226` 并接收到开发工作区，T4 明确冻结，不视为可执行审批单。默认 setup 的 29112bef 与 P2 原生入口 28044757 确定不匹配；无版本偷换或放宽 adapter 门禁。

lead 本轮只读核对固定上游完整 Git tree 和构建清单，确认 Python 要求 >=3.11,<3.14、Dashboard 使用根 npm workspace/lock 并依赖 apps/shared，产物为 hermes_cli/web_dist；另核对 setup 必填 -Root、P2 打包需 REPO/OUT 两参数。详细裁决已写入 ACCEPTANCE 的准备章节顶部。未安装、构建、测试或运行 Hermes。

设计选择：首个候选面向全新独立 Windows 实验根，保留已审 28044757；不更新现存 E 盘、不改默认 P0 清单。尚缺配套独立 venv/runtime/两类资产的实验准备入口及验证关系，归 lead 亲自负责；在实现与隔离验证前不提交实机执行申请。employee 暂停，reviewer 可只读审阅本裁决，不运行旧 T4。准备方案不等于完整部署功能已实现。

## GUARD-CALLERS-06 收口并开发整合；转实机验收准备

公司固定结果 `04ac238472c9697c8229b0f977b80c9e76b2f6a6` 已独立复验四文件命令 25/25、退出 0；lead 已静态核对未退出/未排空及 error 收尾用例，并核验归档 `9b52036a3878be354c83b57e4f342d58e2e87350` 中 R2 日志 SHA-256 `502841d8b38b4c5fa5b9915d8b6c0119889122180ea44996c1f1f115f3ce9ce6`。这是 reviewer 执行证据，非 lead 自测。

已合入 dev/lead，开发合并提交 `fd2e0ea571d724d8ddc8060e073745220141fe51`，incoming 仅 ACCEPTANCE 与新测试文件，workbench 整树与公司结果无差异；未执行合并后测试，不将历史结果写成新执行。正式集成仍不放行。

下一批 `P2-09-REAL-ACCEPTANCE-PREP-07`：employee 编制固定版本/资产矩阵、两类部署前提、真实入口验收与备份回退清单，reviewer 独立只读核验，lead 裁决核心缺口后报总监。仅改 ACCEPTANCE，不部署、不运行真实入口、不安装、不花模型费用；本批目标为完整可审批方案，不冒充实机验收。详见 HANDOFF 顶部。

## 下一集中批次：legacy / managed guard caller 补证

lead 已获取证据归档 `1a455d2d3a56e17065dd4dc51994e8e0799774c7`，核对相对上一归档仅 README 改变，八份日志保持原字节；日志接收任务结束，不再派元数据返工。本轮实际读取 startHermesInstance、portableWindowsOptions、legacy 及现有 lifecycle 测试：managed 已有安装标记注入回归，但不等于实际 checkEntryGuard 的 restore/协调文件时序；legacy 现有 runLockedLegacyEntry 合成 prepare 不等于 launchLegacy 的真实 guard 接线。

据此下发一个包含两 caller 和验收映射的 `P2-09-GUARD-CALLERS-06`，employee 从已组合且验证过的源码后继文档基线 ad0f8df 受控快进，只补新测试及 ACCEPTANCE，reviewer 独立验证。managed 测实际 startHermesInstance 加真实 guard，legacy 在 Windows 临时合成根测实际 launchLegacy；不修改生产、不启动 Python/Hermes、不接触 E 盘。详细注入位置、可观察断言、单条命令和暂停范围见 HANDOFF 顶部。

这批只补两类 caller 的拒绝路径，不把合成 fixture 当真实便携部署，也不把 helper 接线替代 CLI/Dashboard 成功使用。正式集成及 E 盘部署保持未放行；下一真实环境批次仍需完整匹配 P0/P2、固定内核、依赖/资产、备份恢复和数据保留方案。本轮 lead 只有源码审阅、文档与派单，没有执行测试。

## 组合及 WIN 证据已通过 Git 收取

用户指出日志可直接经 GitHub 交付。lead 已实际 fetch 并读取证据提交 `432bcfe8cf590de3c9d362a16ea376699199b54a` 的 `evidence/p2-dev-combine-04/` 九文件；8 日志完整可读，不再等待聊天长消息。7 份日志 blob 哈希与索引原样一致，Python 日志发布 LF 哈希为 `68192080f24fd7b1365d9425fadd3c0044f8601a18e373aa7e6c151e200e7566`，转 CRLF 后与索引所报原日志哈希一致；此差异已定位，索引待标明两者，不重跑。

接收 reviewer 对组合源码 `6a0daaaf0576c594ec58f652be027e5d5a6394e5` 的 75 项定向、18 组件 validate、build、浏览器 7/12/19 项及退出 0 证据；接收历史 WIN 固定 aa4c636 的 Python 5 项（3 契约、2 Windows 原生场景）和 Node 25 项日志。以上是公司执行证据及 lead 对已发布材料的核对，非 lead 重跑或对公司机器直接取证；已知 windows-job-host.py 执行前磁盘哈希缺失继续保留，不补造。

源码组合验收按上述隔离范围通过，正式集成仍未放行。真实 CLI/Dashboard、启动器与数据保留、legacy/managed 另两条 guard 时序仍待。下一步不再重复收集长聊天日志；reviewer 只补归档 README 元数据，具体见 HANDOFF 顶部，employee 保持暂停。已有证据归档不作为新增源码开发分支，三分支源码协作规则不变，本轮不部署 E 盘。

## GUARD-ORDER-03 收口并合入开发组合检查点（待组合复验）

公司最终 result `64d32cc7229800d5f4a37e8de338d452068f862e` 已由 lead 实际获取并静态审阅。R1/R2 修正测试驱动异常清理，guard.keep 已接线、READY 前后超时统一等待、退出与排空分别记录，事件夹具实际调用注册 cleanup 并断言哨兵保留。reviewer 报告独立定向 15/15、退出 0，原始 23 行日志已在群内接收；日志属于公司执行证据，聊天转录不宣称原文件 SHA-256 已核验。GUARD-ORDER-03 按 portable native 组装路径范围收口，legacy/managed 另两路径、真实原生使用仍待。

用户要求继续推进，lead 在干净 dev/lead 上以 `122c6124954e7ca2a3799328cba6e83021e2b5cc` 为第一父、公司上述 result 为第二父完成无冲突开发合并，源码结果 `6a0daaaf0576c594ec58f652be027e5d5a6394e5`。五个 incoming 文件（ACCEPTANCE、客户端/面板测试、package/guard 新测试）均逐字节核对为公司已审文件；lead 的三文件浏览器修复保持原提交字节，生产、启动器、依赖、发布资格没有改变。保留双侧历史，不强推、不改公司分支或正式集成分支。

本轮未运行 lead 测试，组合树尚未验证，不继承各分支通过数。下发 `P2-09-DEV-COMBINE-04` 给 reviewer，独立固定 worktree 做定向组合、validate/build 与已有合成浏览器回归，命令和一次执行上限见 HANDOFF 顶部。employee 保持暂停。WIN-NATIVE-VERIFY-02 仍为报告通过、完整证据待接收，本批不重跑 Python/真实 Windows 原生用例，不替代 CLI/Dashboard/U盘门禁。

## WIN 证据补交与独立 guard 时序覆盖并行推进

WIN-NATIVE-VERIFY-02 目前仅接收到 reviewer 的通过摘要及局部补交，长消息两次从中间截断，完整命令/退出码/日志尚未齐备，继续记“报告通过、证据接收未齐”。缺失的 windows-job-host.py 执行前磁盘哈希不能由事后 Git 内容哈希补作执行证据；employee 对 CRLF/blob 的只读旁证只证明源码可追溯。停止重复长报告和重跑，reviewer 只整理现有脱敏附件及短摘要；不因此要求用户测试或修改 E 盘。

已读实际 portable-native-entries 测试：现有成功路径在 adapter.prepare 内争锁，拒绝路径在启动前篡改 launcher；两者尚不是 guard 读取时持锁及持锁窗口新增异常的直接动态证据。因此将独立测试工作包 `P2-09-GUARD-ORDER-03` 下发 employee，限定两文件和真实 portable native 组装路径，接口/生产代码不改；reviewer 组织固定版本复验，细节见 HANDOFF 顶部。lead 实际回读公司固定 base `2ffcb087027a060e14fa746ee28d5fd2f28cc1df`，核对生产 scripts 与已审 aa4c636 无差异；本轮没有测试执行、分支合并或部署。

该覆盖工作不依赖 WIN 批次通过，可以隔离推进；不关闭 legacy/managed 另两条 guard 时序门禁、原生 CLI/Dashboard 与真实 U 盘验收。employee 暂停仅对本工作包解除，reviewer 仍不得并发写其工作区。

## 浏览器修复接收；转入隔离 Windows 原生监督验证

reviewer 重新按授权在固定 `aa4c6360b800e247fb95f971a23cea237fce1b6b` 的独立 detached worktree 回交：Windows 定向 17/17、validate 18 组件、build、浏览器 7/12/19 项，六条命令各一次、各退出 0，浏览器均 cleaned=true、无模型。lead 只读计算 Git blob 的 SHA-256，并将 LF 转为 CRLF 后核对，三个结果与 reviewer 报告的完整 Windows 文件哈希全部一致；这是换行格式差异，不是代码漂移。接收三文件静态批准和本轮 reviewer 固定版本动态结论，明确为公司执行证据，非 lead Windows 自测。Linux socket 子断言在 Windows 未运行，lead 前次 Linux 证据另列；先前错对象/混合快照结果不恢复为有效验收。

本轮报告的命令日志仍使用缩略哈希，要求 reviewer 保留并补交现有完整日志及完整哈希，不因此再跑一轮。其报告的远端实际执行、清理及 dist 清单未由 lead 在公司机器独立读取，不能将源码哈希核对写成对远端运行的直接验证。

下一批 `P2-09-WIN-NATIVE-VERIFY-02` 由 reviewer 执行：同一固定源码独立 worktree，新 native host Python 的 3 个契约和 2 个 Windows 原生用例，以及 6 文件 Node 锁/协议定向命令；每条一次，具体命令、清理和暂停范围见 HANDOFF 顶部。lead 本轮仅源码读取、哈希核对与派单，不运行新增测试；employee 保持暂停。该批无需 E 盘、安装或真实 Hermes，仅自有合成进程/临时锁；不扩展为旧 host 全量测试或真实 CLI 交互。

正式集成仍不推进，公司分支尚未合入。E 盘版本/资产缺口仅为 reviewer 报告，未获 lead 实机核验；不得据此直接安装 P2 或切换内核。真实部署必须同时核对匹配 P0 启动器、版本/依赖、数据保留与恢复方案。原生 CLI/Dashboard 实际使用及 U 盘门禁继续保留。

## 浏览器修复固定交付与独立复验派单

用户要求继续推进，lead 按既有 dev/lead 源码发布授权保存三文件修复为 `aa4c6360b800e247fb95f971a23cea237fce1b6b`（base `6cfa496c5bc924574054d4f7e66a24bd9647b81a`），提交 blob 与下节实测快照一致。此前“未提交”描述保留为验证时状态，当前已提交；远端发布是否成功以本轮回读为准。原有进度 WIP 保留并随本次任务文档保存，没有新增 lead 测试、公司分支合并、正式集成或实例更新。

下发 `P2-09-BROWSER-FIX-REVIEW-01`：reviewer 审查固定三文件、按已有批准范围在独立环境有界复验，并只读准备 Windows 集中验收方案；详细命令和暂停边界见 HANDOFF 顶部。employee 保持暂停。本次修复未获独立批准，不能继承旧核心静态结论；Windows 原生门禁和 guard 持锁时序动态待验仍未关闭。

## NATIVE-01 浏览器有界批次：准备阻塞已解除，合成页面回归通过

总监在群内明确批准本批。lead 在 `6cfa496c5bc924574054d4f7e66a24bd9647b81a` 的独立源码副本执行一次 Chrome/CDP 诊断：沿用 native 浏览器夹具的嵌套临时目录可复现 `CDP_CLOSED`、Chrome `SIGABRT`，受控 stderr 明确报告 `Socket path too long`（SingletonSocket）。诊断退出 1，清理成功；这是已复现的夹具路径问题，不是页面或 Hermes 生产故障，也不据此追认此前另两个脚本失败的全部原因。

修复仅涉及三个测试文件：`workbench/tests/native-entry-browser-check.mjs`、`s1-browser-driver.mjs`、`s1-browser-driver.test.mjs`（后两者同在 workbench/tests）。新增短临时根 helper，将 native 浏览器 TMPDIR 放在配置 scratch 根直属的独立目录并纳入清理；不改生产实现、不改 sandbox、不回退到系统 /tmp。定向回归新增真实 Linux Unix socket 绑定断言及 native 调用点/清理接线检查。其他两个浏览器脚本本来使用短临时根，没有修改；本批进程 TMPDIR 固定为本 Profile scratch 根，避免再套多层证据目录。

测试代码身份为上述 HEAD 加三文件修改，测试源码清单 SHA-256：`0bf00153e474c8b662896fbedac5fc21f220f02f91dd110477ed9cb6aef0226d`。本地证据位于 Profile scratch 下 `browser-batch-wuk8gna9`，含 diagnostic.json、tested-manifest.json、逐命令日志及 results.json；不是跨机交付地址。实际 cwd 为该批 `source/workbench`，仅复用已有依赖。以下每条执行一次，没有失败重跑：

| 命令 | 实际结果 | 退出码 |
|---|---|---|
| `node --test tests/s1-browser-driver.test.mjs` | 17 通过，0 失败/跳过 | 0 |
| `npm run validate` | 18 组件通过 | 0 |
| `npm run build` | TypeScript/Vite 新构建通过 | 0 |
| `node tests/native-entry-browser-check.mjs` | 7 项通过；合成 starts/stops/opens 各 1，managedStarts=0 | 0 |
| `node tests/entry-control-browser-check.mjs` | 12 项通过 | 0 |
| `node tests/s1-browser-check.mjs` | 19 项通过 | 0 |

三个浏览器报告均 cleaned=true、hermesModelExecuted=false；scratch 前后目录差异仅新增 node-compile-cache，保留缓存，不称整个 scratch 清空。测试期间隔离源码哈希不变，三文件修复与主工作区逐字节一致，原有进度 WIP 在追加本记录前完整保留。没有全量 npm test、Windows/Python 原生测试、真实模型、安装、实例更新、正式集成或发布；HEAD 本身尚不包含修复，本轮未提交推送。该修复仍需独立审查，不继承 reviewer 对旧源码的静态批准。

公司证据另行接收：reviewer 回报 `2ffcb087027a060e14fa746ee28d5fd2f28cc1df` 的 PACKAGE-03-R1 原三文件 Node 命令 19/19、退出 0，并回报 `41387cdbbea4250482db97d094cd4b2602c8ebef` 全 44 差异文件静态审查完成；均非 lead 重跑。原“待组长回交”状态由此更新，guard 持锁时序动态确认仍待。正式集成仍要求 CLI 与原生 Dashboard 实际可打开且正常使用；本批真实浏览器加合成适配器不替代 Windows 交互、进程树与 U 盘验收。

## PACKAGE-03-R1 接收：静态补证已落实，待组长固定版本复验

lead 本轮远端回读并实际 fetch 公司 result `2ffcb087027a060e14fa746ee28d5fd2f28cc1df`，读取相对 `d27fc80345c374711873c4e70b616b487cad47fa` 的完整返工差异、最终测试全文及生产 guard；相对工作包 base `9e5c0df9b920f40b79691bd2173a78c43e39d98a` 的文件范围仍仅原测试与 ACCEPTANCE。独立 LF/CRLF 落盘、安装/恢复标记分别及同时存在、无锁/已有锁保留断言和恢复指引均已补齐；本轮没有运行测试，不把交付文档中的 19 通过视为 lead 或 reviewer 实测。

结论：原静态返工要求已落实，等待 reviewer 对上述固定 result 按原三文件 Node 命令回交独立结论、退出码及清理证据；不再重复派员工实现同一补丁。dev/lead 仍为 `6cfa496c5bc924574054d4f7e66a24bd9647b81a`，未合并公司分支，原有进度 WIP 保留。浏览器准备失败另行申请有界诊断/重跑，Windows 原生与正式集成门禁不变。

## PACKAGE-03 固定交付只读审阅：需补证

lead 已实际获取公司 result `d27fc80345c374711873c4e70b616b487cad47fa`，读取相对 base `9e5c0df9b920f40b79691bd2173a78c43e39d98a` 的完整两文件差异，并核对生产 portable-entry-guard 与实例锁目录定义。本轮未执行测试、构建或浏览器；公司文档记载的 15 通过不作为 lead 自测，也尚缺本轮 reviewer 固定版本回交。

静态结论为覆盖/指引需返工，不是已证实生产 guard 缺陷：匹配组合用例未实际改写 LF/CRLF，却在矩阵声称等价已验证；安装与恢复标记同时存在，仅触发第一个拒绝，不能证明恢复标记单独生效；除 gateway 已有锁场景外，缺少成功及各拒绝路径不创建/不改写锁的断言。另，拒绝后的处理指引不能把“确认无运行实例”直接等价为可以删除恢复标记；需保留标记、先核查中断事务与恢复证据，具体真实恢复操作另获用户批准。

有界补证 `P2-09-NATIVE-PACKAGE-03-R1`：employee 仍为 dev/company 唯一写入者，仅修改原测试及 ACCEPTANCE 两文件；reviewer 组织返工并在 employee 暂停后独立运行原三文件 Node 命令，回交固定 base/result、命令退出码、失败/跳过、清理证据与结论。补独立 LF/CRLF、两个标记分别存在及同时存在、无锁保持无锁与既有锁原样保留断言；更正操作指引，不改生产、依赖或 guard 哈希。此为该交付第一轮返工；正式集成及浏览器、Windows 门禁不变。

## 当前版本门槛：CLI 与原生 Dashboard 可实际打开

### 源码提交与恢复公司协作

**最新接收与下一批**：lead 已实际 fetch `9e5c0df9b920f40b79691bd2173a78c43e39d98a` 并读取 `6743c58..9e5c0df` 两测试文件差异，R1 的用例状态隔离、failed/unknown 确认后允许停止、卸载状态写入断言和 idle 标题收窄均已落实。接受本批功能性补证，保留 reviewer 独立副本 27 项/validate/build 通过作为公司证据；lead 未重跑、尚未合入 dev/lead，未安装依赖。failed 用例一处“Open is visually available”注释与实际 disabled 实现不符，仅作非阻塞说明问题，不开启重复生产返工。

用户要求下发下一批，正式派 `P2-09-NATIVE-PACKAGE-03`：employee 在 dev/company 以 `9e5c0df` 完整 SHA 为基线，仅新增 `workbench/tests/native-package-contract.test.mjs` 并修改 `docs/p2/ACCEPTANCE.md`，验证真实白名单源码 staging、guard/P0 分包匹配与失败保留，再更新验收指引。详细目标/命令/边界见 HANDOFF 顶部。该批只需已有 Node 标准库，无 npm 安装、构建或浏览器；reviewer 实测后汇总。浏览器准备阶段诊断、Windows 原生门禁及 lead 核心修复不因此关闭；本轮仅源码读取与任务文档发布。

公司 `6743c58e5740271118865bf8af0b26bb767a9c5a` 已由 lead 实际 fetch，核对相对 `41387cdbbea4250482db97d094cd4b2602c8ebef` 仅改约定三文件。reviewer 回报定向 25 项、validate/build 通过属于公司执行证据，本机未重跑、尚未合入。源码静态复核发现补证需求：面板合成调度器使用全局 slots 且测试间未重置；failed 状态“只保留读取”说明与生产允许确认后显式 stop 的契约不一致；停止 idle 用例仅查 disabled 却以标题声称 never applies；卸载迟到 reject 用例仅检查调用数量，未断言无失败状态写入。结论是测试/说明需有界返工，不据此改动正确的 failed→显式 stop 生产机制。

`P2-09-NATIVE-COVERAGE-02-R1`：employee 继续仅修改原三文件，为每个交互用例创建独立调度器状态并清理全局注入；补 failed/unknown 经确认可 stop、不能 start/open，以及未确认不得 stop 的真实回调断言；idle 明确只断言禁用按钮，不夸大为任意程序调用均被拒绝；卸载迟到成功/失败补 setState 写入计数或等价可观测断言。reviewer 按原三条 Node/validate/build 验证范围独立复验并更正验收说明。第一轮返工，不增加生产文件、依赖、浏览器或真实实例操作；仍遵守最多三轮及生产缺陷立即上报门禁。lead 不编辑员工三文件、不运行新测试，等待固定 R1 结果后再决定整合。

用户要求推送源码并下发审核/开发任务。lead 已将此前完整 WIP 保存为开发检查点 `41387cdbbea4250482db97d094cd4b2602c8ebef`（base `d8f64a8fe831d4db277c221c9bcf47d87be2b882`）；44 个提交文件与审查归档字节一致，测试状态仍为下方 417 通过、Python 定向 3 通过/2 跳过、浏览器准备失败，不能当作通过正式验收。随后仅追加任务单提交；远端发布身份以本轮 push 后回读及群内回交为准。

详细工作包见 HANDOFF 顶部：reviewer 承接 `P2-09-NATIVE-01-STATIC-REVIEW`，在独立工作区只读审查固定 base..result；employee 承接 `P2-09-NATIVE-COVERAGE-02`，仅补客户端/面板测试和 ACCEPTANCE 指引，不重复页面开发，不改生产核心。公司 dev/company 已核实为 source result 的祖先，可本机重核后受控快进；lead 不同时编辑员工三文件。日常 employee → reviewer → lead，组长复验必须实际执行任务单内命令；未获取源码不能称已审阅，未执行不能报通过。

本轮不执行新增 lead 测试或浏览器诊断/重跑，不将推送授权扩展为前述待批准诊断。正式集成、Windows/实机验收、独立通过与 release_ready 门禁均不改变。

历史接管记录：工作包 **P2-09-NATIVE-01**（总任务 P2-09）由 lead 负责核心生命周期、固定版本适配和管理 API。用户确认接续未提交修改，随后批准验证。接管基线为 `d8f64a8fe831d4db277c221c9bcf47d87be2b882`；原 6 个修改文件及 2 个新增文件已保存完整副本和 SHA-256 清单。后续提交与协作状态以上节为准，下方“未提交/尚未测试”等仅表示各历史批次当时的状态。

### NATIVE-01 收尾验证：浏览器准备阶段阻塞

用户批准收尾验证后，lead 实际执行了申报的完整批次，没有修复重跑。基线仍为 `d8f64a8fe831d4db277c221c9bcf47d87be2b882` 加未提交修改；固定源码清单 SHA-256 为 `1ab7ab23024e4ed9698283af6c4fcbbb0d4882119ec9c2ab6791eea524342f4b`，隔离证据目录为本 Profile scratch 下 `native-01-verification-cfbofifx`。验证期间主工作区源码哈希未变化；随后仅更新本进度记录。

| 实际命令 | 结果 | 退出码 |
|---|---|---|
| `npm test` | 417 通过，0 失败，0 跳过 | 0 |
| `python3 -m unittest discover -s tests -p 'test_native_entry_host.py'` | 3 通过、2 个 Windows 原生用例跳过 | 0 |
| `npm run validate` | 18 个组件通过 | 0 |
| `npm run build` | TypeScript / Vite 新构建通过 | 0 |
| `git diff --check` | tracked diff 通过 | 0 |
| `node tests/native-entry-browser-check.mjs` | setup 失败，checks 为空，starts/stops/opens/managedStarts 全为 0 | 1 |
| `node tests/entry-control-browser-check.mjs` | setup 失败，checks/network 为空，starts/stops/entryCalls 全为 0 | 1 |
| `node tests/s1-browser-check.mjs` | CDP_CLOSED，results/network 为空 | 1 |

除只读 diff 检查在主仓库执行外，命令均在隔离 `source/workbench` 执行。三个浏览器脚本均报告 cleaned=true；全量 Node 测试临时根仍有 p2-entry 测试目录及 Node 缓存，保留在本批隔离目录，不声称全目录清空。没有真实 Hermes/模型、依赖安装、真实实例更新、提交/推送或正式集成。包装脚本退出 0 只表示收集流程结束，**不能掩盖三个浏览器命令退出 1**。

**结论：单元/合成接口、结构检查和构建通过，浏览器端到端仍阻塞。** 现有证据只能定位为浏览器/CDP 准备阶段未完成，尚未进入页面业务断言；不能据此声称页面有业务缺陷，也不能声称环境问题已确诊或页面通过。后续需获批收集隔离 Chrome 启动诊断、修复确认的问题并重跑浏览器批次；不绕过 sandbox 或安装门禁。employee 已在群内报告恢复接入，未派重复页面开发；独立审查及 Windows 实机门禁继续保留。

### NATIVE-01 公司侧暂不可用期间的 lead 客户端开发

用户说明 reviewer/employee 暂时无法接入，要求先完成 lead 自己的开发；不将等待公司侧作为停止核心编码的理由，也不以 lead 自审替代独立复审。

- 新增 `src/domain/native-entry.ts`：固定同源 status/start/stop/open 请求，无任意 URL/命令/路径参数、无请求正文，拒绝重定向；正文读取限 4 KiB，严格校验状态组合和 202 accepted 响应。accepted 只表示请求已接受，不能直接当作 running 或停止完成。
- 新增 `src/hooks/useNativeEntry.ts`：管理身份代际隔离、卸载取消、同步重复操作门禁、请求全程截止；动作应答后重新读取状态。断线/超时/异常保持 unknown，不自动重试或重启；客户端 abort 不被视为服务端动作已取消。初始 unknown 必须显式刷新为 idle 才允许启动。
- 展示层接入契约：`useNativeEntry(managementToken)` 返回 `status:{kind,state}`、`pending`、`failed`、`canInspect`、`refresh()`、`act(action)`；kind 为 null/cli/dashboard，state 为 idle/starting/running/stopping/unknown，action 为 cli/dashboard/stop/open。展示层不得自行 fetch、持久化凭据或推导启动成功；按钮禁用不能替代服务端互斥。open 仅允许已观察到 running 的 dashboard；最终仍由服务端重核所有权与活性。
- 新增 `tests/native-entry-client.test.mjs`，覆盖响应拒绝、固定请求、重复动作、动作后状态重核、身份切换迟到成功/失败、卸载及失败后禁止自动重启。**下方 42 项通过证据只覆盖此前固定快照，不覆盖新增客户端和页面。**
- 按用户“继续推进，直到完成你的全部任务后再汇报”继续收尾：lead 补齐最小 `NativeEntryPanel` 并在 `SettingsPage` 实际调用 hook、绑定刷新/CLI/Dashboard/打开/停止动作，不再等待公司侧组件才能接线。启动/停止要求逐次勾选风险确认；身份切换重置确认，pending 禁止重复操作，unknown 禁止启动，保留显式刷新/停止。原资产面板文案改为只描述资产观察，不与独立生命周期控制区矛盾。没有部署或实际启动原生入口。
- 补齐 `native-entry-panel.test.mjs`、既有 `merge-handoff.test.mjs` 的真实模块导入与 SettingsPage 断言，并新增 opt-in `native-entry-browser-check.mjs`。浏览器脚本使用真实构建页面、原生 fetch、管理 HTTP 和真实隔离实例锁，但注入合成进程适配器；检查未认证/未确认禁止动作、启动中门禁、明确打开、停止后释放、失败 unknown、管理身份撤销；不运行真实 Hermes/模型。
- **编码收尾状态**：计划内后端核心、固定适配器、生产启动器/包策略、客户端状态管理及最小页面动作均已写入。本轮新增前端及页面已纳入上节全量测试和构建，浏览器检查在准备阶段失败；独立复审、Windows CLI 交互和进程树、U盘验收仍待，不改变 release_ready。
- 原集中验证申请已获批准并执行，结果见上节。新增诊断范围及重跑须总监决定；失败先汇报，不自动无限返工。

### NATIVE-01 首轮隔离验证结果

- 代码身份：上述 HEAD 加本轮未提交源码；复制受控源码到独立 scratch 目录，复用现有 node_modules，只在隔离树构建。完整源码清单 `source-manifest.json` 的 SHA-256 为 `2aaf5dea1ee006eb36e4bdce7d094398df4ac2633d8a1bfdbbef18094953df75`，HEAD 本身不包含本轮实现。本机证据目录为 Profile scratch 下 `native-01-verification-34v93jhn`，保存逐命令日志和 `results.json`；这是本机证据，不代表公司已取得审查材料。
- 在隔离树 `source/workbench` 执行 `node --test tests/native-entry-session.test.mjs tests/native-entry-manager.test.mjs tests/native-process-protocol.test.mjs tests/native-entry-adapters.test.mjs tests/native-entry-control.test.mjs tests/native-owned-process.test.mjs tests/legacy-entry.test.mjs tests/managed-native.test.mjs tests/open-local-browser.test.mjs tests/portable-native-entries.test.mjs tests/package.test.mjs`：**42 通过，0 失败，0 跳过，退出 0**。
- 同目录执行 `python3 -m unittest discover -s tests -p 'test_native_entry_host.py'`：**3 通过，2 跳过，退出 0**；跳过的是 Windows 直接子正常退出后后代清理、父管道 EOF 后整树退出两项。跨平台 mock/管道契约不构成 Windows 原生证明。
- 同目录 `npm run validate`：17 个组件结构检查通过，退出 0；`npm run build`：TypeScript/Vite 通过，退出 0。主仓库只读执行 `git diff --check`：退出 0，仅覆盖 tracked diff，不作为新增文件行为验证。
- 覆盖真实隔离文件/锁、合成回环管理 HTTP、注入适配器/进程/浏览器及包夹具；未启动真实 Hermes、真实浏览器或调用模型，未安装依赖、更新实例、提交、推送或正式集成。验证期间原工作区源码哈希未变化；临时夹具退出后仅余 Node 编译缓存，构建产物留在隔离树。
- **结论：本批本机检查通过，完整工作包仍待验证/开发。** 未运行全量 npm test、浏览器端到端、Windows/U盘验收；独立复审未完成，展示层与完整使用链路未完成。不得据此冻结为已验原生接口或改变 release_ready。没有失败项、没有执行修复重跑。

### NATIVE-01 接管编码增量（编码时未测，首轮证据见上节）

- 新增 `native-entry-host.py` / `native-owned-process.mjs` / `native-process-protocol.mjs`：Windows 10+ 私有 Job 的监督者留在 Job 外，使用 STARTUPINFOEX 的 JOB_LIST 在创建子进程时完成归属，避免“先创建再归入”之间监督者崩溃留下孤儿；不支持时拒绝，不走无约束降级。Dashboard 仅继承明确列出的三个标准句柄，CLI 创建独立交互控制台；原 `windows-job-host.py` 的既有 WIP 保留，不将其普通 host exit 当作新入口的树退出证明。
- 新监督协议仅发送 started / port / failed / closed 白名单事件；业务输出丢弃，不能伪造 closed。只有 Job active=0、直接进程退出、输出排空且 host 正常退出才向 session 提交 treeExited=true；管道失联、协议异常或停止超时均不据此释放锁。CLI 的 ready 表示受控进程已创建，不冒充 CLI 提示符或键盘交互已经验收。
- 新增固定版本 `native-entry-adapters.mjs`，依据本地 Git 对象 `28044757aabd34010bd9f5f3e3f82b0906b46241` 的 main/subcommand/web_server 源码核对命令：CLI 强制 --cli；Dashboard 固定 isolated、loopback、动态端口、no-open、skip-build。显式 HERMES_WEB_DIST 指向已存在且非链接的固定资产，避免上游 skip-build 缺资产时自动恢复构建；拒绝未知版本、tracked dirty、源码 .env 与非法资产。复用带单次令牌的只读 RPC 健康检查，打开前再次核对活性；URL 由服务端生成，不传凭据，不接受浏览器任意命令/路径/URL。
- 生命周期补充确认退出后的锁释放等待与 Dashboard 显式 open；管理服务新增固定 `/api/native-entry/dashboard/open`，与启动/停止共用认证、Origin、busy 和无正文/无参数限制。新增/扩充 protocol、adapter、session、HTTP 与 Python host 回归源码；Python 用例区分 mock 契约和原生 Windows 进程句柄验证，全部尚未执行。编辑工具的语法反馈不是测试、构建或 Windows 验收证据。
- **续开发增量（源码，尚未验证）**：已新增 `legacy-hermes-entry` 前台协调入口，将 Windows `launch.bat` 的受控命令路由至共享 home 锁；拒绝 daemon/service、跨 Profile 和运行环境更新路径。P2 模式的 doctor 走协调入口，更新菜单停止而不绕过锁执行。旧版本启动器、Gateway 收据及安装/恢复标记通过 `portable-entry-guard` 拒绝，不清锁、不接管外部进程。该 guard 是安装一致性检查，不是防本地修改的安全沙箱。
- `launch-managed` 已传入 `createPortableNativeEntries`，接上固定适配器、浏览器打开与持锁后 guard；Windows managed serve 同样改用 Job 外监督和完整树退出证明。补充包白名单与入口版本清单，P2 payload 仍不覆盖 P0 启动器：已有安装需有匹配启动器，否则拒绝启动，不能将本次源码直接视为现有安装的可用更新包。
- 新增/补充 managed 锁释放、native transport、受控浏览器、legacy 互斥、生产组合、HTTP 并发与关闭重试、Windows 父管道 EOF 退出用例源码。协议流 error 即使后续收到合法 closed 帧也不确认退出。启动器清单随本轮改动重新计算；上述用例均未运行，不能称为已复现或已验证修复。
- **剩余门禁**：核心接线与旧入口协调的前次定向测试/静态检查/构建已通过；后续新增客户端与页面动作已写入但未验证。独立复审与 Windows 交互/进程树验收未完成，接口尚未冻结，端到端交付未完成，公司侧暂不可接入。因此 P2-09-NATIVE-01 不报已验完成或可用，正式集成不推进。源码未提交/推送，未安装依赖、更新实例、调用模型或改变 release_ready。

用户确定：CLI 与原生 Dashboard 从工作台打开并正常使用后才进入正式集成；lead 先完成核心开发，再下发展示层任务。TUI/Desktop 不混入本版。公司侧维持暂停。

历史基线 dev/lead `289e285e38d9dd32a212f951c95ecd13ca48d809`。reviewer 报告该版本 Windows Python 12/12 通过、退出码传播缺陷关闭；这不是 lead 本机自测，也不覆盖本轮新监督器。下方有关该生产缺陷仍阻塞的文字为历史记录。

历史内部模块批次：新增 native-entry-session 生命周期模块及直接调用它的回归，固定 cli/dashboard 两种模式，启动前置 busy 门、持锁准备、启动结果不明时保留锁、完整树退出确认后才释放。当时仅内部模块，未接真实适配器、HTTP、打包或页面。总监批准后 lead 在 workbench 实际执行 `node --test tests/native-entry-session.test.mjs`，3/3 通过、零跳过、退出码 0；代码身份为上述历史基线加两个当时未提交新增文件。证据仅覆盖当时合成适配器下的重复启动、退出确认/保留锁与非法入口拒绝，不覆盖本轮修改、真实锁、进程或 HTTP。当前实现及待验状态以上方 NATIVE-01 增量为准。

## 双分支审阅与 P2-CLI-BASELINE-04

lead 已实际获取公司 `4136c30c08847b68656982b3d6971b5333935142` 并只读审查三文件与生产 Job Host，未运行测试。公司批次需返工：T1 没有 ready/go 争抢屏障，固定 sleep 清理、异常路径及退出等待不完整，Test 5 实际同进程却称子进程；生成脚本的换行转义与逐行读取须核对实际提交。T2 直接子立即退出后再 OpenProcess 存在竞态。生产退出码失败仍阻塞，核心修复归 lead。reviewer 对 lead `399e93767113a95c59bb8404dcba9da2d14661f3` 的定向 97 pass/1 skip、validate/build 通过仅为公司证据，浏览器未测；需补完整命令、退出码和固定代码身份。正式集成不推进。

下一工作包 P2-CLI-BASELINE-04：employee 在 dev/company 从上述公司 SHA 出发，仅修改原三文件。T1 建立双子 ready/go 屏障、持久逐行消息队列、有界退出及失败清理，取消固定 sleep；T2 以握手确保取得本批句柄后才允许直接子退出，所有 reader/进程有界回收，保留退出码 42 的失败断言和生产 containment mock；T3 更正证据层级并记录精确命令/退出码/环境和未测项。reviewer 在 employee 暂停后独立复验，原生产失败不要求伪造全绿；不得改生产实现、接口、依赖、真实实例或锁。验证沿用 BASELINE-03 范围，任何新清理故障停止并上报；同一失败最多三轮。详细验收见本轮群聊原始任务单，回交固定 base/result 与远端确认，不改写共享历史。

## 当前交付：三分支开发检查点

用户批准三分支方案，lead 已从共同基线 6e2f64a 创建 dev/lead，发布能力 API/页面接线及规则文档供 reviewer 取得精确源码。最终 SHA 和远端回读见本轮交付消息；不自引用提交 SHA。正式集成分支本轮不推进。公司 CLI-BASELINE-03 返工按回交属于“测试交付已修正，Windows 退出码生产缺陷仍阻塞”，不是整包功能通过；公司三文件由 employee 发布 dev/company 后再由 lead 获取审核。

本次没有新增测试执行：既有 360/360、17 组件、构建及浏览器 12/19 项为此前运行证据。阶段性 lead 复验仍待总监决定；公司 reviewer 按任务范围复审两侧固定提交。E 盘、真实模型、锁与发布资格均未变更。

## 最新派单：P2-CLI-BASELINE-03

- 用户要求避免零散补丁派单并允许经理直接向员工下发任务；本轮直接下发同一工作包的 T1 锁并发/隔离、T2 Windows Job Host 补证、T3 验收矩阵，由组长负责日常返工及实际测试后汇总，详细边界见 HANDOFF 顶部。
- 本机只读重核 HEAD 为 `6e2f64ae947117f6ccbf1efda1b55cb0e2394e4f`，保留现有全部修改；公司任务仅动不重叠的三文件，不依赖未发布的负责人核心。负责人本轮没有运行测试/构建、fetch、提交或推送。
- 已核对现有 Windows host 子 stdin=DEVNULL，不能直接当作交互 CLI 实现。员工仅补既有安全基线测试，不改核心监督或启动器；CLI 核心由 lead 后续负责，阶段性验证先报总监决定。源码传输及独立复审门禁保持未关闭。

更新：2026-10-14。**入口能力面板与版本化只读 API 已在本地接线并通过浏览器验证，尚未提交或部署；备用入口启动/互斥仍未完成。S1 未完成实机验收，P2 非 RC。**

## 2026-10-14 VIEW-02 获取、修正与页面接线

- 用户授权公司两个新增文件提交推送；负责人实际 fetch 并核对 `980d42c..6e2f64ae947117f6ccbf1efda1b55cb0e2394e4f`，确为组件与测试两文件。在独立 detached worktree 复跑原 12 项 SSR 全通过；原主工作区 7 个 WIP 文件先备份，确认与来件无重叠后快进至 6e2f64a，逐字节核对保留。
- 实际审查仍发现语义问题：未认证提示错误要求连接实例；unknown 写成探测未接入；总标题把 missing/invalid 也概括为检测到文件，且 TUI/Desktop 检查的是目录。新增两项行为断言在公司提交上失败后修正；补 enabled/不自动回调测试，旧结果隐藏断言同时检查列表不存在。组件最终 15/15，不将原缺组件导入失败当作行为红灯。
- 负责人新增严格 schemaVersion=1 客户端 decoder、16KiB 响应体限制、7 秒读取截止和新 hook；未知版本/重复或缺失条目/错误状态/意外允许启动均拒绝，不接收路径或任意错误文本。请求及身份代际隔离、旧正文成功/失败、卸载取消已覆盖。SettingsPage 实际调用新 hook 并接入公司组件；legacy API 和 hook 保留兼容，不启用启动动作。
- **本轮命令及结果**（主 workbench，分别退出 0）：定向客户端/面板/设置页 34/34；`npm test` 360/360、零失败零跳过；`npm run validate` 17 组件；`npm run build` tsc/Vite 通过；`node tests/entry-control-browser-check.mjs` methodVersion 2，12 项；`node tests/s1-browser-check.mjs` methodVersion 3，19 项。`git diff --check` 通过。
- 浏览器实际构建页面点击触发新 API，证明未认证不自动检测、无需启动 Hermes 即可检查、工作台与原生 Dashboard 分开、失败清旧结果、重试恢复和跨页管理身份撤销。检查到本轮单次点击对应一次 inspection。初次浏览器验证在重载后的 idle-status 设置阶段失败，未到达新入口验收；将夹具改为同一已加载页面内导航后通过，不冒充修复了生产启动故障。两组浏览器 cleaned=true；真实实例、模型和 Windows 终端均未执行。
- 当前主 HEAD 为公司 6e2f64a，负责人 API/接线/修正仍是本地未提交修改，HEAD 本身不包含全部新功能；没有推送、更新 E 盘或重打安装包。公司保持暂停写入；负责人新增核心仍待独立复审。完整 CLI 启动与共享 home 互斥/Windows 进程生命周期是下一核心批次，不能用只读面板完成替代。

## 2026-10-13 ENTRY / LOCK 整合验证

### ENTRY-CAP-02 开发首批与 VIEW-02 派单

- 用户要求开始开发。负责人基于 `980d42c` 亲自实现版本化只读资产能力 API，生产 control-server 已接入、打包白名单已增加模块。四个代码/测试文件为 `scripts/entry-capabilities.mjs`、`scripts/control-server.mjs`、`scripts/package-policy.mjs`、`tests/entry-capabilities.test.mjs`（相对 workbench）。旧 API 及当前 UI 保持兼容，没有启用任何备用入口。
- 先运行新测试 8 项：原基线 1 通过/7 失败（新路由未实现导致 404/缺响应字段，不是历史生产故障复现）；实现并补充并发/投影/关闭/截止/断开测试后 15/15。主工作区最终 npm test 329/329；同一生产代码的 validate 16 组件、tsc/Vite build、既有浏览器 v1 10 项和 v3 19 项全部退出 0；浏览器验证旧页面无回归，不是新能力面板验收。未启动真实 Hermes 或调用模型（仅合成回环管理 HTTP），未改生产锁，未执行 Windows 验收。
- 新接口仅输出固定版本、五类资产元数据状态与禁止启动原因；根内链接拒绝、认证和 Origin、无参数、并行上限、超时、关闭取消及错误投影已有真实回环 HTTP 测试。依赖/运行/启动安全性仍明确未验证，文件检查不能替代后续启动时重新校验。
- 正式下发 **P2-ENTRY-VIEW-02** 给公司 employee：固定接口下的两个新增展示层/测试文件，reviewer 独立复核；允许文件、props、案例和禁止项见 HANDOFF 最新节。核心锁与 Windows 交互监督仍由负责人负责，尚未完成。当前均未提交推送或部署，不改变 release_ready。

### 后续回交与当前派单

- 用户实机反馈：读取历史正文、连接实例现已正常；仅记这两项通过，不扩展为审批、断线、跨实例或四入口验收。公司 reviewer 已对 `980d42c46e207be63528c103531ff2472d9ae1a8` 回交 APPROVE；公司 Windows 全量为 305 通过、9 跳过，定向 59/59、validate/build 通过。此前独立复审未完成状态由此更新，实机其余门禁保留。
- 当前正式批次 **P2-ADAPTER-CONTRACT-01A**：对应 P2-09 四入口的只读证据盘点，作为负责人制定启动/打开接口的前置，不启动 S2/S3 核心实现。基线 `980d42c46e207be63528c103531ff2472d9ae1a8`；具体分工和边界见 HANDOFF 顶部。本轮只维护文档，没有再次构建、提交或推送。

- 用户授权各方提交推送并由负责人检查合并；共同基线 `4b2f38f648441a95923e89470ce497edc1efce09`，负责人修复 `4ff953c31335ada8581afd541bb6acaa8d0cdbf6`，公司 LOCK 测试 `d0c5fb388887f542417e4a10dbb079508d874e1a`，代码合并提交 `2cd4c0aa3a6d55ded3e406c36f71c02c017775c6`。保留双方历史，未改写提交；最终文档提交和推送结果以交付消息及远端回读为准。
- 负责人修复入口普通文件判断、检测请求与迟到正文隔离、卸载取消、错误优先展示及跨页管理身份撤销；管理失败保持 `OPERATION_FAILED`，新增固定白名单 `reason`，不输出原始异常/路径/令牌，不自动重试或回收锁。没有新增依赖或持久化。
- 审查公司测试时发现 Test 5 清理会越出自有 assets 目录，尝试删除共享临时根下的 `.p2-manager-lock`；在运行该交付测试前移除越界清理。另将无条件抛出获取结果改为意外获取时释放自有锁并明确失败，补 `reason=INSTANCE_LOCKED` 和 owner 原文保留断言，避免泛化 500 掩盖错误来源。生产锁算法不变。
- **本次实际执行**：隔离合并树与主开发工作区分别执行 `npm test`（314/314、fail 0、skip 0）、`npm run validate`（16 组件）、`npm run build`（tsc/Vite）；`node tests/entry-control-browser-check.mjs`（methodVersion 1，10 项）、`node tests/s1-browser-check.mjs`（methodVersion 3，19 项），各命令退出 0，浏览器 cleaned=true。隔离树另执行 LOCK/control-failure 定向 14/14。命令工作目录均为对应 workbench。
- 上述浏览器使用实际构建 React/Chrome 与回环 HTTP，实例启动失败及 RPC 为合成；未调用真实模型，不代表 Windows 实际启动故障已关闭。此前公司 Windows WIN 夹具验证及 LOCK 5/5 是公司回交证据，不冒充负责人 Windows 实测。
- 主仓库原三份文档先完整备份，快进后逐字节核对保留，再补本轮记录；没有覆盖原文档修改。隔离旧记录仍保留，当前任务状态以本节为准。
- **剩余门禁**：负责人生产修复的独立复审此前因额度错误未完成，不能记作独立通过；Windows/U盘、真实模型/审批仍待环境验收。CLI/Web 只检测入口文件，TUI/Desktop 未实现探测，四类原生入口启动与生命周期未完成。未重打安装包、未更新 E 盘、未删除真实锁，`release_ready:false` 不变。

唯一分支：`feat/portable-initializer`，已整合 dff159b 与 190cc89。
本文件是任务状态唯一入口；证据见 [VALIDATION](VALIDATION.md)，协作见 [HANDOFF](HANDOFF.md)。

## 2026-10-04 负责人进度回交

- 核对基线：`3252643887c61489ef3cfc6b1a2457a968ee3ab2`；本机工作区干净，远端 `feat/portable-initializer` 同 SHA。本次只更新负责人进度，不修改实现、不启动新开发或发布。
- 已完成（仓库记录）：S0 两线整合与构建修复；`c266409` 定向安全修复；`3252643` 协作执行与证据规则整理。具体修复范围及历史测试证据见下文及 VALIDATION。
- 测试：此前记录为 Linux 自动回归 172/172、16 组件检查及构建通过；本次未复跑应用测试或构建，不把历史结果当作当前实机验收。
- 未完成：S1 浏览器/真实接口整合复验；S2 学习实际产出、可信证据与受控实例持久化；S3 真实更新、入口检测与恢复等后端；S4 集中测试包及 Windows/U 盘验收。真实模型/审批闭环仍未验证，`release_ready:false` 不变。
- 交接：公司开发者与审查者分别回交自己的精确 base/result SHA、文件范围、实际命令和退出码、失败/未测项及剩余问题；本记录不替他们认定完成。负责人收到结果后核对差异，先确定唯一写入者，再下发或审查一个小批次；新功能暂停约束不因本次进度上传解除。
- 本批仅文档，没有新增依赖、接口或存储变化；不上传个人配置、令牌、会话、构建产物或公司业务数据。

## 先做什么

此前用户要求暂停新功能，先定向审查 dff159bed2c275d1b6a9c7c0c04c5b7bddf58bda；2026-10-04 已要求继续推进 P2，当前按下述小批次收口，不同时开展 S2/S3。
基于 8fe9843 的隔离修复已覆盖证据投影/不授信、存储拒绝、更新兼容门禁、恢复风险与夹具认证盲区；
用户随后授权修复并推送：补丁已应用到 feat/portable-initializer，原开发工作区复跑 172 项自动回归、16 组件检查和构建通过。
完整范围和未测项见 VALIDATION 的“dff159b 定向审查修复”；当前批次不启动 S2/S3 新开发，不改变发布资格。

1. S0 现场保存与两线整合已完成；两处 TypeScript 构建错误已修复。
2. S1 卡片管理服务接线、提交前重核和学习来源已接入；固定交付的生产守卫与调用点行为变异测试、R2 两项夹具修复和 R4 真实管理 HTTP 测试已统一整合。2026-10-08 在同一整合树上直接 Node 与 npm 各 216/216、16 组件检查、构建及实际 Chrome/React → 真实管理 HTTP 的 8 项检查通过。RPC 仍合成，真实 Hermes/模型审批及 Windows/U 盘未验；S1 不宣称全链路验收通过。旧 Windows 203/205 等记录保留在 VALIDATION，不代表当前 Linux 整合树结果。
3. S2 学习产出关联、可信证据、实例环境与受控持久化尚未完成。
4. S3 配置/真实双通道更新/原生入口、会话恢复、视觉与无障碍待完成。
5. S4 满足开发门槛后生成集中包，Windows/U 盘缺环境时明确待验。

双方只用同一分支，顺序交接精确 SHA，不同时开发和推送。

## 当前派单与回交（2026-10-04）

### 2026-10-13 WIN-BASELINE-01 正式派单

- 基线 `7a85c864cb39f9859fe9f3bb0863ff0b747b6d35`，本机核对工作区干净、分支/远程配置无变化。本轮仅更新文档，不宣称公司新任务已经执行。
- 公司回交证据：实现者报告 Windows 全量 280 项中 270 通过、1 失败、9 个 POSIX 跳过；审查者报告 HISTORY/相关管理测试 57 项通过、原 BLOCK 解除。归属为公司侧证据，不是负责人 Windows 复跑；recovery-marker 失败在前后基线均出现，根因仍未确认。
- 当前唯一实现批次 **P2-S1-WIN-BASELINE-01**：公司实现者负责原失败诊断与有证据支持的最小测试夹具修复，审查者先只读、回交后隔离复验；核心启动/锁/恢复机制若需修改，由负责人收回直接实现。具体文件白名单、先红后绿、验收与补丁回交规则见 HANDOFF 最新任务单；本批不提交推送。
- 下一候选为接口契约确认及 **P2-S3-ENTRY-01**，对应总任务 **P2-09** 的 CLI/TUI/Desktop/Web 四入口检测、接线及生命周期子批次；此处明确关联，不表示已正式启动或已完成 P2-09。不混入本次 Windows 夹具修复。

### 2026-10-13 HISTORY Git 交付批次

- 用户追加授权提交推送；目标为 origin/feat/portable-initializer，不修改 main/upstream。推送前远端 ref 实查为 e83f060，与本地 HEAD 一致；11 文件修复与已验证交付清单逐项哈希一致，四份文档随本批保存。下方“未提交/未推送”保留为先前阶段的历史记录。
- 本轮再次执行直接 Node 全量 280/280、validate 16 组件、tsc/Vite 构建与实际浏览器 v3 的 19/19，均退出 0，cleaned=true。与前次本地整合复验分开保存证据。
- 不扩大为公司侧工作区覆盖、Agent 追加任务、安装包重打、真实实例更新或发布。公司未提交四文件仍须受控保存/比对后才能同步，不能直接覆盖；Windows 既有失败和真实环境验收继续保留。

### 2026-10-13 HISTORY 本地整合与复验完成

- 用户明确批准本地整合与验证，暂不提交推送。接手仍为 c346ab4 加四份文档修改，无其他未提交/未跟踪内容；文档已完整备份并记录哈希，确认与 c346ab4..e83f060 无路径重叠后快进至固定 e83f060，再应用已交付修复补丁。
- **实现**：11 个修复文件逐一匹配此前交付清单哈希；四份文档在快进和补丁应用后逐字节保留，再追加本轮记录。修复现已在本地 feat/portable-initializer 工作区，不再只是隔离 worktree 产物；HEAD e83f060 本身不包含这份未提交修复。
- **本轮主工作区测试**：直接 Node 与 npm 各 280/280，零失败/零跳过；validate 16 组件；tsc/Vite 新构建及浏览器 v3 的 19/19 通过，cleaned=true。不是引用上一轮隔离结果，证据见 VALIDATION 最新节。
- **边界**：未创建提交、未推送或联网同步，未修改公司现场、U盘或真实实例；未重新生成安装包、未改变 release_ready。公司 Windows 既有失败与真实模型/审批/实机验收继续保留。下一步仅在另获授权后提交/推送及安排公司侧受控交接，目前不追加公司任务。

### 2026-10-13 HISTORY 负责人接管修复回交

- 用户授权审查并接管，本批负责人独立实现，不通知另两名 Agent 追加开发。公司已提交结果 e83f060 在本机 Git 对象中可读；四文件未提交补丁只收到公司机器路径与摘要，未取得字节，不冒充已应用该补丁。
- **实现**：基于 e83f060 的隔离 worktree 修复代理正文超时、管理 busy 阻塞、断开与停止/关闭取消、响应投影不匹配；恢复能力/学习 RPC 身份与管理认证分离，补断线正文清理和错误文案。保留解析后会话 ID 合法变化，不恢复旧会话执行；新增回归与浏览器夹具修复共 11 文件。
- **测试**：最终直接 Node 与 npm 各 280/280；validate 16 组件、tsc/Vite 构建通过；实际 Chrome/React/管理 HTTP、合成上游/RPC 浏览器 v3 为 19/19。新增 16 项在原 e83f060 上 2 通过/14 失败，最终补丁应用树 16/16。精确命令、身份和验证层级见 VALIDATION 最新节。
- **交付状态**：完整受控源码补丁已生成并在精确基线上验证可应用；本机开发分支仍 c346ab4，原工作现场保留，未整合、未提交/推送、未重打包或更新实例。
- **剩余门禁**：公司 Windows startup recovery marker 失败仍待平台复验；真实模型/原生审批/Windows/U盘未用本轮结果替代。下一步是确认整合范围后应用修复并重新验证，不启动依赖此门禁的 S2/S3 或 RC；不要求用户现在测试零散补丁。

### 2026-10-12 群聊正式派单与需求队列

- 统一 base：`c346ab4595ab4e3326f0b6f3c2f4bfd555c96835`，分支 `feat/portable-initializer`。负责人本机重新核对 HEAD/远程配置/干净工作区后，仅修改本轮文档；没有运行应用回归或提交/推送。
- **P2-S1-HISTORY-01：正式下发**给 @usb-project-employee，唯一实现/测试代码写入者；先失败测试再修复。生产调用点和实际页面均要覆盖，不续跑旧会话。公司不修改本轮阶段文档，证据以群聊和完整受控补丁回交，由负责人统一登记。
- **P2-S1-HISTORY-AUDIT-01：正式下发**给 @code-reviewer，先在固定基线上只读追踪历史状态生命周期，提供独立失败案例矩阵；收到精确补丁后再独立回归。两名公司 Agent 报告相同仓库路径，须确认是否共享同一目录；实现期间审查者不在该目录跑会生成产物的测试、不修改文件。
- 公司实现者报告基线测试 250 项：240 通过、1 失败、9 跳过；失败为 startup rechecks recovery marker。尚缺原始断言、逐命令退出码和独立复验，不能认定为已知 Windows 根因或“无影响”。历史 VALIDATION 的 Windows 两项失败为其他测试，不可混用。允许隔离推进 HISTORY，但 S1 全量验收保持阻塞；证据到齐后另拆 WIN-BASELINE 小批次，不混修。
- **P2-ADAPTER-CONTRACT-01：负责人本轮完成需求边界登记，详细接口调查待下一批**。固定 Hermes/CC Switch 参考身份、许可证、现有命令与配置能力、凭据写入/导入及探测威胁模型先于实现；不宣称 CC Switch 已集成。
- 后续候选顺序：HISTORY 复验及 Windows 基线失败分流 → 契约确认 → P2-S3-ENTRY-01（四入口检测、可用性与生命周期、网关中文解释）→ P2-S3-MODEL-01（中文首用与手动新增/切换、公私分类、受控测试）→ P2-S3-ENV-01（首页网络/模型/版本与兼容状态）。每批以前批验收 SHA 另行派单，不现在并行写 S2/S3，也不遗忘 S1 审批/断线/能力调用剩余验收。
- 后续需落实：配置向导不得默认安装可选工具或用完成提示掩盖失败；秘密不进浏览器持久存储/日志/导出；私有模型断线不向公有模型转发内容；探测不扫描地址段、不默认发送业务正文、不静默付费。Hermes 与 CC Switch 更新必须经版本化适配和回归，不自动覆盖本地配置。

### 2026-10-12 P2-S1-SYNC-01 三 Agent 协作接手

- 用户授权提交并推送当前修改。本轮同步已积累的修复与中文启动源码、测试、空盘使用说明和交接材料；不上传 ZIP、构建产物、运行时、个人/公司数据或配置，不修改 main/upstream。下面各批“未提交/未推送”均是当时历史状态，当前以本轮交付 SHA 和远端回读为准。
- 用户侧实测反馈（非本机独立复验）：U 盘安装和模型配置已完成；真实模型回复、多轮对话、测试文件读写、活动取消、正常停止重启通过；重启创建新会话，旧会话索引可读取。版本、环境与业务数据未做额外采集，不把这些反馈扩展成全量 Windows 验收。
- **HISTORY-01 待修复**：点击旧会话只读正文后内容一闪消失，多次点击无反应，没有可见错误，主聊天仍能发送；未确认根因，不能说数据丢失或已修复。任务范围与验收见 HANDOFF 首批任务。
- **未验收**：用户明确没有看到审批，文件操作直接完成；审批拒绝/单次批准未触发，不能记通过或直接判失效。断开重连未测试；能力卡片真实调用、提交前重核、学习准备、Windows 后代进程清理和跨实例隔离仍需对应证据。
- **首次配置边界待查**：原生配置向导曾自动尝试安装可选桌面控制依赖并超时，随后仍显示完成式提示；安装器列出宿主用户目录，是否实际写入/残留未知。不得手动重装、提权、修改策略或盲目清理；配置队列与工具开关需后续单独审查，不借本批改内核。
- 当前 P2 没有模型配置保存 UI，使用 launch.bat 的 [2] 原生向导；恢复旧会话继续聊天尚未接入。S2 可信证据/实例持久化/学习闭环，S3 配置/恢复/更新，S4 集中实机验收未完成，不将其混入 HISTORY-01。
- 三方建议：本地负责人审查统筹、公司实现 Agent 唯一写入、公司验证 Agent 独立只读复现；尚未自动派发或启动公司 Agent。接单先同步精确 SHA 并确认写入者，沿用单分支顺序交接，不并行覆盖。
- 本轮重新验证：250/250、16 组件、TypeScript/Vite 构建、浏览器 v2 10/10 通过；这些测试没有复现/关闭用户报告的历史正文问题。详见 VALIDATION 最新节。

### 2026-10-11 P2-S1-LAUNCHER-ZH-01 中文启动界面

- 交付完成：ONLINE-ZH 空盘包 370264 字节、89 个 payload，SHA-256 70fc2ce4c88f206ca1d1f02b77fc228fb9e77dce10e418a24507105956f9c92f，位于本 Profile deliveries/p2-s1-first-install-online-zh-20261011。最终解压代码 17/17、资产/认证 smoke 和真实管理 HTTP 中文命令探针通过；首次仍需联网，旧包不含此中文界面。
- 独立只读审查发现增量打包遗漏双击入口：已将 P2-Workbench.bat 加入 P2 所属白名单并补断言；不扩大增量安装器对 P0 的 launch.bat 覆盖权限。本次 ONLINE 首装归档独立核对包含这两份 BAT，中文主菜单不会遗漏。审查期间的 4 项结果为中间快照，最终新增 5 项、全量 250 项通过。
- 用户要求说明 P2 打开方式并优化启动界面、使用中文。P2 保持默认浏览器中的 Web 工作台，不引入桌面壳或新依赖；本轮不重做浏览器页面、旧 P0 维护菜单或 Hermes 原生向导。
- 实现：launch.bat 首次提示、状态/主菜单/高级工具/错误提示中文化，青色入口、黄色情况提醒；新增 [P] 工作台入口。P2-Workbench.bat 与 START_HERE.md 纳入仓库源码，P2 控制台分区显示状态、基线与操作菜单，支持 1/打开/OPEN 和 0/退出/EXIT。仅给本机无令牌 origin，不输出管理凭据；保留关闭重试和全部底层门禁。
- 检查：新增默认 5 项启动展示/入口静态/真实 line 回调回归；完整 250/250、16 组件、构建、浏览器 v2 10/10 通过。另有真实管理 HTTP + 合成浏览器打开失败探针通过，未启动 Hermes 或模型；详见 VALIDATION。
- 边界：Windows UTF-8/CRLF 与 PowerShell BOM 作静态验证，Windows 控制台字体/颜色、默认浏览器、首装与公司模型仍待实机。基线 b986738 加明确未提交修改；不沿用旧 ZIP 宣称已包含中文，不自动提交或推送。

### 2026-10-09 P2-S1-FIRST-INSTALL-01 空盘联网首次部署包

- 安装包再次复查：实际 ZIP 的 88 个 payload/CRC/清单/哈希通过；解压脚本 12 项回归、包内资产/认证检查、默认 bootstrap 的真实管理 11 项及学习提示准备通过。首次真实管理探针因测试辅助文件未复制失败，补齐探针后通过，未改包内实现。检查范围内未发现新确认阻塞缺陷；Windows 首装、公司下载/策略和模型仍待验。ZIP 不变，具体证据见 VALIDATION 最新节。
- 用户明确要在公司电脑从空 U 盘部署，之前的外壳增量包不满足这一入口。已另生成首次部署联网包，将现有 P0 启动器/初始化脚本/锁定清单与预构建 P2-S1 工作台合并到同一根目录，新增包内 P2-Workbench.bat 和 START_HERE.md；不需要先有 P0。未改内核或锁定 bootstrap，未复制个人运行时/配置。
- 当前交付是 ONLINE 初始化包，不是离线预装包：首次仍需公司电脑下载运行时、内核和依赖；公司外网/脚本策略可用性未知，遇阻停止，不把能访问模型内网当作安装外网可达。解压后依次运行 launch.bat、配置原生菜单 [2]、P2-Workbench.bat；不再要求用户先执行增量安装脚本。
- 源码 b986738 加包内生成启动入口/说明；最终 ZIP 363472 字节、88 个 payload，SHA-256 953030908ecbfdf8920e025c6d3ba0c99fb1db02590dfec0567cc3705e47f76d。本 Profile deliveries/p2-s1-first-install-online-20261009 保留 ZIP、哈希、START_HERE.md 和验证旁车。归档/解压哈希及资源认证 smoke、解压脚本 12 项生命周期回归通过。
- 默认 bootstrap 29112bef099274229cadff79cdff7bf7b99c4b77 的本轮 Linux 隔离真实管理 11 项通过；Windows 首装、公司下载、真实模型/审批仍待验，不改 release_ready。开发机未操作真实 U 盘、未下载或安装 Windows 依赖；本轮仅打包及验证，未新增 Git 提交或推送。

### 2026-10-09 P2-S1-USB-PACK-02 修复提交与替代测试包

- 用户授权提交当前修复并生成 U 盘可用 ZIP。源码提交 4090b4d0846f537ceb832d9f4464af69936ae18e，包含此前已审浏览器入口及三项生命周期修复；本地 feat/portable-initializer，未推送。下方未提交/待打包条目是历史状态。
- 从该干净提交重新跑 245/245 自动回归、16 组件、构建及浏览器 v2 10/10 后打包。最终 ZIP 为 236501 字节、35 个 payload，SHA-256 98d8505f12228a069ebe54d38befd29271e22e1f149060c9f5a94b9a6d32ffde；最终 ZIP 解压后的实际脚本 12/12 生命周期回归，以及临时合成目标安装/备份/数据保留/HTTP smoke 均通过。
- 交付目录为本 Profile deliveries/p2-s1-usb-20261009-4090b4d，含 ZIP、同名 .sha256、使用说明.md、DELIVERY-RESULTS.json。新包作为 P2-S1 集中测试包替代旧包；旧哈希 81a7115b24312ccc3c7573ead37440d56cf41aef374815438f1efefd15e5e49b 仍停用。
- 这是依赖已有 P0 Windows 便携测试根的外壳增量包，不含内核/Runtime/凭据，不是空 U 盘完整安装器；未操作真实 U 盘。Windows/U盘、公司模型/原生审批仍待用户环境验收，release_ready:false。包内文档冻结于源码提交；打包完成证据在旁车及本记录，不回写冻结 ZIP。

### 2026-10-09 P2-S1-REPAIR-01 源码修复与开发侧复验完成

- 修复后再次复查（RECHECK-02）：源码无新增改动，245 默认回归、16 组件、构建、浏览器 v2 10 项再次通过；额外三项独立异常/并发探针通过，详见 VALIDATION。检查范围内未发现新的已复现阻塞缺陷。源码为可进入集中测试打包的 P2-S1 候选；现有 ZIP 仍是停用旧包，不能将源码通过等同替代包已经交付。
- 接管补验：用户确认前一会话因额度停止并授权接管。已保存接手时全部 17 个修改/新增文件及 SHA-256 至 scratch/p2-fix-takeover-20261009。保留既有修复，在旧 HEAD 导出的隔离源码上运行接手的 11 项回归，10 失败/1 通过；当前修复版本同组 11/11。另补健康检查失败后的普通后代清理及重复停止断言，定向 12/12；当前主工作区 Node/npm 各 245/245、validate 16 组件、构建与浏览器 v2 10/10，均退出 0。下方 244 项记录为前一会话证据，本次未重复真实 Hermes 探针。
- 当前三项实现修复与本机开发侧回归完成；未提交、未推送、未生成替代 ZIP，旧包暂停不解除。下一步仅需按集中交付流程重新打包并验证最终归档；Windows/真实模型仍待公司环境验收。
- 用户授权“进行修复”。保留原八文件未提交快照及哈希，在隔离 worktree 补红灯回归、修复，再通过受控九文件补丁应用主工作区；整合前核对原快照未变及修复目标无重叠改动。HEAD 仍 3400686，未提交、未推送。
- 已修复：关闭失败也关闭 HTTP 监听并保留原错误/实例句柄，允许显式重试；启动取得锁后重核恢复标记，拒绝时释放自有锁并保留标记；POSIX 独立进程组停止及直接子进程自然退出时清理普通后代，组消失前不完成 exited、不释放实例锁。同步补齐 launcher 重试路径及 cardId 防御性守卫。
- 隔离与落地工作区均直接 Node/npm 各 244/244，validate 16 组件，构建及浏览器 v2 10/10 全通过；本轮真实 Hermes 无模型隔离管理探针 11 项通过。真实模型/审批、Windows/U盘仍待验，不把该探针拼成模型端到端。
- 本轮只修已确认边界，不新增依赖/外部端点或存储；内部 startManagedInstance 增加持锁 beforeStart 回调，只有实例启动模块传入恢复标记检查。POSIX 主动脱组不在保证范围；组无法确认消失时保留锁与未完成状态。新包须最终归档检查通过才可替代旧包；旧包暂停不解除，release_ready:false。

### 2026-10-09 P2-S1-RECHECK-01 二次审查结论：需返工，旧包暂停测试

- 用户要求再次检查当前代码；主审已复现控制服务异常关闭缺陷：instance.stop 拒绝时，close 在关闭 HTTP listener 前退出，后续 close 永远复用失败 Promise，监听仍存活且所有请求被 closing 状态拒绝。
- 复现针对实际 control-server.mjs，确认其字节与已交付 ZIP 完全一致；旧包 SHA-256 81a7115b24312ccc3c7573ead37440d56cf41aef374815438f1efefd15e5e49b 暂停用于公司测试，等待完整审查与修复。不能再把上方历史“已知问题均修复”作为现行结论。
- 独立审查已回交，主审复跑合成探针确认另两项生命周期缺陷：获取实例锁前检查恢复标记存在竞态，持锁前新增 marker 仍能到达 spawn；POSIX 停止仅终止直接子进程，后代继续活动时已报告 stopped 并释放锁。受影响源码与旧 ZIP 字节一致；不推断 Windows Job Object 路径也失败。
- 2026-10-09 重新执行 232 单测、16 组件、构建及浏览器 v2 的 10 项均通过，说明新增异常路径未被现有验收覆盖。前端 cardId 守卫遗漏属于防御性/测试缺口，当前调用链有其他校验，未认定跨卡误发。完整证据见 VALIDATION。本轮没有修改生产代码或重打包、提交、推送。
- 下一批先补三项生命周期问题的红灯回归，再隔离修复、完整复验并生成替代包；旧包不得据历史全绿恢复测试。真实模型/审批与 Windows/U 盘保持待验，不推进依赖此门禁的后续交付。

### 2026-10-08 P2-COMPANY-TEST-01 开发测试包已生成

- 用户明确将真实模型测试留到公司环境，按其说明可使用公司内网 GLM 5.2；不在本机请求模型凭据或费用授权，不把内网可达性/免费状态当作已验证事实。阶段改为先交可集中测试的开发快照，再由公司环境完成模型/Windows 证据，不将这些未验项伪造为通过。
- 本批范围是 S1 工作台外壳增量测试包，不是 P2 全功能完成：S2 实例持久化/可信证据/学习产出、S3 更新等仍有开发缺口；不因为有 ZIP 就关闭原大任务或修改 release_ready。
- 已重新运行直接 Node/npm 各 232/232、validate 16 组件、构建及浏览器方法 v2 的 10/10。候选包 35 个清单文件，ZIP 清单/CRC/逐文件哈希/敏感目录排除检查通过；临时合成 P0 目标上的只读预检、安装备份、数据保留、锁/标记释放和安装后 HTTP 资源检查通过。
- 公司操作步骤、真实/演示入口区分、停止条件、回交字段和中断恢复统一放在 ACCEPTANCE；使用已有 P0 独立 Windows 测试根，不包含内核/Runtime/配置，不安装依赖、不连接公司服务。包的确切 SHA-256 以最终随包 .sha256 为准。
- Git 基线仍 3400686 加受控未提交修改；包按逐文件哈希标识，不宣称等于干净提交。未提交、未推送，正式发布门禁不变。
- 最终 ZIP 已从归档实际解压，再跑包内安装/HTTP smoke 通过；35 个 payload 文件，外层 SHA-256 `81a7115b24312ccc3c7573ead37440d56cf41aef374815438f1efefd15e5e49b`。本 Profile deliveries/p2-company-test-20261008 中保留 ZIP、.sha256、COMPANY-TEST-RESULTS.json；公司可据包内 ACCEPTANCE 集中测试。此条为打包后记录，不回写已校验 ZIP，不将首轮 S1 测试包描述成 P2 全功能交付。

### 2026-10-08 P2-S1-REAL-NOMODEL-01 真实服务隔离复验

- 工作台基线仍为 3400686 加现有未提交浏览器批次；本轮不改生产代码、浏览器代码、依赖或个人 Hermes。固定 Hermes 源码 28044757aabd34010bd9f5f3e3f82b0906b46241，从本机 Git 对象导出到本 Profile scratch，不将本机当前内核版本冒充此验证对象。
- 已实际运行真实 Hermes 协议与真实管理生命周期两个探针，分别退出 0。协议验证认证、gateway.ready、契约 6、隔离会话创建/关闭、过期请求拒绝、历史读取和缺 provider 的终态错误；管理层 11 项布尔检查全通过，包括认证、单实例、启动/停止与锁释放、本机/外部 Origin。
- bwrap 独立网络命名空间、环境清空、个人 home 隐藏，固定源码与既有 Python 运行时只读绑定；未复制凭据、未安装依赖、未启动工具或访问模型。实际导入路径核对为固定导出源码；结束后无本批自有进程残留。
- 结论仅为“固定基线 Linux 真实服务无模型层通过”，不是浏览器→真实 Hermes→真实模型的端到端通过。模型成功回复、原生审批批准/拒绝、活动任务取消、Windows/U盘仍待验；release_ready:false 不变。详细方法和环境适配失败记录见 VALIDATION。
- 原下一步模型配置/费用确认已由上方公司测试安排替代：真实模型/审批交用户在公司独立测试实例执行，本机不借用个人配置或合成 RPC 补造证据。当前不推送、不正式发布。

### 2026-10-08 P2-S1-BROWSER-RUNNER-01 接管与复验

- 后续收尾：浏览器方法已更新为版本 2，共 10 项；补入真实管理 HTTP 准备延迟期间取消/重导入后无旧审阅，以及二次核验期间断线后显式重连无重放。构建后和直接入口复跑均 10/10；Node/npm 仍各 232/232、validate 通过。本条为当前结果，下方 8 项为版本 1 的历史证据，不相加计数。
- 用户明确授权接管工作区既有浏览器入口修改；基线 3400686。接手时为 package.json 与三个新增测试文件，原样快照及哈希保存在本 Profile scratch/s1-browser-takeover-original，未覆盖来源版本。
- 仓库工作区已有可复跑命令 `cd workbench && npm run test:s1-browser`；重新构建后执行真实 Chrome/React/管理 HTTP、合成 RPC 的 8 项检查。无需 scratch 脚本和额外依赖，不自动安装浏览器或调用模型。
- 本批审查后保留原入口和驱动实现，补齐超大 CDP 帧、预取消等待、预取消入口三项测试，以及 peer error 后后续请求成功的实际断言。驱动 16/16；直接 Node 与 npm 全量各 232/232；16 组件检查、生产构建通过；浏览器初跑和补测后两次运行均 8/8。
- 当前为本地未提交修改，未推送；HEAD 仍 3400686。未修改生产 src/scripts、依赖锁、兼容性门禁、个人配置。仓库内入口已实现并在 Linux 验证，不再把“整理可复跑入口”列为待开发；Windows 与真实 RPC/模型仍待环境验证。
- 下一批：真实 Hermes RPC/审批验证方案，先锁定独立实例、允许数据与费用范围；不直接启动真实模型或跳到 S2 存储。S1 全链路与 P2 验收仍未关闭。

真实链路后续验收按层分开，不把现有探针当作全部完成：
1. 无模型层：已按上方 REAL-NOMODEL-01 在固定源码和独立环境复验协议及管理生命周期。仅覆盖无模型范围，不绕过源码 .env 拒绝与隔离前提。
2. 模型/审批层：需另行确认独立测试实例、模型/费用额度和允许的合成数据；验证允许的一次无害工具操作与拒绝零执行，且证据须来自真实工具事件和目标结果，不由模型自述替代。
3. Windows/U盘层：使用集中测试包验证服务树、迁移和数据保留，保持待环境验证，不要求用户执行零散补丁。

### 2026-10-08 S1/R2/R4 本地统一整合

- 用户同意继续整合；负责人保存既有两份文档修改为 32b27e1，再在独立 worktree 合并固定交付 feac533，并应用已审 R2 与 R4 补丁。未纳入 49e7e7d，未覆盖公司分支或原 R2/R4 审核现场。
- 生产代码保持固定交付三文件的守卫抽取及先核验后提交；整合未新增生产功能、依赖、存储或外部接口。VALIDATION 内容冲突保留双方历史；交付重复审查报告归并为现有 VALIDATION 中的 Git 历史引用。
- 同一整合树：直接 Node 与 npm 各 216/216、零失败/零跳过；validate 16 组件、tsc/Vite build 通过。新构建的实际 Chrome 页面与真实管理 HTTP 8 项检查通过，RPC-only 夹具未覆盖 fetch/XHR。
- 本批仅本地整合提交，不推送、不发布，不调用真实 Hermes/模型；release_ready:false 不变。精确结果 SHA 以开发分支实际 Git HEAD 为准；命令、工作目录及补丁身份见 VALIDATION。
- 下一批先整理可长期复跑的浏览器验证入口及真实 Hermes RPC/审批验收方案，锁定独立实例、数据和费用边界后再执行；不把本次合成 RPC 通过作为 S2 存储实现或实机验收的授权。

### 2026-10-07 负责人临时接管：R4-HTTP-F1 本机完成

- 用户要求负责人暂时承担开发、审查和验证。当前不再向公司 Agent 派单；未假定公司侧写入已经停止，不覆盖其工作区、不推送交付分支。本节取代下方历史写入者安排。
- 基于固定 feac533 新建本机 p2-r4-lead 隔离工作区，自行完成四文件 R4 修复；未收到公司 R4 补丁，故不声称是对公司补丁的独立验收。R2 原现场及未提交补丁保留。
- 无令牌输出的进程内启动接口、真实管理 HTTP/catalog/prepare、RPC-only 夹具和 11 项回归已完成；直接 Node 与 npm 全量均 216/216，validate 16 组件和 build 通过。
- 实际 Chrome + React 页面 + 真实管理 HTTP 的 8 项断言通过；fetch/XHR 保持原生，RPC 合成。覆盖真实目录导出、连接重建、未确认零提交、双击只提交一次、方法变更拒绝和二次核验期间断线。细节与限制见 VALIDATION 最新节。
- 结论：本批 Linux 实现/自动回归/限定浏览器验证通过。四文件补丁已生成且在保留 R2 修改的审核工作区 git apply --check 通过，但未应用、未统一合并、未提交或推送。开发分支本轮只更新两份阶段文档，HEAD 仍 b11bd5a。
- 后续门禁：核对 S1/R2/R4 精确整合范围及授权后统一回归；真实 Hermes RPC/模型审批、Windows/U盘仍待验证。S2 存储实现不启动，release_ready:false 不变。自有浏览器、监听和临时测试目录已清理，无本批后台任务。

此前回交状态（2026-10-04）：R2 补丁 Linux 隔离复验 205/205、validate、build 通过；R3 已在实际 React 构建页面、合成 HTTP/RPC 传输下完成 9 项交互检查，覆盖确认、重复点击、迟到响应、断线重连、实例切换、失败与重导入。详细方法和限制见 VALIDATION；不代表真实后端联合验证或 S1 全部验收。测试补丁仍未应用到开发分支，49e7e7d 不自动整合。

### R4 原任务边界（保留供审查，当前写入安排以上方接管记录为准）

- 目标：消除 R3 浏览器中 fetch 被合成响应替换的覆盖盲区；交付可供负责人浏览器复跑的真实 control-server HTTP 测试入口。Hermes RPC 仍为明确标注的合成传输，不宣称真实 Hermes/模型端到端。
- base SHA 固定 `feac533f42c3ba5431db3079ee283b34e3c18398`，不是 delivery 分支当前 HEAD。员工在独立 detached worktree 开发，回交包含新增文件的受控补丁；不提交、不推送、不合并，不覆盖 R2 worktree。生产开发分支仍为 feat/portable-initializer；交付分支不继续追加。
- 员工为唯一测试代码写入者。允许修改 workbench/tests/s1-control-server.mjs、s1-browser-launch.mjs 及本批新建的 s1-http-harness.test.mjs、s1-rpc-only-fixture.js；必要证据以回交文本提供，负责人写入 VALIDATION。不改 src/、scripts/、依赖/锁文件或包白名单，不重写现有通用夹具。
- 先写会暴露缺口的测试，再实现：入口实际调用 startControlServer；catalog 与 prepare 回调调用 readSkillCatalog/prepareCapability 并指向新建合成 home/skills，不读取个人实例。实例启动回调只返回假连接与可计数 stop，不启动 Hermes；模拟连接端口与管理 HTTP 端口不同，管理/RPC 令牌不同。
- 浏览器侧夹具仅替换 WebSocket，不覆盖 fetch/XHR；页面静态资源、status、connection、catalog、prepare 必须走真实管理 HTTP。保留正常入口与可审计的释放机制，若需延迟控制只能为测试内部控制，不增加生产端点。
- 临时管理凭据不得打印到 stdout/stderr、共享日志或回交补丁；优先通过进程内测试对象交接。若浏览器启动需本机短时凭据文件，先报告目标平台权限方案，不擅自写入普通共享文件。脱敏报告只含端口、计数、状态和布尔断言。
- 验收：真实 HTTP 未认证/错误令牌拒绝；不同管理/RPC 令牌；目录读取不执行 Skill；第一次 prepare 不提交；修改合成 Skill 后第二次 prepare 拒绝 CHANGED；关闭入口清理自有监听与临时目录，不影响其他实例；RPC-only 夹具安装前后 fetch 身份不变。浏览器缺环境只回交“待负责人浏览器复跑”，不安装 Chromium，不把 Node 通过当 UI 通过。
- 每条记录命令、cwd、退出码：新增定向测试、npm test、npm run validate、npm run build。feac533 上未纳入 R2，Windows 原有两项失败须与本批新增回归分开报告；不得为全绿改动这两个测试或偷偷混入 R2 补丁。
- 预算：一个小批次，同一失败路径最多两轮修复；新依赖、接口扩展、真实服务/模型、权限或未知基线变化即暂停。仅已有依赖、scratch 临时文件和 loopback；不安装、不访问私人数据、不启远程监听。
- 审查者先只读核对这份接口/验收边界并回交遗漏案例；员工补丁到齐后再审查精确补丁，不并行修改或替员工提交。重点防止“真实 HTTP”其实被 fetch mock 覆盖、测试入口默认读取个人 home、令牌进入日志、清理误杀。
- 负责人接收补丁后在本机复跑实际页面→真实管理 HTTP→真实 prepare 函数（RPC 合成），独立核对生产调用链。没有真实 Hermes 证据仍不关闭对应 S1 门禁。当前只是派单，未声称员工/审查者已经开工。

### 已回交：P2-S2-CONTRACT-01（只读方案，不启动实现）

双方修正版已收到。本轮未提供已接入生产路径的可复现缺陷；存储/状态/目录摘要相关模块缺生产调用点，属于接入前约束。learningMatches 需结合调用方 epoch/revision 与清理逻辑判断；启动 fragment 是否残留属已接入链路的待验证项，不归为“未接入模块”。不批准简单增加 trusted:true、epoch 参数或替换 postMessage；实例身份、连接代次、方法版本和环境适用性分别定义。方案调查结束，暂不再重复矩阵，也不启动存储实现；以下保留原任务范围。

- 与 S1 剩余运行验证隔离并行；不以 S2 方案开始为由关闭 S1 门禁。分析代码固定 `feac533f42c3ba5431db3079ee283b34e3c18398`，R2 仅改测试不改变契约。最新派单文档位于开发分支。
- 员工：只读追踪 capability.ts、capability-storage.ts、管理服务和 prepare/learn 接线，回交“当前真实调用点 → 缺口 → 最小契约建议”矩阵。仅设计实例目录归属、卡片/证据白名单、方法版本与环境适用性、原子写入/拒绝覆盖、迁移后的复验规则。每条建议标明现有代码位置和需要用户确认的决策；不得用 localStorage 模块存在冒充已接入实例库，不把目录摘要当机器/依赖证明。
- 审查者：对同一 SHA 独立只读列出契约必须拒绝的案例：跨实例读写/旧授权继承、路径穿越与符号链接、敏感字段投影、伪造 verified、方法变更与迟到证据、写入中断保留旧数据。回交最小验收矩阵，不新增独立审查文件。
- 双方本批不修改代码/文档，不创建提交、不推送、不安装/联网查私人实例、不启动模型或服务；在当前帖子回交文本，精确说明源码证据与建议。各一轮分析，出现契约歧义集中列出，不重复运行无关测试。
- 负责人负责综合方案、锁定接口/隐私边界，再单独下发一个最小实现批次；存储方案未获确认前不得落盘接入。需要合并/发布仍单独核对授权。

以下为原始任务及派单时状态，旧“未合并/待派单”仅描述当时现场；当前写入安排与整合结果以上方 2026-10-08 记录和 VALIDATION 为准，整体路线见总计划。

### 已核实提交链

- 开发基线 `ffa1ef07298a18c74618cad110ba9f589af29087`；与交付的共同祖先是 `3252643887c61489ef3cfc6b1a2457a968ee3ab2`。
- 交付提交依次为 `f27876b`（初版）、`fcd8212`（提取生产守卫但引入调用顺序回归）、`284518b`（恢复短路）、`7a655b8`（真实源码 AST 测试）、`451c8f5`（内存变异）、`20e89c7`（行为变异证据）、`feac533`（审查记录）。中间提交不单独作为可交付版本。
- 交付终点 `feac533f42c3ba5431db3079ee283b34e3c18398`，相对共同祖先共 11 个文件；员工结果为 10 文件，审查记录追加 1 文件，不视为冲突。
- 29/29 与 Windows 全量 203/205 为交付方证据，不是负责人复跑结果；浏览器端到端和真实链路仍未闭环。

### 员工任务：P2-S1-R2-WIN（唯一代码写入者）

- base SHA：`feac533f42c3ba5431db3079ee283b34e3c18398`。当前已有 `delivery/p2-s1-r1` 与单分支规则不一致，暂仅保留为冻结交付对象，本批不继续扩散分支或推送该分支；在本机隔离 worktree 以此 SHA 检查和修复，回交完整受控补丁，由负责人审查后统一整合。不得修改原开发现场。
- 目标：定位 `installer.test.mjs` 与 `skill-catalog.test.mjs` 的 Missing expected rejection，区分测试夹具问题与真实平台缺陷。先在共同祖先与交付终点的隔离目录分别复跑并保留失败断言，再制作最小复现；不能只凭 Linux 通过断言 NTFS 根因。
- 允许改动：上述两个测试文件及其确有必要的专用测试辅助文件；回交测试证据供负责人并入 VALIDATION。生产文件只读；若证明为生产缺陷，交回复现与最小修复建议，等待扩展该批范围。不新增长期报告文件。
- 接口契约：安装失败仍须保留/恢复数据；目录碰撞不得放宽为接受；不得跳过 Windows 测试、删除安全断言或把失败改成成功。新增回归先暴露问题再修复。
- 验收：两个场景须分别说明故障注入是否实际发生、观察到的异常/回滚与目录条目；如可在允许范围修复，复跑定向测试、完整测试、validate、build，逐条记录退出码；仍失败如实交回，不以范围外失败冒充通过。
- 环境：仅隔离临时目录、已有依赖、合成文件和本机回环测试；不安装软件，不访问个人配置/公司数据，不调用模型，不操作真实 U 盘或真实安装目录。仅清理本批自己创建的进程和目录。
- 预算：每个失败路径最多两轮诊断/修复，达到上限或出现未知修改、基线变化、新依赖/权限需求即暂停报告；不要循环重试。

### 审查者任务：P2-S1-R2-AUDIT（并行只读）

- 对象固定为 `3252643887c61489ef3cfc6b1a2457a968ee3ab2..feac533f42c3ba5431db3079ee283b34e3c18398`；不再泛化复述 APPROVE，不修改/提交/推送。
- 按 ACCEPTANCE 的 S1 门槛核对真实 React 调用路径、HTTP 与浏览器夹具边界；重点区分域守卫测试与实际断线/迟到响应/重复点击测试。每个缺口给出文件位置、已覆盖层级及一条可执行验收案例。
- 检查新增浏览器启动脚本的临时管理令牌输出、日志分享边界及包白名单；令牌只可在本机临时交接使用，不进入共享证据。核查新增独立审查文档如何并回 VALIDATION，避免重复状态源。
- 一轮只读审查后在本帖回交证据矩阵与阻塞；不安装浏览器、不运行真实实例、不替员工修复，也不替负责人宣布 S1 验收。

### 负责人职责与后续门禁

- 保持开发分支不纳入未验交付；负责 Linux 隔离复验、浏览器环境核对与后续 S1 浏览器补证批次，以及 S2 存储/证据契约审批。派单时仅完成 Git 与静态差异核对；最新复验结果见本节顶部，不声称有后台任务运行。
- 员工补丁和审查矩阵均回交后，先审查精确差异，再决定整合及下一批。真实模型/审批、Windows 服务树、U 盘迁移未验项不因本批关闭而消失。
- 统一回交：任务 ID、base/result SHA（无提交写明补丁）、全部新增/修改文件、命令/目录/退出码、失败和未测范围、接口/存储/隐私副作用、进程归属、下一步建议。补丁须包含新增文件且排除依赖与敏感数据。
- 当前帖子作为协调入口；重启/换会话先读 AI_GUIDE、project_plan、PROGRESS-GUIDE、HANDOFF 和相关 VALIDATION，再核对 HEAD/写入者。收到任务不等于已执行，回交不等于负责人验收。

## 当前任务清单

以下描述整合后的实现范围；已通过构建不等于真实功能闭环或最终验收。
P2-17 保留提交前重核逻辑，仍需浏览器与目标实例验证。

### 任务清单

- [-] **P2-01** 从 Stitch 导出/同步 UI 文件、设计 token、页面清单和交互说明到仓库。六屏已有历史读取与视觉核对记录，颜色/样式仍待校准；映射见 [工程手册](ENGINEERING.md#design)。
- [-] **P2-02** 前端构建、便携包、安装/恢复。已有开发快照与白名单校验，未形成 RC；安装恢复不等于业务任务回滚。
- [-] **P2-03** 适配 `hermes serve` 的方法、事件与版本契约。Linux 隔离探针已有证据；目标 Windows 与真实模型/工具链路待验。
- [-] **P2-04** 自有服务启动、单实例、健康检查、安全停止及断线状态。Linux 已部分验证；Windows 进程树与重连待验，不自动重放消息。
- [-] **P2-05** 对话、流式输出、工具活动、历史会话、日志和错误摘要部分已实现。历史索引与最近 50 条正文只读入口已接入，隔离 HTTP 探针通过；浏览器整合及会话恢复待完成，恢复可能继续执行，必须明确确认与状态核对。
- [-] **P2-06** `/tasks` 已接当前连接的轮次/工具事件、审批等待和中断状态，内部导航保留连接，合成协议浏览器测试通过；模拟流程移至 `/tasks/demo`。真实模型整合与持久化历史待完成，不自建调度器或伪造百分比。
- [-] **P2-07** 适配 Hermes 审批，展示实际提供的原因、命令、范围与风险；未知字段明确提示。已有单次批准/拒绝，真实执行待验；不另建授权系统。
- [-] **P2-08** 展示真实取消、超时、失败与恢复结果；取消不等于撤销。只在具体工具/Skill 支持并验证时显示业务恢复成功，不实现通用一键回滚。
- [-] **P2-09** CLI/Dashboard 生产接线、互斥、页面就绪及失败诊断已有开发实现和分层隔离证据；ENTRY-11集中验证已通过。TUI/Desktop 和 Windows 原生交互仍未验收，不以能力检测代替可用入口。
- [-] **P2-10** 两种模拟流程验证 UI 不绑定业务；保留打印机/文档归档夹具，不再开发独立执行引擎。真实复用验收归 P3。
- [-] **P2-11** 无障碍、键盘、高 DPI、中英文与错误恢复；已有基础样式，完整矩阵未验。
- [-] **P2-12** 盘点 Agent/Profile、提示词、Skills、MCP 的上游接口和版本限制；初步源码矩阵见 [接口清单](ENGINEERING.md#interfaces)，完整字段/敏感信息审计和隔离验证待完成。与 P1 共用配置适配，不另造配置格式。
- [-] **P2-13** 最小配置入口接线：可用 Skills 缓存快照、排除会话读取的 Profile 摘要已接实验页，隔离接口探针通过；选择配置/Skill 与完整真实整合仍待完成。完整创建、搜索、安装和发布管理在 P3 分批接入。
- [-] **P2-14** 汇总集中测试包、哈希、完整操作清单与已知限制；当前清单草案见 [P2 验收](ACCEPTANCE.md)，不得把开发快照标为正式交付。
- [ ] **P2-15** 接入已确认的双通道更新 UI：自动检查与通知、明确确认后安装，内核复用上游更新器、外壳复用便携安装/恢复；兼容性未知不静默应用。当前设置页仅占位。频率、离线退避与更新来源在实现时固化并验证，P4 扩展成熟化而非重复建设。

### 能力复用入口增量（开发中，尚未完成真实闭环）

- [-] **P2-16** 建立“我的能力”卡片入口：已实现定义模型、草稿 JSON 导入/导出、名称/目标/输入项/Skill 或 Bundle 引用及声明指纹展示；新增固定实例 home/skills 子树指纹目录导出，不执行或自动发布。适用环境、依赖、实例库持久化与真实验证证据待接入。卡片不包含自有流程调度逻辑。
- [-] **P2-17** 卡片执行适配：已接单 Skill 的参数预览、当前实例指纹核验、请求审阅、确认后二次核验与 prompt.submit；实例身份/连接代次不匹配拒绝，切换卡片取消准备，当前会话保存卡片 ID/方法指纹及请求。Bundle 不支持，依赖/适用性由 Hermes 在读取方法后实际检查；浏览器防重放、真实 Skill 执行与持久化结果关联待验。Precheck/Execute/Verify 不由 UI 自动推进成成功。
- [-] **P2-18** 从执行记录发起“整理为可复用技能”：已用指纹锁定的上游纯提示构造器准备学习请求，展示来源、范围及全文，经确认后提交当前连接；不经可能执行快捷命令的 command.dispatch。隔离构造器探针和合成浏览器确认链通过。实际 Skill 文件产出、变更审阅、重新验证及证据持久化仍待完成；提示词不是文件写入沙箱。
- [-] **P2-19** 草稿、待验证、已验证、需重新验证已有纯数据判断规则，绑定方法指纹与环境；导入/导出一律为草稿，不携带外部验证证据。可信证据采集、持久化和完整状态 UI 待接入；方法变更不继承旧验证，保留历史成功记录仍需实现。

P2 交付上述 UI/协议适配与测试证据，P3 负责真实方法内容和跨电脑复验。
“一次成功，多次复用”是目标，不表示一次成功后永远有效；草稿与外部未验证 Skills 单独展示。

### P2 验收条件（含能力复用入口）

- Workbench 不依赖解析 TUI 文本获取核心状态。
- 真实聊天、工具活动、审批和取消通过整合验证；模拟与真实界面明确区分。
- 配置与 Skill 入口复用 Hermes 已有能力；任务状态只能来自实际事件，缺少信息不伪造。
- 只有实际支持并验证的恢复才显示成功，不以模拟回滚作为业务恢复验收。
- Workbench 崩溃不会损坏 Hermes 数据，用户仍能使用原 CLI/TUI。
- 能力卡片与实际 Skill/Bundle、版本及证据一致；生成 Skill 不等于验证通过，卡片输入不复制旧机凭据或授权。
- `/learn` 的发起、草稿产出、失败和写入确认有可核对状态；失败经验进入排错参考，不自动标为成功方法。



## 进度报告规则

- P2-09/15 在外部提交有 UI/域逻辑，但真实后端未接，本机主线仍是占位，保持未完成。
- P2-18 学习来源传递与失效处理已接入；实际草稿产出、审阅及证据仍有开发缺口。
- P2-19 的 localStorage 工具模块不是便携持久化设计；需先核定目录、字段与信任边界。
- 不把 151 测试与 115 测试相加作为交付数量，也不依据它们报精确完成百分比。
- 历史浏览器验证不覆盖后续修改；当前证据见 [VALIDATION](VALIDATION.md)。
- 达成 [ACCEPTANCE](ACCEPTANCE.md) 后再更新发布资格，不能为了构建包手改门禁。
