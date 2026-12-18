import subprocess, os, json, hashlib, textwrap, sys
from pathlib import Path
ROOT=str(Path(__file__).resolve().parents[1])
CLIPS=ROOT+'/clips'
WORK=os.environ.get('FINAL_WORK','/tmp/final_work')
os.makedirs(WORK, exist_ok=True)
FONT='/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc'

def run(cmd):
    r=subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if r.returncode!=0:
        print('CMD FAIL:', ' '.join(cmd)[:400])
        print(r.stderr[-2000:])
        raise SystemExit(1)

def dur(path):
    r=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',path],capture_output=True,text=True)
    return float(r.stdout.strip())

def make_seg(name, src, target, W, H, flash=False):
    sd=dur(src)
    speed=target/sd
    vf=f"setpts=PTS*{speed:.6f},fps=25,tpad=stop_mode=clone:stop_duration=1.2,scale={W}:{H}:flags=lanczos"
    if flash:
        vf += ",fade=t=in:st=0:d=0.22:color=white"
    out=f"{WORK}/{name}.mp4"
    run(['ffmpeg','-y','-loglevel','error','-i',src,'-vf',vf,'-c:v','libx264','-crf','18','-preset','medium','-pix_fmt','yuv420p','-an','-frames:v',str(int(round(target*25))),out])
    d=dur(out)
    print(f'seg {name}: src={sd:.2f}s target={target:.2f}s actual={d:.2f}s', flush=True)
    return out

def make_subs(subs, outdir, fs, y_default, y_overrides=None):
    os.makedirs(outdir, exist_ok=True)
    y_overrides = y_overrides or {}
    parts=[]
    for i,(start,end,text) in enumerate(subs):
        tf=f"{outdir}/sub{i:02d}.txt"
        open(tf,'w',encoding='utf-8').write(text)
        y=y_overrides.get(i, y_default)
        parts.append(f"drawtext=fontfile={FONT}:textfile={tf}:expansion=none:fontcolor=white:fontsize={fs}:x=(w-text_w)/2:y={y}:line_spacing=14:borderw=3:bordercolor=black@0.9:box=1:boxcolor=black@0.42:boxborderw=18:enable='between(t,{start:.3f},{end:.3f})'")
    return ','.join(parts)

def build(name, segs, subs, W, H, audio_expr, outfile, fs, y_default, y_overrides=None, fade_out=0.6, final_dur=None):
    # concat
    lst=f"{WORK}/{name}_list.txt"
    with open(lst,'w') as f:
        for s in segs:
            f.write(f"file '{s}'\n")
    concat=f"{WORK}/{name}_concat.mp4"
    run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',lst,'-c','copy',concat])
    total=final_dur if final_dur else sum(dur(s) for s in segs)
    subf=make_subs(subs, f"{WORK}/subs_{name}", fs, y_default, y_overrides)
    vf=subf+f",fade=t=out:st={total-fade_out:.3f}:d={fade_out}"
    # audio
    afile=f"{WORK}/{name}_audio.wav"
    run(['ffmpeg','-y','-loglevel','error','-filter_complex',audio_expr.format(D=total,FO=max(0,total-1.2)),'-map','[aout]','-t',f'{total:.3f}','-c:a','pcm_s16le',afile])
    run(['ffmpeg','-y','-loglevel','error','-i',concat,'-i',afile,'-vf',vf,'-map','0:v','-map','1:a','-c:v','libx264','-crf','18','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart','-t',f'{total:.3f}',outfile])
    print(f'FINAL {outfile} dur={dur(outfile):.2f}s', flush=True)

# ---------------- VERTICAL 30s ----------------
V=[
 ('V30-S01', 3.0, True),
 ('V30-S02', 4.0, False),
 ('V30-S03', 4.5, False),
 ('V30-S04', 4.0, False),
 ('V30-S05', 4.0, False),
 ('V30-S06', 4.0, False),
 ('V30-S07', 3.5, False),
 ('V30-S08', 3.0, False),
]
vsegs=[]
for n,t,fl in V:
    vsegs.append(make_seg('v_'+n, f'{CLIPS}/V30/{n}.mp4', t, 1080, 1920, flash=fl))
