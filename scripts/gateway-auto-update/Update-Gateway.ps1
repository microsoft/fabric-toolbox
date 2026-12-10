<#
.SYNOPSIS
    Updates an on-premises data gateway cluster to the newest available version, unattended.

.DESCRIPTION
    Meant to run from a Windows scheduled task (e.g. weekly, as SYSTEM) on any machine,
    usually the gateway server itself. It signs in with a service principal and a
    certificate, compares the installed version with the newest one Microsoft offers,
    and starts the update only when a newer version exists.

    Requirements:
      - PowerShell 7.0.6+ and the DataGateway module (Install-Module DataGateway -Scope AllUsers)
      - Gateway version 3000.294.7 (Nov 2025) or later
      - An app registration with Power BI Service application permission Tenant.ReadWrite.All
        (admin consent) that is Admin on the gateway
      - Its certificate (with private key) in Cert:\LocalMachine\My or Cert:\CurrentUser\My

    Note: -TargetVersion is passed explicitly. Without it, Update-DataGatewayClusterMember
    returned Status 'Error' (HTTP 200) and nothing was installed, even though the
    documentation lists the parameter as optional.

.EXAMPLE
    pwsh -NoProfile -File .\Update-Gateway.ps1 -TenantId <tenant-guid> -ApplicationId <app-guid> `
         -CertificateThumbprint <thumbprint> -GatewayClusterId <cluster-guid>
#>
param(
    [Parameter(Mandatory)] [string] $TenantId,
    [Parameter(Mandatory)] [string] $ApplicationId,
    [Parameter(Mandatory)] [string] $CertificateThumbprint,
    [Parameter(Mandatory)] [guid]   $GatewayClusterId,
    [string] $LogPath = 'C:\ProgramData\GatewayAutoUpdate\gateway-update.log',
    [int]    $PollMinutes = 60
)

$ErrorActionPreference = 'Stop'
New-Item -ItemType Directory -Force (Split-Path $LogPath) | Out-Null
if ((Test-Path $LogPath) -and (Get-Item $LogPath).Length -gt 5MB) { Move-Item $LogPath "$LogPath.old" -Force }
Start-Transcript -Path $LogPath -Append | Out-Null

try {
    Import-Module DataGateway.Profile, DataGateway
    Connect-DataGatewayServiceAccount -ApplicationId $ApplicationId -CertificateThumbprint $CertificateThumbprint -Tenant $TenantId | Out-Null

    $current = [version](Get-DataGatewayClusterStatus -GatewayClusterId $GatewayClusterId).GatewayVersion
    $latest  = Get-DataGatewayAvailableUpdates -GatewayClusterId $GatewayClusterId |
               Sort-Object { [version]$_.GatewayInstallerVersion } -Descending | Select-Object -First 1
    Write-Output "$(Get-Date -Format s) current=$current latest=$($latest.GatewayInstallerVersion) ($($latest.VersionFriendlyName))"

    if (-not $latest -or [version]$latest.GatewayInstallerVersion -le $current) {
        Write-Output "$(Get-Date -Format s) up to date, nothing to do"
        return
    }

    $target = [version]$latest.GatewayInstallerVersion
    $r = Update-DataGatewayClusterMember -GatewayClusterId $GatewayClusterId -TargetVersion $target
    Write-Output "$(Get-Date -Format s) update request status=$($r.Status)"
    if ($r.Status -eq 'Error') { throw 'update request rejected (Status=Error)' }

    $done = $false
    for ($i = 0; $i -lt [math]::Ceiling($PollMinutes / 2); $i++) {
        Start-Sleep -Seconds 120
        try { $s = Update-DataGatewayClusterMember -GatewayClusterId $GatewayClusterId -CheckStatus }
        catch { Write-Output "$(Get-Date -Format s) status check failed: $($_.Exception.Message)"; continue }
        Write-Output "$(Get-Date -Format s) status=$($s.Status) version=$($s.GatewayVersion)"
        if ($s.Status -eq 'Completed' -and [version]$s.GatewayVersion -ge $target) { $done = $true; break }
        if ($s.Status -in 'Error', 'Failed', 'RolledBack') { throw "update ended with status $($s.Status)" }
    }
    if (-not $done) { throw "update to $target not confirmed within $PollMinutes minutes" }
    Write-Output "$(Get-Date -Format s) updated to $target"
}
catch {
    Write-Output "$(Get-Date -Format s) ERROR: $($_.Exception.Message)"
    exit 1
}
finally {
    Stop-Transcript | Out-Null
}
