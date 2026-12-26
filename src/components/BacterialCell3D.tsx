import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { TARGET_SITES } from '../data/antibiotics';
import type { TargetSiteId } from '../types/microbiology';

interface BacterialCell3DProps {
  activeTarget: TargetSiteId;
  gramType?: 'gram_pos' | 'gram_neg';
  onGramTypeChange?: (gram: 'gram_pos' | 'gram_neg') => void;
  height?: number;
  compact?: boolean;
}

export function BacterialCell3D({
  activeTarget,
  gramType = 'gram_pos',
  onGramTypeChange,
  height = 380,
  compact = false,
}: BacterialCell3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [webglError, setWebglError] = useState(false);

  const activeTargetRef = useRef<TargetSiteId>(activeTarget);
  const gramTypeRef = useRef<'gram_pos' | 'gram_neg'>(gramType);
  const autoRotateRef = useRef<boolean>(autoRotate);
  const resetViewRef = useRef<(() => void) | null>(null);

  activeTargetRef.current = activeTarget;
  gramTypeRef.current = gramType;
  autoRotateRef.current = autoRotate;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 520;
    const h = height;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, h);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / h, 0.1, 100);
    camera.position.set(0, 0.6, 7.2);

    // Lighting — dark-field fluorescence rim + cool key light
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.75);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(5, 6, 6);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x22d3ee, 2.2, 20);
    rimLight.position.set(-5, -3, 4);
    scene.add(rimLight);

    const backLight = new THREE.PointLight(0xa78bfa, 1.4, 20);
    backLight.position.set(4, -4, -5);
    scene.add(backLight);

    // Root bacterial cell group
    const cellRoot = new THREE.Group();
    cellRoot.rotation.z = Math.PI * 0.44; // Slight dynamic diagonal tilt
    cellRoot.rotation.x = 0.24;
    scene.add(cellRoot);

    // 1. Outer LPS Membrane (visible primarily in Gram-Negative)
    const outerLpsGeo = new THREE.CapsuleGeometry(1.48, 2.55, 20, 36);
    const outerLpsMat = new THREE.MeshPhysicalMaterial({
      color: 0xfb7185,
      emissive: 0x881337,
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.22,
      roughness: 0.2,
      metalness: 0.05,
      transmission: 0.15,
      depthWrite: false,
    });
    const outerLpsMesh = new THREE.Mesh(outerLpsGeo, outerLpsMat);
    cellRoot.add(outerLpsMesh);

    // 2. Peptidoglycan Cell Wall + PBP Cross-Link Rings (Target: cell_wall)
    const cellWallGroup = new THREE.Group();
    const wallGeo = new THREE.CapsuleGeometry(1.32, 2.45, 20, 36);
    const wallMat = new THREE.MeshPhysicalMaterial({
      color: 0xa78bfa,
      emissive: 0x22d3ee,
      emissiveIntensity: 0.2,
      transparent: true,
      opacity: 0.24,
      roughness: 0.3,
      metalness: 0.1,
      wireframe: false,
      depthWrite: false,
    });
    const wallMesh = new THREE.Mesh(wallGeo, wallMat);
    cellWallGroup.add(wallMesh);

    const pbpRingMats: THREE.MeshStandardMaterial[] = [];
    for (const yPos of [-1.05, -0.35, 0.35, 1.05]) {
      const ringGeo = new THREE.TorusGeometry(1.33, 0.032, 10, 48);
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x22d3ee,
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0.55,
      });
      pbpRingMats.push(ringMat);
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = yPos;
      cellWallGroup.add(ring);
    }
    cellRoot.add(cellWallGroup);

    // 3. Inner Cytoplasmic Membrane (Target: membrane)
    const membraneGeo = new THREE.CapsuleGeometry(1.12, 2.25, 16, 32);
    const membraneMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0xf97316,
      emissiveIntensity: 0.08,
      transparent: true,
      opacity: 0.16,
      roughness: 0.4,
      depthWrite: false,
    });
    const membraneMesh = new THREE.Mesh(membraneGeo, membraneMat);
    cellRoot.add(membraneMesh);

    // 4. Bacterial Nucleoid DNA / Gyrase Supercoil (Target: dna_nucleic)
    const dnaGeo = new THREE.TorusKnotGeometry(0.54, 0.085, 140, 16, 2, 5);
    const dnaMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.4,
      roughness: 0.25,
      metalness: 0.25,
    });
    const dnaMesh = new THREE.Mesh(dnaGeo, dnaMat);
    dnaMesh.scale.set(0.85, 1.35, 0.85);
    cellRoot.add(dnaMesh);

    // 5. Ribosomes: paired 30S (smaller) and 50S (larger) subunits
    const riboPositions: Array<[number, number, number]> = [
      [0.62, 1.15, 0.28],
      [-0.58, 0.88, -0.35],
      [0.68, -0.25, -0.36],
      [-0.64, -0.78, 0.34],
      [0.42, -1.28, 0.25],
      [-0.45, 1.35, 0.22],
    ];

    const mat30s = new THREE.MeshStandardMaterial({
      color: 0xa78bfa,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.35,
      roughness: 0.25,
      metalness: 0.2,
    });

    const mat50s = new THREE.MeshStandardMaterial({
      color: 0xfb7185,
      emissive: 0xe11d48,
      emissiveIntensity: 0.35,
      roughness: 0.25,
      metalness: 0.2,
    });

    const geo30s = new THREE.SphereGeometry(0.11, 18, 18);
    const geo50s = new THREE.SphereGeometry(0.16, 18, 18);
    const ribo30Meshes: THREE.Mesh[] = [];
    const ribo50Meshes: THREE.Mesh[] = [];

    for (const [rx, ry, rz] of riboPositions) {
      const m50 = new THREE.Mesh(geo50s, mat50s);
      m50.position.set(rx, ry, rz);
      cellRoot.add(m50);
      ribo50Meshes.push(m50);

      const m30 = new THREE.Mesh(geo30s, mat30s);
      m30.position.set(rx + 0.14, ry + 0.11, rz + 0.06);
      cellRoot.add(m30);
      ribo30Meshes.push(m30);
    }

    // 6. Folate Pathway Metabolic Rings (Target: folate)
    const folateGroup = new THREE.Group();
    const folateMat = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 0.35,
      roughness: 0.25,
      metalness: 0.3,
    });
    const folateGeo = new THREE.TorusGeometry(0.16, 0.035, 12, 28);
    const folateOffsets: Array<[number, number, number, number]> = [
      [-0.55, 0.15, 0.52, 0.4],
      [-0.36, 0.02, 0.58, -0.5],
      [0.52, 0.52, 0.46, 0.7],
    ];
    for (const [fx, fy, fz, rot] of folateOffsets) {
      const ring = new THREE.Mesh(folateGeo, folateMat);
      ring.position.set(fx, fy, fz);
      ring.rotation.set(rot, rot * 0.7, 0);
      folateGroup.add(ring);
    }
    cellRoot.add(folateGroup);

    // Subtle trailing bacterial flagellum (pure visual identity)
    const flagCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -2.55, 0),
      new THREE.Vector3(0.35, -3.1, 0.15),
      new THREE.Vector3(-0.35, -3.65, -0.15),
      new THREE.Vector3(0.25, -4.15, 0.1),
    ]);
    const flagGeo = new THREE.TubeGeometry(flagCurve, 32, 0.028, 8, false);
    const flagMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      emissive: 0x22d3ee,
      emissiveIntensity: 0.15,
      transparent: true,
      opacity: 0.55,
    });
    const flagMesh = new THREE.Mesh(flagGeo, flagMat);
    cellRoot.add(flagMesh);

    // Interactive pointer orbit & wheel zoom
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = 0.2;
    let targetRotX = 0.22;
    let currentRotY = 0.2;
    let currentRotX = 0.22;
    let targetZ = 7.2;

    const canvas = renderer.domElement;
    canvas.style.cursor = 'grab';

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      canvas.style.cursor = 'grabbing';
      canvas.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      targetRotY += dx * 0.0085;
      targetRotX = Math.max(-1.1, Math.min(1.1, targetRotX + dy * 0.0085));
    };

    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      canvas.style.cursor = 'grab';
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetZ = Math.max(4.8, Math.min(10.5, targetZ + e.deltaY * 0.004));
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    resetViewRef.current = () => {
      targetRotY = 0.2;
      targetRotX = 0.22;
      targetZ = 7.2;
    };

    const resizeObserver = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width <= 0) return;
      camera.aspect = rect.width / h;
      camera.updateProjectionMatrix();
      renderer.setSize(rect.width, h);
    });
    resizeObserver.observe(container);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const pulse = prefersReducedMotion ? 0.5 : (Math.sin(t * 3.2) + 1) * 0.5;

      if (!isDragging && autoRotateRef.current && !prefersReducedMotion) {
        targetRotY += 0.0045;
      }

      currentRotY += (targetRotY - currentRotY) * 0.1;
      currentRotX += (targetRotX - currentRotX) * 0.1;
      cellRoot.rotation.y = currentRotY;
      cellRoot.rotation.x = currentRotX;
      camera.position.z += (targetZ - camera.position.z) * 0.1;

      // Gram+ vs Gram- envelope styling
      const isGramNeg = gramTypeRef.current === 'gram_neg';
      outerLpsMesh.visible = isGramNeg;
      wallMat.color.setHex(isGramNeg ? 0xfb7185 : 0xa78bfa);

      // Highlight active antibiotic target site in 3D space
      const target = activeTargetRef.current;

      // Cell Wall
      const wallActive = target === 'cell_wall';
      wallMat.opacity = wallActive ? 0.28 + pulse * 0.14 : isGramNeg ? 0.14 : 0.22;
      wallMat.emissive.setHex(wallActive ? 0x22d3ee : isGramNeg ? 0x9f1239 : 0x5b21b6);
      wallMat.emissiveIntensity = wallActive ? 0.55 + pulse * 0.7 : 0.15;
      for (const rMat of pbpRingMats) {
        rMat.emissiveIntensity = wallActive ? 0.9 + pulse * 1.2 : 0.15;
        rMat.opacity = wallActive ? 0.95 : 0.22;
      }

      // Inner Membrane
      const memActive = target === 'membrane';
      membraneMat.opacity = memActive ? 0.36 + pulse * 0.18 : 0.12;
      membraneMat.emissiveIntensity = memActive ? 0.8 + pulse * 1.1 : 0.05;

      // DNA / Gyrase
      const dnaActive = target === 'dna_nucleic';
      dnaMat.emissiveIntensity = dnaActive ? 0.85 + pulse * 1.2 : 0.22;
      const dnaScale = dnaActive ? 1 + pulse * 0.06 : 1;
      dnaMesh.scale.set(0.85 * dnaScale, 1.35 * dnaScale, 0.85 * dnaScale);
      if (!prefersReducedMotion) {
        dnaMesh.rotation.y = t * (dnaActive ? 0.7 : 0.2);
      }

      // 30S Ribosomes
      const r30Active = target === 'ribosome_30s';
      mat30s.emissiveIntensity = r30Active ? 0.95 + pulse * 1.4 : 0.18;
      const s30 = r30Active ? 1.18 + pulse * 0.2 : 0.95;
      for (const m of ribo30Meshes) m.scale.setScalar(s30);

      // 50S Ribosomes
      const r50Active = target === 'ribosome_50s';
      mat50s.emissiveIntensity = r50Active ? 0.95 + pulse * 1.4 : 0.18;
      const s50 = r50Active ? 1.16 + pulse * 0.18 : 0.95;
      for (const m of ribo50Meshes) m.scale.setScalar(s50);

      // Folate Pathway
      const folateActive = target === 'folate';
      folateMat.emissiveIntensity = folateActive ? 0.95 + pulse * 1.35 : 0.18;
      const fScale = folateActive ? 1.18 + pulse * 0.16 : 0.92;
      folateGroup.scale.setScalar(fScale);
      if (!prefersReducedMotion) {
        folateGroup.rotation.z = t * (folateActive ? 0.9 : 0.25);
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      outerLpsGeo.dispose();
      outerLpsMat.dispose();
      wallGeo.dispose();
      wallMat.dispose();
      pbpRingMats.forEach((m) => m.dispose());
      membraneGeo.dispose();
      membraneMat.dispose();
      dnaGeo.dispose();
      dnaMat.dispose();
      geo30s.dispose();
      geo50s.dispose();
      mat30s.dispose();
      mat50s.dispose();
      folateGeo.dispose();
      folateMat.dispose();
      flagGeo.dispose();
      flagMat.dispose();
      renderer.dispose();
    };
  }, [height]);

  const targetMeta = TARGET_SITES[activeTarget];

  if (webglError) {
    return (
      <div
        className="flex flex-col items-center justify-center rounded-xl border p-8 text-center"
        style={{
          height,
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--line)',
        }}
      >
        <p className="text-sm font-medium" style={{ color: 'var(--ink)' }}>
          WebGL 3D view is unavailable in this browser context.
        </p>
        <p className="mt-1 text-xs" style={{ color: 'var(--ink-2)' }}>
          Switch to 2D schematic mode above to inspect the {targetMeta.label}.
        </p>
      </div>
    );
  }

  return (
    <div
      className="relative overflow-hidden rounded-xl border bx-grid-bg"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--line)',
      }}
    >
      {/* Top Floating Instrument Bar */}
      <div className="absolute left-3 right-3 top-3 z-10 flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-md"
          style={{
            backgroundColor: 'rgba(8, 11, 17, 0.82)',
            borderColor: 'var(--line-strong)',
            color: 'var(--ink)',
          }}
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: targetMeta.color }}
          />
          <span>{targetMeta.shortLabel}</span>
        </div>

        <div className="flex items-center gap-1.5">
          {onGramTypeChange && (
            <div
              className="inline-flex rounded-full border p-0.5 text-[11px] backdrop-blur-md"
              style={{
                backgroundColor: 'rgba(8, 11, 17, 0.82)',
                borderColor: 'var(--line-strong)',
              }}
            >
              <button
                type="button"
                onClick={() => onGramTypeChange('gram_pos')}
                className="cursor-pointer rounded-full px-2.5 py-0.5 font-medium"
                style={{
                  backgroundColor: gramType === 'gram_pos' ? 'var(--gram-pos-soft)' : 'transparent',
                  color: gramType === 'gram_pos' ? 'var(--gram-pos)' : 'var(--ink-3)',
                }}
              >
                Gram+
              </button>
              <button
                type="button"
                onClick={() => onGramTypeChange('gram_neg')}
                className="cursor-pointer rounded-full px-2.5 py-0.5 font-medium"
                style={{
                  backgroundColor: gramType === 'gram_neg' ? 'var(--gram-neg-soft)' : 'transparent',
                  color: gramType === 'gram_neg' ? 'var(--gram-neg)' : 'var(--ink-3)',
                }}
              >
                Gram−
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className="cursor-pointer rounded-full border p-1.5 backdrop-blur-md"
            style={{
              backgroundColor: 'rgba(8, 11, 17, 0.82)',
              borderColor: 'var(--line-strong)',
              color: 'var(--ink-2)',
            }}
            aria-label={autoRotate ? 'Pause 3D rotation' : 'Resume 3D rotation'}
            title={autoRotate ? 'Pause rotation' : 'Resume rotation'}
          >
            {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => resetViewRef.current?.()}
            className="cursor-pointer rounded-full border p-1.5 backdrop-blur-md"
            style={{
              backgroundColor: 'rgba(8, 11, 17, 0.82)',
              borderColor: 'var(--line-strong)',
              color: 'var(--ink-2)',
            }}
            aria-label="Reset 3D camera"
            title="Reset camera"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Three.js WebGL Canvas Mount */}
      <div ref={mountRef} style={{ height, width: '100%' }} />

      {/* Bottom Interactive Hint */}
      {!compact && (
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 text-xs"
          style={{
            borderColor: 'var(--line)',
            backgroundColor: 'rgba(8, 11, 17, 0.65)',
            color: 'var(--ink-2)',
          }}
        >
          <span>
            <strong style={{ color: targetMeta.color }}>{targetMeta.label}:</strong>{' '}
            {targetMeta.description}
          </span>
          <span className="font-mono text-[11px]" style={{ color: 'var(--ink-3)' }}>
            Drag to orbit / scroll to zoom
          </span>
        </div>
      )}
    </div>
  );
}
