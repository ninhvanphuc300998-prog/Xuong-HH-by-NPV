// Đánh dấu cho giao diện biết đang chạy trong ứng dụng máy tính và cầu nối tới các kênh giọng đọc miễn phí.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktopApp', {
  isDesktop: true,
  platform: process.platform,
  tts: (engine, opts) => ipcRenderer.invoke('tts', engine, opts),
  sysVoices: () => ipcRenderer.invoke('sysVoices')
});
