@echo off
chcp 65001 >nul
echo.
echo === Market: разрешить доступ с телефона ===
echo.

net session >nul 2>&1
if %errorlevel% neq 0 (
  echo Запустите этот файл ОТ ИМЕНИ АДМИНИСТРАТОРА:
  echo   ПКМ по allow-phone-access.bat -^> "Запуск от имени администратора"
  echo.
  pause
  exit /b 1
)

netsh advfirewall firewall delete rule name="Market Vite Dev 5173" >nul 2>&1
netsh advfirewall firewall add rule name="Market Vite Dev 5173" dir=in action=allow protocol=TCP localport=5173
netsh advfirewall firewall delete rule name="Market Vite Preview 4173" >nul 2>&1
netsh advfirewall firewall add rule name="Market Vite Preview 4173" dir=in action=allow protocol=TCP localport=4173

echo Правила брандмауэра добавлены для портов 5173 и 4173.
echo.
echo Ваши адреса для телефона:
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /i "IPv4"') do echo   http://%%a:5173
echo.
echo 1. Телефон и ПК — в одной Wi-Fi сети
echo 2. На телефоне отключите мобильный интернет / VPN
echo 3. В браузере введите адрес выше (не localhost)
echo.
pause
