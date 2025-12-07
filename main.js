const { app, BrowserWindow, globalShortcut, ipcMain } = require('electron');
const path = require('path');

let win;
let isTitleBarHidden = false;
let isTransparent = false;
let isIgnoreMouseEvents = false;
let isHidden = false;

function createWindow() {
  win = new BrowserWindow({
    width: 800,
    height: 450,
    frame: false,  // 禁用原生标题栏
    alwaysOnTop: true,  // 窗口始终在前
    zIndex: 9999,       // 更高的 Z-index，确保窗口优先显示
    webPreferences: {
      nodeIntegration: false,  // 禁用 Node.js 集成，增强安全性
      contextIsolation: true,  // 开启上下文隔离，确保安全
      preload: path.join(__dirname, 'preload.js'),  // 载入预加载脚本
      webSecurity: false, // 禁用 web 安全策略，允许外部链接的打开
      webviewTag: true,
    },
  });

  // 加载 index.html 作为主窗口
  win.loadFile('index.html'); // 加载本地的 HTML 文件，而不是直接加载 URL

  

  // 在 BrowserWindow 的 webContents 上监听 did-attach-webview 事件
  win.webContents.on('did-attach-webview', (event, webContents) => {
    console.log('New webview attached!');
    
    // 对 webContents 监听 will-navigate 事件
    webContents.on('will-navigate', (e, url) => {
      console.log('Navigation to:', url);
      e.preventDefault();  // 阻止默认的跳转行为

      // 发送被阻止的 URL 到渲染进程
      win.webContents.send('blocked-url', url);
    });

    webContents.on('new-window', (e, url) => {
      console.log('blocking!', url);
      e.preventDefault();  // 阻止默认的跳转行为

      // 发送被阻止的 URL 到渲染进程
      win.webContents.send('blocked-url', url);
    });

    
  });

  



  // 监听窗口最大化事件
  win.on('maximize', () => {
    win.webContents.send('window-maximized', true);  // 向渲染进程发送最大化事件
  });

  // 监听窗口恢复事件
  win.on('unmaximize', () => {
    win.webContents.send('window-maximized', false);  // 向渲染进程发送恢复事件
  });

  // 监听窗口关闭
  win.on('closed', () => {
    win = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  // 注册全局快捷键
  registerShortcuts();
});

// 注册全局快捷键
function registerShortcuts() {
  globalShortcut.register('0', () => {
    isHidden = !isHidden;
    win.setOpacity(isHidden ? 0 : isTransparent ? 0.75 : 1);
  });



  globalShortcut.register('9', () => {
      // 切换透明度
    isTransparent = !isTransparent;
    win.setOpacity(isTransparent ? 0.75 : 1);

    // 切换鼠标穿透状态
    isIgnoreMouseEvents = !isIgnoreMouseEvents;
    win.setIgnoreMouseEvents(isIgnoreMouseEvents);

    isTitleBarHidden = !isTitleBarHidden;
    win.webContents.send('toggle-titlebar', isTitleBarHidden); // 通知渲染进程隐藏或显示标题栏
  });



  // 注册视频控制快捷键
  globalShortcut.register('5', () => {
    if (win) {
      win.webContents.send('video-control', 'rewind'); // 向渲染进程发送命令
    }
  });

  globalShortcut.register('6', () => {
    if (win) {
      win.webContents.send('video-control', 'forward'); // 向渲染进程发送命令
    }
  });

  globalShortcut.register('`', () => {
    if (win) {
      win.webContents.send('video-control', 'toggle'); // 向渲染进程发送命令
    }
  });

 
}



// 处理窗口控制事件
ipcMain.on('window-control', (event, action) => {
  if (action === 'minimize') {
    win.minimize();
  } else if (action === 'maximize') {
    if (win.isMaximized()) {
      win.restore(); // 如果已经最大化，则恢复窗口
    } else {
      win.maximize(); // 最大化窗口
    }
  } else if (action === 'close') {
    win.close();
  }
});


app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});


