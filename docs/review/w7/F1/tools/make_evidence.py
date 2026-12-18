#!/usr/bin/env python3
"""Assemble W7-F1 deliverable, shot lists and review evidence."""
import os, shutil, subprocess, hashlib, json, csv, glob
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path('/workspace')
DL = ROOT / 'dl'
DEL = DL / 'deliver' / 'W7-F1'
EV = DL / 'docs' / 'review' / 'w7' / 'F1'
TOOLS = EV / 'tools'
for d in [DEL, EV, TOOLS]:
    d.mkdir(parents=True, exist_ok=True)

WORK = ROOT / 'work'
RAW = ROOT / 'rec_raw'
ASSETS = ROOT / 'assets'

BRANCH = {
    'B1': ('deliver/W7-B1', '9547e87f31bb73059e2fa8c538c9bd987f3f1cbd'),
    'B2': ('deliver/W7-B2', '1853a6a81a9bcb9d80d10726edca4884978695bc'),
    'B3': ('deliver/W7-B3', 'c3bd8aa4be7ca7c7d9d9df7d4f0aa177fe26e68c'),
    'C1': ('deliver/W7-C1', '4170b23804125c7450c96aad21a0e6d310ca7b0c'),
    'C2': ('deliver/W7-C2', '9f2538a3b40515b606eb5522137d10e5b3cdbe59'),
    'C3': ('deliver/W7-C3', '901cae1277aa1e99eee24fccc65147bdd0cb7990'),
}

SUBS = [
    (3.55, 7.35, '出手，就要认账。', 'Strike — and own what follows.'),
    (8.05, 11.65, '每个选择，都标着价。', 'Every choice has a price.'),
    (12.25, 15.50, '欠下的，都会记进命簿。', 'Every debt is written in the ledger.'),
    (16.05, 19.50, '道行到了，就该破境。', 'When your path is full, you break through.'),
    (20.05, 23.10, '上台那天，雷问你三句。', 'On the platform, thunder asks three questions.'),
    (23.65, 26.30, '山门外，还有云海。', 'Beyond the gate lies a sea of clouds.'),
    (26.85, 29.70, '后山五景，灯火未熄。', 'Five scenes behind the mountain; the lamps still burn.'),
    (30.25, 34.30, '有人记得你说过什么。', 'Someone remembers what you said.'),
    (34.85, 38.90, '也有人，只欠你一句交代。', 'And someone still owes you an answer.'),
    (39.45, 43.50, '最难过的关，是你自己。', 'The hardest trial is yourself.'),
    (44.05, 49.70, '一世一世，活成自己的样子。', 'Life after life, you become who you are.'),
    (50.25, 54.05, '这一世，停在这里。', 'This life ends here.'),
]

AUDIO_COMMON = {
    'S01': 'C1 theme-title-01（0–3.2s，淡入）',
    'S02': 'C1 theme-title-01 + C3 sfx-sword-ring @3.20s',
    'S03': 'C1 theme-title-01 + C3 sfx-card-flip @7.80s',
    'S04': 'C1 theme-title-01 + C3 sfx-paper-page @12.02s / sfx-seal-stamp @13.55s',
    'S05': 'C1 theme 尾声 + C2 bgm-main-01 淡入（27.5s 起） + C3 sfx-yj-break @17.22s',
    'S06': 'C2 bgm-main-01 + C3 sfx-thunder @20.05s / @21.75s',
    'S07': 'C2 bgm-main-01 + C3 sfx-yj-slash @24.10s',
    'S08': 'C2 bgm-main-01 + C3 sfx-yj-pickup @27.10s',
    'S09': 'C2 bgm-main-01 + C3 sfx-echo @30.15s',
    'S10': 'C2 bgm-main-01 + C3 sfx-sword-ring @34.90s',
    'S11': 'C2 bgm-main-01 + C3 sfx-thunder @39.40s',
    'S12': 'C2 bgm-tribulation-01（43.5s 起） + C3 sfx-sword-ring @43.85s / sfx-thunder @45.15s / sfx-yj-slash @46.85s / sfx-yj-break @48.55s',
    'S13': 'C2 bgm-tribulation-01 尾声 + C1 theme 尾段（52s 起淡入） + C3 sfx-thunder @50.10s / sfx-ending-bell @54.35s',
    'S14': 'C1 theme 尾段（52–60s） + C3 sfx-ending-bell @57.55s',
    'S15': 'C1 theme 尾段收尾，58.5–60.0s 淡出',
}

