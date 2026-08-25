"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { Stage, Layer, Rect, Text as KonvaText, Image as KonvaImage, Line, Transformer } from "react-konva";
import type Konva from "konva";
import {
  ArrowDown,
  ArrowUp,
  Trash2,
  Type,
} from "lucide-react";
import { PAGE_HEIGHT, PAGE_WIDTH, newId, type CanvasElement } from "./types";
import { Button, Input } from "@/components/ui";

export interface CanvasEditorHandle {
  /** High-resolution PNG data URI of the canvas (selection cleared first). */
  toDataURL(pixelRatio?: number): string;
}

const SNAP = 6;
const MARGIN = 40;

function useHtmlImage(src: string | undefined): HTMLImageElement | null {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    if (!src) return;
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => setImage(img);
    img.src = src;
    return () => setImage(null);
  }, [src]);
  return image;
}

function ElementNode({
  element,
  onSelect,
  onDragMove,
  onDragEnd,
  onTransformEnd,
  registerRef,
}: {
  element: CanvasElement;
  onSelect: () => void;
  onDragMove: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onTransformEnd: (node: Konva.Node) => void;
  registerRef: (node: Konva.Node | null) => void;
}) {
  const image = useHtmlImage(element.type === "image" ? element.src : undefined);
  const common = {
    id: element.id,
    x: element.x,
    y: element.y,
    rotation: element.rotation,
    draggable: true,
    onClick: onSelect,
    onTap: onSelect,
    onDragStart: onSelect,
    onDragMove,
    onDragEnd,
    onTransformEnd: (e: Konva.KonvaEventObject<Event>) => onTransformEnd(e.target),
    ref: registerRef as never,
  };
  if (element.type === "text") {
    return (
      <KonvaText
        {...common}
        text={element.text ?? ""}
        fontSize={element.fontSize ?? 14}
        fill={element.fill ?? "#0f172a"}
        fontStyle={element.fontStyle ?? "normal"}
        width={element.width}
      />
    );
  }
  return (
    <KonvaImage {...common} image={image ?? undefined} width={element.width} height={element.height} />
  );
}

export const CanvasEditor = forwardRef<
  CanvasEditorHandle,
  {
    elements: CanvasElement[];
    onChange: (elements: CanvasElement[]) => void;
    background?: "white" | "transparent";
    /** Rendered behind the elements (e.g. the effective template) — not editable, not exported separately. */
    backdrop?: CanvasElement[];
    scale?: number;
  }
