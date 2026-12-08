import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createLuxuryPlaceholderDataUrl } from './photoStorage';

function createHeartShape(scale = 1) {
  const s = new THREE.Shape();
  s.moveTo(0, 0.25 * scale);
  s.bezierCurveTo(0, 0.3 * scale, -0.12 * scale, 0.7 * scale, -0.55 * scale, 0.7 * scale);
  s.bezierCurveTo(-1.05 * scale, 0.7 * scale, -1.05 * scale, 0.1 * scale, -1.05 * scale, 0.1 * scale);
  s.bezierCurveTo(-1.05 * scale, -0.28 * scale, -0.68 * scale, -0.65 * scale, 0, -1.02 * scale);
  s.bezierCurveTo(0.68 * scale, -0.65 * scale, 1.05 * scale, -0.28 * scale, 1.05 * scale, 0.1 * scale);
  s.bezierCurveTo(1.05 * scale, 0.1 * scale, 1.05 * scale, 0.7 * scale, 0.55 * scale, 0.7 * scale);
  s.bezierCurveTo(0.12 * scale, 0.7 * scale, 0, 0.3 * scale, 0, 0.25 * scale);
  return s;
}

function buildStylizedCharacter(variant = 'boy') {
  const root = new THREE.Group();
  const isGirl = variant === 'girl';

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf7d5ba, roughness: 0.55 });
  const outfitMat = new THREE.MeshStandardMaterial({
    color: isGirl ? 0x581c87 : 0x064e3b,
    emissive: isGirl ? 0x3b0764 : 0x022c22,
    emissiveIntensity: 0.35,
    roughness: 0.42,
    metalness: 0.15,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xd97706,
    emissiveIntensity: 0.35,
    metalness: 0.75,
    roughness: 0.25,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: isGirl ? 0x1c1427 : 0x111827,
    roughness: 0.65,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.6,
  });

  // Legs (pivoted at hip y = 0.85)
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.14, 0.85, 0);
  const leftThigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.32, 6, 10), isGirl ? skinMat : pantsMat);
  leftThigh.position.y = -0.22;
  leftLegPivot.add(leftThigh);

  const leftShinPivot = new THREE.Group();
  leftShinPivot.position.set(0, -0.44, 0);
  const leftShin = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.3, 6, 10), isGirl ? skinMat : pantsMat);
  leftShin.position.y = -0.18;
  const leftShoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.24), trimMat);
  leftShoe.position.set(0, -0.37, 0.04);
  leftShinPivot.add(leftShin, leftShoe);
  leftLegPivot.add(leftShinPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.14, 0.85, 0);
  const rightThigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.32, 6, 10), isGirl ? skinMat : pantsMat);
  rightThigh.position.y = -0.22;
  rightLegPivot.add(rightThigh);

  const rightShinPivot = new THREE.Group();
  rightShinPivot.position.set(0, -0.44, 0);
  const rightShin = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.3, 6, 10), isGirl ? skinMat : pantsMat);
  rightShin.position.y = -0.18;
  const rightShoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.24), trimMat);
  rightShoe.position.set(0, -0.37, 0.04);
  rightShinPivot.add(rightShin, rightShoe);
  rightLegPivot.add(rightShinPivot);

  root.add(leftLegPivot, rightLegPivot);

  // Upper body group (pivots at hips for leaning/kneeling)
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.85, 0);
  root.add(bodyPivot);

  // Torso / Dress
  if (isGirl) {
    const bodice = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.45, 16), outfitMat);
    bodice.position.y = 0.26;
    const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.56, 20, 1, true), outfitMat);
    skirt.material = outfitMat.clone();
    skirt.material.side = THREE.DoubleSide;
    skirt.position.y = -0.02;
    const sash = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.025, 8, 24), trimMat);
    sash.rotation.x = Math.PI / 2;
    sash.position.y = 0.08;
    bodyPivot.add(bodice, skirt, sash);
  } else {
    const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.21, 0.62, 16), outfitMat);
    jacket.position.y = 0.32;
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 0.38), trimMat);
    lapel.position.set(0, 0.36, 0.04);
    bodyPivot.add(jacket, lapel);
  }

  // Arms
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.27, 0.52, 0);
  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.38, 6, 10), outfitMat);
  leftArm.position.y = -0.22;
  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), skinMat);
  leftHand.position.y = -0.45;
  leftArmPivot.add(leftArm, leftHand);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.27, 0.52, 0);
  const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.38, 6, 10), outfitMat);
  rightArm.position.y = -0.22;
  const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), skinMat);
  rightHand.position.y = -0.45;
  rightArmPivot.add(rightArm, rightHand);

  bodyPivot.add(leftArmPivot, rightArmPivot);

  // Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.82, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 18, 18), skinMat);
  headGroup.add(head);

  // Cute glowing eyes
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), eyeMat);
  eyeL.position.set(-0.075, 0.02, 0.205);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), eyeMat);
  eyeR.position.set(0.075, 0.02, 0.205);
  headGroup.add(eyeL, eyeR);

  // Hair
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.245, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairCap.rotation.x = -0.22;
  headGroup.add(hairCap);

  if (isGirl) {
    const longHair = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.26, 0.42, 14), hairMat);
    longHair.position.set(0, -0.14, -0.07);
    const tiara = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.018, 8, 20, Math.PI), trimMat);
    tiara.position.set(0, 0.2, 0.08);
    tiara.rotation.x = -0.25;
    headGroup.add(longHair, tiara);
  }

  bodyPivot.add(headGroup);

  // Girl's proposal glowing heart-orb (hidden until kneeling)
  let proposalHeart = null;
  if (isGirl) {
    const hGeom = new THREE.ExtrudeGeometry(createHeartShape(0.16), {
      depth: 0.06,
      bevelEnabled: true,
      bevelSize: 0.02,
      bevelThickness: 0.02,
    });
    hGeom.center();
    const hMat = new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0x34d399,
      emissiveIntensity: 2.2,
      roughness: 0.2,
    });
    proposalHeart = new THREE.Mesh(hGeom, hMat);
    proposalHeart.position.set(0, -0.46, 0.12);
    proposalHeart.visible = false;
    rightArmPivot.add(proposalHeart);
  }

  // Soft foot aura ring
  const auraRing = new THREE.Mesh(
    new THREE.RingGeometry(0.28, 0.36, 28),
    new THREE.MeshBasicMaterial({
      color: isGirl ? 0xc084fc : 0x34d399,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.5,
    })
  );
  auraRing.rotation.x = -Math.PI / 2;
  auraRing.position.y = 0.02;
  root.add(auraRing);

  return {
    root,
    bodyPivot,
    leftLegPivot,
    leftShinPivot,
    rightLegPivot,
    rightShinPivot,
    leftArmPivot,
    rightArmPivot,
    headGroup,
    proposalHeart,
  };
}

