export type BuildingKind =
  | "cottage"
  | "teahouse"
  | "library"
  | "blacksmith"
  | "shop"
  | "barn"
  | "mill"
  | "inn";

export type PixelwoodBuilding = {
  id: string;
  kind: BuildingKind;
  name: string;
  x: number;
  y: number;
  imageKey: string;
  doorX: number;
  doorY: number;
  interiorId: string;
  zone: string;
};

export type PixelwoodNpc = {
  id: string;
  name: string;
  x: number;
  y: number;
  sheetKey: string;
  wanderRadius: number;
};

export type PixelwoodProp = {
  id: string;
  type:
    | "tree"
    | "chest"
    | "sign"
    | "lantern"
    | "cart"
    | "bridge"
    | "cave_entrance"
    | "crop"
    | "waterfall"
    | "structure"
    | "fence"
    | "house"
    | "rock";
  x: number;
  y: number;
  imageKey: string;
  solid?: boolean;
  /** Spritesheet frame index (fence segments, etc.). */
  frame?: number;
};

export type PixelwoodAnimal = {
  id: string;
  type: "cow" | "cow2" | "sheep" | "chicken";
  x: number;
  y: number;
};
