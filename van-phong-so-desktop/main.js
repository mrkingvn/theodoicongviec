/* Văn phòng số — bản máy tính (Electron), chạy không cần mạng */
const {app,BrowserWindow,protocol,net,shell,Menu,session}=require('electron');
const path=require('path');const {pathToFileURL}=require('url');
const WEB=path.join(__dirname,'web');
protocol.registerSchemesAsPrivileged([{scheme:'app',privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true,corsEnabled:true}}]);
app.userAgentFallback=app.userAgentFallback.replace(/[^\x20-\x7e]/g,'');
if(!app.requestSingleInstanceLock()){app.quit()}
let win=null;
const isInside=p=>{const r=path.relative(WEB,p);return r&&!r.startsWith('..')&&!path.isAbsolute(r)};
function create(){
  win=new BrowserWindow({width:1320,height:880,minWidth:380,minHeight:560,title:'Văn phòng số',icon:path.join(__dirname,'icon.png'),autoHideMenuBar:true,backgroundColor:'#ffffff',
    webPreferences:{contextIsolation:true,sandbox:true,spellcheck:false,plugins:true}});
  win.removeMenu();
  win.loadURL('app://local/index.html');
  /* liên kết ra ngoài mở bằng trình duyệt; file PDF/ảnh tạo trong ứng dụng mở cửa sổ riêng để xem, in */
  win.webContents.setWindowOpenHandler(({url})=>{
    if(url.startsWith('blob:')||url.startsWith('app://'))return{action:'allow',overrideBrowserWindowOptions:{width:1000,height:900,autoHideMenuBar:true,title:'Xem / In',webPreferences:{plugins:true,sandbox:true}}};
    if(/^(https?|mailto|tel):/i.test(url))shell.openExternal(url);
    return{action:'deny'}});
  win.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith('app://')){e.preventDefault();if(/^https?:/i.test(url))shell.openExternal(url)}});
  /* phím tắt: F5 tải lại, Ctrl +/- phóng to, Ctrl+P in, F11 toàn màn hình, F12 công cụ */
  win.webContents.on('before-input-event',(e,i)=>{if(i.type!=='keyDown')return;const c=i.control||i.meta;
    if(i.key==='F5'){win.reload();e.preventDefault()}
    else if(c&&(i.key==='='||i.key==='+')){win.webContents.setZoomLevel(win.webContents.getZoomLevel()+0.5);e.preventDefault()}
    else if(c&&i.key==='-'){win.webContents.setZoomLevel(win.webContents.getZoomLevel()-0.5);e.preventDefault()}
    else if(c&&i.key==='0'){win.webContents.setZoomLevel(0);e.preventDefault()}
    else if(c&&i.key.toLowerCase()==='p'){win.webContents.print({});e.preventDefault()}
    else if(i.key==='F11'){win.setFullScreen(!win.isFullScreen());e.preventDefault()}
    else if(i.key==='F12'){win.webContents.toggleDevTools();e.preventDefault()}});
}
app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
app.whenReady().then(()=>{
  protocol.handle('app',req=>{const u=new URL(req.url);let p=decodeURIComponent(u.pathname);if(p==='/'||!p)p='/index.html';
    const f=path.normalize(path.join(WEB,p));if(!isInside(f))return new Response('Không tìm thấy',{status:404});
    return net.fetch(pathToFileURL(f).toString())});
  /* micro, máy ảnh: chỉ cho trang của ứng dụng; vị trí và quyền khác: từ chối */
  session.defaultSession.setPermissionRequestHandler((wc,perm,cb,d)=>cb(['media','clipboard-sanitized-write','clipboard-read','fullscreen'].includes(perm)&&String(d.requestingUrl||wc.getURL()).startsWith('app://')));
  create();
  app.on('activate',()=>{if(!BrowserWindow.getAllWindows().length)create()});
});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit()});
