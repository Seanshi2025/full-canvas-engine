# Canvas Engine Demo

> Excalidraw 风格的无限画布引擎 — 以 Konva.js 原生能力为底座

## 架构总览

```mermaid
graph TD
  subgraph UI["React UI 层"]
    A[App.tsx] --> TB[TopToolbar]
    A --> ZC[ZoomController]
    A --> PP[PropertiesPanel]
    A --> DG[DotGridBackground]
  end

  subgraph State["Zustand 状态层"]
    S[store.ts]
  end

  subgraph Engine["引擎层 /engine"]
    EF[EngineFacade] --> SR[ShapeRenderer]
    EF --> IM[InteractionManager]
    EF --> SM[SelectionManager]
    EF --> VM[ViewportManager]
  end

  subgraph Tools["工具元数据 /tools"]
    TR[index.ts 注册表]
    TR --> H[hand.meta]
    TR --> SE[select.meta]
    TR --> RE[rectangle.meta]
    TR --> DI[diamond.meta]
    TR --> EL[ellipse.meta]
    TR --> AR[arrow.meta]
    TR --> LI[line.meta]
    TR --> FD[freedraw.meta]
    TR --> TX[text.meta]
  end

  subgraph Schema["数据模型 /schema"]
    TY[types.ts]
    DV[defaultValues.ts]
  end

  UI --> State
  State --> Engine
  Engine --> Tools
  Tools --> Schema
```

## 目录结构

```
src/
├── tools/                    # 🎯 工具元数据 (每个工具一个文件)
│   ├── types.ts              # ToolMeta 接口定义
│   ├── index.ts              # 工具注册表
│   ├── hand.meta.ts          # 平移画布
│   ├── select.meta.ts        # 选择 + Transformer
│   ├── rectangle.meta.ts     # Konva.Rect 适配
│   ├── diamond.meta.ts       # Konva.Line(closed) 菱形
│   ├── ellipse.meta.ts       # Konva.Ellipse 适配
│   ├── arrow.meta.ts         # Konva.Arrow 适配
│   ├── line.meta.ts          # Konva.Arrow(pointerOff) 适配
│   ├── freedraw.meta.ts      # Konva.Line 逐点画笔
│   └── text.meta.ts          # Konva.Text 适配
├── engine/                   # ⚙️ 渲染引擎 (Konva 适配层)
│   ├── index.ts              # EngineFacade 总控
│   ├── ShapeRenderer.ts      # 数据 → Konva 节点映射
│   ├── InteractionManager.ts # 交互中枢 (委托 ToolMeta 钩子)
│   ├── SelectionManager.ts   # Transformer + 框选
│   └── ViewportManager.ts    # 无限画布缩放/平移
├── schema/                   # 📐 领域模型
│   ├── types.ts              # 全量类型定义
│   └── defaultValues.ts      # 工厂函数
├── __tests__/                # 🧪 单元测试
│   ├── setup.ts              # Vitest 环境配置
│   └── tools/                # 每个工具独立测试
├── store.ts                  # 🗃️ Zustand 状态管理
├── App.tsx                   # 🖥️ React 应用入口
└── style.css                 # 🎨 Excalidraw 风格样式
```

## 核心设计原则

**不造轮子，做适配器。**

| 能力     | Konva.js 原生支持                            | 我们的适配方式               |
| -------- | -------------------------------------------- | ---------------------------- |
| 形状渲染 | `Konva.Rect / Ellipse / Arrow / Line / Text` | `ToolMeta.createKonvaNode()` |
| 拖拽     | `node.draggable(true)`                       | Konva 原生                   |
| 缩放旋转 | `Konva.Transformer`                          | Konva 原生                   |
| 事件系统 | `node.on('click', ...)`                      | Konva 原生                   |
| 自由绘制 | `Konva.Line` + points 追加                   | Konva 原生                   |

## 工具开发指南

每个工具是一个独立的 `*.meta.ts` 文件，实现 `ToolMeta` 接口：

```typescript
// 最小实现示例
export const myTool: ToolMeta = {
  id: "my-tool",
  label: "我的工具",
  cursor: "crosshair",
  isDrawingTool: true,

  createElement(id, x, y) {
    /* 返回 CanvasElementData */
  },
  onDrawMove(el, sx, sy, cx, cy) {
    /* 返回 patch */
  },
  createKonvaNode(data) {
    /* 返回 Konva 节点 */
  },
  updateKonvaNode(node, data) {
    /* 更新节点属性 */
  },
};
```

## 测试

```bash
# 运行全部测试
pnpm test

# 监听模式
pnpm test:watch

# 运行单个工具测试
pnpm vitest run src/__tests__/tools/rectangle.test.ts
```

## 技术栈

| 库           | 版本     | 用途               |
| ------------ | -------- | ------------------ |
| Konva        | ^10.2.0  | Canvas 2d 渲染引擎 |
| React        | ^19.2.4  | UI 框架            |
| Zustand      | ^5.0.11  | 全局状态管理       |
| Vitest       | ^3.2.0   | 单元测试           |
| Vite         | ^7.3.1   | 构建工具           |
| Lucide React | ^0.575.0 | 图标库             |
