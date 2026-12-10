Add-Type -AssemblyName System.Drawing

$src = Join-Path $PSScriptRoot 'AquaTrack Refill Ready Delivery.png'
$out = Join-Path $PSScriptRoot 'AquaTrack Refill Ready Delivery-fixed.png'
$bmp = [Drawing.Bitmap]::FromFile($src)
$card = $bmp.Clone([Drawing.Rectangle]::new(720,154,437,135), $bmp.PixelFormat)
$graphics = [Drawing.Graphics]::FromImage($bmp)
$graphics.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias

# Rebuild only the original card area from the surrounding gradient with feathered edges.
# GetPixel/SetPixel keeps the edit correct for this PNG's native pixel format.
for($y=138; $y -lt 307; $y++) {
  $left = 695; $right = 1182
  $lc = $bmp.GetPixel($left,$y); $rc = $bmp.GetPixel($right,$y)
  for($x=704; $x -lt 1174; $x++) {
    $t = ($x-$left)/($right-$left)
    $dx = if($x -lt 720){720-$x} elseif($x -gt 1156){$x-1156} else {0}
    $dy = if($y -lt 154){154-$y} elseif($y -gt 288){$y-288} else {0}
    $alpha = if($dx -eq 0 -and $dy -eq 0){1.0}else{[math]::Max(0.0,1.0-([math]::Max($dx,$dy)/22.0))}
    $old = $bmp.GetPixel($x,$y)
    $r = [byte]([math]::Round($old.R*(1-$alpha)+($lc.R*(1-$t)+$rc.R*$t)*$alpha))
    $green = [byte]([math]::Round($old.G*(1-$alpha)+($lc.G*(1-$t)+$rc.G*$t)*$alpha))
    $b = [byte]([math]::Round($old.B*(1-$alpha)+($lc.B*(1-$t)+$rc.B*$t)*$alpha))
    $bmp.SetPixel($x,$y,[Drawing.Color]::FromArgb($r,$green,$b))
  }
}

# Move the original card 20px down; its bottom is now 15px above the cargo roof.
$graphics.DrawImage($card, 720, 174, 437, 135)
$card.Dispose()
$graphics.Dispose()
$bmp.Save($out, [Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()
Write-Output $out
