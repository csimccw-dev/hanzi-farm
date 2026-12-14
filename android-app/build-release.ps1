# One-click signed Google Play Release AAB + Preview APK builder
$ErrorActionPreference = 'Stop'
$env:JAVA_HOME = 'C:\Users\user\AppData\Local\Programs\temurin-17\jdk-17.0.21.1+2'
$env:ANDROID_HOME = 'C:\Users\user\AppData\Local\Android\Sdk'
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot = Split-Path -Parent $root
Set-Location $root

if (-not (Test-Path "$root\keystore.properties")) {
    Write-Error "Missing android-app\keystore.properties! Generate release keystore first."
    exit 1
}

$gradle = 'C:\Users\user\.gradle\wrapper\dists\gradle-8.7-bin\bhs2wmbdwecv87pi65oeuq5iu\gradle-8.7\bin\gradle.bat'
& $gradle assembleDebug bundleRelease --no-daemon
if ($LASTEXITCODE -ne 0) { throw "Gradle build failed with exit code $LASTEXITCODE" }

$aab = "$root\app\build\outputs\bundle\release\app-release.aab"
if (Test-Path $aab) {
    Write-Host "`nVerifying signed Release AAB..." -ForegroundColor Cyan
    & "$env:JAVA_HOME\bin\jarsigner.exe" -verify $aab
    if ($LASTEXITCODE -ne 0) { throw "jarsigner verification failed!" }
    $mb = [math]::Round((Get-Item $aab).Length / 1MB, 2)
    Write-Host "`nSUCCESS! Signed Release AAB ready for Google Play Console:" -ForegroundColor Green
    Write-Host "  $aab ($mb MB)" -ForegroundColor Yellow
}

$dbgApk = "$root\app\build\outputs\apk\debug\app-debug.apk"
if (Test-Path $dbgApk) {
    $relDir = Join-Path $repoRoot "releases"
    New-Item -ItemType Directory -Path $relDir -Force | Out-Null
    $outApk = Join-Path $relDir "HanziFarm-v1.0.0-preview.apk"
    Copy-Item $dbgApk $outApk -Force
    $apkMb = [math]::Round((Get-Item $outApk).Length / 1MB, 2)
    Write-Host "Preview APK copied to: $outApk ($apkMb MB)" -ForegroundColor Cyan
}
