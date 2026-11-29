// Vỏ ứng dụng máy tính (Electron) cho Xưởng Hoạt Hình.
// Chỉ nạp file giao diện nằm trong ứng dụng, không nạp trang web nào khác.
const { app, BrowserWindow, Menu, shell, session, ipcMain } = require('electron');
const engines = require('./tts-engines');
const path = require('path');

// Cho phép phát âm thanh ngay khi cần (xem trước, nghe thử giọng).
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  let win = null;
  app.on('second-instance', () => {
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });

  function createWindow() {
    win = new BrowserWindow({
      width: 1500,
      height: 950,
      minWidth: 1100,
      minHeight: 700,
      title: 'Xưởng Hoạt Hình',
      backgroundColor: '#1d1a16',
      autoHideMenuBar: true,
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        // Ứng dụng chỉ chạy nội dung cục bộ. Tắt webSecurity để gọi được API AI/giọng đọc
        // (Gemini, OpenAI, ElevenLabs, Azure...) mà không vướng CORS của trình duyệt.
        webSecurity: false,
        // Không làm chậm khi cửa sổ bị che hoặc thu nhỏ lúc đang xuất video.
        backgroundThrottling: false
      }
    });
    win.loadFile(path.join(__dirname, 'app', 'index.html'));
    win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
    win.webContents.on('will-navigate', (e, url) => {
      if (!url.startsWith('file://')) { e.preventDefault(); shell.openExternal(url); }
    });
    win.on('closed', () => { win = null; });
  }

  // Giọng đọc miễn phí (Edge, hệ điều hành, Google Dịch, StreamElements)
  ipcMain.handle('tts', async (e, engine, opts) => { const r = await engines.synth(engine, opts); return { data: r.data, mime: r.mime }; });
  ipcMain.handle('sysVoices', async () => { try { return await engines.listSysVoices(); } catch (err) { return []; } });

  app.whenReady().then(() => {
    // Cho phép micro (ghi âm giọng đọc), từ chối các quyền khác.
    session.defaultSession.setPermissionRequestHandler((wc, permission, cb) => {
      cb(permission === 'media' || permission === 'audioCapture');
    });
    Menu.setApplicationMenu(Menu.buildFromTemplate([
      { label: 'Tệp', submenu: [{ role: 'quit', label: 'Thoát' }] },
      { label: 'Chỉnh sửa', submenu: [
        { role: 'undo', label: 'Hoàn tác' }, { role: 'redo', label: 'Làm lại' }, { type: 'separator' },
        { role: 'cut', label: 'Cắt' }, { role: 'copy', label: 'Sao chép' }, { role: 'paste', label: 'Dán' }, { role: 'selectAll', label: 'Chọn tất cả' }
      ] },
      { label: 'Xem', submenu: [
        { role: 'reload', label: 'Tải lại' }, { role: 'togglefullscreen', label: 'Toàn màn hình' },
        { role: 'zoomIn', label: 'Phóng to' }, { role: 'zoomOut', label: 'Thu nhỏ' }, { role: 'resetZoom', label: 'Cỡ chuẩn' },
        { type: 'separator' }, { role: 'toggleDevTools', label: 'Công cụ nhà phát triển' }
      ] }
    ]));
    createWindow();
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
  });

  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
}
