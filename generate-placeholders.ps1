# Generates elegant placeholder product photos (SVG) for MHR Store samples.
# The owner can later replace these files with real photos (JPG/PNG) keeping
# the same filenames, or update the paths in js/products.json.
$ErrorActionPreference = 'Stop'
$root = 'C:\Users\mhryo\OneDrive\Desktop\PYT TEST'
$outDir = Join-Path $root 'images\products'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $root 'images') | Out-Null
$inv = [Globalization.CultureInfo]::InvariantCulture
function F($v) { ([math]::Round([double]$v,1)).ToString($inv) }

function PolarPt($angleDeg, $len) {
  $r = $angleDeg * [math]::PI / 180.0
  $x = [math]::Sin($r) * $len
  $y = -[math]::Cos($r) * $len
  return @($x, $y)
}

function Get-Hand($angleDeg, $len, $wid, $fill) {
  $tip = PolarPt $angleDeg $len
  $rad = $angleDeg * [math]::PI / 180.0
  $px = [math]::Cos($rad); $py = [math]::Sin($rad)   # perpendicular
  $tail = PolarPt ($angleDeg + 180) ($len * 0.18)
  $b1x = $px * $wid / 2; $b1y = $py * $wid / 2
  $b2x = -$b1x; $b2y = -$b1y
  $pts = "$(F $tip[0]),$(F $tip[1]) $(F $b1x),$(F $b1y) $(F $tail[0]),$(F $tail[1]) $(F $b2x),$(F $b2y)"
  return "<polygon points=`"$pts`" fill=`"$fill`"/>"
}

