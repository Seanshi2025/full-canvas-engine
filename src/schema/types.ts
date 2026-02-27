export type ElementType = 
  | 'rectangle' 
  | 'ellipse' 
  | 'diamond' 
  | 'text' 
  | 'arrow' 
  | 'line' 
  | 'image' 
  | 'freedraw';

export type FillStyle = 'solid' | 'hachure' | 'cross-hatch';
export type StrokeStyle = 'solid' | 'dashed' | 'dotted';
export type Roundness = 'sharp' | 'round';
export type TextAlign = 'left' | 'center' | 'right';
export type FontFamily = 'Virgil' | 'Helvetica' | 'Cascadia'; 

export interface BaseElementData {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  angle: number;
  
  hitColor: string; // 命中测试色值
  
  strokeColor: string;
  backgroundColor: string;
  fillStyle: FillStyle;
  strokeWidth: number;
  strokeStyle: StrokeStyle;
  roundness: Roundness;
  roughness: number;
  opacity: number;
  
  groupIds: string[];
  isLocked: boolean;
  zIndex: number;
}

export interface ShapeElementData extends BaseElementData {
  type: 'rectangle' | 'ellipse' | 'diamond';
}

export interface TextElementData extends BaseElementData {
  type: 'text';
  text: string;
  fontSize: number;
  fontFamily: FontFamily;
  textAlign: TextAlign;
  verticalAlign: 'top' | 'middle' | 'bottom';
}

export interface LinearElementData extends BaseElementData {
  type: 'arrow' | 'line';
  points: number[][]; 
  startArrowhead: 'arrow' | 'triangle' | 'none';
  endArrowhead: 'arrow' | 'triangle' | 'none';
  startBindingId: string | null;
  endBindingId: string | null;
}

export type CanvasElementData = ShapeElementData | TextElementData | LinearElementData;

// 应用运行时状态 (AppState)
export type ActiveTool = 'select' | 'hand' | 'rectangle' | 'diamond' | 'ellipse' | 'arrow' | 'line' | 'text' | 'freedraw';

export interface AppStateData {
  activeTool: ActiveTool;
  zoom: number;       // 1.0 => 100%
  scrollX: number;    // viewport offset X
  scrollY: number;    // viewport offset Y
  selectedElementIds: string[]; // 被选中的图形
  hoveredElementId: string | null; // 悬停时的提示
}
