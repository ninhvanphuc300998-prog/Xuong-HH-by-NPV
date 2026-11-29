@echo off
rem Mở ứng dụng trong cửa sổ riêng, không có thanh địa chỉ (cần Chrome hoặc Edge). Không cần cài đặt gì.
set APP=%~dp0app\index.html
where chrome >nul 2>nul && (start "" chrome --app="file:///%APP:\=/%" & exit /b)
start "" msedge --app="file:///%APP:\=/%"
