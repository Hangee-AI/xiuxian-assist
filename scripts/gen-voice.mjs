#!/usr/bin/env node
/**
 * 生成开场旁白六句（替换 public/assets/voice/intro-a-1..3 / intro-b-1..3.mp3）
 *
 * 用法（任选一个服务，把 key 放进环境变量）：
 *   硅基流动（推荐，国内注册，免费额度，CosyVoice2）
 *     SF_KEY=sk-xxxx node scripts/gen-voice.mjs sf
 *     SF_KEY=sk-xxxx SF_VOICE=alex node scripts/gen-voice.mjs sf
 *
 *   火山引擎（音色最自然，需要 appid + token）
 *     VOLC_APPID=xxx VOLC_TOKEN=yyy node scripts/gen-voice.mjs volc
 *
 *   Azure / 微软神经语音（云野 YunyeNeural 最沉）
 *     AZURE_KEY=xxx AZURE_REGION=eastasia node scripts/gen-voice.mjs azure
 *
 * 不给 key 时：脚本会打印各服务的申请入口，不会写任何文件。
 *
 * 生成的文件默认落到 <repo>/public/assets/voice/，想先试听加 --out=<目录>。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');

const LINES = [
  { file: 'intro-a-1', text: '三年了。' },
  { file: 'intro-a-2', text: '翻过九十九座山，' },
  { file: 'intro-a-3', text: '终于站在这条石阶底下。' },
  { file: 'intro-b-1', text: '他们都说是假的。' },
  { file: 'intro-b-2', text: '可山风里，确实有松香与钟声。' },
  { file: 'intro-b-3', text: '原来世上，真有修仙宗门。' },
];

const outArg = process.argv.find((a) => a.startsWith('--out='));
const OUT = outArg ? outArg.slice(6) : path.join(ROOT, 'public', 'assets', 'voice');
const provider = (process.argv[2] || '').toLowerCase();

const HELP = `
没有检测到 key。三种最快的申请方式（都自带免费额度）：

  1) 硅基流动  https://cloud.siliconflow.cn/  →  API 密钥（手机号注册，送额度）
     用量：CosyVoice2，6 句不到 200 字，基本不花钱。参数里挑 alex / benjamin 这种男声。
     跑：SF_KEY=sk-xxx node scripts/gen-voice.mjs sf

  2) 火山引擎语音合成  https://console.volcengine.com/speech/
     音色「擎苍」「沧桑大叔」最适合这个旁白（低沉、有砂）。免费额度 3 万字符/月。
     跑：VOLC_APPID=xxx VOLC_TOKEN=yyy VOLC_VOICE=zh_male_qingcang_mars_bigtts node scripts/gen-voice.mjs volc

  3) 微软 Azure 语音  https://portal.azure.com/  →  语音服务 F0（免费层，每月 50 万字符）
     音色 zh-CN-YunyeNeural（云野，最沉）、zh-CN-YunjianNeural（云健）。
     跑：AZURE_KEY=xxx AZURE_REGION=eastasia node scripts/gen-voice.mjs azure
`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function sf(text) {
  const key = process.env.SF_KEY;
  const voice = process.env.SF_VOICE || 'alex';
  const model = process.env.SF_MODEL || 'FunAudioLLM/CosyVoice2-0.5B';
  const r = await fetch('https://api.siliconflow.cn/v1/audio/speech', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({ model, voice, input: text, response_format: 'mp3', speed: 0.92 }),
  });
  if (!r.ok) throw new Error(`siliconflow ${r.status} ${await r.text()}`);
  return Buffer.from(await r.arrayBuffer());
}

async function volc(text) {
  const appid = process.env.VOLC_APPID;
  const token = process.env.VOLC_TOKEN;
  const voice = process.env.VOLC_VOICE || 'zh_male_qingcang_mars_bigtts';
  const r = await fetch('https://openspeech.bytedance.com/api/v1/tts', {
    method: 'POST',
    headers: { authorization: `Bearer;${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      app: { appid, token, cluster: 'volcano_tts' },
      user: { uid: 'lingxu' },
      audio: { voice_type: voice, encoding: 'mp3', speed_ratio: 0.92, volume_ratio: 1.0, pitch_ratio: 0.92 },
      request: { reqid: crypto.randomUUID(), text, operation: 'query' },
    }),
  });
  const j = await r.json();
  if (!j.data) throw new Error(`volc ${r.status} ${JSON.stringify(j).slice(0, 200)}`);
  return Buffer.from(j.data, 'base64');
}

async function azure(text) {
  const key = process.env.AZURE_KEY;
  const region = process.env.AZURE_REGION || 'eastasia';
  const voice = process.env.AZURE_VOICE || 'zh-CN-YunyeNeural';
  const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='zh-CN'>
  <voice name='${voice}'><prosody rate='-8%' pitch='-4Hz'>${text}</prosody></voice></speak>`;
  const r = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': key,
      'content-type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
      'user-agent': 'lingxu-voicegen',
    },
    body: ssml,
  });
  if (!r.ok) throw new Error(`azure ${r.status} ${await r.text()}`);
  return Buffer.from(await r.arrayBuffer());
}

const table = { sf, volc, azure };
const need = { sf: ['SF_KEY'], volc: ['VOLC_APPID', 'VOLC_TOKEN'], azure: ['AZURE_KEY'] };

(async () => {
  if (!table[provider]) {
    console.log(HELP);
    process.exit(1);
  }
  const missing = need[provider].filter((k) => !process.env[k]);
  if (missing.length) {
    console.log(`缺少环境变量：${missing.join(', ')}`);
    console.log(HELP);
    process.exit(1);
  }
  fs.mkdirSync(OUT, { recursive: true });
  console.log(`用 ${provider} 生成 6 句 → ${OUT}`);
  for (const l of LINES) {
    let buf = null;
    for (let i = 0; i < 4; i++) {
      try {
        buf = await table[provider](l.text);
        break;
      } catch (e) {
        console.log(`  重试 ${l.file}：${e.message.slice(0, 120)}`);
        await sleep(1500 + i * 1500);
      }
    }
    if (!buf || buf.length < 1000) {
      console.log(`  ✗ ${l.file} 失败`);
      continue;
    }
    fs.writeFileSync(path.join(OUT, `${l.file}.mp3`), buf);
    console.log(`  ✓ ${l.file}.mp3  ${buf.length} bytes  ${l.text}`);
  }
  console.log('\n完成。下一步：node scripts/build-viewer-test.mjs 然后再同步 dist-share 并 push。');
})();
