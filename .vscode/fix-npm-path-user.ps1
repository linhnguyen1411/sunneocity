$nodeDir = Join-Path $env:ProgramFiles 'nodejs'
if (-not (Test-Path (Join-Path $nodeDir 'npm.cmd'))) {
  Write-Host "Khong tim thay npm tai: $nodeDir"
  exit 1
}
$userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
if ($userPath -like "*${nodeDir}*") {
  Write-Host "Da co trong User PATH."
  exit 0
}
$newUserPath = if ([string]::IsNullOrWhiteSpace($userPath)) { $nodeDir } else { "$nodeDir;$userPath" }
[Environment]::SetEnvironmentVariable('Path', $newUserPath, 'User')
Write-Host "Da them Node vao User PATH. Dong het Cursor roi mo lai."
