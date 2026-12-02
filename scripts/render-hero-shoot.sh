#!/usr/bin/env bash
# Film d'ouverture Q+ à partir des photos du shooting (public/shoot) et du label brodé.
# Desktop : triptyque de trois colonnes séparées par des filets dorés, puis signature.
# Mobile  : une colonne, enchaînement des plans, puis signature.
# Usage : scripts/render-hero-shoot.sh   (nécessite FFmpeg, et public/media/hero-logo*.mp4)
set -euo pipefail
cd "$(dirname "$0")/.."
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
FPS=30
GRADE="eq=contrast=1.07:saturation=0.9:gamma=0.97,colorbalance=rh=0.03:gh=0.01:bs=-0.02"

# plan <photo> <crop_x> <largeur> <hauteur> <durée> <zoom_debut> <zoom_fin> <sortie>
plan() {
  local src=public/shoot/$1.jpg cx=$2 W=$3 H=$4 D=$5 Z0=$6 Z1=$7 out=$8
  local N=$((D*FPS))
  local CW=$(( 1280 * W / H ))
  ffmpeg -loglevel error -y -loop 1 -t $D -i "$src" -vf "
    crop=${CW}:1280:${cx}:0,scale=$((W*2)):$((H*2)):flags=lanczos,
    zoompan=z='${Z0}+(${Z1}-${Z0})*on/${N}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=${W}x${H}:fps=${FPS},
    ${GRADE},setsar=1,format=yuv420p" -t $D -r $FPS -c:v libx264 -crf 16 -preset fast "$out"
}

# ── Desktop : triptyque 1920×1080 ───────────────────────────
plan polo-noir 107 640 1080 6 1.10 1.0 $TMP/a1.mp4
plan chemise-turquoise 211 640 1080 6 1.0 1.08 $TMP/a2.mp4
plan chemise-rayee-col 0 640 1080 6 1.0 1.10 $TMP/b1.mp4
plan chemise-rayee 81 640 1080 6 1.08 1.0 $TMP/b2.mp4
plan polo-vert 133 640 1080 6 1.0 1.08 $TMP/c1.mp4
plan polo-noir 107 640 1080 6 1.06 1.0 $TMP/c2.mp4

ffmpeg -loglevel error -y -i $TMP/a1.mp4 -i $TMP/a2.mp4 -i $TMP/b1.mp4 -i $TMP/b2.mp4 -i $TMP/c1.mp4 -i $TMP/c2.mp4 \
  -ss 7 -t 4 -i public/media/hero-logo.mp4 -filter_complex "
  [0][1]xfade=transition=fade:duration=1.2:offset=2.6,trim=0:8[a];
  [2][3]xfade=transition=fade:duration=1.2:offset=3.4,trim=0:8[b];
  [4][5]xfade=transition=fade:duration=1.2:offset=4.2,trim=0:8[c];
  [a][b][c]hstack=3,drawbox=x=639:y=0:w=2:h=ih:color=0xC9A45C@0.85:t=fill,drawbox=x=1279:y=0:w=2:h=ih:color=0xC9A45C@0.85:t=fill,
    vignette=PI/5,fade=t=in:st=0:d=0.8,setpts=PTS-STARTPTS[tri];
  [6]setpts=PTS-STARTPTS,format=yuv420p[logo];
  [tri][logo]xfade=transition=fadeblack:duration=1.2:offset=7,noise=alls=4:allf=t,fade=t=out:st=10.2:d=0.8,format=yuv420p[v]" \
  -map "[v]" -t 11 -r $FPS -c:v libx264 -preset slow -crf 23 -profile:v high -movflags +faststart -an public/media/hero.mp4

# ── Mobile : 720×1280 ────────────────────────────────────────
plan chemise-rayee-col 30 720 1280 3 1.0 1.08 $TMP/m1.mp4
plan polo-noir 152 720 1280 3 1.08 1.0 $TMP/m2.mp4
plan chemise-turquoise 230 720 1280 3 1.0 1.06 $TMP/m3.mp4
plan polo-vert 152 720 1280 3 1.06 1.0 $TMP/m4.mp4
ffmpeg -loglevel error -y -i $TMP/m1.mp4 -i $TMP/m2.mp4 -i $TMP/m3.mp4 -i $TMP/m4.mp4 -ss 7 -t 4 -i public/media/hero-logo-mobile.mp4 -filter_complex "
  [0][1]xfade=transition=fade:duration=0.8:offset=2.2[x1];
  [x1][2]xfade=transition=fade:duration=0.8:offset=4.4[x2];
  [x2][3]xfade=transition=fade:duration=0.8:offset=6.6[x3];
  [4]setpts=PTS-STARTPTS,format=yuv420p[logo];
  [x3]vignette=PI/5,fade=t=in:st=0:d=0.8[ph];
  [ph][logo]xfade=transition=fadeblack:duration=1:offset=8.8,noise=alls=4:allf=t,fade=t=out:st=12:d=0.8,format=yuv420p[v]" \
  -map "[v]" -t 12.8 -r $FPS -c:v libx264 -preset slow -crf 24 -profile:v high -movflags +faststart -an public/media/hero-mobile.mp4

for n in hero hero-mobile; do
  ffmpeg -loglevel error -y -i public/media/$n.mp4 -c:v libvpx-vp9 -b:v 0 -crf 36 -row-mt 1 -deadline good -cpu-used 4 -an public/media/$n.webm
  ffmpeg -loglevel error -y -ss 1.5 -i public/media/$n.mp4 -frames:v 1 -q:v 3 public/media/$n-poster.jpg
  ffmpeg -loglevel error -y -ss 1.5 -i public/media/$n.mp4 -frames:v 1 -quality 80 public/media/$n-poster.webp
done
