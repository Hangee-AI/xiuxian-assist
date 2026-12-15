/* 输入：桌面（WASD + 鼠标 + 键盘）+ 触屏（左摇杆 + 右滑视角 + 按钮）
 * 所有“按下”都是边沿事件，由主循环 consume，避免一帧内重复触发。
 */
export function createInput(canvas) {
  const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window || new URLSearchParams(location.search).get('touch') === '1';

  const held = { w: false, a: false, s: false, d: false, shift: false };
  const edges = new Set();
  // 格挡是“按住”语义，不走边沿事件；右键短点仍然是重击，长按才是举剑。
  let guardHeld = false;
  let guardDownAt = 0;
  let lookX = 0;
  let lookY = 0;
  let locked = false;
  let hadLock = false;
  let unlockIntent = false;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  const stick = { x: 0, y: 0, active: false, id: -1, ox: 0, oy: 0 };

  function trigger(name) {
    edges.add(name);
  }

  function consume(name) {
    if (edges.has(name)) {
      edges.delete(name);
      return true;
    }
    return false;
  }

  /* ---------------- 键盘 ---------------- */
  addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === 'w' || k === 'arrowup') held.w = true;
    else if (k === 's' || k === 'arrowdown') held.s = true;
    else if (k === 'a' || k === 'arrowleft') held.a = true;
    else if (k === 'd' || k === 'arrowright') held.d = true;
    else if (k === 'shift') {
      held.shift = true;
      trigger('dodge');
    } else if (k === ' ') {
      e.preventDefault();
      trigger('dodge');
    } else if (k === 'j') trigger('attack');
    else if (k === 'k') trigger('heavy');
    else if (k === 'q') trigger('q');
    else if (k === 'e') trigger('e');
    else if (k === 'r') trigger('r');
    else if (k === 'f') trigger('sense');
    else if (k === 'h') trigger('item');
    else if (k === 'l') guardHeld = true;
    else if (k === 'escape') trigger('pause');
    else if (k === 'm') trigger('mute');
  });
  addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'w' || k === 'arrowup') held.w = false;
    else if (k === 's' || k === 'arrowdown') held.s = false;
    else if (k === 'a' || k === 'arrowleft') held.a = false;
    else if (k === 'd' || k === 'arrowright') held.d = false;
    else if (k === 'shift') held.shift = false;
    else if (k === 'l') guardHeld = false;
  });
  addEventListener('blur', () => {
    held.w = held.a = held.s = held.d = held.shift = false;
    guardHeld = false;
  });

  /* ---------------- 鼠标 ---------------- */
  document.addEventListener('pointerlockchange', () => {
    locked = document.pointerLockElement === canvas;
    if (locked) {
      hadLock = true;
      unlockIntent = false;
    }
    document.body.classList.toggle('locked', locked);
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') {
      onTouchStart(e);
      return;
    }
    if (e.button === 0) {
      if (!locked && !isTouch) {
        canvas.requestPointerLock?.()?.catch?.(() => {});
      } else {
        trigger('attack');
      }
    } else if (e.button === 2) {
      // 右键按住举剑格挡；快速点按（<220ms）仍然算重击
      guardHeld = true;
      guardDownAt = performance.now();
    }
  });

  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') {
      onTouchMove(e);
      return;
    }
    if (locked) {
      lookX += e.movementX;
      lookY += e.movementY;
    } else if (dragging) {
      lookX += e.clientX - lastX;
      lookY += e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
    }
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return;
    if (!locked) {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    }
  });
  addEventListener('pointerup', (e) => {
    dragging = false;
    if (e.pointerType !== 'touch' && e.button === 2) {
      guardHeld = false;
      if (performance.now() - guardDownAt < 220) trigger('heavy');
    }
  });

  /* ---------------- 触屏 ---------------- */
  const pad = document.createElement('div');
  pad.id = 'stick';
  pad.innerHTML = '<div id="stick-knob"></div>';
  document.body.appendChild(pad);
  const knob = pad.querySelector('#stick-knob');
  const stickSize = 54;
  const stickRange = 46;

  function onTouchStart(e) {
    if (stick.active && e.pointerId !== stick.id) {
      // 第二根手指：视角
      lookPointer = e.pointerId;
      lookLastX = e.clientX;
      lookLastY = e.clientY;
      return;
    }
    if (e.clientX < innerWidth * 0.46 && !stick.active) {
      stick.active = true;
      stick.id = e.pointerId;
      stick.ox = e.clientX;
      stick.oy = e.clientY;
      pad.style.display = 'block';
      pad.style.left = e.clientX + 'px';
      pad.style.top = e.clientY + 'px';
      knob.style.transform = 'translate(-50%,-50%)';
      e.preventDefault();
    } else {
      lookPointer = e.pointerId;
      lookLastX = e.clientX;
      lookLastY = e.clientY;
    }
  }

  let lookPointer = -1;
  let lookLastX = 0;
  let lookLastY = 0;

  function onTouchMove(e) {
    if (e.pointerId === stick.id && stick.active) {
      let dx = e.clientX - stick.ox;
      let dy = e.clientY - stick.oy;
      const l = Math.hypot(dx, dy);
      if (l > stickRange) {
        dx = (dx / l) * stickRange;
        dy = (dy / l) * stickRange;
      }
      knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      stick.x = dx / stickRange;
      stick.y = -dy / stickRange;
      e.preventDefault();
    } else if (e.pointerId === lookPointer) {
      lookX += (e.clientX - lookLastX) * 1.9;
      lookY += (e.clientY - lookLastY) * 1.9;
      lookLastX = e.clientX;
      lookLastY = e.clientY;
      e.preventDefault();
    }
  }

  function onTouchEnd(e) {
    if (e.pointerId === stick.id) {
      stick.active = false;
      stick.x = 0;
      stick.y = 0;
      stick.id = -1;
      pad.style.display = 'none';
    }
    if (e.pointerId === lookPointer) lookPointer = -1;
  }

  addEventListener('pointerup', onTouchEnd);
  addEventListener('pointercancel', onTouchEnd);

  /* 触屏按钮由 UI 调 trigger；这里只提供摇杆和视角 */
  canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });

  function endFrame() {
    lookX = 0;
    lookY = 0;
    edges.clear();
  }

  function moveAxes() {
    let x = 0;
    let y = 0;
    if (held.w) y += 1;
    if (held.s) y -= 1;
    if (held.a) x -= 1;
    if (held.d) x += 1;
    if (stick.active) {
      x += stick.x;
      y += stick.y;
    }
    const l = Math.hypot(x, y);
    if (l > 1) {
      x /= l;
      y /= l;
    }
    return { x, y };
  }

  return {
    isTouch,
    trigger,
    consume,
    endFrame,
    getLook: () => ({ x: lookX, y: lookY }),
    move: moveAxes,
    get locked() {
      return locked;
    },
    get guard() {
      return guardHeld;
    },
    // 触屏格挡按钮：按下/抬起分别调用
    setGuard: (v) => {
      guardHeld = !!v;
    },
    lock: () => canvas.requestPointerLock?.()?.catch?.(() => {}),
    unlock: () => {
      // 是我们主动松开（选心印/结算/离开）就不要当成“玩家按 Esc”
      if (document.pointerLockElement) unlockIntent = true;
      document.exitPointerLock?.();
    },
    get hadLock() {
      return hadLock;
    },
    consumeUnlockIntent: () => {
      const v = unlockIntent;
      unlockIntent = false;
      return v;
    },
  };
}
