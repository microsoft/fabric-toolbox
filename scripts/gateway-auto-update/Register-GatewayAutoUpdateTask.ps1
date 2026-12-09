<#
.SYNOPSIS
    Registers a weekly scheduled task (as SYSTEM) that runs Update-Gateway.ps1.
    Run once, elevated, on the machine that should perform the updates.
#>
param(
    [Parameter(Mandatory)] [string] $TenantId,
    [Parameter(Mandatory)] [string] $ApplicationId,
    [Parameter(Mandatory)] [string] $CertificateThumbprint,
    [Parameter(Mandatory)] [guid]   $GatewayClusterId,
    [string] $InstallDir = 'C:\ProgramData\GatewayAutoUpdate',
    [System.DayOfWeek] $Day = 'Sunday',
    [datetime] $At = '03:00'
)

$ErrorActionPreference = 'Stop'
$pwsh = 'C:\Program Files\PowerShell\7\pwsh.exe'
if (-not (Test-Path $pwsh)) { throw 'PowerShell 7 not found. Install it first.' }

New-Item -ItemType Directory -Force $InstallDir | Out-Null
Copy-Item (Join-Path $PSScriptRoot 'Update-Gateway.ps1') $InstallDir -Force
# Only SYSTEM and Administrators may change the script that runs as SYSTEM
icacls $InstallDir /inheritance:r /grant:r 'SYSTEM:(OI)(CI)F' 'Administrators:(OI)(CI)F' | Out-Null

$taskArgs = "-NoProfile -NonInteractive -ExecutionPolicy Bypass -File `"$InstallDir\Update-Gateway.ps1`" " +
        "-TenantId $TenantId -ApplicationId $ApplicationId -CertificateThumbprint $CertificateThumbprint -GatewayClusterId $GatewayClusterId"
$action    = New-ScheduledTaskAction -Execute $pwsh -Argument $taskArgs
$trigger   = New-ScheduledTaskTrigger -Weekly -DaysOfWeek $Day -At $At
$principal = New-ScheduledTaskPrincipal -UserId 'SYSTEM' -LogonType ServiceAccount -RunLevel Highest
$settings  = New-ScheduledTaskSettingsSet -ExecutionTimeLimit (New-TimeSpan -Hours 2) -StartWhenAvailable -MultipleInstances IgnoreNew

Register-ScheduledTask -TaskPath '\GatewayAutoUpdate\' -TaskName 'Gateway-AutoUpdate' -Action $action -Trigger $trigger `
    -Principal $principal -Settings $settings -Description 'Weekly on-premises data gateway update' -Force | Out-Null
Get-ScheduledTask -TaskPath '\GatewayAutoUpdate\' -TaskName 'Gateway-AutoUpdate' | Get-ScheduledTaskInfo | Select-Object TaskName, NextRunTime
