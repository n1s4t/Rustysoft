$ErrorActionPreference = 'Stop'
foreach ($file in @('public/install.ps1','public/rustysoft.ps1')) {
    $tokens = $null
    $errors = $null
    [void][Management.Automation.Language.Parser]::ParseFile((Resolve-Path $file),[ref]$tokens,[ref]$errors)
    if ($errors) { throw ($errors | Out-String) }
}
$help = & ./public/rustysoft.ps1 help
if ($help -notmatch 'rustysoft search') { throw 'Help output missing.' }
function Invoke-RestMethod {
    param($Uri,$TimeoutSec)
    @{ apps = @(
        @{ slug='example'; name='Example'; description='Example software'; platforms=@('Windows'); installers=@(@{ name='WinGet'; command='winget install -e --id Example.Example' }) },
        @{ slug='unsafe'; name='Unsafe'; description='Unsafe fixture'; platforms=@('Windows'); installers=@(@{ name='WinGet'; command='winget install -e --id Example.Example; Write-Host BAD' }) }
    ) }
}
$info = & ./public/rustysoft.ps1 info example
if (($info -join ' ') -notmatch 'WinGet package: Example.Example') { throw 'Exact package ID missing.' }
try {
    & ./public/rustysoft.ps1 install unsafe
    throw 'Unsafe command was accepted.'
} catch {
    if ($_.Exception.Message -notmatch 'No eligible exact WinGet package') { throw }
}

# Exercise the installer using a local fixture instead of network downloads.
$originalLocal = $env:LOCALAPPDATA
$originalProcessPath = $env:Path
$originalUserPath = [Environment]::GetEnvironmentVariable('Path','User')
$fixture = (Resolve-Path 'public/rustysoft.ps1').Path
$fixtureHash = (Get-FileHash -LiteralPath $fixture -Algorithm SHA256).Hash
$env:LOCALAPPDATA = Join-Path ([IO.Path]::GetTempPath()) ('rustysoft-test-' + [Guid]::NewGuid().ToString('N'))
$target = Join-Path $env:LOCALAPPDATA 'Programs\RustySoft'
$badChecksum = $true
function Invoke-WebRequest {
    param($Uri,[switch]$UseBasicParsing,$OutFile,$TimeoutSec)
    if ($OutFile) { Copy-Item -LiteralPath $fixture -Destination $OutFile; return }
    if ($badChecksum) { return @{ Content = ('0' * 64) } }
    return @{ Content = $fixtureHash }
}
function Read-Host { param($Prompt) return 'y' }
try {
    try {
        & ./public/install.ps1
        throw 'A bad checksum was accepted.'
    } catch {
        if ($_.Exception.Message -notmatch 'checksum verification failed') { throw }
    }
    if (Test-Path $target) { throw 'Checksum failure created an installation.' }
    $badChecksum = $false
    & ./public/install.ps1
    & ./public/install.ps1
    if (-not (Test-Path -LiteralPath (Join-Path $target 'rustysoft.cmd'))) { throw 'Launcher missing.' }
    if (@(([Environment]::GetEnvironmentVariable('Path','User') -split ';') | Where-Object { $_ -eq $target }).Count -ne 1) { throw 'PATH was not updated idempotently.' }
    & (Join-Path $target 'rustysoft.ps1') self-uninstall
    if (Test-Path -LiteralPath (Join-Path $target 'rustysoft.cmd')) { throw 'Uninstall left the launcher.' }
} finally {
    [Environment]::SetEnvironmentVariable('Path',$originalUserPath,'User')
    $env:Path = $originalProcessPath
    if (Test-Path -LiteralPath $env:LOCALAPPDATA) { Remove-Item -LiteralPath $env:LOCALAPPDATA -Recurse -Force }
    $env:LOCALAPPDATA = $originalLocal
}
