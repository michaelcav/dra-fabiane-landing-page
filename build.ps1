$ErrorActionPreference = 'Stop'
$siteRoot = $PSScriptRoot
$siteOutput = Join-Path $siteRoot 'dist'
New-Item -ItemType Directory -Path $siteOutput -Force | Out-Null
foreach ($siteFile in @('index.html', 'styles.css', 'script.js', 'design.css', 'media-kit.html', 'media-kit.css', 'media-kit.pdf', '.htaccess')) {
    Copy-Item -LiteralPath (Join-Path $siteRoot $siteFile) -Destination $siteOutput -Force
}
New-Item -ItemType Directory -Path (Join-Path $siteOutput 'assets/vendor') -Force | Out-Null
foreach ($font in @('sans.ttf', 'serif.ttf', 'serif-italic.ttf', 'lora.ttf', 'lora-italic.ttf', 'inter.ttf', 'lora-OFL.txt', 'inter-OFL.txt')) {
    Copy-Item -LiteralPath (Join-Path $siteRoot "assets/$font") -Destination (Join-Path $siteOutput 'assets') -Force
}
Get-ChildItem -LiteralPath (Join-Path $siteRoot 'assets/vendor') -File | ForEach-Object { Copy-Item -LiteralPath $_.FullName -Destination (Join-Path $siteOutput 'assets/vendor') -Force }
Write-Output 'Landing page preparada em dist/.'

Copy-Item -LiteralPath (Join-Path $siteRoot 'assets/brand') -Destination (Join-Path $siteOutput 'assets') -Recurse -Force

