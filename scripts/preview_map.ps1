Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$j = Get-Content "$root\src\data\borno-map.json" -Raw | ConvertFrom-Json
$w = [int]$j.viewBox[2]; $h = [int]$j.viewBox[3]
$bmp = New-Object System.Drawing.Bitmap $w, $h
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = 'AntiAlias'
$g.Clear([System.Drawing.Color]::FromArgb(255, 6, 20, 43))
$pen = New-Object System.Drawing.Pen ([System.Drawing.Color]::White), 1.5
$font = New-Object System.Drawing.Font 'Segoe UI', 11, ([System.Drawing.FontStyle]::Bold)
$i = 0
foreach ($l in $j.lgas) {
  $gp = New-Object System.Drawing.Drawing2D.GraphicsPath
  foreach ($sub in ($l.d -split 'Z' | Where-Object { $_ })) {
    $pts = $sub.TrimStart('M') -split 'L' | ForEach-Object { $xy = $_ -split ','; New-Object System.Drawing.PointF ([float]$xy[0]), ([float]$xy[1]) }
    $gp.AddPolygon([System.Drawing.PointF[]]$pts)
  }
  $hue = ($i * 37) % 255
  $brush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 2 + ($hue % 60), 74 + ($hue % 90), 134 + ($hue % 100)))
  $g.FillPath($brush, $gp); $g.DrawPath($pen, $gp)
  $sz = $g.MeasureString($l.name, $font)
  $g.DrawString($l.name, $font, [System.Drawing.Brushes]::Gold, [float]($l.cx - $sz.Width / 2), [float]($l.cy - $sz.Height / 2))
  $i++
}
$bmp.Save("$root\scripts\geo\preview.png", [System.Drawing.Imaging.ImageFormat]::Png)
"saved"
