import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { ResolvedTheme } from '../utils/theme';

interface ThreeBackgroundProps {
  resolvedTheme: ResolvedTheme;
}

interface ThemePalette {
  bg: number;
  primary: number;
  secondary: number;
  tertiary: number;
  grid: number;
  metal: number;
  fogDensity: number;
}

const THEME_PALETTES: Record<ResolvedTheme, ThemePalette> = {
  'green-mix': {
    bg: 0x050a08,
    primary: 0x34d399,
    secondary: 0x10b981,
    tertiary: 0x22d3ee,
    grid: 0x174a38,
    metal: 0x86efac,
    fogDensity: 0.028,
  },
  'red-mix': {
    bg: 0x0b0507,
    primary: 0xfb7185,
    secondary: 0xe11d48,
    tertiary: 0xfb923c,
    grid: 0x521d2b,
    metal: 0xfda4af,
    fogDensity: 0.028,
  },
  'blue-mix': {
    bg: 0x05080e,
    primary: 0x38bdf8,
    secondary: 0x3b82f6,
    tertiary: 0x818cf8,
    grid: 0x1b375e,
    metal: 0x93c5fd,
    fogDensity: 0.028,
  },
  'neon-mix': {
    bg: 0x06060e,
    primary: 0x22d3ee,
    secondary: 0xe879f9,
    tertiary: 0x34d399,
    grid: 0x302460,
    metal: 0xc4b5fd,
    fogDensity: 0.027,
  },
  'system-dark': {
    bg: 0x06090c,
    primary: 0x3bd4cb,
    secondary: 0x38bdf8,
    tertiary: 0x2dd4bf,
    grid: 0x1c3d47,
    metal: 0x99f6e4,
    fogDensity: 0.028,
  },
  'system-light': {
    bg: 0xeaf2f7,
    primary: 0x0d9488,
    secondary: 0x2563eb,
    tertiary: 0x0891b2,
    grid: 0x94b8cc,
    metal: 0x64748b,
    fogDensity: 0.026,
  },
};

// Pre-allocated math helpers outside the render loop (zero GC per frame)
const _dummyMat4 = new THREE.Matrix4();
const _dummyPos = new THREE.Vector3();
const _dummyQuat = new THREE.Quaternion();
const _dummyScale = new THREE.Vector3();
const _dummyEuler = new THREE.Euler();
const _targetBg = new THREE.Color();
const _targetPrimary = new THREE.Color();
const _targetSecondary = new THREE.Color();
const _targetTertiary = new THREE.Color();
const _targetGrid = new THREE.Color();
const _targetMetal = new THREE.Color();

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createSoftParticleTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2,
    );
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.32, 'rgba(255,255,255,0.65)');
    gradient.addColorStop(0.7, 'rgba(255,255,255,0.14)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.max(1, maxAnisotropy);
  return texture;
}

