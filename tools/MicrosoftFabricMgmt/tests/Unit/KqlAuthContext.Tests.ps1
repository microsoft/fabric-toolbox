#Requires -Module @{ ModuleName="Pester"; ModuleVersion="5.0"}
<#
    Regression tests for the KQL Dashboard, KQL Database and KQL Queryset cmdlets:
    each request must use the base URL and headers of the module auth context.
#>

BeforeAll {
    $BuiltModule    = "$PSScriptRoot/../../output/module/MicrosoftFabricMgmt"
    $ModuleVersion  = (Get-ChildItem $BuiltModule -Directory | Sort-Object Name -Descending | Select-Object -First 1).Name
    $ModuleManifest = Join-Path $BuiltModule "$ModuleVersion/MicrosoftFabricMgmt.psd1"
    Import-Module $ModuleManifest -Force -ErrorAction Stop

    InModuleScope MicrosoftFabricMgmt {
        $script:FabricAuthContext = [PSCustomObject]@{
            BaseUrl       = 'https://api.fabric.microsoft.com/v1'
            FabricHeaders = @{ Authorization = 'Bearer test' }
        }
    }
    Mock -ModuleName MicrosoftFabricMgmt Invoke-FabricAuthCheck { }
    Mock -ModuleName MicrosoftFabricMgmt Test-TokenExpired { }
    Mock -ModuleName MicrosoftFabricMgmt Write-FabricLog { }
    Mock -ModuleName MicrosoftFabricMgmt Convert-ToBase64 { 'e30=' }
    Mock -ModuleName MicrosoftFabricMgmt Invoke-FabricAPIRequest {
        [PSCustomObject]@{ Uri = $BaseURI; Method = $Method; Headers = $Headers }
    }
}

Describe "KQL cmdlets use the module auth context" -Tag "UnitTests" {

    It "Get-FabricKQLDashboardDefinition sends the auth context" {
        $result = Get-FabricKQLDashboardDefinition -WorkspaceId 'w1' -KQLDashboardId 'i1'
        $result.Uri    | Should -Be 'https://api.fabric.microsoft.com/v1/workspaces/w1/kqlDashboards/i1/getDefinition'
        $result.Method | Should -Be 'Post'
        $result.Headers.Authorization | Should -Be 'Bearer test'
    }

    It "Update-FabricKQLDashboardDefinition appends updateMetadata=true" {
        $result = Update-FabricKQLDashboardDefinition -WorkspaceId 'w1' -KQLDashboardId 'i1' -KQLDashboardPathDefinition 'definition.json' -KQLDashboardPathPlatformDefinition '.platform' -Confirm:$false
        $result.Uri    | Should -Be 'https://api.fabric.microsoft.com/v1/workspaces/w1/KQLDashboards/i1/updateDefinition?updateMetadata=true'
        $result.Method | Should -Be 'Post'
        $result.Headers.Authorization | Should -Be 'Bearer test'
    }

    It "Get-FabricKQLDatabaseDefinition sends the auth context" {
        $result = Get-FabricKQLDatabaseDefinition -WorkspaceId 'w1' -KQLDatabaseId 'i1'
        $result.Uri    | Should -Be 'https://api.fabric.microsoft.com/v1/workspaces/w1/KQLDatabases/i1/getDefinition'
        $result.Method | Should -Be 'Post'
        $result.Headers.Authorization | Should -Be 'Bearer test'
    }

    It "Update-FabricKQLDatabaseDefinition appends updateMetadata=true" {
        $result = Update-FabricKQLDatabaseDefinition -WorkspaceId 'w1' -KQLDatabaseId 'i1' -KQLDatabasePathDefinition 'definition.json' -KQLDatabasePathPlatformDefinition '.platform' -Confirm:$false
        $result.Uri    | Should -Be 'https://api.fabric.microsoft.com/v1/workspaces/w1/kqlDatabases/i1/updateDefinition?updateMetadata=true'
        $result.Method | Should -Be 'Post'
        $result.Headers.Authorization | Should -Be 'Bearer test'
    }

    It "Get-FabricKQLQuerysetDefinition sends the auth context" {
        $result = Get-FabricKQLQuerysetDefinition -WorkspaceId 'w1' -KQLQuerysetId 'i1'
        $result.Uri    | Should -Be 'https://api.fabric.microsoft.com/v1/workspaces/w1/kqlQuerysets/i1/getDefinition'
        $result.Method | Should -Be 'Post'
        $result.Headers.Authorization | Should -Be 'Bearer test'
    }

    It "Update-FabricKQLQuerysetDefinition appends updateMetadata=true" {
        $result = Update-FabricKQLQuerysetDefinition -WorkspaceId 'w1' -KQLQuerysetId 'i1' -KQLQuerysetPathDefinition 'definition.json' -KQLQuerysetPathPlatformDefinition '.platform' -Confirm:$false
        $result.Uri    | Should -Be 'https://api.fabric.microsoft.com/v1/workspaces/w1/kqlQuerysets/i1/updateDefinition?updateMetadata=true'
        $result.Method | Should -Be 'Post'
        $result.Headers.Authorization | Should -Be 'Bearer test'
    }

    It "New-FabricKQLQueryset sends the auth context" {
        $result = New-FabricKQLQueryset -WorkspaceId 'w1' -KQLQuerysetName 'queryset1' -Confirm:$false
        $result.Uri    | Should -Be 'https://api.fabric.microsoft.com/v1/workspaces/w1/kqlQuerysets'
        $result.Method | Should -Be 'Post'
        $result.Headers.Authorization | Should -Be 'Bearer test'
    }
}