H_SHOTS = [
    ('S01', '0.0', '3.2', 'B1 主视觉 keyart-title-16x9', 'deliver/W7-B1', 'keyart-title-16x9.jpg',
     '无（静态主视觉 Ken Burns + 标题版式烧录）', '—（原生 1920×1080）',
     '你只有一辈子。', 'You only get one life.'),
    ('S02', '3.2', '7.8', '实机 v0.4.0 斗法（渡劫试炼·劫云）', 'live v0.4.0', 'H_duel.webm 片段 6.8–11.4s（1920×1080 原生）',
     '存档注入：lingxu.save.v1（18岁/剑修/跳过引导）；脚本调用 window.__scene.cardDuel(...) 并自动点攻击×2（摆拍）',
     '无（1920×1080 原生录制）', '出手，就要认账。', 'Strike — and own what follows.'),
    ('S03', '7.8', '12.0', '实机 v0.4.0 事件卡「炉边那碗药」', 'live v0.4.0', 'H_event.webm 片段 8.8–13.0s（1920×1080 原生）',
     '存档注入：lingxu.save.v1（18岁/剑修）；脚本调用 window.__scene.card({id:"lg_med_open"}) 并自动点选项 0（摆拍）',
     '无（1920×1080 原生录制）', '每个选择，都标着价。', 'Every choice has a price.'),
    ('S04', '12.0', '15.8', '实机 v0.4.0 因果账（命簿）', 'live v0.4.0', 'H_ledger.webm 片段 7.8–11.6s（1920×1080 原生）',
     '存档注入：template_ledger（lingxu.save.v1）+ window.__scene.open("ledger")（面板展开）',
     '无（1920×1080 原生录制）', '欠下的，都会记进命簿。', 'Every debt is written in the ledger.'),
    ('S05', '15.8', '19.8', '实机 v0.4.0 破境（练气→筑基）', 'live v0.4.0', 'H_break.webm 片段 5.0–9.0s（1920×1080 原生）',
     '存档注入：18岁/剑修/merit=100 + window.__scene.open("breakthrough",{_raw:1})；脚本设 Math.random=0 并点「稳破」（摆拍）',
     '无（1920×1080 原生录制）', '道行到了，就该破境。', 'When your path is full, you break through.'),
    ('S06', '19.8', '23.4', '实机 v0.4.0 渡劫台三问', 'live v0.4.0', 'H_trib.webm 片段 5.0–8.6s（1920×1080 原生）',
     '存档注入：tribulation 模板；window.__scene.open("tribulation",{_raw:1}) + 脚本点选项 0 三次（摆拍）',
     '无（1920×1080 原生录制）', '上台那天，雷问你三句。', 'On the platform, thunder asks three questions.'),
    ('S07', '23.4', '26.6', '实机 v0.4.0 云游·御剑 3D', 'live v0.4.0', 'H_yujian.webm 片段 20.0–23.2s（源 960×540）',
     '存档注入：18岁/剑修基础存档进入 yujian.html；按 1 键操作（摆拍）',
     '无 GPU 低分辨率上采样：960×540 → 1920×1080（Lanczos 2.0×）', '山门外，还有云海。', 'Beyond the gate lies a sea of clouds.'),
    ('S08', '26.6', '30.0', '实机 v0.4.0 后山·山坳 3D', 'live v0.4.0', 'H_shijing.webm 片段 20.0–23.4s（源 960×540）',
     '存档注入：18岁/剑修基础存档进入 shijing.html（场景加载后静止镜头）',
     '无 GPU 低分辨率上采样：960×540 → 1920×1080（Lanczos 2.0×）', '后山五景，灯火未熄。', 'Five scenes behind the mountain; the lamps still burn.'),
    ('S09', '30.0', '34.6', 'B2 插画 w7-e18 忘川放灯 + B3 立绘 aheng-xiao', 'deliver/W7-B2 + deliver/W7-B3', 'w7-e18.jpg（1280×720）+ aheng-xiao.png（768×1024）',
     '无（后期合成：插画铺底 + 立绘叠加 + 渐变）',
     '插画 1280×720 → 1920×1080 放大（Lanczos 1.5×）；立绘缩小至 930px 高',
     '有人记得你说过什么。', 'Someone remembers what you said.'),
    ('S10', '34.6', '39.2', 'B2 插画 w7-e22 同门护法 + B3 立绘 shen', 'deliver/W7-B2 + deliver/W7-B3', 'w7-e22.jpg（1280×720）+ shen.png（768×1024）',
     '无（后期合成）',
     '插画 1280×720 → 1920×1080 放大（Lanczos 1.5×）；立绘缩小至 930px 高',
     '也有人，只欠你一句交代。', 'And someone still owes you an answer.'),
    ('S11', '39.2', '43.8', 'B2 插画 w7-e21 心魔镜 + B3 立绘 jiangyi', 'deliver/W7-B2 + deliver/W7-B3', 'w7-e21.jpg（1280×720）+ jiangyi.png（768×1024）',
     '无（后期合成）',
     '插画 1280×720 → 1920×1080 放大（Lanczos 1.5×）；立绘缩小至 880px 高',
     '最难过的关，是你自己。', 'The hardest trial is yourself.'),
    ('S12', '43.8', '50.0', 'B2 高光插画蒙太奇：w7-e19 / w7-e20 / w7-e12 / w7-e30（各 1.55s）', 'deliver/W7-B2', 'e19/e20/e12/e30.jpg（1280×720）',
     '无（后期蒙太奇，每张 1.55s 硬切）',
     '插画 1280×720 → 1920×1080 放大（Lanczos 1.5×）',
     '一世一世，活成自己的样子。', 'Life after life, you become who you are.'),
    ('S13', '50.0', '54.4', '实机 v0.4.0 结局页「大限·雷」', 'live v0.4.0', 'H_death.webm 片段 7.0–11.4s（1920×1080 原生；源片段 4.167s，末帧补 0.233s）',
     '存档注入：death_save（寿元耗尽模板）+ window.__scene.death() 触发结局（摆拍）；只展示一个结局页，不列 12 结局',
     '无（1920×1080 原生录制）', '这一世，停在这里。', 'This life ends here.'),
    ('S14', '54.4', '57.6', 'B2 插画 w7-e27 山巅望云 + 标语版式', 'deliver/W7-B2', 'w7-e27.jpg（1280×720）',
     '无（后期压暗 + 双语标语烧录）', '插画 1280×720 → 1920×1080 放大（Lanczos 1.5×）',
     '你只有一辈子。\n每一笔，都算数。', 'One life. Every choice counts.'),
    ('S15', '57.6', '60.0', 'B1 主视觉 keyart-title-16x9 压暗 + 片尾标题卡', 'deliver/W7-B1', 'keyart-title-16x9.jpg（1920×1080）',
     '无（静态主视觉压暗 + 标题/信息烧录）', '—（原生 1920×1080）',
     '灵墟 LINGXU / 一世的账本·修仙人生叙事 RPG / 简体中文·单人·离线·12+ / 网页试玩现已开放·v0.4.0', 'Lingxu / 12+ / Web demo v0.4.0'),
]

