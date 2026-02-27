import Konva from 'konva';
import type { CanvasElementData, ShapeElementData, TextElementData, LinearElementData } from '../schema/types';

/**
 * ShapeManager 纯粹的视图映射层
 * 职责：接受纯净的 JSON Schema，将其在画布上构造为具体的 Konva 节点，并应用样式属性
 */
export class ShapeManager {
  private layer: Konva.Layer;
  private nodeMap = new Map<string, Konva.Shape | Konva.Group>();

  constructor(layer: Konva.Layer) {
    this.layer = layer;
  }

  public render(elements: Record<string, CanvasElementData>) {
    Object.values(elements).forEach((meta) => {
      let node = this.nodeMap.get(meta.id);
      
      // 如果不存在则创建
      if (!node) {
        node = this.createNode(meta);
        this.nodeMap.set(meta.id, node);
        this.layer.add(node);
      } else {
        // 热更新位置与样式
        node.x(meta.x);
        node.y(meta.y);
        
        switch (meta.type) {
            case 'rectangle':
                (node as Konva.Rect).width(meta.width);
                (node as Konva.Rect).height(meta.height);
                (node as Konva.Rect).cornerRadius((meta as ShapeElementData).roundness === 'round' ? 10 : 0);
                break;
            case 'ellipse':
                (node as Konva.Ellipse).radiusX(meta.width/2);
                (node as Konva.Ellipse).radiusY(meta.height/2);
                break;
            case 'diamond':
                (node as Konva.Line).points([meta.width/2, 0, meta.width, meta.height/2, meta.width/2, meta.height, 0, meta.height/2]);
                break;
            case 'arrow':
            case 'line':
                (node as Konva.Arrow).points((meta as LinearElementData).points.flat());
                (node as Konva.Arrow).pointerAtBeginning((meta as LinearElementData).startArrowhead !== 'none');
                (node as Konva.Arrow).pointerAtEnding((meta as LinearElementData).endArrowhead !== 'none');
                break;
        }

        this.applyBaseStyle(node as Konva.Shape, meta);
      }
    });
  }

  public getNodeById(id: string) {
    return this.nodeMap.get(id);
  }

  private createNode(data: CanvasElementData): Konva.Shape | Konva.Group {
    let node: Konva.Shape;
    switch (data.type) {
      case 'rectangle': 
        node = new Konva.Rect({ id: data.id, x: data.x, y: data.y, width: data.width, height: data.height, cornerRadius: (data as ShapeElementData).roundness === 'round' ? 10 : 0 });
        break;
      case 'ellipse':
        node = new Konva.Ellipse({ id: data.id, x: data.x + data.width/2, y: data.y + data.height/2, radiusX: data.width/2, radiusY: data.height/2 });
        break;
      case 'diamond':
        node = new Konva.Line({ id: data.id, x: data.x, y: data.y, points: [data.width/2, 0, data.width, data.height/2, data.width/2, data.height, 0, data.height/2], closed: true });
        break;
      case 'text':
        node = new Konva.Text({ id: data.id, x: data.x, y: data.y, width: data.width, height: data.height, text: (data as TextElementData).text, fontSize: (data as TextElementData).fontSize, fontFamily: (data as TextElementData).fontFamily, fill: data.strokeColor, align: (data as TextElementData).textAlign });
        break;
      case 'arrow':
      case 'line':
        node = new Konva.Arrow({ 
          id: data.id, x: data.x, y: data.y, points: (data as LinearElementData).points.flat(), 
          pointerLength: 15, pointerWidth: 15, 
          pointerAtBeginning: (data as LinearElementData).startArrowhead !== 'none',
          pointerAtEnding: (data as LinearElementData).endArrowhead !== 'none'
        });
        break;
      default: {
        const d = data as any;
        node = new Konva.Rect({ id: d.id, x: d.x, y: d.y, width: 50, height: 50, fill: 'red' });
        break;
      }
    }
    
    this.applyBaseStyle(node, data);
    return node;
  }

  private applyBaseStyle(node: Konva.Shape, data: CanvasElementData) {
    node.fill(data.backgroundColor !== 'transparent' ? data.backgroundColor : undefined);
    node.stroke(data.strokeColor);
    node.strokeWidth(data.strokeWidth);
    node.opacity(data.opacity / 100);
    node.rotation(data.angle * (180 / Math.PI));

    // Excalidraw-like 虚线转化
    if (data.strokeStyle === 'dashed') node.dash([data.strokeWidth * 3, data.strokeWidth * 3]);
    else if (data.strokeStyle === 'dotted') node.dash([data.strokeWidth, data.strokeWidth * 2]);
    else node.dash([]);

    node.draggable(!data.isLocked);
  }
}
