import {app,BrowserWindow,session,dialog,screen} from 'electron';
import {fileURLToPath} from 'node:url';
import {bootDesktop} from './host.mjs';
import {startInstallerGui} from '../../workbench/scripts/installer-gui-server.mjs';

// Static imports preserve pre-ready setup. Do not top-level-await bootDesktop:
// it waits for app.ready, which needs the main module evaluation to finish.
// The app ships in resources/app; the UI and installer stay in their original
// package locations. No shell/browser opener or renderer-to-Node bridge.
void bootDesktop({app,BrowserWindow,session,dialog,screen},{
 packageRoot:fileURLToPath(new URL('../../',import.meta.url)),
 startService:startInstallerGui,
}).catch(()=>{dialog.showErrorBox('安装器启动失败','无法初始化独立安装窗口，请保留安装包。');app.exit(1);});
