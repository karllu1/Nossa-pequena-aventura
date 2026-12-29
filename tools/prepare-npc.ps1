$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$root=Split-Path -Parent $PSScriptRoot
$src=[Drawing.Bitmap]::FromFile((Join-Path $root 'assets/source/npc-sheet.png'))
$specs=@(
 @('groomFront',468,145,148,302,48,64),
 @('groomRight',714,148,119,299,48,64),
 @('groomBack',936,148,143,299,48,64),
 @('groomLeft',1183,148,136,299,48,64),
 @('groomWalk',741,619,114,192,48,64),
 @('groomPortrait',105,94,198,410,112,160)
)
foreach($spec in $specs){
 $name,$x,$y,$w,$h,$tw,$th=$spec
 $bmp=New-Object Drawing.Bitmap $w,$h
 $g=[Drawing.Graphics]::FromImage($bmp)
 $g.DrawImage($src,(New-Object Drawing.Rectangle 0,0,$w,$h),(New-Object Drawing.Rectangle $x,$y,$w,$h),[Drawing.GraphicsUnit]::Pixel);$g.Dispose()
 $seen=New-Object 'bool[]' ($w*$h)
 $queue=New-Object 'System.Collections.Generic.Queue[int]'
 for($i=0;$i -lt $w;$i++){$queue.Enqueue($i);$queue.Enqueue((($h-1)*$w+$i))}
 for($i=0;$i -lt $h;$i++){$queue.Enqueue(($i*$w));$queue.Enqueue(($i*$w+$w-1))}
 while($queue.Count -gt 0){
  $n=$queue.Dequeue();if($seen[$n]){continue};$seen[$n]=$true
  $px=$n%$w;$py=[int][Math]::Floor($n/$w);$c=$bmp.GetPixel($px,$py)
  if([Math]::Max($c.R,[Math]::Max($c.G,$c.B)) -gt 15){continue}
  $bmp.SetPixel($px,$py,[Drawing.Color]::Transparent)
  if($px -gt 0){$queue.Enqueue(($n-1))};if($px -lt $w-1){$queue.Enqueue(($n+1))}
  if($py -gt 0){$queue.Enqueue(($n-$w))};if($py -lt $h-1){$queue.Enqueue(($n+$w))}
 }
 $out=New-Object Drawing.Bitmap $tw,$th
 $g=[Drawing.Graphics]::FromImage($out);$g.Clear([Drawing.Color]::Transparent)
 $g.InterpolationMode=[Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
 $scale=[Math]::Min(($tw-2)/$w,($th-2)/$h)
 $dw=[int][Math]::Round($w*$scale);$dh=[int][Math]::Round($h*$scale)
 $g.DrawImage($bmp,[int](($tw-$dw)/2),[int]($th-$dh-1),$dw,$dh);$g.Dispose()
 $out.Save((Join-Path $root ('assets/characters/'+$name+'.png')),[Drawing.Imaging.ImageFormat]::Png)
 $out.Dispose();$bmp.Dispose()
}
$src.Dispose()