/** A/B 用：把「破境的道行门槛」拆掉（REALMS 是导出的活对象，改它只影响本进程），
 *  再交给 sim-life.mjs 跑同一套 --pog=1。用来对照加门槛之前的破境流有多离谱。
 *  node scripts/sim-pog-off.mjs --pog=1 --runs=2000 --seed=13
 */
import { REALMS } from '../src/life.js';

for (const r of REALMS) r.dao = 0;
await import('./sim-life.mjs');
