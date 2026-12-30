# Install the RustySoft command-line companion for the current Windows user.
# Source: https://github.com/n1s4t/Rustysoft
& {
    $ErrorActionPreference = 'Stop'
    if ([Environment]::OSVersion.Platform -ne [PlatformID]::Win32NT) {
        throw 'RustySoft CLI is for Windows. Browse https://rustysoft.vercel.app on other platforms.'
    }
    if ($PSVersionTable.PSVersion.Major -lt 6) {
        [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    }
    $target = Join-Path $env:LOCALAPPDATA 'Programs\RustySoft'
    $temp = Join-Path ([IO.Path]::GetTempPath()) ('rustysoft-' + [Guid]::NewGuid().ToString('N'))
    $base = 'https://rustysoft.vercel.app'
    try {
        New-Item -ItemType Directory -Path $temp | Out-Null
        $script = Join-Path $temp 'rustysoft.ps1'
        Invoke-WebRequest "$base/rustysoft.ps1" -UseBasicParsing -OutFile $script -TimeoutSec 30
        $expected = ([string](Invoke-WebRequest "$base/rustysoft.ps1.sha256" -UseBasicParsing -TimeoutSec 30).Content).Trim()
        if ($expected -notmatch '^[0-9a-fA-F]{64}$' -or (Get-FileHash -LiteralPath $script -Algorithm SHA256).Hash -ne $expected) {
            throw 'RustySoft checksum verification failed. No installation was performed.'
        }
        $parseErrors = $null
        $tokens = $null
        [void][Management.Automation.Language.Parser]::ParseFile($script,[ref]$tokens,[ref]$parseErrors)
        if ($parseErrors) { throw 'Downloaded script is invalid.' }
        New-Item -ItemType Directory -Path $target -Force | Out-Null
        if ((Get-Item -LiteralPath $target).Attributes -band [IO.FileAttributes]::ReparsePoint) {
            throw 'The target directory is a symbolic link or junction. Choose a normal Windows profile directory.'
        }
        $launcher = Join-Path $target 'rustysoft.cmd'
        foreach ($file in @($launcher, (Join-Path $target 'rustysoft.ps1'))) {
            if ((Test-Path -LiteralPath $file) -and ((Get-Item -LiteralPath $file).Attributes -band [IO.FileAttributes]::ReparsePoint)) {
                throw 'Refusing to overwrite a linked file.'
            }
        }
        Copy-Item -LiteralPath $script -Destination (Join-Path $target 'rustysoft.ps1') -Force
        $shim = '@echo off' + [Environment]::NewLine + 'powershell.exe -NoLogo -NoProfile -File "%~dp0rustysoft.ps1" %*' + [Environment]::NewLine
        [IO.File]::WriteAllText($launcher,$shim,[Text.Encoding]::ASCII)
        $userPath = [Environment]::GetEnvironmentVariable('Path','User')
        if (@($userPath -split ';' | Where-Object { $_.TrimEnd('\') -eq $target.TrimEnd('\') }).Count -eq 0) {
            $newPath = if ([string]::IsNullOrWhiteSpace($userPath)) { $target } else { $userPath.TrimEnd(';') + ';' + $target }
            [Environment]::SetEnvironmentVariable('Path',$newPath,'User')
        }
        if (($env:Path -split ';') -notcontains $target) { $env:Path += ';' + $target }
        Write-Host 'RustySoft installed. Run rustysoft help in a terminal.'
        Write-Host 'If Windows blocks scripts, follow your administrator-approved PowerShell policy. No policy was changed.'
    } finally {
        if (Test-Path -LiteralPath $temp) { Remove-Item -LiteralPath $temp -Recurse -Force }
    }
}
