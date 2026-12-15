/**
 * 兼容层：山门全景页仍在用旧的 sfx.thud()/sfx.roar() 等调用名。
 * 真正的 WebAudio 合成器已合并到 audio.js，音量、开关、解锁都走同一处；
 * 这里不再自建 AudioContext，也不再单独维护 master 增益。
 */
import { combatSfx, unlock as unlockAudio } from './audio.js';

export function unlock() {
  unlockAudio();
}

export function thud(gain = 1) {
  combatSfx('thud', gain);
}

export function roar(gain = 1) {
  combatSfx('roar', gain);
}

export function slash(gain = 1) {
  combatSfx('slash', gain);
}

export function crit() {
  combatSfx('crit');
}

export function heal() {
  combatSfx('heal');
}

export function talisman() {
  combatSfx('talisman');
}

export function defeat() {
  combatSfx('defeat');
}

export function victory() {
  combatSfx('victory');
}

export function flee() {
  combatSfx('flee');
}
