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

# Only SYSTEM and Administrators may change the script that runs as SYSTEM.
# Owner and DACL are replaced (not merged), using well-known SIDs so it also works on
# localized Windows; every path is read back and the task is not registered if one is unsafe.
$SystemSid = 'S-1-5-18'
$AdminsSid = 'S-1-5-32-544'
function Set-AdminOnlyAcl([System.IO.FileSystemInfo] $Item) {
    if ($Item.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw "$($Item.FullName) is a link or junction. Use a real directory." }
    $inherit = if ($Item -is [System.IO.DirectoryInfo]) { 'OICI' } else { '' }
    $acl = Get-Acl -LiteralPath $Item.FullName
    $acl.SetSecurityDescriptorSddlForm("O:BAG:SYD:PAI(A;$inherit;FA;;;SY)(A;$inherit;FA;;;BA)")
    Set-Acl -LiteralPath $Item.FullName -AclObject $acl

    $check = Get-Acl -LiteralPath $Item.FullName
    $owner = $check.GetOwner([System.Security.Principal.SecurityIdentifier]).Value
    $other = $check.GetAccessRules($true, $true, [System.Security.Principal.SecurityIdentifier]) |
             Where-Object { $_.IdentityReference.Value -notin $SystemSid, $AdminsSid }
    if ($owner -ne $AdminsSid -or $other -or -not $check.AreAccessRulesProtected) {
        throw "Could not restrict $($Item.FullName) to SYSTEM and Administrators."
    }
}

$dir = New-Item -ItemType Directory -Force $InstallDir
Set-AdminOnlyAcl $dir
Copy-Item (Join-Path $PSScriptRoot 'Update-Gateway.ps1') $InstallDir -Force
Get-ChildItem -LiteralPath $InstallDir -Recurse -Force | ForEach-Object { Set-AdminOnlyAcl $_ }

$taskArgs = "-NoProfile -NonInteractive -ExecutionPolicy Bypass -File `"$InstallDir\Update-Gateway.ps1`" " +
        "-TenantId $TenantId -ApplicationId $ApplicationId -CertificateThumbprint $CertificateThumbprint -GatewayClusterId $GatewayClusterId"
$action    = New-ScheduledTaskAction -Execute $pwsh -Argument $taskArgs
$trigger   = New-ScheduledTaskTrigger -Weekly -DaysOfWeek $Day -At $At
$principal = New-ScheduledTaskPrincipal -UserId 'SYSTEM' -LogonType ServiceAccount -RunLevel Highest
$settings  = New-ScheduledTaskSettingsSet -ExecutionTimeLimit (New-TimeSpan -Hours 2) -StartWhenAvailable -MultipleInstances IgnoreNew

Register-ScheduledTask -TaskPath '\GatewayAutoUpdate\' -TaskName 'Gateway-AutoUpdate' -Action $action -Trigger $trigger `
    -Principal $principal -Settings $settings -Description 'Weekly on-premises data gateway update' -Force | Out-Null
Get-ScheduledTask -TaskPath '\GatewayAutoUpdate\' -TaskName 'Gateway-AutoUpdate' | Get-ScheduledTaskInfo | Select-Object TaskName, NextRunTime
