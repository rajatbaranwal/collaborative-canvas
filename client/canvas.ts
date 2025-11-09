import type { Stroke, Point } from "../shared/types";

export function setupCanvas(
  canvas: HTMLCanvasElement,
  opts: {
    userId: string;
    getColor: () => string;
    getWidth: () => number;
    onSend: (event: any) => void;
    isErasing: () => boolean;
    getEraserWidth: () => number;

  }
) {
  const ctx = canvas.getContext("2d")!;
  const dpr = window.devicePixelRatio || 1;

  const strokes = new Map<string, Stroke>();
  const cursors = new Map<string, HTMLElement>();

  // ---------- Proper DPI Canvas Setup ----------
  function resize() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redraw();
  }
  window.addEventListener("resize", resize);
  resize();

  // ---------- Redraw All Strokes ----------
  function redraw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const stroke of strokes.values()) {
      drawStroke(stroke);
    }
  }

  // ---------- Draw normal or eraser stroke ----------
  function drawStroke(stroke: Stroke | undefined) {
    if (!stroke || !stroke.points || stroke.points.length < 2) return;
    const pts = stroke.points;

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // If stroke.color === "erase", we use eraser blending
    if (stroke.color === "erase") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.strokeStyle = "rgba(0,0,0,1)";
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = stroke.color;
    }

    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);

    for (let i = 1; i < pts.length - 2; i++) {
      const p = pts[i];
      const next = pts[i + 1];
      const midX = (p.x + next.x) / 2;
      const midY = (p.y + next.y) / 2;
      ctx.lineWidth = p.w;
      ctx.quadraticCurveTo(p.x, p.y, midX, midY);
    }

    const last = pts.length - 1;
    ctx.lineWidth = pts[last].w;
    ctx.quadraticCurveTo(
      pts[last - 1].x,
      pts[last - 1].y,
      pts[last].x,
      pts[last].y
    );

    ctx.stroke();
  }

  // ---------- Local Drawing Logic ----------
  let drawing = false;
  let currentStrokeId: string | null = null;

  canvas.addEventListener("pointerdown", (e) => {
    drawing = true;
    currentStrokeId = crypto.randomUUID();

    const start = toCanvas(e);

    const stroke: Stroke = {
      id: currentStrokeId,
      userId: opts.userId,
      color: opts.isErasing() ? "erase" : opts.getColor(),
      width: opts.isErasing() ? opts.getEraserWidth() : opts.getWidth(),
      points: [{ ...start, t: Date.now(), w: opts.getWidth() }],
      type: "stroke",
    };

    strokes.set(currentStrokeId, stroke);
    opts.onSend({ type: "stroke:begin", stroke });
    redraw();
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!drawing || !currentStrokeId) return;

    const stroke = strokes.get(currentStrokeId)!;
    const prev = stroke.points[stroke.points.length - 1];
    const now = { ...toCanvas(e), t: Date.now() };

    const dx = now.x - prev.x;
    const dy = now.y - prev.y;
    const dt = Math.max(now.t - prev.t, 1);
    const speed = Math.sqrt(dx * dx + dy * dy) / dt;

    const base = opts.isErasing() ? opts.getEraserWidth() : opts.getWidth();

    const w = Math.max(base * 0.2, base / (1 + speed * 0.4));

    const point: Point = { ...now, w };
    stroke.points.push(point);

    opts.onSend({ type: "stroke:point", id: currentStrokeId, point });
    redraw();
  });

  window.addEventListener("pointerup", () => {
    if (!drawing || !currentStrokeId) return;
    opts.onSend({ type: "stroke:end", id: currentStrokeId });
    drawing = false;
    currentStrokeId = null;
  });

  // ---------- Remote Sync ----------
  return {
    applyRemoteBegin(stroke: Stroke) {
      strokes.set(stroke.id, stroke);
      redraw();
    },
    applyRemotePoint({ id, point }: { id: string; point: Point }) {
      const s = strokes.get(id);
      if (!s) return;
      s.points.push(point);
      redraw();
    },
    applyRemoteEnd() {},

    applyUndo(id: string) {
      strokes.delete(id);
      redraw();
    },
    applyRedo(stroke: Stroke) {
      strokes.set(stroke.id, stroke);
      redraw();
    },

    // Remote Cursor
    updateCursor({ userId, x, y, color }: { userId: string; x: number; y: number; color?: string }) {
      if (!cursors.has(userId)) {
        const el = document.createElement("div");
        el.className = "remote-cursor";
        el.style.borderColor = color ?? "#000";
        document.body.appendChild(el);
        cursors.set(userId, el);
      }
      const el = cursors.get(userId)!;
      el.style.left = x + "px";
      el.style.top = y + "px";
    },
  };

  function toCanvas(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }
}
