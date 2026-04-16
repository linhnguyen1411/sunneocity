$nodeDir = Join-Path $env:ProgramFiles 'nodejs'
if (Test-Path (Join-Path $nodeDir 'npm.cmd')) {
  if ($env:Path -notlike "*${nodeDir}*") {
    $env:Path = "$nodeDir;$env:Path"
  }
}
