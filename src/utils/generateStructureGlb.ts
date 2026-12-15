import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import type { Product } from '../data/catalog';

export interface GlbBuildOptions {
  includeHumanRef?: boolean;
  includeClearanceZone?: boolean;
}

function loadOptionalTexture(url: string): Promise<THREE.Texture | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      // Draw onto power-of-two canvas so GLTFExporter serializes a clean embedded PNG/JPEG texture
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 384;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(null);
        return;
      }
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      resolve(tex);
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function makeLabelTexture(title: string, dimText: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 148);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title.slice(0, 28), 256, 66);

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(dimText, 256, 120);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function addHumanReference(group: THREE.Group, offsetX: number) {
  // Exact 1.75 m tall stylized human reference silhouette
  const human = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.4,
    metalness: 0.1,
  });

  // Legs (0 to 0.85m)
  const legGeo = new THREE.CylinderGeometry(0.065, 0.055, 0.85, 12);
  const leftLeg = new THREE.Mesh(legGeo, mat);
  leftLeg.position.set(-0.1, 0.425, 0);
  const rightLeg = new THREE.Mesh(legGeo, mat);
  rightLeg.position.set(0.1, 0.425, 0);

  // Torso (0.85m to 1.45m)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.6, 14), mat);
  torso.position.set(0, 1.15, 0);

  // Head (1.50m to 1.75m -> total height 1.75m!)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 16), mat);
  head.position.set(0, 1.635, 0);

  // Base ring
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.02, 20),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.6 })
  );
  base.position.set(0, 0.01, 0);

  human.add(leftLeg, rightLeg, torso, head, base);
  human.position.set(offsetX, 0, 0);
  group.add(human);
}

/**
 * Dynamically builds an exact 1:1 real-world meter scale 3D model (1 unit = 1.00 m)
 * for any dimension-verified Aérolithe product and exports it as a binary .glb Blob URL
 * compatible with WebXR, Android Scene Viewer, and iOS AR Quick Look.
 */
