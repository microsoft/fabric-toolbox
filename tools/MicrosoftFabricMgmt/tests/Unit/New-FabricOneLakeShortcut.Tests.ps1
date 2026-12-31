#Requires -Module @{ ModuleName="Pester"; ModuleVersion="5.0"}
param(
    $ModuleName = "MicrosoftFabricMgmt",
$expectedParams = @(
    "WorkspaceId"
    "ItemId"
    "ShortcutName"
    "Path"
    "ShortcutConflictPolicy"
    "Target"
    "ConnectionId"
    "Location"
    "SubPath"
    "DeltaLakeFolder"
    "EnvironmentDomain"
    "TableName"
    "TargetItemId"
    "TargetPath"
    "TargetWorkspaceId"
    "Bucket"
    "ProgressAction"
    "Verbose"
    "Debug"
    "ErrorAction"
    "WarningAction"
    "InformationAction"
    "InformationVariable"
    "OutVariable"
    "OutBuffer"
    "PipelineVariable"
    "ErrorVariable"
    "WarningVariable"
    "Confirm"
    "WhatIf"
)
)

Describe "New-FabricOneLakeShortcut" -Tag "UnitTests" {

    BeforeDiscovery {
        $command = Get-Command -Name New-FabricOneLakeShortcut
        $expected = $expectedParams
    }

    Context "Parameter validation" {
        BeforeAll {
            $command = Get-Command -Name New-FabricOneLakeShortcut
            $expected = $expectedParams
        }

        It "Has parameter: <_>" -ForEach $expected {
            $command | Should -HaveParameter $PSItem
        }

        It "Should have exactly the number of expected parameters $($expected.Count)" {
            $hasparms = $command.Parameters.Values.Name
            #$hasparms.Count | Should -BeExactly $expected.Count
            Compare-Object -ReferenceObject $expected -DifferenceObject $hasparms | Should -BeNullOrEmpty
        }
    }
}

Describe "New-FabricOneLakeShortcut request" -Tag "UnitTests" {

    BeforeAll {
        InModuleScope MicrosoftFabricMgmt {
            $script:FabricAuthContext = [PSCustomObject]@{
                BaseUrl       = 'https://api.fabric.microsoft.com/v1'
                FabricHeaders = @{ Authorization = 'Bearer test' }
            }
        }
        Mock -ModuleName MicrosoftFabricMgmt Invoke-FabricAuthCheck { }
        Mock -ModuleName MicrosoftFabricMgmt Write-FabricLog { }
        Mock -ModuleName MicrosoftFabricMgmt Invoke-FabricAPIRequest {
            [PSCustomObject]@{ Uri = $BaseURI; Method = $Method }
        }

        $shortcut = @{
            WorkspaceId  = 'w1'
            ItemId       = 'i1'
            ShortcutName = 'shortcut1'
            Path         = 'Files'
            Target       = 'adlsGen2'
            ConnectionId = 'c1'
            Location     = 'https://account.dfs.core.windows.net'
            SubPath      = '/container/folder'
            Confirm      = $false
        }
    }

    It "Sends POST /workspaces/{id}/items/{id}/shortcuts" {
        $result = New-FabricOneLakeShortcut @shortcut
        $result.Uri    | Should -Be 'https://api.fabric.microsoft.com/v1/workspaces/w1/items/i1/shortcuts'
        $result.Method | Should -Be 'Post'
    }

    It "Appends shortcutConflictPolicy when specified" {
        $result = New-FabricOneLakeShortcut @shortcut -ShortcutConflictPolicy 'Abort'
        $result.Uri | Should -Be 'https://api.fabric.microsoft.com/v1/workspaces/w1/items/i1/shortcuts?shortcutConflictPolicy=Abort'
    }
}
