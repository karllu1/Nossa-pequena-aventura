$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$src = [System.Drawing.Bitmap]::FromFile((Join-Path $root 'assets/source/pixelbia.jpeg'))
$specs = @(
  @('front',340,8,126,207,48,64),
  @('front2',890,8,123,207,48,64),
  @('right',472,8,120,207,48,64),
  @('rightRun',467,237,102,186,48,64),
  @('back',606,8,108,207,48,64),
  @('back2',1123,8,109,207,48,64),
  @('left',739,8,120,207,48,64),
  @('leftRun',660,237,104,186,48,64),
  @('happy',1147,440,133,177,48,64),
  @('attack',1248,238,137,188,48,64),
  @('jump',898,237,125,187,48,64),
  @('portrait',0,0,340,620,112,160)
)
foreach ($spec in $specs) {
  $name,$x,$y,$w,$h,$tw,$th = $spec
  $bmp = New-Object System.Drawing.Bitmap $w,$h
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.DrawImage($src, (New-Object System.Drawing.Rectangle 0,0,$w,$h), (New-Object System.Drawing.Rectangle $x,$y,$w,$h), [System.Drawing.GraphicsUnit]::Pixel)
  $g.Dispose()
  # Remove connected near-black backdrop while retaining dark interior details.
  $seen = New-Object 'bool[]' ($w*$h)
  $queue = New-Object 'System.Collections.Generic.Queue[int]'
  for ($i=0;$i -lt $w;$i++) { $queue.Enqueue($i); $queue.Enqueue((($h-1)*$w+$i)) }
  for ($i=0;$i -lt $h;$i++) { $queue.Enqueue(($i*$w)); $queue.Enqueue(($i*$w+$w-1)) }
  while ($queue.Count -gt 0) {
    $n=$queue.Dequeue()
    if ($seen[$n]) { continue }
    $seen[$n]=$true
    $px=$n % $w; $py=[int][Math]::Floor($n/$w)
    $c=$bmp.GetPixel($px,$py)
    if ([Math]::Max($c.R,[Math]::Max($c.G,$c.B)) -gt 14) { continue }
    $bmp.SetPixel($px,$py,[System.Drawing.Color]::Transparent)
    if ($px -gt 0) { $queue.Enqueue(($n-1)) }
    if ($px -lt $w-1) { $queue.Enqueue(($n+1)) }
    if ($py -gt 0) { $queue.Enqueue(($n-$w)) }
    if ($py -lt $h-1) { $queue.Enqueue(($n+$w)) }
  }
  $out = New-Object System.Drawing.Bitmap $tw,$th
  $g=[System.Drawing.Graphics]::FromImage($out)
  $g.Clear([System.Drawing.Color]::Transparent)
  $g.InterpolationMode=[System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $scale=[Math]::Min(($tw-2)/$w,($th-2)/$h)
  $dw=[int][Math]::Round($w*$scale); $dh=[int][Math]::Round($h*$scale)
  $g.DrawImage($bmp, [int](($tw-$dw)/2), [int]($th-$dh-1), $dw,$dh)
  $g.Dispose()
  $out.Save((Join-Path $root ('assets/characters/'+$name+'.png')), [System.Drawing.Imaging.ImageFormat]::Png)
  $out.Dispose(); $bmp.Dispose()
}
$src.Dispose()