export async function generateStructureGlbUrl(
  product: Product,
  options: GlbBuildOptions = {}
): Promise<string> {
  const dims = product.dimensionsM;
  if (!dims) throw new Error('Product has no verified dimensions');

  // In Three.js: X = Length (L), Z = Width (W), Y = Height (H, up from y=0 floor)
  const L = dims.length;
  const W = dims.width;
  const H = Math.max(0.12, dims.height);
  const fam = product.animationFamily;

  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);

  const photoTex = await loadOptionalTexture(product.image);
  const labelTex = makeLabelTexture(
    product.name,
    `${L}m × ${W}m × H ${dims.height}m`
  );

  // Materials
  const primaryMat = new THREE.MeshStandardMaterial({ color: 0x0891b2, roughness: 0.45 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 });
  const coralMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.45 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
  const photoMat = photoTex
    ? new THREE.MeshStandardMaterial({ map: photoTex, roughness: 0.5 })
    : accentMat;

  // Optional 1:1 Safety / Clearance Zone Mat on y=0
  if (options.includeClearanceZone) {
    const cL = dims.clearanceLength ?? L + 1.2;
    const cW = dims.clearanceWidth ?? W + 1.2;
    const zoneMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.25,
      roughness: 0.8,
    });
    const zoneMesh = new THREE.Mesh(new THREE.BoxGeometry(cL, 0.015, cW), zoneMat);
    zoneMesh.position.set(0, 0.0075, 0);
    root.add(zoneMesh);
  }

  // Exact footprint ground pad (1:1 L x W)
  const footprintPad = new THREE.Mesh(
    new THREE.BoxGeometry(L, 0.02, W),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 })
  );
  footprintPad.position.set(0, 0.01, 0);
  root.add(footprintPad);

  if (fam === 'chateau-gonflable' || fam === 'petite-enfance') {
    const baseH = Math.min(0.45, H * 0.22);
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(L * 0.94, baseH, W * 0.88), primaryMat);
    mattress.position.set(0, baseH / 2 + 0.02, -W * 0.04);
    root.add(mattress);

    // Front entry step cushion
    const step = new THREE.Mesh(new THREE.BoxGeometry(L * 0.45, baseH * 0.55, W * 0.14), accentMat);
    step.position.set(0, (baseH * 0.55) / 2 + 0.02, W * 0.43);
    root.add(step);

    // 4 Corner Inflatable Towers + Cones reaching exact H
    const pillarR = Math.min(L, W) * 0.095;
    const coneH = Math.min(0.75, H * 0.24);
    const pillarH = Math.max(0.3, H - coneH - 0.02);
    const corners = [
      [-L / 2 + pillarR, -W / 2 + pillarR],
      [L / 2 - pillarR, -W / 2 + pillarR],
      [-L / 2 + pillarR, W / 2 - pillarR * 1.4],
      [L / 2 - pillarR, W / 2 - pillarR * 1.4],
    ];
    corners.forEach(([cx, cz], i) => {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(pillarR, pillarR, pillarH, 16),
        i % 2 === 0 ? coralMat : accentMat
      );
      col.position.set(cx, pillarH / 2 + 0.02, cz);
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(pillarR * 1.25, coneH, 16),
        i % 2 === 0 ? accentMat : coralMat
      );
      cone.position.set(cx, pillarH + coneH / 2 + 0.02, cz);
      root.add(col, cone);
    });

    // Side & Back Inflatable Walls
    const wallH = Math.max(0.35, H * 0.52);
    const wallThick = Math.max(0.18, pillarR * 1.1);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(L - pillarR * 2, wallH, wallThick), photoMat);
    backWall.position.set(0, baseH + (wallH - baseH) / 2 + 0.02, -W / 2 + pillarR);
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallH * 0.78, W * 0.75), accentMat);
    leftWall.position.set(-L / 2 + pillarR, baseH + (wallH * 0.78 - baseH) / 2 + 0.02, -W * 0.03);
    const rightWall = leftWall.clone();
    rightWall.position.x = L / 2 - pillarR;
    root.add(backWall, leftWall, rightWall);
  } else if (fam === 'toboggan') {
    // Giant Slide: Rear tower at height H + sloped slide ramp + front landing pool
    const towerLen = L * 0.28;
    const tower = new THREE.Mesh(new THREE.BoxGeometry(towerLen, H - 0.02, W * 0.92), coralMat);
    tower.position.set(-L / 2 + towerLen / 2, H / 2 + 0.01, 0);
    root.add(tower);

    // Angled Slide Ramp
    const rampRun = L * 0.52;
    const rampDrop = H * 0.78;
    const rampLen = Math.hypot(rampRun, rampDrop);
    const rampAngle = Math.atan2(rampDrop, rampRun);
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(rampLen, 0.28, W * 0.84), accentMat);
    ramp.rotation.z = -rampAngle;
    ramp.position.set(-L / 2 + towerLen + rampRun / 2, H * 0.82 - rampDrop / 2, 0);
    root.add(ramp);

    // Front splash / landing pool
    const poolLen = L * 0.24;
    const pool = new THREE.Mesh(new THREE.BoxGeometry(poolLen, Math.min(0.65, H * 0.2), W * 0.94), primaryMat);
    pool.position.set(L / 2 - poolLen / 2, Math.min(0.65, H * 0.2) / 2 + 0.02, 0);
    root.add(pool);
  } else if (fam === 'mecanique') {
    // Circular / Octagonal Inflatable Arena + Central Mechanical Bull / Board / Sweeper
    const radius = Math.min(L, W) / 2;
    const mattressH = Math.min(0.55, H * 0.35);
    const arena = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, mattressH, 16), primaryMat);
    arena.position.set(0, mattressH / 2 + 0.02, 0);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.93, Math.min(0.28, radius * 0.1), 12, 24),
      coralMat
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, mattressH + 0.08, 0);

    const pedestalH = Math.min(0.75, H * 0.45);
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, pedestalH, 16), darkMat);
    pedestal.position.set(0, mattressH + pedestalH / 2, 0);

    const mount = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.55, 0.55), woodMat);
    mount.position.set(0, mattressH + pedestalH + 0.2, 0);
    root.add(arena, rim, pedestal, mount);
  } else if (fam === 'boule-neige' || fam === 'manege') {
    const radius = Math.min(L, W) / 2;
    const baseH = Math.min(0.45, H * 0.18);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, baseH, 24), coralMat);
    base.position.set(0, baseH / 2 + 0.02, 0);
    root.add(base);

    if (fam === 'boule-neige') {
      const domeR = Math.min(radius * 0.92, (H - baseH) * 0.55);
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(domeR, 24, 20),
        new THREE.MeshStandardMaterial({
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0.48,
          roughness: 0.15,
        })
      );
      dome.position.set(0, baseH + domeR * 0.82, 0);
      const backdrop = new THREE.Mesh(new THREE.BoxGeometry(domeR * 1.1, domeR * 1.1, 0.12), photoMat);
      backdrop.position.set(0, baseH + domeR * 0.65, -domeR * 0.25);
      root.add(backdrop, dome);
    } else {
      // Carousel
      const roofH = H * 0.28;
      const colH = H - baseH - roofH;
      const centerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, colH, 16), accentMat);
      centerCol.position.set(0, baseH + colH / 2, 0);
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(radius * 1.02, roofH, 20), coralMat);
      canopy.position.set(0, baseH + colH + roofH / 2, 0);
      root.add(centerCol, canopy);
    }
  } else if (fam === 'photobooth') {
    // Photo Booth / Kiosk
    const body = new THREE.Mesh(new THREE.BoxGeometry(L, H - 0.02, W), darkMat);
    body.position.set(0, H / 2 + 0.01, 0);
    const screen = new THREE.Mesh(new THREE.BoxGeometry(L * 0.72, H * 0.36, 0.04), photoMat);
    screen.position.set(0, H * 0.62, W / 2 + 0.01);
    const ringLight = new THREE.Mesh(
      new THREE.TorusGeometry(Math.min(L, W) * 0.22, 0.03, 12, 24),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x38bdf8, emissiveIntensity: 0.6 })
    );
    ringLight.position.set(0, H * 0.84, W / 2 + 0.02);
    root.add(body, screen, ringLight);
  } else if (
    fam === 'jeux-bois' ||
    fam === 'foot-table' ||
    fam === 'billard' ||
    fam === 'arcade' ||
    fam === 'gourmand' ||
    fam === 'peche-canards'
  ) {
    // Table / Wooden Game / Stand with 4 legs + rimmed top
    const legH = Math.max(0.08, H * 0.65);
    const topH = Math.max(0.06, H - legH);
    const legR = Math.min(0.06, Math.min(L, W) * 0.08);
    const legOffsets = [
      [-L * 0.42, -W * 0.4],
      [L * 0.42, -W * 0.4],
      [-L * 0.42, W * 0.4],
      [L * 0.42, W * 0.4],
    ];
    legOffsets.forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(legR, legR, legH, 10), darkMat);
      leg.position.set(lx, legH / 2 + 0.02, lz);
      root.add(leg);
    });
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(L, topH, W), woodMat);
    tableTop.position.set(0, legH + topH / 2 + 0.02, 0);
    const surface = new THREE.Mesh(new THREE.BoxGeometry(L * 0.9, 0.02, W * 0.86), photoMat);
    surface.position.set(0, legH + topH + 0.025, 0);
    root.add(tableTop, surface);
  } else {
    // Escape Room / Circuit / MiniGolf / Sports Volume
    const mainBox = new THREE.Mesh(
      new THREE.BoxGeometry(L, H - 0.02, W),
      H > 1.8 ? primaryMat : accentMat
    );
    mainBox.position.set(0, H / 2 + 0.01, 0);
    const frontPoster = new THREE.Mesh(
      new THREE.BoxGeometry(Math.min(L * 0.8, 2.4), Math.min(H * 0.65, 1.6), 0.04),
      photoMat
    );
    frontPoster.position.set(0, H * 0.52, W / 2 + 0.015);
    root.add(mainBox, frontPoster);
  }

  // Front Ground Dimension Signboard (readable right in 3D & AR!)
  const signW = Math.min(Math.max(1.1, L * 0.55), 2.6);
  const signH = signW * 0.31;
  const signMesh = new THREE.Mesh(
    new THREE.BoxGeometry(signW, signH, 0.04),
    new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.4 })
  );
  signMesh.position.set(0, Math.min(H + signH * 0.7, Math.max(0.45, H * 0.25)), W / 2 + 0.08);
  root.add(signMesh);

  // Optional 1.75 m Human Scale Reference right beside the structure
  if (options.includeHumanRef) {
    addHumanReference(root, L / 2 + 0.55);
  }

  // Export to Binary glTF 2.0 (.glb)
  const exporter = new GLTFExporter();
  const glbBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
    exporter.parse(
      scene,
      (result) => {
        if (result instanceof ArrayBuffer) {
          resolve(result);
        } else {
          reject(new Error('Expected binary GLB ArrayBuffer'));
        }
      },
      (err) => reject(err),
      { binary: true }
    );
  });

  const blob = new Blob([glbBuffer], { type: 'model/gltf-binary' });
  return URL.createObjectURL(blob);
}