function Get-WatchGroup($p) {
  $R = 210.0
  $sb = New-Object Text.StringBuilder
  # ----- strap (behind case) -----
  $sw = 150.0
  $stop = -2.62 * $R; $sbot = 2.62 * $R
  if ($p.SteelStrap) {
    [void]$sb.Append("<rect x=`"$(F (-$sw/2))`" y=`"$(F $stop)`" width=`"$sw`" height=`"$(F (2.62*$R))`" rx=`"16`" fill=`"url(#strapGrad)`"/>")
    [void]$sb.Append("<rect x=`"$(F (-$sw/2))`" y=`"$(F (0.78*$R))`" width=`"$sw`" height=`"$(F (1.84*$R))`" rx=`"16`" fill=`"url(#strapGrad)`"/>")
    [void]$sb.Append("<rect x=`"$(F (-$sw*0.19))`" y=`"$(F $stop)`" width=`"$(F ($sw*0.38))`" height=`"$(F (5.24*$R))`" fill=`"#ffffff`" opacity=`"0.20`"/>")
    for ($y = -$R * 2.3; $y -lt $R * 2.45; $y += 52) {
      if ([math]::Abs($y) -lt $R * 0.95) { continue }
      [void]$sb.Append("<line x1=`"$(F (-$sw/2))`" y1=`"$(F $y)`" x2=`"$(F ($sw/2))`" y2=`"$(F $y)`" stroke=`"#000000`" stroke-opacity=`"0.28`" stroke-width=`"3`"/>")
    }
  } else {
    [void]$sb.Append("<rect x=`"$(F (-$sw/2))`" y=`"$(F $stop)`" width=`"$sw`" height=`"$(F (2.62*$R))`" rx=`"20`" fill=`"url(#strapGrad)`"/>")
    [void]$sb.Append("<rect x=`"$(F (-$sw/2))`" y=`"$(F (0.78*$R))`" width=`"$sw`" height=`"$(F (1.84*$R))`" rx=`"20`" fill=`"url(#strapGrad)`"/>")
    $sx1 = -$sw/2 + 16; $sx2 = $sw/2 - 16
    [void]$sb.Append("<line x1=`"$(F $sx1)`" y1=`"$(F ($stop+24))`" x2=`"$(F $sx1)`" y2=`"$(F (-0.82*$R))`" stroke=`"$($p.Stitch)`" stroke-width=`"3`" stroke-dasharray=`"11 9`" opacity=`"0.85`"/>")
    [void]$sb.Append("<line x1=`"$(F $sx2)`" y1=`"$(F ($stop+24))`" x2=`"$(F $sx2)`" y2=`"$(F (-0.82*$R))`" stroke=`"$($p.Stitch)`" stroke-width=`"3`" stroke-dasharray=`"11 9`" opacity=`"0.85`"/>")
    [void]$sb.Append("<line x1=`"$(F $sx1)`" y1=`"$(F (0.82*$R))`" x2=`"$(F $sx1)`" y2=`"$(F ($sbot-24))`" stroke=`"$($p.Stitch)`" stroke-width=`"3`" stroke-dasharray=`"11 9`" opacity=`"0.85`"/>")
    [void]$sb.Append("<line x1=`"$(F $sx2)`" y1=`"$(F (0.82*$R))`" x2=`"$(F $sx2)`" y2=`"$(F ($sbot-24))`" stroke=`"$($p.Stitch)`" stroke-width=`"3`" stroke-dasharray=`"11 9`" opacity=`"0.85`"/>")
    # strap holes (bottom)
    for ($i = 0; $i -lt 5; $i++) {
      $hy = $R * (1.45 + $i * 0.24)
      [void]$sb.Append("<circle cx=`"0`" cy=`"$(F $hy)`" r=`"7`" fill=`"#000000`" opacity=`"0.55`"/>")
    }
    # keeper loop
    [void]$sb.Append("<rect x=`"$(F (-$sw/2-4))`" y=`"$(F ($R*1.18))`" width=`"$(F ($sw+8))`" height=`"26`" rx=`"8`" fill=`"none`" stroke=`"$($p.Stitch)`" stroke-width=`"4`" opacity=`"0.8`"/>")
  }
  # ----- crown -----
  [void]$sb.Append("<rect x=`"$(F ($R-4))`" y=`"-24`" width=`"38`" height=`"48`" rx=`"8`" fill=`"url(#caseGrad)`" stroke=`"#00000033`"/>")
  for ($i = 0; $i -lt 4; $i++) {
    $cx = $R + 6 + $i * 8
    [void]$sb.Append("<line x1=`"$(F $cx)`" y1=`"-20`" x2=`"$(F $cx)`" y2=`"20`" stroke=`"#00000038`" stroke-width=`"3`"/>")
  }
  # ----- case & dial -----
  [void]$sb.Append("<circle r=`"$(F $R)`" fill=`"url(#caseGrad)`"/>")
  [void]$sb.Append("<circle r=`"$(F ($R-14))`" fill=`"none`" stroke=`"$($p.Accent)`" stroke-width=`"3`" opacity=`"0.9`"/>")
  [void]$sb.Append("<circle r=`"$(F ($R-32))`" fill=`"url(#dialGrad)`"/>")
  [void]$sb.Append("<circle r=`"$(F ($R-32))`" fill=`"none`" stroke=`"#ffffff`" stroke-opacity=`"0.14`" stroke-width=`"2`"/>")
  # ticks
  $rOuter = $R - 52; $rInnerMaj = $R - 86; $rInnerMin = $R - 74
  for ($i = 0; $i -lt 12; $i++) {
    if ($p.Ticks -eq 'quarters' -and ($i % 3) -ne 0) { continue }
    $maj = ($i % 3) -eq 0
    $ri = if ($maj) { $rInnerMaj } else { $rInnerMin }
    $a = PolarPt ($i * 30) $rOuter; $b = PolarPt ($i * 30) $ri
    $w = if ($maj) { 7 } else { 4 }
    [void]$sb.Append("<line x1=`"$(F $a[0])`" y1=`"$(F $a[1])`" x2=`"$(F $b[0])`" y2=`"$(F $b[1])`" stroke=`"$($p.Tick)`" stroke-width=`"$w`" stroke-linecap=`"round`"/>")
  }
  if ($p.Numerals) {
    [void]$sb.Append("<text x=`"0`" y=`"$(F (-($R-108)))`" text-anchor=`"middle`" dominant-baseline=`"central`" font-family=`"Georgia, 'Times New Roman', serif`" font-size=`"44`" fill=`"$($p.Tick)`">12</text>")
    [void]$sb.Append("<text x=`"0`" y=`"$(F ($R-108))`" text-anchor=`"middle`" dominant-baseline=`"central`" font-family=`"Georgia, 'Times New Roman', serif`" font-size=`"44`" fill=`"$($p.Tick)`">6</text>")
  }
  if ($p.Gears) {
    [void]$sb.Append("<g fill=`"none`" stroke=`"$($p.Accent)`" stroke-width=`"5`" opacity=`"0.9`">")
    [void]$sb.Append("<circle cx=`"$(F (-$R*0.34))`" cy=`"$(F (-$R*0.30))`" r=`"52`"/><circle cx=`"$(F (-$R*0.34))`" cy=`"$(F (-$R*0.30))`" r=`"16`"/>")
    [void]$sb.Append("<circle cx=`"$(F ($R*0.30))`" cy=`"$(F ($R*0.18))`" r=`"62`"/><circle cx=`"$(F ($R*0.30))`" cy=`"$(F ($R*0.18))`" r=`"18`"/>")
    [void]$sb.Append("<circle cx=`"$(F (-$R*0.10))`" cy=`"$(F ($R*0.44))`" r=`"38`"/><circle cx=`"$(F (-$R*0.10))`" cy=`"$(F ($R*0.44))`" r=`"12`"/>")
    [void]$sb.Append("</g>")
    [void]$sb.Append("<g stroke=`"$($p.Accent)`" stroke-width=`"4`" opacity=`"0.7`">")
    [void]$sb.Append("<line x1=`"$(F (-$R*0.34))`" y1=`"$(F (-$R*0.30-52))`" x2=`"$(F (-$R*0.34))`" y2=`"$(F (-$R*0.30+52))`"/><line x1=`"$(F (-$R*0.34-52))`" y1=`"$(F (-$R*0.30))`" x2=`"$(F (-$R*0.34+52))`" y2=`"$(F (-$R*0.30))`"/>")
    [void]$sb.Append("<line x1=`"$(F ($R*0.30))`" y1=`"$(F ($R*0.18-62))`" x2=`"$(F ($R*0.30))`" y2=`"$(F ($R*0.18+62))`"/><line x1=`"$(F ($R*0.30-62))`" y1=`"$(F ($R*0.18))`" x2=`"$(F ($R*0.30+62))`" y2=`"$(F ($R*0.18))`"/>")
    [void]$sb.Append("</g>")
    [void]$sb.Append("<circle r=`"$(F ($R-32))`" fill=`"none`" stroke=`"$($p.Accent)`" stroke-width=`"2`" opacity=`"0.5`"/>")
  }
  if ($p.Subdial) {
    $syy = $R * 0.42
    [void]$sb.Append("<circle cx=`"0`" cy=`"$(F $syy)`" r=`"46`" fill=`"#00000055`" stroke=`"$($p.Accent)`" stroke-width=`"3`"/>")
    $sh = PolarPt 130 34
    [void]$sb.Append("<line x1=`"0`" y1=`"$(F $syy)`" x2=`"$(F $sh[0])`" y2=`"$(F ($syy + $sh[1]))`" stroke=`"$($p.Accent)`" stroke-width=`"4`" stroke-linecap=`"round`"/>")
  }
  # brand text
  [void]$sb.Append("<text x=`"0`" y=`"$(F (-$R*0.34))`" text-anchor=`"middle`" font-family=`"Georgia, serif`" font-size=`"25`" letter-spacing=`"6`" fill=`"$($p.Tick)`" opacity=`"0.95`">MHR</text>")
  # hands
  [void]$sb.Append((Get-Hand $p.AngleH 96 13 $p.HandHour))
  [void]$sb.Append((Get-Hand $p.AngleM 142 9 $p.HandMin))
  $st = PolarPt $p.AngleS 158; $se = PolarPt ($p.AngleS + 180) 42
  [void]$sb.Append("<line x1=`"$(F $se[0])`" y1=`"$(F $se[1])`" x2=`"$(F $st[0])`" y2=`"$(F $st[1])`" stroke=`"$($p.Accent)`" stroke-width=`"3`" stroke-linecap=`"round`"/>")
  [void]$sb.Append("<circle r=`"13`" fill=`"$($p.Accent)`"/><circle r=`"5`" fill=`"#0A0A0A`"/>")
  # glass highlight
  [void]$sb.Append("<ellipse cx=`"$(F (-$R*0.38))`" cy=`"$(F (-$R*0.42))`" rx=`"$(F ($R*0.52))`" ry=`"$(F ($R*0.30))`" fill=`"#ffffff`" opacity=`"0.07`" transform=`"rotate(-32 $(F (-$R*0.38)) $(F (-$R*0.42)))`"/>")
  return $sb.ToString()
}

function Get-Defs($p) {
  return @"
<defs>
<linearGradient id="bgGrad" x1="0" y1="0" x2="0.6" y2="1">
<stop offset="0" stop-color="#12264f"/><stop offset="0.55" stop-color="#0B1B3A"/><stop offset="1" stop-color="#070d1d"/>
</linearGradient>
<radialGradient id="dialGrad" cx="0.38" cy="0.34" r="0.85">
<stop offset="0" stop-color="__DIAL1__"/><stop offset="1" stop-color="__DIAL2__"/>
</radialGradient>
<linearGradient id="caseGrad" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="__CASE1__"/><stop offset="0.5" stop-color="__CASE2__"/><stop offset="1" stop-color="__CASE1__"/>
</linearGradient>
<linearGradient id="strapGrad" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="__STRAPD__"/><stop offset="0.5" stop-color="__STRAP__"/><stop offset="1" stop-color="__STRAPD__"/>
</linearGradient>
<radialGradient id="glowGrad" cx="0.5" cy="0.5" r="0.5">
<stop offset="0" stop-color="#C9A24B" stop-opacity="0.30"/><stop offset="0.6" stop-color="#C9A24B" stop-opacity="0.10"/><stop offset="1" stop-color="#C9A24B" stop-opacity="0"/>
</radialGradient>
</defs>
"@.Replace('__DIAL1__', $p.Dial1).Replace('__DIAL2__', $p.Dial2).Replace('__CASE1__', $p.Case1).Replace('__CASE2__', $p.Case2).Replace('__STRAP__', $p.Strap).Replace('__STRAPD__', $p.StrapDark)
}

function Get-Decor($variant, $cx, $cy, $mono) {
  $s = ''
  if ($variant -eq 1) {
    $s += "<circle cx=`"$cx`" cy=`"$cy`" r=`"330`" fill=`"url(#glowGrad)`"/>"
    $s += "<circle cx=`"$cx`" cy=`"$cy`" r=`"272`" fill=`"none`" stroke=`"#C9A24B`" stroke-opacity=`"0.45`" stroke-width=`"1.5`"/>"
    $s += "<circle cx=`"$cx`" cy=`"$cy`" r=`"290`" fill=`"none`" stroke=`"#C9A24B`" stroke-opacity=`"0.16`" stroke-width=`"1`"/>"
  } elseif ($variant -eq 2) {
    $s += "<circle cx=`"730`" cy=`"210`" r=`"185`" fill=`"none`" stroke=`"#C9A24B`" stroke-opacity=`"0.35`" stroke-width=`"1.5`"/>"
    $s += "<circle cx=`"730`" cy=`"210`" r=`"150`" fill=`"none`" stroke=`"#C9A24B`" stroke-opacity=`"0.15`" stroke-width=`"1`"/>"
    $s += "<rect x=`"-220`" y=`"180`" width=`"1340`" height=`"150`" fill=`"#ffffff`" opacity=`"0.035`" transform=`"rotate(-24 450 550)`"/>"
    $s += "<circle cx=`"150`" cy=`"940`" r=`"4`" fill=`"#C9A24B`" opacity=`"0.7`"/><circle cx=`"205`" cy=`"975`" r=`"3`" fill=`"#C9A24B`" opacity=`"0.5`"/><circle cx=`"120`" cy=`"895`" r=`"2.5`" fill=`"#C9A24B`" opacity=`"0.4`"/>"
  } else {
    $s += "<text x=`"56`" y=`"1010`" font-family=`"Georgia, serif`" font-size=`"230`" fill=`"#F5F1E8`" opacity=`"0.07`" letter-spacing=`"4`">$mono</text>"
    $s += "<circle cx=`"180`" cy=`"220`" r=`"120`" fill=`"none`" stroke=`"#C9A24B`" stroke-opacity=`"0.30`" stroke-width=`"1.5`"/>"
  }
  return $s
}

function New-WatchPhoto($file, $p, $variant) {
  $group = Get-WatchGroup $p
  $transform = switch ($variant) {
    1 { "translate(450 555)" }
    2 { "translate(430 560) rotate(-16)" }
    default { "translate(610 505) scale(1.55) rotate(8)" }
  }
  $decor = Get-Decor $variant 450 555 $p.Mono
  $svg = @"
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1100" width="900" height="1100" role="img" aria-label="$($p.Label)">
$(Get-Defs $p)
<rect width="900" height="1100" fill="url(#bgGrad)"/>
$decor
<g transform="$transform">$group</g>
<rect x="14" y="14" width="872" height="1072" fill="none" stroke="#C9A24B" stroke-opacity="0.20" stroke-width="1.5"/>
</svg>
"@
  Set-Content -Path (Join-Path $outDir $file) -Value $svg -Encoding utf8
}

function Get-BraceletGroup($p) {
  $sb = New-Object Text.StringBuilder
  [void]$sb.Append("<ellipse cx=`"0`" cy=`"150`" rx=`"380`" ry=`"42`" fill=`"#000000`" opacity=`"0.35`"/>")
  [void]$sb.Append("<rect x=`"-400`" y=`"-84`" width=`"800`" height=`"168`" rx=`"34`" fill=`"url(#strapGrad)`"/>")
  [void]$sb.Append("<line x1=`"-368`" y1=`"-58`" x2=`"230`" y2=`"-58`" stroke=`"$($p.Stitch)`" stroke-width=`"4`" stroke-dasharray=`"14 10`" opacity=`"0.9`"/>")
  [void]$sb.Append("<line x1=`"-368`" y1=`"58`" x2=`"230`" y2=`"58`" stroke=`"$($p.Stitch)`" stroke-width=`"4`" stroke-dasharray=`"14 10`" opacity=`"0.9`"/>")
  for ($i = 0; $i -lt 4; $i++) {
    $hx = -310 + $i * 62
    [void]$sb.Append("<circle cx=`"$hx`" cy=`"0`" r=`"9`" fill=`"#000000`" opacity=`"0.55`"/>")
  }
  [void]$sb.Append("<rect x=`"222`" y=`"-100`" width=`"168`" height=`"200`" rx=`"20`" fill=`"url(#caseGrad)`" stroke=`"#00000040`"/>")
  [void]$sb.Append("<rect x=`"238`" y=`"-84`" width=`"136`" height=`"168`" rx=`"14`" fill=`"none`" stroke=`"#0A0A0A`" stroke-opacity=`"0.35`" stroke-width=`"2`"/>")
  [void]$sb.Append("<text x=`"306`" y=`"12`" text-anchor=`"middle`" dominant-baseline=`"central`" font-family=`"Georgia, serif`" font-size=`"44`" letter-spacing=`"3`" fill=`"#141414`">MHR</text>")
  [void]$sb.Append("<circle cx=`"306`" cy=`"58`" r=`"5`" fill=`"#141414`"/>")
  return $sb.ToString()
}

function Get-LunettesGroup($p) {
  $sb = New-Object Text.StringBuilder
  [void]$sb.Append("<ellipse cx=`"0`" cy=`"170`" rx=`"370`" ry=`"38`" fill=`"#000000`" opacity=`"0.35`"/>")
  # temples
  [void]$sb.Append("<path d=`"M-330 -40 L-415 -120`" stroke=`"__FRAME__`" stroke-width=`"16`" stroke-linecap=`"round`" fill=`"none`"/>")
  [void]$sb.Append("<path d=`"M330 -40 L415 -120`" stroke=`"__FRAME__`" stroke-width=`"16`" stroke-linecap=`"round`" fill=`"none`"/>")
  # bridge
  [void]$sb.Append("<path d=`"M-72 -58 Q0 -92 72 -58`" stroke=`"__FRAME__`" stroke-width=`"16`" fill=`"none`" stroke-linecap=`"round`"/>")
  # lenses
  [void]$sb.Append("<rect x=`"-332`" y=`"-104`" width=`"260`" height=`"208`" rx=`"64`" fill=`"#9fb6c9`" fill-opacity=`"0.30`" stroke=`"__FRAME__`" stroke-width=`"15`"/>")
  [void]$sb.Append("<rect x=`"72`" y=`"-104`" width=`"260`" height=`"208`" rx=`"64`" fill=`"#9fb6c9`" fill-opacity=`"0.30`" stroke=`"__FRAME__`" stroke-width=`"15`"/>")
  # lens shine
  [void]$sb.Append("<path d=`"M-290 70 L-190 -70`" stroke=`"#ffffff`" stroke-opacity=`"0.35`" stroke-width=`"16`" stroke-linecap=`"round`"/>")
  [void]$sb.Append("<path d=`"M114 70 L214 -70`" stroke=`"#ffffff`" stroke-opacity=`"0.35`" stroke-width=`"16`" stroke-linecap=`"round`"/>")
  # gold rivets
  [void]$sb.Append("<circle cx=`"-318`" cy=`"-72`" r=`"9`" fill=`"#C9A24B`"/><circle cx=`"318`" cy=`"-72`" r=`"9`" fill=`"#C9A24B`"/>")
  [void]$sb.Append("<circle cx=`"-86`" cy=`"-72`" r=`"8`" fill=`"#C9A24B`"/><circle cx=`"86`" cy=`"-72`" r=`"8`" fill=`"#C9A24B`"/>")
  # nose pads
  [void]$sb.Append("<ellipse cx=`"-52`" cy=`"6`" rx=`"11`" ry=`"20`" fill=`"#C9A24B`" opacity=`"0.85`"/>")
  [void]$sb.Append("<ellipse cx=`"52`" cy=`"6`" rx=`"11`" ry=`"20`" fill=`"#C9A24B`" opacity=`"0.85`"/>")
  return ($sb.ToString().Replace('__FRAME__', $p.Frame))
}

function Get-CoffretGroup($p) {
  $sb = New-Object Text.StringBuilder
  [void]$sb.Append("<ellipse cx=`"0`" cy=`"250`" rx=`"330`" ry=`"40`" fill=`"#000000`" opacity=`"0.4`"/>")
  # ribbon behind bow
  [void]$sb.Append("<ellipse cx=`"-58`" cy=`"-252`" rx=`"86`" ry=`"40`" fill=`"none`" stroke=`"#C9A24B`" stroke-width=`"15`" transform=`"rotate(-24 -58 -252)`"/>")
  [void]$sb.Append("<ellipse cx=`"58`" cy=`"-252`" rx=`"86`" ry=`"40`" fill=`"none`" stroke=`"#C9A24B`" stroke-width=`"15`" transform=`"rotate(24 58 -252)`"/>")
  [void]$sb.Append("<circle cx=`"0`" cy=`"-238`" r=`"20`" fill=`"#C9A24B`"/>")
  # box body
  [void]$sb.Append("<rect x=`"-260`" y=`"-190`" width=`"520`" height=`"400`" rx=`"20`" fill=`"url(#caseGrad)`"/>")
  [void]$sb.Append("<rect x=`"-260`" y=`"-190`" width=`"520`" height=`"400`" rx=`"20`" fill=`"none`" stroke=`"#C9A24B`" stroke-opacity=`"0.55`" stroke-width=`"2`"/>")
  # lid seam
  [void]$sb.Append("<line x1=`"-260`" y1=`"-60`" x2=`"260`" y2=`"-60`" stroke=`"#C9A24B`" stroke-opacity=`"0.7`" stroke-width=`"3`"/>")
  # vertical ribbon
  [void]$sb.Append("<rect x=`"-26`" y=`"-190`" width=`"52`" height=`"400`" fill=`"#C9A24B`" opacity=`"0.92`"/>")
  [void]$sb.Append("<rect x=`"-26`" y=`"-190`" width=`"52`" height=`"400`" fill=`"url(#strapGrad)`" opacity=`"0`" />")
  # label
  [void]$sb.Append("<rect x=`"-128`" y=`"66`" width=`"256`" height=`"92`" rx=`"12`" fill=`"#0B1B3A`" stroke=`"#C9A24B`" stroke-width=`"2`"/>")
  [void]$sb.Append("<text x=`"0`" y=`"112`" text-anchor=`"middle`" dominant-baseline=`"central`" font-family=`"Georgia, serif`" font-size=`"40`" letter-spacing=`"8`" fill=`"#C9A24B`">MHR</text>")
  [void]$sb.Append("<text x=`"0`" y=`"140`" text-anchor=`"middle`" font-family=`"Georgia, serif`" font-size=`"16`" letter-spacing=`"6`" fill=`"#F5F1E8`" opacity=`"0.8`">STORE</text>")
  return $sb.ToString()
}

function New-AccessoryPhoto($file, $p, $variant) {
  $group = switch ($p.Kind) {
    'bracelet' { Get-BraceletGroup $p }
    'lunettes' { Get-LunettesGroup $p }
    default { Get-CoffretGroup $p }
  }
  $transform = switch ($variant) {
    1 { "translate(450 555)" }
    2 { "translate(440 565) rotate(-13)" }
    default { "translate(360 520) scale(1.5) rotate(5)" }
  }
  $decor = Get-Decor $variant 450 555 $p.Mono
  $svg = @"
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1100" width="900" height="1100" role="img" aria-label="$($p.Label)">
$(Get-Defs $p)
<rect width="900" height="1100" fill="url(#bgGrad)"/>
$decor
<g transform="$transform">$group</g>
<rect x="14" y="14" width="872" height="1072" fill="none" stroke="#C9A24B" stroke-opacity="0.20" stroke-width="1.5"/>
</svg>
"@
  Set-Content -Path (Join-Path $outDir $file) -Value $svg -Encoding utf8
}

# ---------------- product specs ----------------
$watches = @(
  @{ File='watch-chrono-noir'; Label='Chrono Noir Gold watch — placeholder photo'; Mono='CN';
     Dial1='#232936'; Dial2='#0c0f16'; Case1='#4a5060'; Case2='#171a21'; Accent='#C9A24B';
     Tick='#C9A24B'; HandHour='#C9A24B'; HandMin='#F5F1E8'; Strap='#1b1b1b'; StrapDark='#0a0a0a';
     Stitch='#C9A24B'; AngleH=305; AngleM=62; AngleS=200; Ticks='all'; Numerals=$false; Subdial=$true; Gears=$false; SteelStrap=$false },
  @{ File='watch-royale-bleue'; Label='Royale Bleue watch — placeholder photo'; Mono='RB';
     Dial1='#1d3a78'; Dial2='#0B1B3A'; Case1='#d7dde6'; Case2='#8d97a6'; Accent='#C9A24B';
     Tick='#F5F1E8'; HandHour='#F5F1E8'; HandMin='#F5F1E8'; Strap='#c3cbd6'; StrapDark='#8d97a6';
     Stitch='#C9A24B'; AngleH=322; AngleM=96; AngleS=140; Ticks='all'; Numerals=$true; Subdial=$false; Gears=$false; SteelStrap=$true },
  @{ File='watch-heritage-gold'; Label='Heritage Gold 36 watch — placeholder photo'; Mono='HG';
     Dial1='#f4ead2'; Dial2='#e3d3ac'; Case1='#e6c877'; Case2='#a97f2f'; Accent='#8a6420';
     Tick='#5c4312'; HandHour='#8a6420'; HandMin='#8a6420'; Strap='#7a5330'; StrapDark='#4c3016';
     Stitch='#e8c98a'; AngleH=292; AngleM=158; AngleS=250; Ticks='all'; Numerals=$true; Subdial=$false; Gears=$false; SteelStrap=$false },
  @{ File='watch-sahara-squelette'; Label='Sahara Squelette watch — placeholder photo'; Mono='SS';
     Dial1='#2b2620'; Dial2='#14110d'; Case1='#c9a24b'; Case2='#8a6420'; Accent='#C9A24B';
     Tick='#F5F1E8'; HandHour='#F5F1E8'; HandMin='#C9A24B'; Strap='#bd9160'; StrapDark='#8a643c';
     Stitch='#f0dcb4'; AngleH=148; AngleM=24; AngleS=310; Ticks='quarters'; Numerals=$false; Subdial=$false; Gears=$true; SteelStrap=$false },
  @{ File='watch-minuit-silver'; Label='Minuit Silver watch — placeholder photo'; Mono='MS';
     Dial1='#1a1d24'; Dial2='#0a0c10'; Case1='#e2e7ee'; Case2='#9aa5b5'; Accent='#C9A24B';
     Tick='#F5F1E8'; HandHour='#F5F1E8'; HandMin='#F5F1E8'; Strap='#171717'; StrapDark='#080808';
     Stitch='#8f97a3'; AngleH=198; AngleM=286; AngleS=80; Ticks='quarters'; Numerals=$false; Subdial=$false; Gears=$false; SteelStrap=$false }
)

$accessories = @(
  @{ File='acc-bracelet'; Kind='bracelet'; Label='Heritage Leather Bracelet — placeholder photo'; Mono='HB';
     Dial1='#12264f'; Dial2='#0B1B3A'; Case1='#e6c877'; Case2='#a97f2f'; Strap='#6e4525'; StrapDark='#3d2410'; Stitch='#e8c98a' },
  @{ File='acc-lunettes'; Kind='lunettes'; Label='Lunettes Atlas sunglasses — placeholder photo'; Mono='LA'; Frame='#26221e';
     Dial1='#12264f'; Dial2='#0B1B3A'; Case1='#3a352c'; Case2='#17140f'; Strap='#2c2822'; StrapDark='#17140f' },
  @{ File='acc-coffret'; Kind='coffret'; Label='Coffret MHR gift set — placeholder photo'; Mono='CM';
     Dial1='#12264f'; Dial2='#0B1B3A'; Case1='#16294f'; Case2='#0B1B3A'; Strap='#1d335c'; StrapDark='#0d1c38' }
)

foreach ($w in $watches) {
  foreach ($v in 1..3) { New-WatchPhoto "$($w.File)-$v.svg" $w $v }
}
foreach ($a in $accessories) {
  foreach ($v in 1..3) { New-AccessoryPhoto "$($a.File)-$v.svg" $a $v }
}

# ---------------- hero (1600x1000) ----------------
$heroP = $watches[1]
$heroGroup = Get-WatchGroup $heroP
$hero = @"
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000" role="img" aria-label="MHR Store — luxury watch">
$(Get-Defs $heroP)
<rect width="1600" height="1000" fill="url(#bgGrad)"/>
<circle cx="1120" cy="500" r="470" fill="url(#glowGrad)"/>
<circle cx="1120" cy="500" r="392" fill="none" stroke="#C9A24B" stroke-opacity="0.40" stroke-width="1.5"/>
<circle cx="1120" cy="500" r="424" fill="none" stroke="#C9A24B" stroke-opacity="0.15" stroke-width="1"/>
<circle cx="1120" cy="500" r="330" fill="none" stroke="#C9A24B" stroke-opacity="0.10" stroke-width="1"/>
<text x="84" y="880" font-family="Georgia, serif" font-size="250" letter-spacing="6" fill="#F5F1E8" opacity="0.06">MHR</text>
<g transform="translate(90 150)" opacity="0.55">
<line x1="0" y1="0" x2="26" y2="0" stroke="#C9A24B" stroke-width="3"/>
<line x1="0" y1="34" x2="18" y2="34" stroke="#C9A24B" stroke-width="3" opacity="0.6"/>
<line x1="0" y1="68" x2="12" y2="68" stroke="#C9A24B" stroke-width="3" opacity="0.35"/>
</g>
<g transform="translate(1120 500) scale(1.42) rotate(10)">$heroGroup</g>
<rect width="1600" height="1000" fill="none" stroke="#C9A24B" stroke-opacity="0.18" stroke-width="2"/>
</svg>
"@
Set-Content -Path (Join-Path $root 'images\hero.svg') -Value $hero -Encoding utf8
Set-Content -Path (Join-Path $root 'images\og-image.svg') -Value $hero -Encoding utf8

# ---------------- favicon ----------------
$favicon = @"
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
<rect width="64" height="64" rx="14" fill="#0B1B3A"/>
<rect x="3" y="3" width="58" height="58" rx="11" fill="none" stroke="#C9A24B" stroke-opacity="0.6" stroke-width="1.5"/>
<text x="32" y="36" text-anchor="middle" dominant-baseline="central" font-family="Georgia, serif" font-size="30" letter-spacing="1" fill="#F5F1E8">M</text>
<line x1="20" y1="47" x2="44" y2="47" stroke="#C9A24B" stroke-width="2.5"/>
</svg>
"@
Set-Content -Path (Join-Path $root 'images\favicon.svg') -Value $favicon -Encoding utf8

$count = (Get-ChildItem $outDir -Filter *.svg).Count
Write-Output "Generated $count product placeholders + hero.svg + og-image.svg + favicon.svg"
