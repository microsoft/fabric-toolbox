# On-premises data gateway auto-update

Keeps an on-premises data gateway on the newest version without anyone clicking **Update**.
A weekly scheduled task calls the [programmatic update](https://learn.microsoft.com/en-us/data-integration/gateway/service-gateway-update#programmatic-update)
(`Update-DataGatewayClusterMember`) and starts an update only when a newer version is available.

## Prerequisites

- Gateway version 3000.294.7 (November 2025) or later.
- [PowerShell 7](https://learn.microsoft.com/powershell/scripting/install/installing-powershell-on-windows) and the `DataGateway` module:
  ```powershell
  Install-Module DataGateway -Scope AllUsers
  ```
- An app registration that:
  - has the Power BI Service application permission `Tenant.ReadWrite.All`, with admin consent;
  - is **Admin** on the gateway (Manage connections and gateways, or the Fabric REST API `POST /v1/gateways/{id}/roleAssignments`);
  - has a certificate credential. Create it on the machine with a non-exportable key and upload only the public part:
    ```powershell
    $c = New-SelfSignedCertificate -Subject 'CN=gateway-updater' -CertStoreLocation Cert:\LocalMachine\My `
         -KeyExportPolicy NonExportable -KeySpec Signature -NotAfter (Get-Date).AddYears(1)
    [IO.File]::WriteAllBytes("$env:TEMP\gateway-updater.cer", $c.RawData)   # upload this .cer to the app registration
    $c.Thumbprint
    ```

## Install

Run this elevated on the gateway server, or on any machine that stays on:

```powershell
.\Register-GatewayAutoUpdateTask.ps1 -TenantId <tenant-guid> -ApplicationId <app-guid> `
    -CertificateThumbprint <thumbprint> -GatewayClusterId <cluster-guid>
```

This creates the task `\GatewayAutoUpdate\Gateway-AutoUpdate`, which runs every Sunday at 03:00 as SYSTEM and logs to
`C:\ProgramData\GatewayAutoUpdate\gateway-update.log`. To run it now:

```powershell
Start-ScheduledTask -TaskPath '\GatewayAutoUpdate\' -TaskName 'Gateway-AutoUpdate'
```

## Known issue: pass `-TargetVersion`

The documentation lists `-TargetVersion` as optional. Without it, `Update-DataGatewayClusterMember` returned HTTP 200
with `Status: Error` (`gatewayUpdate?versionToUpdateTo=` empty), and nothing was installed. With
`-TargetVersion` set to the newest version from `Get-DataGatewayAvailableUpdates`, the request returned `Acknowledged`.
This was seen with DataGateway module 3000.318.6 updating 3000.330.1 to 3000.342.5. The script always passes it.

## Notes

- The gateway restarts during the update. With a single member, queries fail for a few minutes. For clusters, follow
  Microsoft's guidance: disable one member, drain, update, re-enable.
- Updates need at least 10 GB of free disk space.
- Renew the certificate before it expires, or the task stops signing in.
