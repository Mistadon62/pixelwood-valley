import { buildPixelwoodGameHtml } from "./lib/gameHtml";
import { buildPixelwoodGameConfig } from "./lib/gameConfig";
import { loadPixelwoodAssets } from "./lib/loadAssets";
import { zoneIdAt } from "./lib/zones";
import { SPAWN } from "./lib/mapData";
import "./style.css";

type MoveDir = "up" | "down" | "left" | "right";

const statusEl = document.getElementById("status")!;
const zoneEl = document.getElementById("zone")!;
const frame = document.getElementById("game-frame") as HTMLIFrameElement;

const keys = new Set<string>();

function postToGame(dir: MoveDir, active: boolean) {
  frame.contentWindow?.postMessage(JSON.stringify({ type: "move", dir, active }), "*");
}

function wireDpad() {
  document.querySelectorAll<HTMLButtonElement>("[data-dir]").forEach((btn) => {
    const dir = btn.dataset.dir as MoveDir;
    const down = () => postToGame(dir, true);
    const up = () => postToGame(dir, false);
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      down();
    });
    btn.addEventListener("pointerup", up);
    btn.addEventListener("pointerleave", up);
    btn.addEventListener("pointercancel", up);
  });

  window.addEventListener("keydown", (e) => {
    const map: Record<string, MoveDir> = {
      ArrowUp: "up",
      ArrowDown: "down",
      ArrowLeft: "left",
      ArrowRight: "right",
      w: "up",
      s: "down",
      a: "left",
      d: "right",
    };
    const dir = map[e.key];
    if (!dir || keys.has(e.key)) return;
    keys.add(e.key);
    postToGame(dir, true);
  });
  window.addEventListener("keyup", (e) => {
    const map: Record<string, MoveDir> = {
      ArrowUp: "up",
      ArrowDown: "down",
      ArrowLeft: "left",
      ArrowRight: "right",
      w: "up",
      s: "down",
      a: "left",
      d: "right",
    };
    const dir = map[e.key];
    if (!dir) return;
    keys.delete(e.key);
    postToGame(dir, false);
  });
}

window.addEventListener("message", (ev) => {
  if (ev.source !== frame.contentWindow) return;
  try {
    const data = JSON.parse(String(ev.data));
    if (data.type === "ready") {
      statusEl.textContent = "Ready — walk with arrow keys or the D-pad";
    }
    if (data.type === "zone" && data.zoneId) {
      zoneEl.textContent = `Zone: ${data.zoneId}`;
    }
    if (data.type === "error") {
      statusEl.textContent = `Error: ${data.message}`;
    }
    if (data.type === "stage" && data.message) {
      statusEl.textContent = data.message;
    }
  } catch {
    /* ignore */
  }
});

async function boot() {
  statusEl.textContent = "Loading Pixelwood Valley…";
  try {
    const assets = await loadPixelwoodAssets();
    const config = buildPixelwoodGameConfig(assets);
    const html = buildPixelwoodGameHtml(config, assets.phaserInline);
    frame.srcdoc = html;
    zoneEl.textContent = `Zone: ${zoneIdAt(SPAWN.x, SPAWN.y)}`;
    wireDpad();
  } catch (err) {
    statusEl.textContent = err instanceof Error ? err.message : "Failed to load game";
  }
}

boot();
