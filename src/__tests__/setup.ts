/**
 * Vitest 全局测试环境设置
 * 手动 mock HTMLCanvasElement 的 getContext 方法
 * 让 Konva 在 jsdom 中可以初始化
 */
HTMLCanvasElement.prototype.getContext = (() => {
  return null;
}) as any;
