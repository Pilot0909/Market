$port = 5173
$ips = Get-NetIPAddress -AddressFamily IPv4 |
  Where-Object {
    $_.IPAddress -notlike '127.*' -and
    $_.IPAddress -notlike '169.254.*'
  } |
  Select-Object -ExpandProperty IPAddress

Write-Host ""
Write-Host "=== Market: доступ с телефона ===" -ForegroundColor Green
Write-Host ""

if (-not $ips) {
  Write-Host "Не найден IP в локальной сети. Подключите ПК к Wi-Fi." -ForegroundColor Yellow
} else {
  foreach ($ip in $ips) {
    Write-Host "  http://${ip}:$port" -ForegroundColor Cyan
  }
}

Write-Host ""
Write-Host "Телефон должен быть в той же Wi-Fi сети, что и компьютер." -ForegroundColor Gray
Write-Host "Не используйте localhost и не открывайте сайт через мобильный интернет." -ForegroundColor Gray
Write-Host ""

$ruleName = "Market Vite Dev $port"
$existing = Get-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue
if (-not $existing) {
  try {
    New-NetFirewallRule -DisplayName $ruleName -Direction Inbound -Action Allow -Protocol TCP -LocalPort $port | Out-Null
    Write-Host "Правило брандмауэра Windows добавлено для порта $port." -ForegroundColor Green
  } catch {
    Write-Host "Не удалось добавить правило брандмауэра. Запустите PowerShell от имени администратора." -ForegroundColor Yellow
  }
} else {
  Write-Host "Правило брандмауэра для порта $port уже есть." -ForegroundColor Green
}

Write-Host ""
Write-Host "Запускаем сервер..." -ForegroundColor Green
Set-Location (Split-Path $PSScriptRoot -Parent)
npm run dev:phone
