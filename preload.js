const { contextBridge, ipcRenderer } = require('electron');



// 监听 'toggle-titlebar' 消息来切换标题栏的显示/隐藏
ipcRenderer.on('toggle-titlebar', (event, isHidden) => {
  const titleBar = document.getElementById('title-bar');
  if (titleBar) {
    titleBar.style.display = isHidden ? 'none' : 'flex'; // 控制标题栏显示/隐藏

  }
});



contextBridge.exposeInMainWorld('electron', {
    // 暴露窗口控制 API
    windowControl: (action) => ipcRenderer.send('window-control', action),
  
    // 暴露窗口最大化状态监听
    onMaximized: (callback) => ipcRenderer.on('window-maximized', callback),

    onNavigateTo: (listener) => {
      ipcRenderer.on('blocked-url', (event, url) => {
        listener(url); // 调用渲染进程的监听器
      });
    },
    onControlVideo: (callback) => {
      ipcRenderer.on('video-control', (event, command) => {
        callback(command);
      });
    },

});