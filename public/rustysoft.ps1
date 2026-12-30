# RustySoft Windows companion. See https://rustysoft.vercel.app/install
param(
    [Parameter(Position=0)][string]$Action = 'help',
    [Parameter(Position=1,ValueFromRemainingArguments=$true)][string[]]$Query
)
$ErrorActionPreference = 'Stop'
$base = 'https://rustysoft.vercel.app'
if ($Action -in @('help','-h','--help','/?')) {
    Write-Output @'
RustySoft CLI for Windows
  rustysoft search <words>      Search the Windows catalog
  rustysoft info <slug>         Show publisher and install details
  rustysoft install <slug>      Install a listed WinGet package
  rustysoft update <slug>       Upgrade a listed WinGet package
  rustysoft uninstall <slug>    Remove a listed WinGet package
  rustysoft open <slug>         Open its RustySoft page
  rustysoft self-uninstall      Remove the RustySoft companion
'@
    return
}
if ($Action -eq 'self-uninstall') {
    if ((Read-Host 'Remove the RustySoft companion only? [y/N]') -ne 'y') { return }
    $target = Join-Path $env:LOCALAPPDATA 'Programs\RustySoft'
    if ($PSScriptRoot -ne $target) { throw 'Run the installed RustySoft companion to remove it.' }
    $userPath = [Environment]::GetEnvironmentVariable('Path','User')
    $remaining = @($userPath -split ';' | Where-Object { $_ -and $_.TrimEnd('\') -ne $target.TrimEnd('\') })
    [Environment]::SetEnvironmentVariable('Path', ($remaining -join ';'), 'User')
    foreach ($file in @('rustysoft.cmd','rustysoft.ps1')) {
        Remove-Item -LiteralPath (Join-Path $target $file) -Force
    }
    Write-Output 'RustySoft removed. Start a new terminal to refresh PATH.'
    return
}
if ($Action -notin @('search','info','install','update','uninstall','open')) { throw 'Unknown command. Run rustysoft help.' }
$term = ($Query -join ' ').Trim()
if (-not $term) { throw 'Specify a search term or app slug.' }
if ($Action -ne 'search' -and $term -notmatch '^[a-z0-9][a-z0-9-]{0,99}$') { throw 'Use an exact app slug from rustysoft search.' }
if ($Action -eq 'open') { Start-Process "$base/software/$term"; return }
if ($PSVersionTable.PSVersion.Major -lt 6) {
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
}
$catalog = Invoke-RestMethod -Uri "$base/api/catalog.json" -TimeoutSec 30
$windows = @($catalog.apps | Where-Object { $_.platforms -contains 'Windows' -and -not $_.repositoryUnavailable })
if ($Action -eq 'search') {
    $windows | Where-Object {
        ("$($_.name) $($_.slug) $($_.description)").IndexOf($term,[StringComparison]::OrdinalIgnoreCase) -ge 0
    } | Select-Object -First 30 slug,name,description | Format-Table -Wrap
    return
}
$app = @($windows | Where-Object { $_.slug -eq $term })
if ($app.Count -ne 1) { throw 'No unique Windows app with that slug was found.' }
$app = $app[0]
# Accept only known, exact WinGet command shapes; never execute catalog strings.
$ids = @($app.installers | Where-Object { $_.name -eq 'winget' } | ForEach-Object {
    $cmd = [string]$_.command
    if ($cmd -match '^winget install -e --id ([A-Za-z0-9][A-Za-z0-9._-]{0,127})$' -or
        $cmd -match '^winget install --id=([A-Za-z0-9][A-Za-z0-9._-]{0,127}) -e$' -or
        $cmd -match '^winget install ([A-Za-z0-9][A-Za-z0-9._-]{0,127})$') { $Matches[1] }
} | Select-Object -Unique)
Write-Output "$($app.name) - $($app.description)"
Write-Output "Details: $base/software/$term"
if ($Action -eq 'info') {
    if ($ids.Count -eq 1) { Write-Output "WinGet package: $($ids[0])" }
    return
}
if ($ids.Count -ne 1 -or $app.unofficial -or $app.reportedAdvisories) {
    throw "No eligible exact WinGet package. Review $base/software/$term for publisher instructions."
}
$winget = Get-Command winget.exe -CommandType Application -ErrorAction SilentlyContinue
if (-not $winget) { throw 'WinGet is required. Install or update Microsoft App Installer first.' }
$id = $ids[0]
& $winget.Source show --id $id --exact --source winget
if ($LASTEXITCODE -ne 0) { throw 'WinGet package information could not be retrieved.' }
if ((Read-Host "Proceed with $Action for $id? [y/N]") -ne 'y') { return }
$verb = if ($Action -eq 'update') { 'upgrade' } else { $Action }
& $winget.Source $verb --id $id --exact --source winget
if ($LASTEXITCODE -ne 0) { throw "WinGet returned exit code $LASTEXITCODE." }