export function ThreeBackground({ resolvedTheme }: ThreeBackgroundProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const themeRef = useRef<ResolvedTheme>(resolvedTheme);

  useEffect(() => {
    themeRef.current = resolvedTheme;
  }, [resolvedTheme]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    renderer.shadowMap.enabled = false;
    renderer.setSize(window.innerWidth, window.innerHeight);

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const initialPalette = THEME_PALETTES[themeRef.current];
    const scene = new THREE.Scene();
    const currentBg = new THREE.Color(initialPalette.bg);
    const currentPrimary = new THREE.Color(initialPalette.primary);
    const currentSecondary = new THREE.Color(initialPalette.secondary);
    const currentTertiary = new THREE.Color(initialPalette.tertiary);
    const currentGrid = new THREE.Color(initialPalette.grid);
    const currentMetal = new THREE.Color(initialPalette.metal);

    scene.background = currentBg;
    const fog = new THREE.FogExp2(initialPalette.bg, initialPalette.fogDensity);
    scene.fog = fog;

    // Procedural studio environment reflections for PBR metal & crystal accents
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / window.innerHeight,
      0.1,
      140,
    );
    camera.position.set(0, 3.4, 24);
    camera.lookAt(0, 0.2, 0);

    // Balanced warm/cool studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.35);
    keyLight.position.set(14, 18, 16);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(initialPalette.primary, 18, 55, 1.5);
    rimLight.position.set(-10, 6, 8);
    scene.add(rimLight);

    const accentLight = new THREE.PointLight(initialPalette.tertiary, 16, 55, 1.5);
    accentLight.position.set(12, -3, 10);
    scene.add(accentLight);

    // Keep references for thorough disposal
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    // 1. Composite Gyroscopic Cyber Sculpture (8 distinct PBR parts)
    const sculpture = new THREE.Group();
    sculpture.position.set(6.4, 2.2, -10.5);
    sculpture.scale.setScalar(0.88);
    scene.add(sculpture);

    const coreGeo = new THREE.OctahedronGeometry(2.0, 0);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: currentPrimary.clone(),
      emissive: currentPrimary.clone(),
      emissiveIntensity: 0.55,
      metalness: 0.25,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    sculpture.add(coreMesh);
    geometries.push(coreGeo);
    materials.push(coreMat);

    const shellGeo = new THREE.IcosahedronGeometry(3.4, 1);
    const shellWireGeo = new THREE.WireframeGeometry(shellGeo);
    const shellLineMat = new THREE.LineBasicMaterial({
      color: currentTertiary.clone(),
      transparent: true,
      opacity: 0.5,
    });
    const shellLines = new THREE.LineSegments(shellWireGeo, shellLineMat);
    sculpture.add(shellLines);
    geometries.push(shellGeo, shellWireGeo);
    materials.push(shellLineMat);

    const gimbalOuterGeo = new THREE.TorusGeometry(4.8, 0.11, 14, 72);
    const gimbalOuterMat = new THREE.MeshStandardMaterial({
      color: currentMetal.clone(),
      metalness: 0.88,
      roughness: 0.26,
      emissive: currentSecondary.clone(),
      emissiveIntensity: 0.18,
    });
    const gimbalOuter = new THREE.Mesh(gimbalOuterGeo, gimbalOuterMat);
    gimbalOuter.rotation.x = Math.PI * 0.34;
    sculpture.add(gimbalOuter);
    geometries.push(gimbalOuterGeo);
    materials.push(gimbalOuterMat);

    const gimbalInnerGeo = new THREE.TorusGeometry(3.95, 0.08, 12, 64);
    const gimbalInnerMat = new THREE.MeshStandardMaterial({
      color: currentSecondary.clone(),
      metalness: 0.72,
      roughness: 0.52,
      emissive: currentSecondary.clone(),
      emissiveIntensity: 0.32,
    });
    const gimbalInner = new THREE.Mesh(gimbalInnerGeo, gimbalInnerMat);
    gimbalInner.rotation.y = Math.PI * 0.28;
    gimbalInner.rotation.x = -Math.PI * 0.18;
    sculpture.add(gimbalInner);
    geometries.push(gimbalInnerGeo);
    materials.push(gimbalInnerMat);

    // 4 machined collar nodes mounted around the outer gimbal ring
    const collarGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.42, 8);
    const collarMat = new THREE.MeshStandardMaterial({
      color: currentPrimary.clone(),
      metalness: 0.85,
      roughness: 0.24,
      emissive: currentPrimary.clone(),
      emissiveIntensity: 0.4,
    });
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      const collar = new THREE.Mesh(collarGeo, collarMat);
      collar.position.set(Math.cos(angle) * 4.8, Math.sin(angle) * 4.8, 0);
      collar.rotation.z = angle + Math.PI / 2;
      gimbalOuter.add(collar);
    }
    geometries.push(collarGeo);
    materials.push(collarMat);

    // 2. Undulating 3D Perspective Wave Grid Terrain
    const terrainGeo = new THREE.PlaneGeometry(92, 68, 42, 30);
    terrainGeo.rotateX(-Math.PI / 2);
    const terrainPosAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
    const terrainBaseY = new Float32Array(terrainPosAttr.count);
    for (let i = 0; i < terrainPosAttr.count; i++) {
      terrainBaseY[i] = terrainPosAttr.getY(i);
    }

    const terrainMat = new THREE.MeshBasicMaterial({
      color: currentGrid.clone(),
      wireframe: true,
      transparent: true,
      opacity: 0.42,
    });
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    terrain.position.set(0, -6.2, -14);
    scene.add(terrain);
    geometries.push(terrainGeo);
    materials.push(terrainMat);

    // 3. Instanced Floating Octahedral Data Nodes (single draw call)
    const nodeCount = 72;
    const nodeGeo = new THREE.OctahedronGeometry(0.18, 0);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.7,
      roughness: 0.28,
      emissive: currentPrimary.clone(),
      emissiveIntensity: 0.35,
    });
    const instancedNodes = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    instancedNodes.frustumCulled = false;

    interface NodeSeed {
      radius: number;
      angle: number;
      height: number;
      speed: number;
      scale: number;
      rotSpeed: number;
      phase: number;
      tintSlot: 0 | 1 | 2;
    }

    const nodeSeeds: NodeSeed[] = [];
    const _seedColor = new THREE.Color();
    for (let i = 0; i < nodeCount; i++) {
      const spread = (i / nodeCount) * Math.PI * 2;
      const radius = 8 + ((i * 73) % 100) * 0.2;
      const height = (((i * 37) % 100) / 100 - 0.45) * 16;
      const speed = 0.05 + ((i * 19) % 100) * 0.0014;
      const scale = 0.55 + ((i * 53) % 100) * 0.011;
      const rotSpeed = 0.35 + ((i * 29) % 100) * 0.008;
      const phase = i * 0.618 * Math.PI * 2;
      const tintSlot = (i % 3) as 0 | 1 | 2;
      nodeSeeds.push({ radius, angle: spread, height, speed, scale, rotSpeed, phase, tintSlot });

      _seedColor.copy(
        tintSlot === 0
          ? currentPrimary
          : tintSlot === 1
            ? currentSecondary
            : currentTertiary,
      );
      instancedNodes.setColorAt(i, _seedColor);
    }
    if (instancedNodes.instanceColor) {
      instancedNodes.instanceColor.needsUpdate = true;
    }
    scene.add(instancedNodes);
    geometries.push(nodeGeo);
    materials.push(nodeMat);

    // 4. Soft Radial Starfield Particles
    const starCount = 260;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (((i * 97) % 1000) / 1000 - 0.5) * 76;
      starPositions[i * 3 + 1] = (((i * 151) % 1000) / 1000 - 0.35) * 34;
      starPositions[i * 3 + 2] = -(((i * 233) % 1000) / 1000) * 44 + 8;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starTexture = createSoftParticleTexture(
      renderer.capabilities.getMaxAnisotropy(),
    );
    const starMat = new THREE.PointsMaterial({
      size: 0.42,
      map: starTexture,
      color: currentMetal.clone(),
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);
    geometries.push(starGeo);
    materials.push(starMat);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Interaction state (refs/locals, never triggering React renders)
    let pointerX = 0;
    let pointerY = 0;
    let scrollProgress = 0;

    const handlePointerMove = (event: PointerEvent) => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      pointerX = (event.clientX / w - 0.5) * 2;
      pointerY = (event.clientY / h - 0.5) * 2;
    };

    const handleScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      scrollProgress = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
    };

    const handleResize = () => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    handleScroll();

    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    function updateScene(delta: number) {
      const palette = THEME_PALETTES[themeRef.current];
      const dampLambda = Math.min(delta * 4.5, 1);

      // Smoothly morph scene colors when the user switches themes
      _targetBg.setHex(palette.bg);
      _targetPrimary.setHex(palette.primary);
      _targetSecondary.setHex(palette.secondary);
      _targetTertiary.setHex(palette.tertiary);
      _targetGrid.setHex(palette.grid);
      _targetMetal.setHex(palette.metal);

      currentBg.lerp(_targetBg, dampLambda);
      currentPrimary.lerp(_targetPrimary, dampLambda);
      currentSecondary.lerp(_targetSecondary, dampLambda);
      currentTertiary.lerp(_targetTertiary, dampLambda);
      currentGrid.lerp(_targetGrid, dampLambda);
      currentMetal.lerp(_targetMetal, dampLambda);

      scene.background = currentBg;
      fog.color.copy(currentBg);
      fog.density = THREE.MathUtils.damp(
        fog.density,
        palette.fogDensity,
        3.5,
        delta,
      );

      const isLight = themeRef.current === 'system-light';
      hemiLight.intensity = THREE.MathUtils.damp(
        hemiLight.intensity,
        isLight ? 1.45 : 0.9,
        3.5,
        delta,
      );
      starMat.blending = isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
      starMat.opacity = isLight ? 0.45 : 0.68;
      terrainMat.opacity = isLight ? 0.34 : 0.42;

      coreMat.color.copy(currentPrimary);
      coreMat.emissive.copy(currentPrimary);
      shellLineMat.color.copy(currentTertiary);
      gimbalOuterMat.color.copy(currentMetal);
      gimbalOuterMat.emissive.copy(currentSecondary);
      gimbalInnerMat.color.copy(currentSecondary);
      gimbalInnerMat.emissive.copy(currentSecondary);
      collarMat.color.copy(currentPrimary);
      collarMat.emissive.copy(currentPrimary);
      terrainMat.color.copy(currentGrid);
      nodeMat.emissive.copy(currentPrimary);
      starMat.color.copy(currentMetal);
      rimLight.color.copy(currentPrimary);
      accentLight.color.copy(currentTertiary);

      if (!prefersReducedMotion) {
        elapsed += delta;
      }

      // Composite sculpture rotation & subtle scroll glide
      const targetSculptureX = THREE.MathUtils.lerp(6.4, -4.8, scrollProgress);
      const targetSculptureY = THREE.MathUtils.lerp(2.2, 0.8, scrollProgress) + Math.sin(elapsed * 0.7) * 0.35;
      sculpture.position.x = THREE.MathUtils.damp(sculpture.position.x, targetSculptureX, 2.2, delta);
      sculpture.position.y = THREE.MathUtils.damp(sculpture.position.y, targetSculptureY, 2.2, delta);

      coreMesh.rotation.y = elapsed * 0.36;
      coreMesh.rotation.x = elapsed * 0.22;
      shellLines.rotation.y = -elapsed * 0.16;
      shellLines.rotation.z = elapsed * 0.11;
      gimbalOuter.rotation.z = elapsed * 0.2;
      gimbalOuter.rotation.x = Math.PI * 0.34 + Math.sin(elapsed * 0.35) * 0.18;
      gimbalInner.rotation.y = -elapsed * 0.32;
      gimbalInner.rotation.z = Math.cos(elapsed * 0.28) * 0.24;

      // Wave displacement across terrain grid
      for (let i = 0; i < terrainPosAttr.count; i++) {
        const vx = terrainPosAttr.getX(i);
        const vz = terrainPosAttr.getZ(i);
        const wave =
          Math.sin(vx * 0.14 + elapsed * 0.85) * 0.75 +
          Math.cos(vz * 0.16 + elapsed * 0.65) * 0.62;
        terrainPosAttr.setY(i, terrainBaseY[i] + wave);
      }
      terrainPosAttr.needsUpdate = true;

      // Update floating instanced nodes
      for (let i = 0; i < nodeCount; i++) {
        const s = nodeSeeds[i];
        const angle = s.angle + elapsed * s.speed;
        _dummyPos.set(
          Math.cos(angle) * s.radius,
          s.height + Math.sin(elapsed * 0.6 + s.phase) * 0.9,
          Math.sin(angle) * s.radius * 0.55 - 8,
        );
        _dummyEuler.set(
          elapsed * s.rotSpeed + s.phase,
          elapsed * s.rotSpeed * 0.8,
          0,
        );
        _dummyQuat.setFromEuler(_dummyEuler);
        _dummyScale.setScalar(s.scale);
        _dummyMat4.compose(_dummyPos, _dummyQuat, _dummyScale);
        instancedNodes.setMatrixAt(i, _dummyMat4);
      }
      instancedNodes.instanceMatrix.needsUpdate = true;

      stars.rotation.y = elapsed * 0.015;

      // Smooth camera parallax + gentle scroll depth
      const targetCamX = pointerX * 1.65;
      const targetCamY = 3.4 - pointerY * 0.95 - scrollProgress * 1.6;
      const targetCamZ = 24 - scrollProgress * 3.8;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 2.8, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 2.8, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 2.5, delta);
      camera.lookAt(0, -0.2, -5);
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      updateScene(delta);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    // Initial render right away
    updateScene(0.016);
    renderer.render(scene, camera);
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      starTexture.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      data-testid="three-background"
      className="fixed inset-0 z-0 pointer-events-none"
    />
  );
}