>(function CanvasEditor({ elements, onChange, background = "white", backdrop = [], scale = 0.85 }, ref) {
  const stageRef = useRef<Konva.Stage>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  const nodeRefs = useRef<Map<string, Konva.Node>>(new Map());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [guides, setGuides] = useState<{ x?: number; y?: number }>({});

  const selected = useMemo(
    () => elements.find((element) => element.id === selectedId) ?? null,
    [elements, selectedId],
  );

  useEffect(() => {
    const transformer = transformerRef.current;
    if (!transformer) return;
    const node = selectedId ? nodeRefs.current.get(selectedId) : null;
    transformer.nodes(node ? [node] : []);
    transformer.getLayer()?.batchDraw();
  }, [selectedId, elements]);

  useImperativeHandle(ref, () => ({
    toDataURL(pixelRatio = 2) {
      setSelectedId(null);
      transformerRef.current?.nodes([]);
      return stageRef.current?.toDataURL({ pixelRatio }) ?? "";
    },
  }));

  const update = (id: string, patch: Partial<CanvasElement>) => {
    onChange(elements.map((element) => (element.id === id ? { ...element, ...patch } : element)));
  };

  const snapPosition = (node: Konva.Node) => {
    const x = node.x();
    const y = node.y();
    const w = node.width() * node.scaleX();
    const h = node.height() * node.scaleY();
    const targetsX = [MARGIN, PAGE_WIDTH / 2 - w / 2, PAGE_WIDTH - MARGIN - w];
    const targetsY = [MARGIN, PAGE_HEIGHT / 2 - h / 2, PAGE_HEIGHT - MARGIN - h];
    const nextGuides: { x?: number; y?: number } = {};
    for (const target of targetsX) {
      if (Math.abs(x - target) < SNAP) {
        node.x(target);
        nextGuides.x = target + w / 2;
        break;
      }
    }
    for (const target of targetsY) {
      if (Math.abs(y - target) < SNAP) {
        node.y(target);
        nextGuides.y = target + h / 2;
        break;
      }
    }
    setGuides(nextGuides);
  };

  const commitDrag = (id: string, node: Konva.Node) => {
    setGuides({});
    update(id, { x: node.x(), y: node.y() });
  };

  const commitTransform = (id: string, node: Konva.Node) => {
    const element = elements.find((el) => el.id === id);
    if (!element) return;
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();
    node.scaleX(1);
    node.scaleY(1);
    update(id, {
      x: node.x(),
      y: node.y(),
      rotation: node.rotation(),
      width: Math.max(10, element.width * scaleX),
      height: Math.max(10, element.height * scaleY),
      ...(element.type === "text"
        ? { fontSize: Math.max(6, (element.fontSize ?? 14) * scaleY) }
        : {}),
    });
  };

  const move = (direction: 1 | -1) => {
    if (!selectedId) return;
    const index = elements.findIndex((element) => element.id === selectedId);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= elements.length) return;
    const next = [...elements];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const remove = () => {
    if (!selectedId) return;
    onChange(elements.filter((element) => element.id !== selectedId));
    setSelectedId(null);
  };

  const addText = () => {
    const element: CanvasElement = {
      id: newId(),
      type: "text",
      x: PAGE_WIDTH / 2 - 100,
      y: PAGE_HEIGHT / 2,
      rotation: 0,
      width: 200,
      height: 24,
      text: "New text",
      fontSize: 14,
      fill: "#0f172a",
    };
    onChange([...elements, element]);
    setSelectedId(element.id);
  };

  return (
    <div className="flex gap-4">
      <div>
        <div className="mb-2 flex items-center gap-1">
          <Button variant="secondary" onClick={addText} title="Add text block">
            <span className="flex items-center gap-1">
              <Type size={14} /> Text
            </span>
          </Button>
          <Button variant="ghost" onClick={() => move(1)} disabled={!selectedId} title="Bring forward">
            <ArrowUp size={14} />
          </Button>
          <Button variant="ghost" onClick={() => move(-1)} disabled={!selectedId} title="Send backward">
            <ArrowDown size={14} />
          </Button>
          <Button variant="ghost" onClick={remove} disabled={!selectedId} title="Delete">
            <Trash2 size={14} className="text-rose-500" />
          </Button>
        </div>
        <div
          className="overflow-hidden rounded-lg border border-slate-300 shadow-sm"
          style={{ width: PAGE_WIDTH * scale, height: PAGE_HEIGHT * scale }}
        >
          <Stage
            ref={stageRef}
            width={PAGE_WIDTH}
            height={PAGE_HEIGHT}
            scaleX={scale}
            scaleY={scale}
            style={{ width: PAGE_WIDTH * scale, height: PAGE_HEIGHT * scale }}
            onMouseDown={(e) => {
              if (e.target === e.target.getStage()) setSelectedId(null);
            }}
          >
            <Layer>
              {background === "white" && (
                <Rect x={0} y={0} width={PAGE_WIDTH} height={PAGE_HEIGHT} fill="#ffffff" />
              )}
              {backdrop.map((element) => (
                <ElementNode
                  key={`backdrop-${element.id}`}
                  element={element}
                  onSelect={() => {}}
                  onDragMove={() => {}}
                  onDragEnd={() => {}}
                  onTransformEnd={() => {}}
                  registerRef={() => {}}
                />
              ))}
              {elements.map((element) => (
                <ElementNode
                  key={element.id}
                  element={element}
                  onSelect={() => setSelectedId(element.id)}
                  onDragMove={(e) => snapPosition(e.target)}
                  onDragEnd={(e) => commitDrag(element.id, e.target)}
                  onTransformEnd={(node) => commitTransform(element.id, node)}
                  registerRef={(node) => {
                    if (node) nodeRefs.current.set(element.id, node);
                    else nodeRefs.current.delete(element.id);
                  }}
                />
              ))}
              {guides.x !== undefined && (
                <Line points={[guides.x, 0, guides.x, PAGE_HEIGHT]} stroke="#6366f1" strokeWidth={1} dash={[4, 4]} />
              )}
              {guides.y !== undefined && (
                <Line points={[0, guides.y, PAGE_WIDTH, guides.y]} stroke="#6366f1" strokeWidth={1} dash={[4, 4]} />
              )}
              <Transformer ref={transformerRef} rotateEnabled ignoreStroke />
            </Layer>
          </Stage>
        </div>
      </div>

      <aside className="w-56 shrink-0 space-y-3">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Selection</h4>
        {!selected && <p className="text-xs text-slate-400">Click an element to edit it.</p>}
        {selected?.type === "text" && (
          <div className="space-y-2">
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-600">Text</span>
              <textarea
                className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
                rows={3}
                value={selected.text ?? ""}
                onChange={(e) => update(selected.id, { text: e.target.value })}
              />
            </label>
            <Input
              label="Font size"
              type="number"
              value={Math.round(selected.fontSize ?? 14)}
              onChange={(e) => update(selected.id, { fontSize: Number(e.target.value) || 14 })}
            />
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-600">Color</span>
              <input
                type="color"
                value={selected.fill ?? "#0f172a"}
                onChange={(e) => update(selected.id, { fill: e.target.value })}
                className="h-8 w-full cursor-pointer rounded border border-slate-300"
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={(selected.fontStyle ?? "").includes("bold")}
                onChange={(e) => update(selected.id, { fontStyle: e.target.checked ? "bold" : "normal" })}
              />
              Bold
            </label>
          </div>
        )}
        {selected?.type === "image" && (
          <p className="text-xs text-slate-500">
            Drag to move, use the handles to resize/rotate, arrows to change layer order.
          </p>
        )}
      </aside>
    </div>
  );
});
