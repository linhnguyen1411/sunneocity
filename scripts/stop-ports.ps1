# Tat process dang LISTEN tren cac port dev (sun-tower + thuong gap)
$ErrorActionPreference = 'SilentlyContinue'

$root = Split-Path $PSScriptRoot -Parent
if (-not (Test-Path (Join-Path $root 'package.json'))) {
  $root = (Get-Location).Path
}

$ports = [System.Collections.Generic.HashSet[int]]::new()
foreach ($p in @(3001, 3002, 3000, 3010, 5173, 4173)) { [void]$ports.Add($p) }

$envFile = Join-Path $root '.env'
if (Test-Path $envFile) {
  Get-Content $envFile | ForEach-Object {
    if ($_ -match '^\s*PORT\s*=\s*(\d+)\s*$') {
      [void]$ports.Add([int]$Matches[1])
    }
  }
}

$pidsToKill = [System.Collections.Generic.HashSet[int]]::new()
foreach ($port in $ports) {
  Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue | ForEach-Object {
    if ($_.OwningProcess -gt 0) { [void]$pidsToKill.Add($_.OwningProcess) }
  }
}

foreach ($pid in $pidsToKill) {
  $proc = Get-Process -Id $pid -ErrorAction SilentlyContinue
  $name = if ($proc) { $proc.ProcessName } else { '?' }
  Write-Host "Port listener PID $pid ($name) -> dang tat..."
  Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
}

if ($pidsToKill.Count -eq 0) {
  Write-Host "Khong co process LISTEN tren cac port: $(($ports | Sort-Object) -join ', ')"
}