vsubs=[
 (0.0,3.0,"你只有一辈子。"),
 (3.0,7.0,"雷落下来的时候，\n你想起的不是道，也不是剑。"),
 (7.0,11.5,"每个选择，都记在命簿上。"),
 (11.5,15.5,"到期的账，自己找上来。"),
 (15.5,19.5,"上台那天，雷问你三句。"),
 (19.5,23.5,"一年，只够做一件事。"),
 (23.5,27.0,"山门外，还有一段云游。"),
 (27.0,30.0,"灵墟 · 仙途\n简体中文 · 单人 · 离线 · v0.4.0\n687 事件 · 265 心事 · 44 人物\n图鉴 244 / 去重 190"),
]
vaudio=(
 "sine=f=55:d={D},volume=0.055[a0];"
 "sine=f=82.4:d={D},volume=0.035[a1];"
 "anoisesrc=color=pink:d={D},volume=0.018,lowpass=f=420[a2];"
 "anoisesrc=color=brown:d=1.6,volume=0.30,lowpass=f=200,afade=t=in:st=0:d=0.03,afade=t=out:st=0.55:d=1.0,adelay=0[a3];"
 "anoisesrc=color=white:d=0.45,volume=0.12,highpass=f=900,afade=t=out:st=0.08:d=0.35,adelay=0[a4];"
 "sine=f=660:d=2.2,volume=0.055,afade=t=out:st=0:d=2.2,adelay=27500[a5];"
 "sine=f=990:d=2.0,volume=0.035,afade=t=out:st=0:d=2.0,adelay=27800[a6];"
 "[a0][a1][a2][a3][a4][a5][a6]amix=inputs=7:normalize=0,afade=t=in:st=0:d=0.6,afade=t=out:st={FO}:d=1.2,aformat=channel_layouts=stereo,volume=3.0,alimiter=limit=0.9[aout]"
)
build('vertical30', vsegs, vsubs, 1080, 1920, vaudio, f'{ROOT}/final/lingxu_30s_vertical_1080x1920.mp4', fs=50, y_default=1520, y_overrides={7:1450}, fade_out=0.5, final_dur=30.0)

# ---------------- HORIZONTAL 60s ----------------
H=[
 ('H60-S01', 5.5),
 ('H60-S02', 5.0),
 ('H60-S03', 5.0),
 ('H60-S04', 6.0),
 ('H60-S05', 5.5),
 ('H60-S06', 5.5),
 ('H60-S07', 5.5),
 ('H60-S08a', 2.5),
 ('H60-S08b', 2.0),
 ('H60-S08c', 2.0),
 ('H60-S09', 5.5),
 ('H60-S10', 4.5),
 ('H60-S11', 5.5),
]
hsegs=[]
for n,t in H:
    hsegs.append(make_seg('h_'+n, f'{CLIPS}/H60/{n}.mp4', t, 1920, 1080))
hsubs=[
 (0.0,5.5,"每个选择，都标着价。"),
 (5.5,10.5,"命簿记下这一笔。"),
 (10.5,15.5,"一年，只够做一件事。"),
 (15.5,21.5,"雷问你三句。"),
 (21.5,27.0,"渡劫台上，雷落下来。"),
 (27.0,32.5,"这一世，停在这里。"),
 (32.5,38.0,"一世一格，一长一短。"),
 (38.0,44.5,"剑、丹、符，还有后山。"),
 (44.5,50.0,"山门外，还有一段云游。"),
 (50.0,54.5,"百册图鉴，跨世留存。"),
 (54.5,60.0,"灵墟 · 仙途\n简体中文 · 单人 · 离线 · v0.4.0\n687 事件 · 265 心事 · 44 人物 · 图鉴 244/去重 190"),
]
haudio=(
 "sine=f=55:d={D},volume=0.055[a0];"
 "sine=f=82.4:d={D},volume=0.035[a1];"
 "anoisesrc=color=pink:d={D},volume=0.018,lowpass=f=420[a2];"
 "anoisesrc=color=brown:d=1.6,volume=0.30,lowpass=f=200,afade=t=in:st=0:d=0.03,afade=t=out:st=0.55:d=1.0,adelay=21500[a3];"
 "anoisesrc=color=white:d=0.45,volume=0.12,highpass=f=900,afade=t=out:st=0.08:d=0.35,adelay=21800[a4];"
 "sine=f=660:d=2.2,volume=0.055,afade=t=out:st=0:d=2.2,adelay=57500[a5];"
 "sine=f=990:d=2.0,volume=0.035,afade=t=out:st=0:d=2.0,adelay=57800[a6];"
 "[a0][a1][a2][a3][a4][a5][a6]amix=inputs=7:normalize=0,afade=t=in:st=0:d=0.6,afade=t=out:st={FO}:d=1.2,aformat=channel_layouts=stereo,volume=3.0,alimiter=limit=0.9[aout]"
)
build('horizontal60', hsegs, hsubs, 1920, 1080, haudio, f'{ROOT}/final/lingxu_60s_horizontal_1920x1080.mp4', fs=44, y_default=890, y_overrides={10:820}, fade_out=0.5, final_dur=60.0)