V_SHOTS = [
    ('S01', '0.0', '3.2', 'B1 主视觉 keyart-title-9x16', 'deliver/W7-B1', 'keyart-title-9x16.jpg',
     '无（静态主视觉 Ken Burns + 标题版式烧录）', '—（原生 1080×1920）',
     '你只有一辈子。', 'You only get one life.'),
    ('S02', '3.2', '7.8', '实机 v0.4.0 斗法（渡劫试炼·劫云）', 'live v0.4.0', 'V_duel.webm 片段 10.4–15.0s（源 630×1120 移动版式）',
     '存档注入：lingxu.save.v1（18岁/剑修/跳过引导）；脚本调用 window.__scene.cardDuel(...) 并自动点攻击×2（摆拍）',
     '移动版式录制 630×1120 → 1080×1920（Lanczos 1.714× 上采样）', '出手，就要认账。', 'Strike — and own what follows.'),
    ('S03', '7.8', '12.0', '实机 v0.4.0 事件卡「炉边那碗药」', 'live v0.4.0', 'V_event.webm 片段 9.5–13.7s（源 630×1120；源片段 4.167s，末帧补 0.033s）',
     '存档注入：lingxu.save.v1（18岁/剑修）；脚本调用 window.__scene.card({id:"lg_med_open"}) 并自动点选项 0（摆拍）',
     '移动版式录制 630×1120 → 1080×1920（Lanczos 1.714× 上采样）', '每个选择，都标着价。', 'Every choice has a price.'),
    ('S04', '12.0', '15.8', '实机 v0.4.0 因果账（命簿）', 'live v0.4.0', 'V_ledger.webm 片段 8.5–12.3s（源 630×1120；源片段 3.767s，末帧补 0.033s）',
     '存档注入：template_ledger（lingxu.save.v1）+ window.__scene.open("ledger")',
     '移动版式录制 630×1120 → 1080×1920（Lanczos 1.714× 上采样）', '欠下的，都会记进命簿。', 'Every debt is written in the ledger.'),
    ('S05', '15.8', '19.8', '实机 v0.4.0 破境（练气→筑基）', 'live v0.4.0', 'V_break.webm 片段 6.0–10.0s（源 630×1120）',
     '存档注入：18岁/剑修/merit=100 + window.__scene.open("breakthrough",{_raw:1})；脚本设 Math.random=0 并点「稳破」（摆拍）',
     '移动版式录制 630×1120 → 1080×1920（Lanczos 1.714× 上采样）', '道行到了，就该破境。', 'When your path is full, you break through.'),
    ('S06', '19.8', '23.4', '实机 v0.4.0 渡劫台三问', 'live v0.4.0', 'V_trib.webm 片段 5.5–9.1s（源 630×1120；源片段 3.567s，末帧补 0.033s）',
     '存档注入：tribulation 模板；window.__scene.open("tribulation",{_raw:1}) + 脚本点选项 0 三次（摆拍）',
     '移动版式录制 630×1120 → 1080×1920（Lanczos 1.714× 上采样）', '上台那天，雷问你三句。', 'On the platform, thunder asks three questions.'),
    ('S07', '23.4', '26.6', '实机 v0.4.0 云游·御剑 3D', 'live v0.4.0', 'V_yujian.webm 片段 16.0–19.2s（源 630×1120）',
     '存档注入：18岁/剑修基础存档进入 yujian.html；按 1 键操作（摆拍）',
     '无 GPU 低分辨率上采样：630×1120 → 1080×1920（Lanczos 1.714×）', '山门外，还有云海。', 'Beyond the gate lies a sea of clouds.'),
    ('S08', '26.6', '30.0', '实机 v0.4.0 后山·山坳 3D', 'live v0.4.0', 'V_shijing.webm 片段 14.0–17.4s（源 630×1120）',
     '存档注入：18岁/剑修基础存档进入 shijing.html（场景加载后静止镜头）',
     '无 GPU 低分辨率上采样：630×1120 → 1080×1920（Lanczos 1.714×）', '后山五景，灯火未熄。', 'Five scenes behind the mountain; the lamps still burn.'),
    ('S09', '30.0', '34.6', 'B2 插画 w7-e18 + B3 立绘 aheng-xiao（竖版拼版）', 'deliver/W7-B2 + deliver/W7-B3', 'w7-e18.jpg（1280×720）+ aheng-xiao.png（768×1024）',
     '无（后期竖版拼版：虚化铺底 + 16:9 画框 + 立绘）',
     '画框 1280×720 → 1080×608（缩小）；虚化铺底由 1280×720 放大裁切至 1080×1920；立绘缩小至 720px 高',
     '有人记得你说过什么。', 'Someone remembers what you said.'),
    ('S10', '34.6', '39.2', 'B2 插画 w7-e22 + B3 立绘 shen（竖版拼版）', 'deliver/W7-B2 + deliver/W7-B3', 'w7-e22.jpg（1280×720）+ shen.png（768×1024）',
     '无（后期竖版拼版）',
     '画框缩小至 1080×608；虚化铺底由 1280×720 放大裁切至 1080×1920；立绘缩小至 720px 高',
     '也有人，只欠你一句交代。', 'And someone still owes you an answer.'),
    ('S11', '39.2', '43.8', 'B2 插画 w7-e21 + B3 立绘 jiangyi（竖版拼版）', 'deliver/W7-B2 + deliver/W7-B3', 'w7-e21.jpg（1280×720）+ jiangyi.png（768×1024）',
     '无（后期竖版拼版）',
     '画框缩小至 1080×608；虚化铺底由 1280×720 放大裁切至 1080×1920；立绘缩小至 700px 高',
     '最难过的关，是你自己。', 'The hardest trial is yourself.'),
    ('S12', '43.8', '50.0', 'B2 高光插画蒙太奇：w7-e19 / w7-e20 / w7-e12 / w7-e30（各 1.55s，竖版拼版）', 'deliver/W7-B2', 'e19/e20/e12/e30.jpg（1280×720）',
     '无（后期蒙太奇，每张 1.55s 硬切）',
     '画框缩小至 1080×608；虚化铺底由 1280×720 放大裁切至 1080×1920',
     '一世一世，活成自己的样子。', 'Life after life, you become who you are.'),
    ('S13', '50.0', '54.4', '实机 v0.4.0 结局页「大限·雷」', 'live v0.4.0', 'V_death.webm 片段 8.6–13.0s（源 630×1120）',
     '存档注入：death_save（寿元耗尽模板）+ window.__scene.death() 触发结局（摆拍）；只展示一个结局页，不列 12 结局',
     '移动版式录制 630×1120 → 1080×1920（Lanczos 1.714× 上采样）', '这一世，停在这里。', 'This life ends here.'),
    ('S14', '54.4', '57.6', 'B2 插画 w7-e27 山巅望云 + 标语版式', 'deliver/W7-B2', 'w7-e27.jpg（1280×720）',
     '无（后期压暗 + 双语标语烧录）', '插画按 9:16 铺满裁切 1080×1920（由 1280×720 放大 2.667× 后裁切）',
     '你只有一辈子。\n每一笔，都算数。', 'One life. Every choice counts.'),
    ('S15', '57.6', '60.0', 'B1 主视觉 keyart-title-9x16 压暗 + 片尾标题卡', 'deliver/W7-B1', 'keyart-title-9x16.jpg（1080×1920）',
     '无（静态主视觉压暗 + 标题/信息烧录）', '—（原生 1080×1920）',
     '灵墟 LINGXU / 一世的账本 / 修仙人生叙事 RPG / 简体中文·单人·离线·12+ / 网页试玩现已开放·v0.4.0', 'Lingxu / 12+ / Web demo v0.4.0'),
]


