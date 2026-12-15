import { defineConfig } from 'vite';

// 4399 这类平台通常把游戏挂在子目录（/xxx/yyy/）下，绝对根路径 /assets/... 会 404
export default defineConfig({
  base: './',
});
