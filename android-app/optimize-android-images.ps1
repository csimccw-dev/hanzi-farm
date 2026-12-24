# Optimizes synced Android image assets strictly inside android-app/app/src/main/assets/www/images/
# NEVER touches web source images in C:\Playground\hanzi-farm\images\
param(
  [string]$TargetImagesDir = (Join-Path $PSScriptRoot "app\src\main\assets\www\images")
)

$ErrorActionPreference = 'Stop'
if (-not (Test-Path $TargetImagesDir)) {
  Write-Host "Target images dir not found: $TargetImagesDir"
  exit 0
}

Add-Type -AssemblyName System.Drawing
$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
$encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]82)

$beforeBytes = (Get-ChildItem $TargetImagesDir -Recurse -File | Measure-Object Length -Sum).Sum
$optimizedCount = 0

Get-ChildItem $TargetImagesDir -Recurse -File | Where-Object {
  ($_.Extension -eq '.png' -or $_.Extension -eq '.jpg' -or $_.Extension -eq '.jpeg') -and $_.Length -gt 250000
} | ForEach-Object {
  $file = $_
  $rel = $file.FullName.Substring($TargetImagesDir.Length).TrimStart('\').Replace('\', '/')
  if ($rel -match '^town/iso-mural-') { return }
  $maxDim = 1280
  if ($rel -match '^(pets|animals|monsters|gems|potions|spells)/') { $maxDim = 384 }
  elseif ($rel -match '^(avatars|grade)/') { $maxDim = 640 }
  elseif ($rel -match '^(scenes|town)/') { $maxDim = 1280 }

  $tmpOut = "$($file.FullName).opt"
  $fs = [System.IO.File]::OpenRead($file.FullName)
  $img = [System.Drawing.Image]::FromStream($fs, $false, $false)
  $origW = $img.Width
  $origH = $img.Height
  $scale = [Math]::Min(1.0, $maxDim / [double][Math]::Max($origW, $origH))
  $newW = [Math]::Max(1, [int][Math]::Round($origW * $scale))
  $newH = [Math]::Max(1, [int][Math]::Round($origH * $scale))

  $needResize = ($newW -lt $origW -or $newH -lt $origH -or ($file.Extension -ne '.png' -and $file.Length -gt 350000))
  if ($needResize) {
    $bmp = New-Object System.Drawing.Bitmap($newW, $newH, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.DrawImage($img, 0, 0, $newW, $newH)
    $g.Dispose()
    $img.Dispose()
    $fs.Close()

    if ($file.Extension -eq '.png') {
      $bmp.Save($tmpOut, [System.Drawing.Imaging.ImageFormat]::Png)
    } else {
      $bmp.Save($tmpOut, $jpegCodec, $encParams)
    }
    $bmp.Dispose()

    if ((Get-Item $tmpOut).Length -lt $file.Length) {
      Move-Item -Path $tmpOut -Destination $file.FullName -Force
      $optimizedCount++
    } else {
      Remove-Item $tmpOut -Force -ErrorAction SilentlyContinue
    }
  } else {
    $img.Dispose()
    $fs.Close()
  }
}

$afterBytes = (Get-ChildItem $TargetImagesDir -Recurse -File | Measure-Object Length -Sum).Sum
Write-Host ("Optimized {0} large images for Android bundle: {1:N2} MB -> {2:N2} MB" -f $optimizedCount, ($beforeBytes/1MB), ($afterBytes/1MB))