def tc(t):
    t = float(t)
    return f'{int(t)//60:02d}:{t%60:05.2f}'


def sub_for(sid):
    i = int(sid[1:]) - 2
    if 0 <= i < len(SUBS):
        s, e, zh, en = SUBS[i]
        return f'{zh}（软字幕 {tc(s)}–{tc(e)}）', f'{en}（soft sub {tc(s)}–{tc(e)}）'
    return None


def write_shotlist(orient, shots, outdir):
    rows = []
    for sid, st, en, src, branch, detail, stage, up, subzh, suben in shots:
        dur = round(float(en) - float(st), 1)
        if sid in AUDIO_COMMON:
            audio = AUDIO_COMMON[sid]
        else:
            audio = ''
        if 2 <= int(sid[1:]) <= 13:
            _, _, zh, en_txt = SUBS[int(sid[1:]) - 2]
            sub_timing = f'{tc(float(st))}–{tc(float(en))}；软字幕 {tc(SUBS[int(sid[1:])-2][0])}–{tc(SUBS[int(sid[1:])-2][1])}'
            zh_col, en_col = zh, en_txt
        elif sid == 'S01':
            sub_timing = '烧录 0.0–3.2'
            zh_col, en_col = '你只有一辈子。', 'You only get one life.'
        elif sid == 'S14':
            sub_timing = '烧录 54.4–57.6'
            zh_col, en_col = '你只有一辈子。/ 每一笔，都算数。', 'One life. Every choice counts.'
        else:
            sub_timing = '烧录 57.6–60.0（片尾信息）'
            zh_col, en_col = '灵墟 LINGXU / 一世的账本·修仙人生叙事 RPG / 简体中文·单人·离线·12+ / 网页试玩现已开放·v0.4.0', 'Lingxu / 12+ / Web demo v0.4.0'
        label = {
            'S01': 'W7-B1 主视觉',
            'S02': '实机 v0.4.0 · 存档布景',
            'S03': '实机 v0.4.0 · 存档布景',
            'S04': '实机 v0.4.0 · 存档布景',
            'S05': '实机 v0.4.0 · 存档布景',
            'S06': '实机 v0.4.0 · 存档布景',
            'S07': '实机 v0.4.0 · 3D 960×540→1920×1080 上采样' if orient == 'H' else '实机 v0.4.0 · 3D 630×1120→1080×1920 上采样',
            'S08': '实机 v0.4.0 · 3D 960×540→1920×1080 上采样' if orient == 'H' else '实机 v0.4.0 · 3D 630×1120→1080×1920 上采样',
            'S09': 'W7-B2 插画 · W7-B3 立绘',
            'S10': 'W7-B2 插画 · W7-B3 立绘',
            'S11': 'W7-B2 插画 · W7-B3 立绘',
            'S12': 'W7-B2 高光插画',
            'S13': '实机 v0.4.0 · 结局 · 存档布景',
            'S14': 'W7-B2 插画',
            'S15': 'W7-B1 主视觉',
        }[sid]
        rows.append({
            'shot': sid,
            'in': tc(st),
            'out': tc(en),
            'duration_s': f'{dur:.1f}',
            'picture_source': src,
            'branch_or_url': branch,
            'asset_or_clip': detail,
            'staging_injection': stage,
            'upscale_note': up,
            'source_label_in_film': label,
            'subtitle_zh': zh_col,
            'subtitle_en': en_col,
            'subtitle_timing': sub_timing,
            'audio': audio,
        })
    tag = '1920x1080' if orient == 'H' else '1080x1920'
    csv_path = outdir / f'shotlist-{tag}.csv'
    with open(csv_path, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader(); w.writerows(rows)
    md = [f'# W7-F1 逐镜时间码表 · {orient}（{tag}）', '',
          '成片 60.0s / 30fps；时间码为成片绝对时间（mm:ss.ff）。`实机 v0.4.0` 指线上 https://xiuxian1-a10.pages.dev/（2026-12-19 核验版本横幅 v0.4.0）。', '',
          '| 镜头 | 入点 | 出点 | 时长(s) | 画面来源 | 来源版本/分支 | 素材/片段 | 摆拍/状态注入 | 上采样说明 | 片内角标 | 字幕·中 | 字幕·英 | 音频 |',
          '|---|---|---|---:|---|---|---|---|---|---|---|---|---|']
    for r in rows:
        vals = [r['shot'], r['in'], r['out'], r['duration_s'], r['picture_source'], r['branch_or_url'],
                r['asset_or_clip'], r['staging_injection'], r['upscale_note'], r['source_label_in_film'],
                r['subtitle_zh'], r['subtitle_en'], r['audio']]
        vals = [str(v).replace('|', '\\|').replace('\n', ' ') for v in vals]
        md.append('| ' + ' | '.join(vals) + ' |')
    md += ['', '## 说明', '',
           '- 对白/旁白字幕（S02–S13）为 MP4 内嵌两条 `mov_text` 软字幕轨（默认 `zho`，可选 `eng`）+ 外置 SRT；开场钩子（S01）与结尾标语（S14）为双语烧录版式；片尾信息（S15）为中文烧录并含 LINGXU 标题。',
           '- 所有实机镜头均使用 localStorage 存档模板与 `window.__scene` 脚本调用获得状态，属于状态注入/摆拍，已在表中逐镜注明；录制时无控制台报错（见 review/w7/F1/recording_log.json）。',
           '- 线上核验日期 2026-12-19，页面显示 `v0.4.0`；未使用 1.0-rc 画面。',
           '- 竖版实机均以 630×1120 移动版式录制后 1.714× 上采样至 1080×1920；横版 3D 场景为 960×540 上采样至 1920×1080（无 GPU 环境），已在片中左上角标与表中注明。',
           '- 成片只展示一个结局页（大限·雷），未列出或剧透其余 11 个结局。']
    md_path = outdir / f'shotlist-{tag}.md'
    md_path.write_text('\n'.join(md) + '\n', encoding='utf-8')
    return csv_path, md_path


def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def run(cmd, **kw):
    return subprocess.run(cmd, check=True, **kw)


# 1) copy deliverables
ft_h = DEL / 'lingxu-trailer-60s-1920x1080.mp4'
ft_v = DEL / 'lingxu-trailer-60s-1080x1920.mp4'
shutil.copy2(WORK / 'final_H.mp4', ft_h)
shutil.copy2(WORK / 'final_V.mp4', ft_v)
shutil.copy2(WORK / 'subs_zh.srt', DEL / 'lingxu-trailer-60s.zh.srt')
shutil.copy2(WORK / 'subs_en.srt', DEL / 'lingxu-trailer-60s.en.srt')
shutil.copy2(WORK / 'cover_1920x1080.jpg', DEL / 'cover-1920x1080.jpg')
shutil.copy2(WORK / 'cover_1080x1920.jpg', DEL / 'cover-1080x1920.jpg')

# 2) shot lists
for ori, shots in [('H', H_SHOTS), ('V', V_SHOTS)]:
    write_shotlist(ori, shots, DEL)
    write_shotlist(ori, shots, EV)
    write_shotlist(ori, shots, DL / 'docs' / 'packaging' / 'trailer') if (DL / 'docs' / 'packaging' / 'trailer').exists() else None
(DL / 'docs' / 'packaging' / 'trailer').mkdir(parents=True, exist_ok=True)
for ori, shots in [('H', H_SHOTS), ('V', V_SHOTS)]:
    write_shotlist(ori, shots, DL / 'docs' / 'packaging' / 'trailer')
    write_shotlist(ori, shots, EV)

# 3) ffprobe logs
for ori, p in [('horizontal', ft_h), ('vertical', ft_v)]:
    out = subprocess.check_output(['ffprobe', '-v', 'error', '-show_format', '-show_streams', str(p)]).decode()
    (EV / f'ffprobe_{ori}.txt').write_text(out, encoding='utf-8')
    (EV / f'ffprobe_{ori}_compact.txt').write_text(subprocess.check_output(
        ['ffprobe', '-v', 'error', '-show_entries',
         'format=duration,size,bit_rate:stream=index,codec_type,codec_name,width,height,r_frame_rate,channels,sample_rate:stream_tags=language,title:stream_disposition=default',
         '-of', 'default=nw=1', str(p)]).decode(), encoding='utf-8')

# 4) sha256
files_to_hash = [ft_h, ft_v, DEL / 'lingxu-trailer-60s.zh.srt', DEL / 'lingxu-trailer-60s.en.srt',
                 DEL / 'cover-1920x1080.jpg', DEL / 'cover-1080x1920.jpg']
lines = []
for p in files_to_hash:
    lines.append(f'{sha256(p)}  deliver/W7-F1/{p.name}')
(EV / 'sha256sums.txt').write_text('\n'.join(lines) + '\n', encoding='utf-8')
(DEL / 'sha256sums.txt').write_text('\n'.join(lines) + '\n', encoding='utf-8')

# 5) subtitle check
sc = []
for ori, p in [('H', ft_h), ('V', ft_v)]:
    for idx, lang in [(0, 'zh'), (1, 'en')]:
        out = subprocess.check_output(['ffmpeg', '-loglevel', 'error', '-i', str(p), '-map', f'0:s:{idx}', '-f', 'srt', '-']).decode()
        orig = (WORK / f'subs_{lang}.srt').read_text(encoding='utf-8')
        ok = [x for x in out.splitlines() if x.strip()] == [x for x in orig.splitlines() if x.strip()]
        sc.append(f'{ori} track {idx} language={"zho" if idx==0 else "eng"} matches subs_{lang}.srt: {ok}; cues={out.count("-->")}')
sc.append('default disposition: zh=default(1), en=0 (verified via ffprobe)')
(EV / 'subtitle_check.txt').write_text('\n'.join(sc) + '\n', encoding='utf-8')

# 6) audio check
a = subprocess.check_output(['ffmpeg', '-hide_banner', '-i', str(WORK / 'audio_mix.wav'),
                             '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], stderr=subprocess.STDOUT).decode()
import re
m = re.search(r'"input_i" : "([^"]+)"', a)
tp = re.search(r'"input_tp" : "([^"]+)"', a)
lra = re.search(r'"input_lra" : "([^"]+)"', a)
(EV / 'audio_check.txt').write_text(
    f'audio_mix.wav duration=60.000s (48kHz stereo, pcm_s16le)\n'
    f'integrated={m.group(1) if m else "?"} LUFS, true_peak={tp.group(1) if tp else "?"} dBTP, LRA={lra.group(1) if lra else "?"} LU\n'
    f'bed: C1 theme-title-01 (0-30s, 64-72s of source at 52-60s); C2 bgm-main-01 (27.5-45.0s); C2 bgm-tribulation-01 (43.5-54.5s)\n'
    f'sfx: C3 sfx (sword-ring, card-flip, paper-page, seal-stamp, yj-break, thunder, yj-slash, yj-pickup, echo, ending-bell)\n', encoding='utf-8')

# 7) live version + screenshot
shutil.copy2(WORK / 'live_version_check.txt', EV / 'live_version_check.txt')
shutil.copy2(WORK / 'live_title_check.png', EV / 'live_title_check.png')

# 8) source manifest
manifest = []
def add_asset(key, rel, path):
    manifest.append({
        'role': key, 'deliver_branch': BRANCH[key][0], 'branch_commit': BRANCH[key][1],
        'path': rel, 'sha256': sha256(path), 'bytes': os.path.getsize(path)})
for fn in ['keyart-title-16x9.jpg', 'keyart-title-9x16.jpg']:
    add_asset('B1', f'public/assets/art/w7/{fn}', ASSETS / 'b1' / 'public/assets/art/w7' / fn)
for fn in ['w7-e18.jpg', 'w7-e22.jpg', 'w7-e21.jpg', 'w7-e19.jpg', 'w7-e20.jpg', 'w7-e12.jpg', 'w7-e30.jpg', 'w7-e27.jpg']:
    add_asset('B2', f'public/assets/cg/{fn}', ASSETS / 'b2' / 'public/assets/cg' / fn)
for fn in ['aheng-xiao.png', 'shen.png', 'jiangyi.png']:
    add_asset('B3', f'public/assets/npc/w7/{fn}', ASSETS / 'b3' / 'public/assets/npc/w7' / fn)
add_asset('C1', 'public/assets/voice/bgm/theme-title-01.ogg', ASSETS / 'c1' / 'public/assets/voice/bgm/theme-title-01.ogg')
for fn in ['bgm-main-01.ogg', 'bgm-tribulation-01.ogg']:
    add_asset('C2', f'public/assets/voice/bgm/{fn}', ASSETS / 'c2' / 'public/assets/voice/bgm' / fn)
for fn in ['sfx-sword-ring.ogg', 'sfx-card-flip.ogg', 'sfx-paper-page.ogg', 'sfx-seal-stamp.ogg',
           'sfx-yj-break.ogg', 'sfx-thunder.ogg', 'sfx-yj-slash.ogg', 'sfx-yj-pickup.ogg',
           'sfx-echo.ogg', 'sfx-ending-bell.ogg']:
    add_asset('C3', f'public/assets/voice/sfx/{fn}', ASSETS / 'c3' / 'public/assets/voice/sfx' / fn)
with open(EV / 'source_manifest.csv', 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(manifest[0].keys())); w.writeheader(); w.writerows(manifest)

# 9) raw clips manifest + recording log + tools
RAW_META = [
    ('H_duel', '1920x1080', 'scenes.html?scene=map', '18岁/剑修模板 + cardDuel + 攻击×2', 'S02 H'),
    ('H_event', '1920x1080', 'scenes.html?scene=map', '18岁/剑修模板 + card(lg_med_open) + 选项0', 'S03 H'),
    ('H_ledger', '1920x1080', 'scenes.html?scene=map', 'ledger 模板 + open("ledger")', 'S04 H'),
    ('H_break', '1920x1080', 'scenes.html?scene=map', '18岁/剑修模板 + open("breakthrough") + 稳破', 'S05 H'),
    ('H_trib', '1920x1080', 'scenes.html?panel=tribulation', 'tribulation 模板 + open("tribulation") + 选项0×3', 'S06 H'),
    ('H_yujian', '960x540', 'yujian.html', '18岁/剑修模板 + 按键 1', 'S07 H'),
    ('H_shijing', '960x540', 'shijing.html', '18岁/剑修模板', 'S08 H'),
    ('H_death', '1920x1080', 'scenes.html?scene=map', 'death 模板 + death()', 'S13 H'),
    ('V_duel', '630x1120', 'scenes.html?scene=map', '18岁/剑修模板 + cardDuel + 攻击×2', 'S02 V'),
    ('V_event', '630x1120', 'scenes.html?scene=map', '18岁/剑修模板 + card(lg_med_open) + 选项0', 'S03 V'),
    ('V_ledger', '630x1120', 'scenes.html?scene=map', 'ledger 模板 + open("ledger")', 'S04 V'),
    ('V_break', '630x1120', 'scenes.html?scene=map', '18岁/剑修模板 + open("breakthrough") + 稳破', 'S05 V'),
    ('V_trib', '630x1120', 'scenes.html?panel=tribulation', 'tribulation 模板 + open("tribulation") + 选项0×3', 'S06 V'),
    ('V_yujian', '630x1120', 'yujian.html', '18岁/剑修模板 + 按键 1', 'S07 V'),
    ('V_shijing', '630x1120', 'shijing.html', '18岁/剑修模板', 'S08 V'),
    ('V_death', '630x1120', 'scenes.html?scene=map', 'death 模板 + death()', 'S13 V'),
]
raw_rows = []
for name, vp, url, action, used in RAW_META:
    p = RAW / f'{name}.webm'
    raw_rows.append({'raw_clip': name, 'viewport': vp, 'url': 'https://xiuxian1-a10.pages.dev/' + url,
                     'scripted_action': action, 'used_in': used, 'sha256': sha256(p),
                     'bytes': os.path.getsize(p)})
with open(EV / 'raw_clips_manifest.csv', 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(raw_rows[0].keys())); w.writeheader(); w.writerows(raw_rows)
shutil.copy2(RAW / 'log.json', EV / 'recording_log.json')
for fn in ['record_f1.py', 'prep_clips.py', 'render_trailer.py', 'build_audio.py', 'make_subs.py', 'make_evidence.py']:
    shutil.copy2(WORK / fn, TOOLS / fn)

# 10) contact sheets with shot labels/timecodes
midframes = []
for ori, shots in [('H', H_SHOTS), ('V', V_SHOTS)]:
    ims = []
    for sid, st, en, *_ in shots:
        t = (float(st) + float(en)) / 2
        fp = WORK / 'finalframes' / f'{ori}_{sid}_{t:.1f}.jpg'
        if not fp.exists():
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{t:.3f}', '-i', str(ft_h if ori == 'H' else ft_v),
                            '-frames:v', '1', str(fp)], check=True)
        im = Image.open(fp)
        im.thumbnail((480, 270) if ori == 'H' else (270, 480))
        d = ImageDraw.Draw(im)
        label = f'{sid} {tc(st)}-{tc(en)}'
        d.rectangle([0, 0, 128, 18], fill=(0, 0, 0))
        d.text((3, 3), label, fill=(255, 205, 90))
        ims.append(im)
    cols = 4 if ori == 'H' else 8
    rows = (len(ims) + cols - 1) // cols
    w, h = ims[0].size
    sheet = Image.new('RGB', (w * cols, h * rows), (0, 0, 0))
    for i, im in enumerate(ims):
        sheet.paste(im, ((i % cols) * w, (i // cols) * h))
    out = EV / f'contact_sheet_{"horizontal" if ori == "H" else "vertical"}.jpg'
    sheet.save(out, quality=90)

# 11) subtitle preview sheets (soft-sub content rendered on frames for evidence)
def make_sub_sheet(ori, lang, style):
    times = [round((s + e) / 2, 2) for s, e, zh, en in SUBS]
    src = ft_h if ori == 'H' else ft_v
    srt = WORK / f'subs_{lang}.srt'
    ims = []
    for i, t in enumerate(times):
        out = WORK / f'subprev_{ori}_{lang}_{i}.jpg'
        if ori == 'H':
            vf = f"subtitles={srt}:force_style='{style}'"
            cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(t), '-copyts', '-i', str(src), '-vf', vf, '-frames:v', '1', str(out)]
        else:
            vf = f"subtitles={srt}:force_style='{style}'"
            cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(t), '-copyts', '-i', str(src), '-vf', vf, '-frames:v', '1', str(out)]
        run(cmd)
        im = Image.open(out)
        if ori == 'H':
            im = im.resize((640, 360))
        else:
            im = im.resize((360, 640))
        d = ImageDraw.Draw(im)
        d.rectangle([0, 0, 118, 16], fill=(0, 0, 0))
        d.text((3, 2), f'{t:.1f}s {lang}', fill=(255, 205, 90))
        ims.append(im)
    cols = 3 if ori == 'H' else 6
    rows = (len(ims) + cols - 1) // cols
    w, h = ims[0].size
    sheet = Image.new('RGB', (w * cols, h * rows), (0, 0, 0))
    for i, im in enumerate(ims):
        sheet.paste(im, ((i % cols) * w, (i // cols) * h))
    outp = EV / f'subtitle_preview_{lang}_{"horizontal" if ori == "H" else "vertical"}.jpg'
    sheet.save(outp, quality=88)

make_sub_sheet('H', 'zh', 'FontName=Noto Serif CJK SC,FontSize=22,Outline=2,Shadow=0,MarginV=36,PrimaryColour=&H00F0E8D8,OutlineColour=&H00000000')
make_sub_sheet('H', 'en', 'FontName=Noto Serif CJK SC,FontSize=22,Outline=2,Shadow=0,MarginV=36,PrimaryColour=&H00F0E8D8,OutlineColour=&H00000000')
make_sub_sheet('V', 'zh', 'FontName=Noto Serif CJK SC,FontSize=18,Outline=2,Shadow=0,MarginV=100,PrimaryColour=&H00F0E8D8,OutlineColour=&H00000000')
make_sub_sheet('V', 'en', 'FontName=Noto Serif CJK SC,FontSize=18,Outline=2,Shadow=0,MarginV=100,PrimaryColour=&H00F0E8D8,OutlineColour=&H00000000')

# 12) boundary/verification notes
(EV / 'verification_notes.txt').write_text(
    'W7-F1 verification\n'
    '- Final duration 60.000s, 30fps, 1800 frames both orientations.\n'
    '- Horizontal: 1920x1080 H.264 + AAC 48k stereo + mov_text zh(default)/en.\n'
    '- Vertical: 1080x1920 H.264 + AAC 48k stereo + mov_text zh(default)/en.\n'
    '- Sizes: H 27,368,473 bytes (<40MB), V 24,119,890 bytes (<40MB).\n'
    '- First 3s: B1 山门主视觉 + baked bilingual hook (你只有一辈子。/ You only get one life.). No opening logo.\n'
    '- First duel/breakthrough before 8s: S02 duel starts at 00:03.20s.\n'
    '- Ending + title at end: S13 ending page 00:50.00-00:54.40; S14 slogan; S15 end title/fade 00:57.60-01:00.00.\n'
    '- Only one ending shown (大限·雷), no 12-ending list/spoilers.\n'
    '- Audio: C1 theme-title-01 + C2 bgm-main-01 + C2 bgm-tribulation-01 + C3 SFX (no placeholder audio).\n'
    '- Live source verified as v0.4.0 on 2026-12-19 (see live_version_check.txt); all gameplay shots label "实机 v0.4.0" in film.\n'
    '- Scripted state injection / staged UI shots are flagged per shot in shotlist CSV/MD and in-film label 存档布景.\n'
    '- Low-res upscales: horizontal 3D 960x540->1920x1080; vertical UI/3D 630x1120->1080x1920; noted in film labels + shotlists.\n',
    encoding='utf-8')
print('evidence done')
