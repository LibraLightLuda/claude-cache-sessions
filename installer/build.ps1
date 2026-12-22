$ErrorActionPreference = 'Stop'
$project = Split-Path -Parent $PSScriptRoot
$manifest = Get-Content -LiteralPath (Join-Path $project 'package.json') -Raw | ConvertFrom-Json
$vsix = Join-Path $project "claude-cache-sessions-$($manifest.version).vsix"
$output = Join-Path $project 'Claude-Cache-Sessions-Setup.exe'
$compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (!(Test-Path -LiteralPath $compiler)) {
    $compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework\v4.0.30319\csc.exe'
}
if (!(Test-Path -LiteralPath $vsix)) {
    throw "Package the extension first: $vsix"
}

& $compiler /nologo /target:winexe /platform:anycpu /optimize+ /reference:System.Windows.Forms.dll "/resource:$vsix,extension.vsix" "/out:$output" (Join-Path $PSScriptRoot 'Setup.cs')
if ($LASTEXITCODE -ne 0) {
    throw 'Windows installer compilation failed.'
}
Write-Output $output
