# Starts the orchestrator with the models chosen in workflow.conf.
Set-Location $PSScriptRoot
$git = (Get-Command git -ErrorAction SilentlyContinue).Source
if (-not $git) { Write-Host 'Git for Windows is needed: https://git-scm.com'; exit 1 }
$bash = Join-Path (Split-Path (Split-Path $git)) 'bin\bash.exe'
if (-not (Test-Path $bash)) { Write-Host "Git Bash was not found at $bash"; exit 1 }

& $bash scripts/wf.sh apply
if ($LASTEXITCODE -ne 0) { exit 1 }

$conf = @{}
foreach ($line in Get-Content workflow.conf) {
    if ($line -match '^([A-Z_]+)="([^"]*)"') { $conf[$Matches[1]] = $Matches[2] }
}
& claude --model $conf['ORCHESTRATOR_MODEL'] --effort $conf['ORCHESTRATOR_EFFORT'] @args
