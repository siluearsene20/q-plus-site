#!/usr/bin/env bash
# Rend le film d'ouverture provisoire de Q+ à partir du logo brodé (public/brand).
# Usage : scripts/render-hero.sh <largeur> <hauteur> <sortie_sans_extension>
# Aucun plan de vêtement réel n'existe encore : ce film n'utilise que le label brodé fourni.
set -euo pipefail
W=${1:-1920}; H=${2:-1080}; OUT=${3:-public/media/hero-logo}
FPS=30
B=public/brand
BIGW=$((W*2)); BIGH=$((H*2))
# Plan macro : agrandir assez pour couvrir le cadre, en paysage comme en portrait
if [ $W -ge $H ]; then MACRO="scale=$((BIGW*2)):-2"; else MACRO="scale=-2:$((BIGH*13/10))"; fi
ffmpeg -loglevel error -y \
  -loop 1 -t 4 -i $B/mark.jpg \
  -loop 1 -t 4 -i $B/mark.jpg \
  -loop 1 -t 5 -i $B/lockup.jpg \
  -f lavfi -i "gradients=s=${W}x${H}:c0=0x000000:c1=0x4a3512:c2=0x000000:nb_colors=3:x0=0:y0=0:x1=${W}:y1=${H}:speed=0.012:d=11:r=${FPS}" \
  -filter_complex "
  [0:v]${MACRO}:flags=lanczos,crop=${BIGW}:${BIGH}:iw*0.42:ih-${BIGH}-ih*0.04,
       zoompan=z='1.55-0.25*on/120':x='iw/2-(iw/zoom/2)-260+on*3.2':y='ih/2-(ih/zoom/2)':d=1:s=${W}x${H}:fps=${FPS},
       unsharp=5:5:0.6,setsar=1,format=yuv420p[a];
  [1:v]scale=$((BIGW*85/100)):$((BIGH*8/10)):force_original_aspect_ratio=decrease:flags=lanczos,pad=${BIGW}:${BIGH}:(ow-iw)/2:(oh-ih)/2:color=0x0b0b0b,
       zoompan=z='1.45-0.2*on/120':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)+40-on*0.4':d=1:s=${W}x${H}:fps=${FPS},
       fade=t=in:st=0:d=1.2,setsar=1,format=yuv420p[b];
  [2:v]scale=$((BIGW*8/10)):$((BIGH*7/10)):force_original_aspect_ratio=decrease:flags=lanczos,pad=${BIGW}:${BIGH}:(ow-iw)/2:(oh-ih)/2:color=0x0b0b0b,
       zoompan=z='1.18-0.18*on/150':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=${W}x${H}:fps=${FPS},
       setsar=1,format=yuv420p[c];
  [a][b]xfade=transition=fade:duration=1:offset=3[ab];
  [ab][c]xfade=transition=fadeblack:duration=1:offset=6[abc];
  [abc]eq=brightness='0.03*sin(t*0.9)':eval=frame,format=gbrp[base];
  [3:v]format=gbrp[light];
  [base][light]blend=all_mode=screen:all_opacity=0.55,vignette=PI/4.2,noise=alls=5:allf=t,
       fade=t=in:st=0:d=0.8,fade=t=out:st=10.2:d=0.8,format=yuv420p[v]" \
  -map "[v]" -t 11 -r $FPS -c:v libx264 -preset slow -crf 24 -profile:v high -pix_fmt yuv420p -movflags +faststart -an ${OUT}.mp4
ffmpeg -loglevel error -y -i ${OUT}.mp4 -c:v libvpx-vp9 -b:v 0 -crf 36 -row-mt 1 -deadline good -cpu-used 4 -an ${OUT}.webm
ffmpeg -loglevel error -y -ss 8.5 -i ${OUT}.mp4 -frames:v 1 -q:v 3 ${OUT}-poster.jpg
ffmpeg -loglevel error -y -ss 8.5 -i ${OUT}.mp4 -frames:v 1 -quality 80 ${OUT}-poster.webp
