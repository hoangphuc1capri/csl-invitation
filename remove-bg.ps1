Add-Type -AssemblyName System.Drawing

$inputPath = "d:\workInProcess\hon-gom-invitation\public\images\logo-uef-csl.png"
$outputPath = "d:\workInProcess\hon-gom-invitation\public\images\logo-uef-csl-nobg.png"

$img = [System.Drawing.Image]::FromFile($inputPath)
$bmp = New-Object System.Drawing.Bitmap($img.Width, $img.Height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.Clear([System.Drawing.Color]::Transparent)
$g.DrawImage($img, 0, 0)
$bmp.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose()
$bmp.Dispose()
$img.Dispose()

# Replace original
Remove-Item $inputPath
Rename-Item $outputPath $inputPath
