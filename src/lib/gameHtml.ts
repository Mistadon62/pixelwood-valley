import type { PixelwoodGameConfig } from "@/lib/pixelwood/gameConfig";

export function buildPixelwoodGameHtml(
  config: PixelwoodGameConfig,
  phaserInline?: string,
): string {
  const payload = JSON.stringify(config).replace(/</g, "\\u003c");
  const phaserScript = phaserInline
    ? `<script>${phaserInline.replace(/<\/script/gi, "<\\/script")}</script>`
    : "";
  const bootLine = phaserInline ? "bootGame();" : "loadPhaserThenBoot();";
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body, #game { width: 100%; height: 100%; background: #1a2e1a; overflow: hidden; touch-action: none; }
    canvas { image-rendering: pixelated; image-rendering: crisp-edges; }
  </style>
</head>
<body>
  <div id="game"></div>
  ${phaserScript}
  <script>
    const CFG = ${payload};
    const PHASER_SRC = ${JSON.stringify(config.assets.phaser)};
    const TS = CFG.tileSize;
    const RT = TS * CFG.tileScale;
    const SOLID = new Set(CFG.solidTiles);
    const FRAMES = CFG.tileFrames;
    const FW = CFG.playerFrameW;
    const FH = CFG.playerFrameH;

    function post(msg) {
      try { window.ReactNativeWebView?.postMessage(JSON.stringify(msg)); } catch (_) {}
    }
    window.onerror = function(_m, _s, _l, _c, err) {
      post({ type: "error", message: String(err && err.message ? err.message : "Script error") });
    };

    function zoneAt(x, y) {
      let best = null, bestP = -1;
      for (const z of CFG.audioZones) {
        if (x >= z.x1 && x <= z.x2 && y >= z.y1 && y <= z.y2 && z.priority > bestP) {
          best = z; bestP = z.priority;
        }
      }
      return best ? best.id : "center";
    }

    function sheetKey(s) { return s || "ground"; }

    function attachLoaderWatchdog(scene, label) {
      const timer = setTimeout(function() {
        post({ type: "error", message: "Timed out loading " + label });
      }, 30000);
      scene.load.once("complete", function() { clearTimeout(timer); });
      scene.load.on("loaderror", function(file) {
        post({ type: "error", message: "Asset failed: " + (file && file.key ? file.key : "unknown") });
      });
    }

    function pixelFilter(scene, keys) {
      keys.forEach(function(key) {
        if (scene.textures.exists(key)) scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
      });
    }

    function ensureFrame(tex, name, sx, sy, sw, sh) {
      if (!tex.has(name)) tex.add(name, 0, sx, sy, sw, sh);
      return name;
    }

    function stampTiles(scene, layer, mapData, rows, cols) {
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const id = mapData[row][col];
          const frame = FRAMES[id] || FRAMES[0];
          const sk = sheetKey(frame.sheet);
          const tex = scene.textures.get(sk);
          const fname = ensureFrame(tex, sk + "_t" + frame.col + "_" + frame.row, frame.col * TS, frame.row * TS, TS, TS);
          const img = scene.add.image(col * RT + RT / 2, row * RT + RT / 2, sk, fname);
          img.setDisplaySize(RT, RT);
          layer.add(img);
        }
      }
    }

    function loadPlayerSheets(scene) {
      ["down","side","up"].forEach(function(dir) {
        ["idle","walk","run"].forEach(function(kind) {
          const key = "player_" + kind + "_" + dir;
          scene.load.spritesheet(key, CFG.assets[key], { frameWidth: FW, frameHeight: FH });
        });
      });
    }

    function createPlayerAnims(scene) {
      ["down","side","up"].forEach(function(dir) {
        scene.anims.create({
          key: "idle_" + dir,
          frames: scene.anims.generateFrameNumbers("player_idle_" + dir, { start: 0, end: 3 }),
          frameRate: 6, repeat: -1,
        });
        scene.anims.create({
          key: "walk_" + dir,
          frames: scene.anims.generateFrameNumbers("player_walk_" + dir, { start: 0, end: 3 }),
          frameRate: 10, repeat: -1,
        });
        scene.anims.create({
          key: "run_" + dir,
          frames: scene.anims.generateFrameNumbers("player_run_" + dir, { start: 0, end: 5 }),
          frameRate: 12, repeat: -1,
        });
      });
    }

    function facingKey(facing) {
      if (facing === "up") return "up";
      if (facing === "down") return "down";
      return "side";
    }

    function makePlayer(scene, x, y) {
      const px = x * RT + RT / 2;
      const py = y * RT + RT / 2;
      const spr = scene.add.sprite(px, py, "player_idle_down", 0);
      spr.setDisplaySize(RT * 1.25, RT * 1.25);
      spr.setOrigin(0.5, 0.88);
      return {
        sprite: spr,
        tile: { x, y },
        facing: "down",
        moving: false,
        syncAnim() {
          const fk = facingKey(this.facing);
          const anim = (this.moving ? "walk_" : "idle_") + fk;
          if (this.sprite.anims.currentAnim?.key !== anim) this.sprite.play(anim, true);
          this.sprite.setFlipX(this.facing === "left");
        },
        moveTo(nx, ny) {
          this.tile.x = nx; this.tile.y = ny;
          const px2 = nx * RT + RT / 2;
          const py2 = ny * RT + RT / 2;
          this.sprite.setPosition(px2, py2);
          this.sprite.setDepth(py2);
        },
        setFacing(dx, dy) {
          if (dy < 0) this.facing = "up";
          else if (dy > 0) this.facing = "down";
          else if (dx < 0) this.facing = "left";
          else if (dx > 0) this.facing = "right";
        },
        tick(moving) {
          this.moving = moving;
          this.syncAnim();
        },
      };
    }

    function solidPropAt(x, y) {
      return CFG.props.some(function(p) { return p.solid && p.x === x && p.y === y; });
    }

    function buildScenes() {
      class OutdoorScene extends Phaser.Scene {
        constructor() { super("outdoor"); }
        preload() {
          attachLoaderWatchdog(this, "outdoor");
          post({ type: "stage", message: "loading-sprites" });
          this.load.image("ground", CFG.assets.ground);
          this.load.image("water", CFG.assets.water);
          this.load.image("beach", CFG.assets.beach);
          this.load.image("winter", CFG.assets.winter);
          this.load.image("cave", CFG.assets.cave);
          this.load.image("road", CFG.assets.road_tiles);
          this.load.image("interior", CFG.assets.interior);
          this.load.spritesheet("fence_sheet", CFG.assets.fence_sheet, { frameWidth: 16, frameHeight: 16 });
          this.load.spritesheet("crops", CFG.assets.crops, { frameWidth: 16, frameHeight: 16 });
          this.load.spritesheet("waterfall", CFG.assets.waterfall, { frameWidth: 48, frameHeight: 56 });
          this.load.image("fire1", CFG.assets.fire1);
          this.load.image("fire2", CFG.assets.fire2);
          this.load.image("fire3", CFG.assets.fire3);
          this.load.image("fire4", CFG.assets.fire4);
          ["smoke_1","smoke_2","smoke_3","smoke_4","smoke_5","smoke_6","smoke_7","smoke_8"].forEach(function(k) {
            if (CFG.assets[k]) this.load.image(k, CFG.assets[k]);
          }.bind(this));
          loadPlayerSheets(this);
          CFG.npcs.forEach(function(n) {
            this.load.spritesheet(n.sheetKey, CFG.assets[n.sheetKey], { frameWidth: FW, frameHeight: FH });
          }.bind(this));
          ["cow","cow2","sheep","chicken"].forEach(function(k) {
            this.load.spritesheet(k, CFG.assets[k], { frameWidth: 33, frameHeight: 26 });
          }.bind(this));
          var SKIP_IMG = new Set(["phaser","ground","water","beach","winter","cave","road","interior","crops","waterfall","fire1","fire2","fire3","fire4","smoke_1","smoke_2","smoke_3","smoke_4","smoke_5","smoke_6","smoke_7","smoke_8","cow","cow2","sheep","chicken","icon_items","road_tiles","fence_sheet"]);
          Object.keys(CFG.assets).forEach(function(k) {
            if (SKIP_IMG.has(k)) return;
            if (k.indexOf("player_") === 0) return;
            if (k.indexOf("npc_") === 0) return;
            this.load.image(k, CFG.assets[k]);
          }.bind(this));
        }
        create() {
          post({ type: "stage", message: "building-map" });
          pixelFilter(this, ["ground","water","beach","winter","cave","road","interior","crops","waterfall","fire1","fire2","fire3","fire4","smoke_1","smoke_2","smoke_3","smoke_4","smoke_5","smoke_6","smoke_7","smoke_8","fence_sheet"]);
          createPlayerAnims(this);

          this.mapLayer = this.add.container(0, 0);
          this.objLayer = this.add.container(0, 0);
          this.cameras.main.setBackgroundColor("#87c878");
          stampTiles(this, this.mapLayer, CFG.map, CFG.mapRows, CFG.mapCols);

          CFG.buildings.forEach(function(b) {
            const img = this.add.image(b.x * RT, b.y * RT, b.imageKey);
            img.setOrigin(0, 0);
            img.setDepth(b.y * RT + 100);
            this.objLayer.add(img);
            if (b.kind === "blacksmith") {
              const fire = this.add.image(b.x * RT + RT, b.y * RT + RT * 2, "fire1");
              fire.setDisplaySize(RT * 0.8, RT * 0.6);
              fire.setDepth(b.y * RT + 101);
              let fi = 0;
              this.time.addEvent({
                delay: 120,
                loop: true,
                callback: function() {
                  fi = (fi + 1) % 4;
                  fire.setTexture("fire" + (fi + 1));
                },
              });
            }
            if (b.kind === "mill" && CFG.assets.mill_fan) {
              const fan = this.add.image(b.x * RT + RT * 1.5, b.y * RT + RT * 0.5, "mill_fan");
              fan.setDisplaySize(RT * 0.8, RT * 0.8);
              fan.setDepth(b.y * RT + 102);
              this.tweens.add({
                targets: fan,
                angle: 360,
                duration: 4000,
                repeat: -1,
                ease: "Linear",
              });
            }
            if (b.kind === "cottage" || b.kind === "inn" || b.kind === "teahouse" || b.kind === "library") {
              if (CFG.assets.smoke_1) {
                const sm = this.add.image(b.x * RT + RT, b.y * RT - RT * 0.5, "smoke_1");
                sm.setDisplaySize(RT * 0.6, RT * 0.6);
                sm.setDepth(b.y * RT + 200);
                let si = 0;
                this.time.addEvent({
                  delay: 150,
                  loop: true,
                  callback: function() {
                    si = (si + 1) % 8;
                    sm.setTexture("smoke_" + (si + 1));
                    sm.setAlpha(0.5 + (si < 4 ? si * 0.1 : (7 - si) * 0.1));
                  },
                });
              }
            }
          }.bind(this));

          CFG.props.forEach(function(p) {
            if (p.type === "crop") {
              const crop = this.add.sprite(p.x * RT + RT/2, p.y * RT + RT/2, "crops", 24);
              crop.setDisplaySize(RT, RT);
              crop.setDepth(p.y * RT + 50);
              return;
            }
            if (p.type === "waterfall") {
              const wf = this.add.sprite(p.x * RT, p.y * RT, "waterfall", 0);
              wf.setOrigin(0, 0);
              wf.setDepth(p.y * RT + 80);
              this.anims.create({
                key: "wf_anim",
                frames: this.anims.generateFrameNumbers("waterfall", { start: 0, end: 3 }),
                frameRate: 6, repeat: -1,
              });
              wf.play("wf_anim");
              return;
            }
            if (p.type === "fence") {
              const seg = this.add.sprite(p.x * RT + RT / 2, p.y * RT + RT / 2, "fence_sheet", p.frame || 0);
              seg.setDisplaySize(RT, RT);
              seg.setDepth(p.y * RT + 55);
              return;
            }
            if (p.type === "house") {
              const house = this.add.image(p.x * RT, p.y * RT, p.imageKey);
              house.setOrigin(0, 0);
              house.setDepth(p.y * RT + 95);
              return;
            }
            if (p.type === "bridge") {
              const dock = this.add.image(p.x * RT, p.y * RT, p.imageKey);
              dock.setOrigin(0, 0);
              dock.setDisplaySize(RT * 5, RT * 2);
              dock.setDepth(p.y * RT + 70);
              return;
            }
            const img = this.add.image(p.x * RT, p.y * RT, p.imageKey);
            img.setOrigin(0.5, 0.85);
            img.setDepth(p.y * RT + 60);
          }.bind(this));

          this.npcSprites = CFG.npcs.map(function(n) {
            const spr = this.add.sprite(n.x * RT + RT/2, n.y * RT + RT/2, n.sheetKey, 0);
            spr.setDisplaySize(RT * 1.2, RT * 1.2);
            spr.setOrigin(0.5, 0.88);
            spr.setDepth(n.y * RT + 200);
            this.anims.create({
              key: n.sheetKey + "_idle",
              frames: this.anims.generateFrameNumbers(n.sheetKey, { start: 0, end: 3 }),
              frameRate: 5, repeat: -1,
            });
            this.anims.create({
              key: n.sheetKey + "_walk",
              frames: this.anims.generateFrameNumbers(n.sheetKey, { start: 4, end: 7 }),
              frameRate: 8, repeat: -1,
            });
            spr.play(n.sheetKey + "_idle");
            return { def: n, sprite: spr, home: { x: n.x, y: n.y }, wait: 0, dir: 1 };
          }.bind(this));

          CFG.animals.forEach(function(a) {
            const spr = this.add.sprite(a.x * RT + RT/2, a.y * RT + RT/2, a.type, 0);
            spr.setDisplaySize(RT * 1.1, RT * 0.9);
            spr.setOrigin(0.5, 0.85);
            spr.setDepth(a.y * RT + 55);
            this.anims.create({
              key: a.type + "_idle",
              frames: this.anims.generateFrameNumbers(a.type, { start: 0, end: 3 }),
              frameRate: 4, repeat: -1,
            });
            spr.play(a.type + "_idle");
          }.bind(this));

          const spawn = this.registry.get("outdoorSpawn") || CFG.spawn;
          this.player = makePlayer(this, spawn.x, spawn.y);
          this.player.syncAnim();

          const worldW = CFG.mapCols * RT;
          const worldH = CFG.mapRows * RT;
          this.cameras.main.setBounds(0, 0, worldW, worldH);
          this.cameras.main.startFollow(this.player.sprite, true, 0.1, 0.1);

          this.cursors = { up: false, down: false, left: false, right: false };
          this.moveCooldown = 0;
          this.currentZone = zoneAt(spawn.x, spawn.y);
          this.pondNearby = false;
          post({ type: "zone", zoneId: this.currentZone });
          post({ type: "ready" });
        }
        update(_t, delta) {
          if (this.moveCooldown > 0) this.moveCooldown -= delta;
          let dx = 0, dy = 0;
          if (this.cursors.up) dy = -1;
          else if (this.cursors.down) dy = 1;
          else if (this.cursors.left) dx = -1;
          else if (this.cursors.right) dx = 1;

          let moved = false;
          if ((dx || dy) && this.moveCooldown <= 0) {
            const nx = this.player.tile.x + dx;
            const ny = this.player.tile.y + dy;
            if (this.canWalk(nx, ny)) {
              this.player.moveTo(nx, ny);
              this.player.setFacing(dx, dy);
              this.moveCooldown = 130;
              moved = true;
              this.checkDoor(nx, ny);
              this.reportZone(nx, ny);
              this.reportPond(nx, ny);
            }
          }
          this.player.tick(moved);
          this.tickNpcs(delta);
        }
        tickNpcs(delta) {
          this.npcSprites.forEach(function(npc) {
            npc.wait -= delta;
            if (npc.wait > 0) return;
            npc.wait = 1200 + Math.random() * 2000;
            const ox = npc.def.x, oy = npc.def.y, r = npc.def.wanderRadius;
            const tx = ox + Math.floor((Math.random() * 2 - 1) * r);
            const ty = oy + Math.floor((Math.random() * 2 - 1) * r);
            if (!this.canWalk(tx, ty)) return;
            npc.sprite.setPosition(tx * RT + RT/2, ty * RT + RT/2);
            npc.sprite.setDepth(ty * RT + 200);
            npc.sprite.play(npc.def.sheetKey + "_walk", true);
            npc.sprite.once("animationcomplete", function() {
              npc.sprite.play(npc.def.sheetKey + "_idle", true);
            });
          }.bind(this));
        }
        canWalk(x, y) {
          if (y < 0 || y >= CFG.mapRows || x < 0 || x >= CFG.mapCols) return false;
          if (SOLID.has(CFG.map[y][x])) return false;
          if (solidPropAt(x, y)) return false;
          return true;
        }
        checkDoor(x, y) {
          const door = CFG.doorPositions.find(function(d) { return d.x === x && d.y === y; });
          if (!door) return;
          this.registry.set("outdoorSpawn", { x, y });
          this.scene.start("indoor", { buildingId: door.buildingId });
          post({ type: "interior", action: "entered", buildingId: door.buildingId });
        }
        reportZone(x, y) {
          const z = zoneAt(x, y);
          if (z !== this.currentZone) { this.currentZone = z; post({ type: "zone", zoneId: z }); }
        }
        reportPond(x, y) {
          const near = CFG.pondSpots.some(function(p) { return p.x === x && p.y === y; });
          if (near !== this.pondNearby) { this.pondNearby = near; post({ type: "pond", nearby: near }); }
        }
        setDir(dir, active) { this.cursors[dir] = active; }
      }

      class IndoorScene extends Phaser.Scene {
        constructor() { super("indoor"); }
        preload() {
          attachLoaderWatchdog(this, "interior");
          this.load.image("interior", CFG.assets.interior);
          loadPlayerSheets(this);
        }
        create(data) {
          const buildingId = data.buildingId;
          const interior = CFG.interiors[buildingId];
          if (!interior) { this.scene.start("outdoor"); return; }
          pixelFilter(this, ["interior"]);
          createPlayerAnims(this);
          this.cameras.main.setBackgroundColor("#3d2e24");
          const frames = CFG.interiorTileFrames;
          for (let row = 0; row < interior.rows; row++) {
            for (let col = 0; col < interior.cols; col++) {
              const id = interior.map[row][col];
              const fr = frames[id] || frames[0];
              const tex = this.textures.get("interior");
              const fname = ensureFrame(tex, "int_" + fr.col + "_" + fr.row, fr.col * TS, fr.row * TS, TS, TS);
              this.add.image(col * RT + RT/2, row * RT + RT/2, "interior", fname).setDisplaySize(RT, RT);
            }
          }
          const spawn = interior.spawn;
          this.player = makePlayer(this, spawn.x, spawn.y);
          this.player.syncAnim();
          this.cameras.main.setBounds(0, 0, interior.cols * RT, interior.rows * RT);
          this.cameras.main.startFollow(this.player.sprite, true, 0.12, 0.12);
          this.cursors = { up: false, down: false, left: false, right: false };
          this.moveCooldown = 0;
          this.buildingId = buildingId;
          this.interior = interior;
          post({ type: "zone", zoneId: "interior:" + buildingId });
        }
        update(_t, delta) {
          if (this.moveCooldown > 0) this.moveCooldown -= delta;
          let dx = 0, dy = 0;
          if (this.cursors.up) dy = -1;
          else if (this.cursors.down) dy = 1;
          else if (this.cursors.left) dx = -1;
          else if (this.cursors.right) dx = 1;
          let moved = false;
          if ((dx || dy) && this.moveCooldown <= 0) {
            const nx = this.player.tile.x + dx;
            const ny = this.player.tile.y + dy;
            if (this.canWalk(nx, ny)) {
              this.player.moveTo(nx, ny);
              this.player.setFacing(dx, dy);
              this.moveCooldown = 130;
              moved = true;
              if (nx === this.interior.exit.x && ny === this.interior.exit.y) {
                this.scene.start("outdoor");
                post({ type: "interior", action: "exited", buildingId: this.buildingId });
                const spawn = this.registry.get("outdoorSpawn") || CFG.spawn;
                post({ type: "zone", zoneId: zoneAt(spawn.x, spawn.y) });
              }
            }
          }
          this.player.tick(moved);
        }
        canWalk(x, y) {
          const id = this.interior.map[y]?.[x];
          return id !== undefined && id !== 1;
        }
        setDir(dir, active) { this.cursors[dir] = active; }
      }

      return { OutdoorScene, IndoorScene };
    }

    function bootGame() {
      try {
        const scenes = buildScenes();
        const game = new Phaser.Game({
          type: Phaser.AUTO,
          parent: "game",
          width: window.innerWidth,
          height: window.innerHeight,
          pixelArt: true,
          scene: [scenes.OutdoorScene, scenes.IndoorScene],
          scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH },
          audio: { noAudio: true },
          banner: false,
        });
        window.__pwGame = game;
        window.addEventListener("message", function(ev) {
          try {
            const msg = JSON.parse(ev.data);
            if (msg.type === "move") {
              const scene = game.scene.getScenes(true)[0];
              if (scene && scene.setDir) scene.setDir(msg.dir, msg.active);
            }
          } catch (_) {}
        });
        document.addEventListener("message", function(ev) {
          window.dispatchEvent(new MessageEvent("message", { data: ev.data }));
        });
      } catch (err) {
        post({ type: "error", message: String(err && err.message ? err.message : err) });
      }
    }

    function loadPhaserThenBoot() {
      post({ type: "stage", message: "init" });
      if (typeof Phaser !== "undefined") { bootGame(); return; }
      post({ type: "stage", message: "loading-phaser" });
      var tag = document.createElement("script");
      tag.src = PHASER_SRC;
      tag.onload = function() { bootGame(); };
      tag.onerror = function() { post({ type: "error", message: "Could not load Phaser engine" }); };
      document.head.appendChild(tag);
    }
    ${bootLine}
  <\/script>
</body>
</html>`;
}
