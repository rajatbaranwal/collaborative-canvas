// shared/types.ts
export type Point = {
  x: number;
  y: number;
  t: number;   // timestamp
  w: number;   // width at this point (REQUIRED for drawing)
};

export type Stroke = {
  id: string;
  userId: string;
  color: string;
  width: number;   // base width (for initial point)
  points: Point[];
  type: "stroke";
};

export type Operation = Stroke;
