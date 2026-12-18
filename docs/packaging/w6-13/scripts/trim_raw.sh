#!/usr/bin/env bash
# 裁切线上 0.4.0 原始录屏并按分镜编号编码（无字幕 / 带 UI）。
# 用法：bash trim_raw.sh   （先跑 record_clips.py；REC_OUT 默认 /tmp/rec_raw）
set -e
SRC=${REC_OUT:-/tmp/rec_raw}
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUTH="$ROOT/clips/H60"; OUTV="$ROOT/clips/V30"
mkdir -p "$OUTH" "$OUTV"
trimh() { name=$1; src=$2; ss=$3; to=$4; ffmpeg -y -loglevel error -ss "$ss" -to "$to" -i "$SRC/$src.webm" -vf "fps=25,scale=1920:1080:flags=lanczos" -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -movflags +faststart -an "$OUTH/$name.mp4"; }
trimv() { name=$1; src=$2; ss=$3; to=$4; ffmpeg -y -loglevel error -ss "$ss" -to "$to" -i "$SRC/$src.webm" -vf "fps=25,scale=1080:1920:flags=lanczos" -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -movflags +faststart -an "$OUTV/$name.mp4"; }
trimh H60-S01 H60-S01 5.2 9.2
trimh H60-S02 H60-S02 6.1 9.7
trimh H60-S03 H60-S03 5.6 9.6
trimh H60-S04 H60-S04-05 3.5 9.0
trimh H60-S05 H60-S04-05 9.5 14.5
trimh H60-S06 H60-S06 4.9 8.5
trimh H60-S07 H60-S07 4.8 9.0
trimh H60-S08a H60-S08a 5.0 7.5
trimh H60-S08b H60-S08b 3.0 5.0
trimh H60-S08c H60-S08c 7.0 9.0
trimh H60-S09 H60-S09 31.0 36.0
trimh H60-S10 H60-S10 2.5 6.0
trimh H60-S11 H60-S11 1.2 5.3
trimv V30-S01 V30-S01 10.2 13.2
trimv V30-S02 V30-S02 6.9 10.9
trimv V30-S03 V30-S03 5.5 10.0
trimv V30-S04 V30-S04 5.7 9.7
trimv V30-S05 V30-S05 3.2 7.2
trimv V30-S06 V30-S06 4.8 8.2
trimv V30-S07 V30-S07 27.5 31.0
trimv V30-S08 V30-S08 1.8 4.8
