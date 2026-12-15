/* 飞行手感。
 * 不改高度也能飞，但贴着花海飞会慢一点——草叶会替你把速度蹭掉。
 * 没有死亡：带不走的东西就留在原地。
 */
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export const TOP_Y = 120;
export const GROUND_Y = 632;

const DASH_TIME = 0.9;
const DASH_CD = 2.5;

export class Flight {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 330;
    this.y = 300;
    this.target = 300;
    this.vy = 0;
    this.speed = 0;
    this.dash = 0;
    this.cd = 0;
    this.low = 0;
    this.bank = 0;
    this.calm = false;
  }

  /** 0 = 高，1 = 贴着草尖 */
  get alt() {
    return clamp((this.y - TOP_Y) / (GROUND_Y - TOP_Y), 0, 1);
  }

  /** 返回这一帧是否刚借了一次风（给音效用） */
  update(dt, input, elapsed) {
    if (input.pointerY != null) this.target = input.pointerY;
    if (input.up) this.target -= 470 * dt;
    if (input.down) this.target += 470 * dt;
    this.target = clamp(this.target, TOP_Y, GROUND_Y);

    const prev = this.y;
    const ease = 1 - Math.exp(-dt * 7);
    this.y += (this.target - this.y) * ease;
    this.vy = dt > 0 ? (this.y - prev) / dt : 0;
    this.bank = clamp(-this.vy * 0.00075, -0.42, 0.42);

    this.cd = Math.max(0, this.cd - dt);
    this.dash = Math.max(0, this.dash - dt);

    let started = false;
    if (input.dash && this.cd <= 0) {
      this.dash = DASH_TIME;
      this.cd = DASH_CD;
      started = true;
    }

    // 贴地：速度掉两成多，草叶和花瓣才跟得上来
    this.low = clamp((this.y - (GROUND_Y - 160)) / 150, 0, 1);
    // 闲飞不赶路：不随时间提速，慢一点，草和云都看得清
    const base = this.calm ? 286 : 300 + Math.min(260, elapsed * 2.9);
    this.speed = base * (this.dash > 0 ? 1.8 : 1) * (1 - 0.24 * this.low);
    return started;
  }

  /** 风种：把借风的歇息一口气补满 */
  refill() {
    this.cd = 0;
  }

  get dashReady() {
    return 1 - this.cd / DASH_CD;
  }
}