function createButterfly3D(colorHex) {
  const group = new THREE.Group();
  const wingMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.65,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.88,
  });
  const wingGeom = new THREE.CircleGeometry(0.14, 12);
  wingGeom.scale(0.85, 1.25, 1);

  const leftWing = new THREE.Mesh(wingGeom, wingMat);
  leftWing.position.x = -0.1;
  const rightWing = new THREE.Mesh(wingGeom, wingMat);
  rightWing.position.x = 0.1;

  group.add(leftWing, rightWing);
  return { group, leftWing, rightWing };
}

function loadTextureSafe(url, fallbackMeta) {
  const loader = new THREE.TextureLoader();
  const fallbackUrl = createLuxuryPlaceholderDataUrl(fallbackMeta);
  const source = url || fallbackUrl;
  const tex = loader.load(
    source,
    undefined,
    undefined,
    () => {
      if (url) {
        const img = new Image();
        img.onload = () => {
          tex.image = img;
          tex.needsUpdate = true;
        };
        img.src = fallbackUrl;
      }
    }
  );
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function MemoryWorldScene({
  memories,
  finalMemory,
  mode, // 'gallery' | 'final'
  focusedMemoryIndex,
  onSelectMemory,
  onSelectCenterpiece,
  onProposalReady,
}) {
  const mountRef = useRef(null);
  const modeRef = useRef(mode);
  const focusedRef = useRef(focusedMemoryIndex);
  const onSelectRef = useRef(onSelectMemory);
  const onSelectCenterRef = useRef(onSelectCenterpiece);
  const onProposalReadyRef = useRef(onProposalReady);

  modeRef.current = mode;
  focusedRef.current = focusedMemoryIndex;
  onSelectRef.current = onSelectMemory;
  onSelectCenterRef.current = onSelectCenterpiece;
  onProposalReadyRef.current = onProposalReady;

  const sceneRefs = useRef({
    frameMeshes: [],
    centerArtMesh: null,
    textures: [],
    proposalTriggered: false,
    finalPhaseTime: 0,
  });

  // Update frame textures dynamically when memories or finalMemory change
  useEffect(() => {
    const { frameMeshes, centerArtMesh, textures } = sceneRefs.current;
    if (frameMeshes.length > 0) {
      memories.forEach((mem, idx) => {
        const target = frameMeshes[idx];
        if (!target) return;
        const newTex = loadTextureSafe(mem.imageUrl, {
          title: mem.title,
          dateLabel: mem.dateLabel || `Chapter ${idx + 1}`,
          accent: mem.accent || 'emerald',
          isCenterpiece: false,
        });
        target.artMesh.material.map = newTex;
        target.artMesh.material.needsUpdate = true;
        textures.push(newTex);
      });
    }
    if (centerArtMesh) {
      const centerTex = loadTextureSafe(finalMemory.imageUrl, {
        title: finalMemory.title || 'Our Favorite Memory',
        dateLabel: 'Our Biggest Memory',
        accent: 'gold',
        isCenterpiece: true,
      });
      centerArtMesh.material.map = centerTex;
      centerArtMesh.material.needsUpdate = true;
      textures.push(centerTex);
    }
  }, [memories, finalMemory]);

  // Reset final proposal timer when switching into final mode
  useEffect(() => {
    if (mode === 'final') {
      sceneRefs.current.finalPhaseTime = 0;
      sceneRefs.current.proposalTriggered = false;
    }
  }, [mode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x05030c);
    scene.fog = new THREE.FogExp2(0x070412, 0.032);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 120);
    camera.position.set(0, 4.2, 13.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Museum Lighting (Emerald, Royal Violet, Soft Gold)
    const hemi = new THREE.HemisphereLight(0xa7f3d0, 0x2e1065, 0.85);
    scene.add(hemi);

    const emeraldSpot = new THREE.PointLight(0x10b981, 18, 28);
    emeraldSpot.position.set(-7, 6.5, 2);
    scene.add(emeraldSpot);

    const violetSpot = new THREE.PointLight(0x9333ea, 18, 28);
    violetSpot.position.set(7, 6.5, 2);
    scene.add(violetSpot);

    const centerGoldLight = new THREE.PointLight(0xfde68a, 24, 24);
    centerGoldLight.position.set(0, 5.5, -8.5);
    scene.add(centerGoldLight);

    const frontWarmLight = new THREE.DirectionalLight(0xfef3c7, 0.9);
    frontWarmLight.position.set(0, 9, 10);
    scene.add(frontWarmLight);

    // Reflective Luxury Floor
    const floorGeom = new THREE.CircleGeometry(28, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x070812,
      roughness: 0.2,
      metalness: 0.65,
    });
    const floor = new THREE.Mesh(floorGeom, floorMat);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Glowing inlaid golden & emerald floor rings
    [4.5, 9.0, 13.5].forEach((r, i) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(r - 0.04, r + 0.04, 72),
        new THREE.MeshBasicMaterial({
          color: i === 1 ? 0x34d399 : 0xf5d061,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.28,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.01;
      scene.add(ring);
    });

    // Luminous Aisle Carpet leading to Central Photo
    const aisle = new THREE.Mesh(
      new THREE.PlaneGeometry(2.8, 20),
      new THREE.MeshStandardMaterial({
        color: 0x1e0b36,
        emissive: 0x064e3b,
        emissiveIntensity: 0.35,
        roughness: 0.4,
      })
    );
    aisle.rotation.x = -Math.PI / 2;
    aisle.position.set(0, 0.015, 0);
    scene.add(aisle);

    // Glowing Colonnade Pillars around the Memory Museum
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x121024,
      roughness: 0.35,
      metalness: 0.5,
    });
    const stripMatEmerald = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    const stripMatViolet = new THREE.MeshBasicMaterial({ color: 0xc084fc });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf5d061,
      metalness: 0.85,
      roughness: 0.22,
    });

    for (let i = 0; i < 10; i++) {
      const angle = (i / 9) * Math.PI * 1.25 - Math.PI * 0.625;
      const px = Math.sin(angle) * 14.5;
      const pz = -Math.cos(angle) * 12.5 - 1.0;

      const pillar = new THREE.Group();
      pillar.position.set(px, 0, pz);

      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 7.6, 12), pillarMat);
      shaft.position.y = 3.8;
      const strip = new THREE.Mesh(
        new THREE.CylinderGeometry(0.305, 0.305, 6.2, 12, 1, true, 0, 0.5),
        i % 2 === 0 ? stripMatEmerald : stripMatViolet
      );
      strip.position.y = 3.8;
      strip.rotation.y = Math.atan2(-px, -pz);

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.32, 0.3, 12), goldMat);
      cap.position.y = 7.6;

      pillar.add(shaft, strip, cap);
      scene.add(pillar);
    }

    // Build Gallery Photo Frames (>= 6 frames arranged cleanly in a grand museum arc)
    const frameMeshes = [];
    const totalMem = Math.max(memories.length, 6);
    const createdTextures = [];

    for (let idx = 0; idx < totalMem; idx++) {
      const mem = memories[idx] || {
        id: `memory-${idx + 1}`,
        title: `Memory ${idx + 1}`,
        dateLabel: `Chapter ${idx + 1}`,
        accent: idx % 2 === 0 ? 'emerald' : 'violet',
        imageUrl: null,
      };

      // Place frames in two balanced curving gallery wings (skip center axis for the Final Frame!)
      const side = idx % 2 === 0 ? -1 : 1;
      const tier = Math.floor(idx / 2);
      const tNorm = totalMem <= 2 ? 0.5 : tier / Math.max(1, Math.ceil(totalMem / 2) - 1);

      const x = side * (4.4 + Math.sin(tNorm * Math.PI * 0.75) * 3.4);
      const z = 4.6 - tNorm * 10.6;
      const baseY = 2.45;

      const frameGroup = new THREE.Group();
      frameGroup.position.set(x, baseY, z);
      frameGroup.lookAt(0, baseY, z + 3.2);

      // Ornate Golden Outer Frame
      const outerFrame = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.95, 0.16), goldMat);
      frameGroup.add(outerFrame);

      // Glowing Emerald/Violet Halo Backing
      const auraColor = mem.accent === 'violet' ? 0xa855f7 : mem.accent === 'gold' ? 0xfbbf24 : 0x10b981;
      const halo = new THREE.Mesh(
        new THREE.BoxGeometry(2.48, 3.08, 0.08),
        new THREE.MeshBasicMaterial({ color: auraColor, transparent: true, opacity: 0.45 })
      );
      halo.position.z = -0.06;
      frameGroup.add(halo);

      // Photo Canvas
      const tex = loadTextureSafe(mem.imageUrl, {
        title: mem.title,
        dateLabel: mem.dateLabel || `Chapter ${idx + 1}`,
        accent: mem.accent || 'emerald',
        isCenterpiece: false,
      });
      createdTextures.push(tex);

      const artMat = new THREE.MeshBasicMaterial({ map: tex });
      const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.04, 2.64), artMat);
      artMesh.position.z = 0.09;
      artMesh.userData = { memoryIndex: idx };
      frameGroup.add(artMesh);

      scene.add(frameGroup);
      frameMeshes.push({ group: frameGroup, artMesh, halo, baseY, index: idx });
    }

    // Grand Central Final Photo Frame (Our Biggest Memory)
    const centerGroup = new THREE.Group();
    centerGroup.position.set(0, 3.15, -11.4);

    const centerOuter = new THREE.Mesh(new THREE.BoxGeometry(4.45, 3.45, 0.24), goldMat);
    const centerHalo = new THREE.Mesh(
      new THREE.BoxGeometry(4.75, 3.75, 0.12),
      new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.38 })
    );
    centerHalo.position.z = -0.09;

    const centerTex = loadTextureSafe(finalMemory.imageUrl, {
      title: finalMemory.title || 'Our Favorite Memory',
      dateLabel: 'Our Biggest Memory',
      accent: 'gold',
      isCenterpiece: true,
    });
    createdTextures.push(centerTex);

    const centerArtMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(4.05, 3.05),
      new THREE.MeshBasicMaterial({ map: centerTex })
    );
    centerArtMesh.position.z = 0.13;
    centerArtMesh.userData = { isCenterpiece: true };

    // Pedestal under central frame
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 2.6, 0.35, 32),
      new THREE.MeshStandardMaterial({ color: 0x160c28, metalness: 0.6, roughness: 0.25 })
    );
    pedestal.position.set(0, -2.98, 1.4);

    // Floating heart crest above central frame
    const crestGeom = new THREE.ExtrudeGeometry(createHeartShape(0.45), {
      depth: 0.12,
      bevelEnabled: true,
      bevelSize: 0.04,
      bevelThickness: 0.04,
    });
    crestGeom.center();
    const crestHeart = new THREE.Mesh(
      crestGeom,
      new THREE.MeshStandardMaterial({
        color: 0xfde68a,
        emissive: 0x10b981,
        emissiveIntensity: 1.1,
        metalness: 0.5,
      })
    );
    crestHeart.position.set(0, 2.35, 0.15);

    centerGroup.add(centerOuter, centerHalo, centerArtMesh, pedestal, crestHeart);
    scene.add(centerGroup);

    sceneRefs.current.frameMeshes = frameMeshes;
    sceneRefs.current.centerArtMesh = centerArtMesh;
    sceneRefs.current.textures = createdTextures;

    // Boy & Girl 3D Characters
    const boy = buildStylizedCharacter('boy');
    const girl = buildStylizedCharacter('girl');
    boy.root.position.set(-0.55, 0, 10.5);
    girl.root.position.set(0.65, 0, 11.4);
    boy.root.rotation.y = Math.PI;
    girl.root.rotation.y = Math.PI;
    scene.add(boy.root, girl.root);

    // Flying Butterflies, Floating Hearts, Balloons & Rose Petals
    const butterflies = [];
    const bfColors = [0x34d399, 0xc084fc, 0xfde68a, 0x6ee7b7, 0xd8b4fe];
    for (let i = 0; i < 16; i++) {
      const bf = createButterfly3D(bfColors[i % bfColors.length]);
      bf.group.position.set(
        (Math.random() - 0.5) * 14,
        1.5 + Math.random() * 4.5,
        (Math.random() - 0.5) * 18
      );
      scene.add(bf.group);
      butterflies.push({
        ...bf,
        basePos: bf.group.position.clone(),
        speed: 0.8 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Floating 3D Balloons near entrance / side wings
    const balloons3D = [];
    const balloonColors = [0x10b981, 0x9333ea, 0xf59e0b, 0x34d399, 0xa855f7];
    for (let i = 0; i < 10; i++) {
      const bMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 16, 16),
        new THREE.MeshStandardMaterial({
          color: balloonColors[i % balloonColors.length],
          emissive: balloonColors[i % balloonColors.length],
          emissiveIntensity: 0.3,
          roughness: 0.2,
          metalness: 0.3,
        })
      );
      bMesh.scale.y = 1.25;
      bMesh.position.set(
        (i % 2 === 0 ? -1 : 1) * (2.5 + Math.random() * 6),
        2.5 + Math.random() * 4.2,
        6 - Math.random() * 16
      );
      scene.add(bMesh);
      balloons3D.push({ mesh: bMesh, baseY: bMesh.position.y, phase: i * 0.9 });
    }

    // Floating Rose Petals & Glowing Hearts (especially lush in the Final Room)
    const floatingHearts3D = [];
    const miniHeartGeom = new THREE.ExtrudeGeometry(createHeartShape(0.14), {
      depth: 0.04,
      bevelEnabled: false,
    });
    miniHeartGeom.center();
    for (let i = 0; i < 26; i++) {
      const hMesh = new THREE.Mesh(
        miniHeartGeom,
        new THREE.MeshBasicMaterial({
          color: i % 3 === 0 ? 0xfde68a : i % 2 === 0 ? 0x34d399 : 0xc084fc,
          transparent: true,
          opacity: 0.8,
        })
      );
      hMesh.position.set(
        (Math.random() - 0.5) * 12,
        0.8 + Math.random() * 5,
        (Math.random() - 0.5) * 20
      );
      scene.add(hMesh);
      floatingHearts3D.push({ mesh: hMesh, phase: Math.random() * Math.PI * 2, radius: 1.4 + Math.random() * 1.4 });
    }

    // Rose Petals for Final Room
    const petalCount = 120;
    const petalGeom = new THREE.PlaneGeometry(0.12, 0.16);
    const petalMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.78,
    });
    const petals = [];
    for (let i = 0; i < petalCount; i++) {
      const p = new THREE.Mesh(petalGeom, petalMat);
      p.position.set((Math.random() - 0.5) * 14, 1 + Math.random() * 7, -14 + Math.random() * 14);
      p.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      scene.add(p);
      petals.push({ mesh: p, speed: 0.5 + Math.random() * 0.8, sway: Math.random() * Math.PI * 2 });
    }

    // Starfield Dome Particles
    const starCount = 450;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 22 + Math.random() * 18;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.55;
      starPositions[i * 3] = r * Math.cos(theta) * Math.sin(phi);
      starPositions[i * 3 + 1] = 1 + r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(theta) * Math.sin(phi) - 2;
    }
    const starGeom = new THREE.BufferGeometry();
    starGeom.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xfef3c7,
      size: 0.12,
      transparent: true,
      opacity: 0.75,
    });
    scene.add(new THREE.Points(starGeom, starMat));

    // Raycaster & Camera Drag Look
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let isDragging = false;
    let dragDist = 0;
    let prevX = 0;
    let prevY = 0;
    let yawOffset = 0;
    let pitchOffset = 0;

    const onPointerDown = (e) => {
      isDragging = true;
      dragDist = 0;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging && focusedRef.current === null && modeRef.current === 'gallery') {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        dragDist += Math.hypot(dx, dy);
        yawOffset = THREE.MathUtils.clamp(yawOffset - dx * 0.004, -0.55, 0.55);
        pitchOffset = THREE.MathUtils.clamp(pitchOffset - dy * 0.0025, -0.2, 0.25);
        prevX = e.clientX;
        prevY = e.clientY;
      }
    };

    const onPointerUp = (e) => {
      if (dragDist < 8) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const clickable = [...frameMeshes.map((f) => f.artMesh), centerArtMesh];
        const hits = raycaster.intersectObjects(clickable);
        if (hits.length > 0 && modeRef.current === 'gallery') {
          if (hits[0].object.userData.isCenterpiece) {
            onSelectCenterRef.current?.();
          } else {
            const hitIndex = hits[0].object.userData.memoryIndex;
            if (typeof hitIndex === 'number') {
              onSelectRef.current?.(hitIndex);
            }
          }
        }
      }
      isDragging = false;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop
    let animId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const camPosTarget = new THREE.Vector3(0, 3.6, 11.5);
    const camLookCurrent = new THREE.Vector3(0, 2.2, -3);
    const camLookTarget = new THREE.Vector3(0, 2.2, -3);

    const animateWalk = (char, walkSpeed, timeNow) => {
      const swing = Math.sin(timeNow * 6.5) * 0.45 * walkSpeed;
      char.leftLegPivot.rotation.x = swing;
      char.rightLegPivot.rotation.x = -swing;
      char.leftShinPivot.rotation.x = Math.max(0, -swing * 0.6);
      char.rightShinPivot.rotation.x = Math.max(0, swing * 0.6);
      char.leftArmPivot.rotation.x = -swing * 0.7;
      char.rightArmPivot.rotation.x = swing * 0.7;
      char.bodyPivot.position.y = 0.85 + Math.abs(Math.sin(timeNow * 6.5)) * 0.04 * walkSpeed;
      char.bodyPivot.rotation.x = 0.04 * walkSpeed;
    };

    const animate = (now) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      // 1. Animate floating frames subtly
      frameMeshes.forEach((f, idx) => {
        const isFocused = focusedRef.current === idx && modeRef.current === 'gallery';
        f.group.position.y = f.baseY + Math.sin(elapsed * 1.4 + idx * 0.9) * 0.08;
        f.halo.material.opacity = isFocused ? 0.88 : 0.36 + Math.sin(elapsed * 2 + idx) * 0.1;
      });
      crestHeart.rotation.y = elapsed * 0.8;
      crestHeart.position.y = 2.35 + Math.sin(elapsed * 2.1) * 0.1;

      // 2. Animate butterflies, balloons, petals
      butterflies.forEach((bf) => {
        const t = elapsed * bf.speed + bf.phase;
        bf.group.position.x = bf.basePos.x + Math.sin(t * 0.7) * 1.4;
        bf.group.position.y = bf.basePos.y + Math.sin(t * 1.4) * 0.55;
        bf.group.position.z = bf.basePos.z + Math.cos(t * 0.6) * 1.4;
        bf.group.rotation.y = Math.atan2(Math.cos(t * 0.7), -Math.sin(t * 0.6));
        const flap = Math.sin(elapsed * 14 + bf.phase) * 0.75;
        bf.leftWing.rotation.y = flap;
        bf.rightWing.rotation.y = -flap;
      });

      balloons3D.forEach((b) => {
        b.mesh.position.y = b.baseY + Math.sin(elapsed * 1.1 + b.phase) * 0.35;
      });

      petals.forEach((p) => {
        p.mesh.visible = modeRef.current === 'final';
        if (p.mesh.visible) {
          p.mesh.position.y -= dt * p.speed;
          p.mesh.position.x += Math.sin(elapsed * 1.8 + p.sway) * dt * 0.4;
          p.mesh.rotation.x += dt * 1.2;
          p.mesh.rotation.z += dt * 0.9;
          if (p.mesh.position.y < 0.05) {
            p.mesh.position.y = 7.5;
          }
        }
      });

      // 3. Character & Camera Choreography
      if (modeRef.current === 'gallery') {
        // Entrance walk during first 4.2 seconds: boy & girl walk in together
        const enterProgress = Math.min(1, elapsed / 4.2);
        const boyZ = THREE.MathUtils.lerp(10.5, 4.3, enterProgress);
        const girlZ = THREE.MathUtils.lerp(11.4, 4.9, enterProgress);
        boy.root.position.set(-0.55, 0, boyZ);
        girl.root.position.set(0.55, 0, girlZ);
        boy.root.rotation.y = Math.PI;
        girl.root.rotation.y = Math.PI;
        boy.headGroup.rotation.y = 0;
        girl.headGroup.rotation.x = 0;

        const walking = enterProgress < 0.98 ? 1 : 0;
        animateWalk(boy, walking, elapsed);
        animateWalk(girl, walking, elapsed + 0.35);
        if (girl.proposalHeart) girl.proposalHeart.visible = false;

        // Floating hearts drift gently around the room
        floatingHearts3D.forEach((fh, idx) => {
          fh.mesh.position.y += dt * 0.35;
          fh.mesh.rotation.y += dt * 1.1;
          if (fh.mesh.position.y > 6.5) fh.mesh.position.y = 0.6;
          if (idx % 4 === 0 && enterProgress < 0.98) {
            fh.mesh.position.z = boyZ + Math.sin(elapsed + idx) * 1.8;
          }
        });

        // Camera target: cinematic sweep on entry OR focus specific photo frame
        if (focusedRef.current !== null && frameMeshes[focusedRef.current]) {
          const targetFrame = frameMeshes[focusedRef.current].group;
          const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(targetFrame.quaternion);
          camPosTarget.copy(targetFrame.position).addScaledVector(forward, 3.35);
          camLookTarget.copy(targetFrame.position);
        } else if (elapsed < 4.0) {
          const introT = elapsed / 4.0;
          camPosTarget.set(Math.sin(introT * Math.PI) * 2.4, 3.8 - introT * 0.5, 12.2 - introT * 2.5);
          camLookTarget.set(0, 2.3, -2.5);
        } else {
          camPosTarget.set(Math.sin(yawOffset) * 5.2, 3.3 + pitchOffset * 3.2, 9.8);
          camLookTarget.set(yawOffset * -4, 2.4, -3.5);
        }
      } else {
        // FINAL ROOM CHOREOGRAPHY:
        // 0s - 4.2s: Boy walks toward central photograph (-7.1); Girl follows from behind (-5.9)
        // 4.2s - 6.0s: Boy stops in front of central photo & turns slightly; Girl walks up beside/facing him (-6.6)
        // 6.0s - 7.8s: Girl gently kneels in sweet proposal gesture + glowing heart orbits + camera slowly zooms in!
        sceneRefs.current.finalPhaseTime += dt;
        const ft = sceneRefs.current.finalPhaseTime;

        const boyWalkT = Math.min(1, ft / 4.2);
        const boyZ = THREE.MathUtils.lerp(4.0, -7.2, boyWalkT);
        const boyX = THREE.MathUtils.lerp(-0.55, -0.45, boyWalkT);
        boy.root.position.set(boyX, 0, boyZ);

        if (boyWalkT < 0.99) {
          boy.root.rotation.y = Math.PI;
          animateWalk(boy, 1, elapsed);
        } else {
          // Boy turns gently toward the girl & central photo
          const turnT = Math.min(1, (ft - 4.2) / 1.0);
          boy.root.rotation.y = THREE.MathUtils.lerp(Math.PI, Math.PI * 0.82, turnT);
          animateWalk(boy, 0, elapsed);
          boy.headGroup.rotation.y = THREE.MathUtils.lerp(0, 0.25, turnT);
        }

        const girlWalkT = Math.min(1, Math.max(0, ft - 0.35) / 4.9);
        const girlZ = THREE.MathUtils.lerp(4.9, -6.2, girlWalkT);
        const girlX = THREE.MathUtils.lerp(0.55, 0.58, girlWalkT);
        girl.root.position.set(girlX, 0, girlZ);

        if (girlWalkT < 0.99) {
          girl.root.rotation.y = Math.PI;
          girl.headGroup.rotation.x = 0;
          animateWalk(girl, 1, elapsed + 0.4);
          if (girl.proposalHeart) girl.proposalHeart.visible = false;
        } else {
          // Girl turns to face the boy & kneels down gracefully!
          const kneelT = Math.min(1, Math.max(0, ft - 5.3) / 1.7);
          const smoothKneel = kneelT * kneelT * (3 - 2 * kneelT);
          girl.root.rotation.y = THREE.MathUtils.lerp(Math.PI, -Math.PI * 0.7, smoothKneel);

          // Kneeling pose kinematics
          girl.root.position.y = -0.32 * smoothKneel;
          girl.leftLegPivot.rotation.x = -1.25 * smoothKneel;
          girl.leftShinPivot.rotation.x = 1.45 * smoothKneel;
          girl.rightLegPivot.rotation.x = 0.35 * smoothKneel;
          girl.rightShinPivot.rotation.x = 1.25 * smoothKneel;
          girl.bodyPivot.rotation.x = 0.1 * smoothKneel;
          girl.leftArmPivot.rotation.x = -0.25 * smoothKneel;
          girl.rightArmPivot.rotation.x = -1.18 * smoothKneel;
          girl.headGroup.rotation.x = -0.18 * smoothKneel;

          if (girl.proposalHeart) {
            girl.proposalHeart.visible = smoothKneel > 0.35;
            girl.proposalHeart.rotation.y = elapsed * 2.4;
            const heartScale = 0.8 + Math.sin(elapsed * 4) * 0.12;
            girl.proposalHeart.scale.setScalar(heartScale);
          }

          if (smoothKneel >= 0.98 && !sceneRefs.current.proposalTriggered) {
            sceneRefs.current.proposalTriggered = true;
            onProposalReadyRef.current?.();
          }
        }

        // Orbiting glowing hearts around the couple during final scene
        floatingHearts3D.forEach((fh, idx) => {
          const angle = elapsed * 0.9 + idx * ((Math.PI * 2) / floatingHearts3D.length);
          const r = fh.radius + (idx % 2) * 0.6;
          fh.mesh.position.x = Math.cos(angle) * r;
          fh.mesh.position.z = -6.7 + Math.sin(angle) * r;
          fh.mesh.position.y = 0.7 + ((elapsed * 0.6 + idx * 0.3) % 3.6);
          fh.mesh.rotation.y = -angle;
        });

        // Slow cinematic camera zoom in behind/beside them toward the centerpiece
        const camT = Math.min(1, ft / 8.0);
        camPosTarget.set(
          THREE.MathUtils.lerp(2.6, 1.95, camT),
          THREE.MathUtils.lerp(3.2, 2.05, camT),
          THREE.MathUtils.lerp(2.5, -2.55, camT)
        );
        camLookTarget.set(
          0,
          THREE.MathUtils.lerp(2.5, 2.15, camT),
          THREE.MathUtils.lerp(-9.5, -10.4, camT)
        );
      }

      camera.position.lerp(camPosTarget, 0.045);
      camLookCurrent.lerp(camLookTarget, 0.055);
      camera.lookAt(camLookCurrent);

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      sceneRefs.current.textures.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} className="fixed inset-0 z-0 h-full w-full cursor-grab active:cursor-grabbing" />;
}

