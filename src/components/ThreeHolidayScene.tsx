"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { CardThemeType } from "@/lib/wishCardCodec";

interface ThreeHolidaySceneProps {
  theme: CardThemeType;
  isOpen: boolean;
  onOpenGift?: () => void;
  interactive?: boolean;
}

export default function ThreeHolidayScene({
  theme,
  isOpen,
  onOpenGift,
  interactive = true,
}: ThreeHolidaySceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // --- 1. SETUP SCENE, CAMERA, RENDERER ---
    const scene = new THREE.Scene();
    const width = container.clientWidth || 400;
    const height = container.clientHeight || 400;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 1.6, 5.8);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.domElement.className = "netcad-three-canvas";
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    container.appendChild(renderer.domElement);

    // --- 2. GLOBAL LIGHTING ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(4, 6, 4);
    scene.add(dirLight);

    const backLight = new THREE.DirectionalLight(0x38bdf8, 0.6);
    backLight.position.set(-4, -2, -3);
    scene.add(backLight);

    // Root group for user interaction (mouse tilt / rotation)
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 3D POP-OUT WISH ENVELOPE / SCROLL (Ascends when isOpen is true)
    const wishScrollGroup = new THREE.Group();
    wishScrollGroup.position.set(0, -0.5, 0);
    wishScrollGroup.scale.set(0.001, 0.001, 0.001);
    wishScrollGroup.visible = false;
    rootGroup.add(wishScrollGroup);

    // Golden Parchment Envelope
    const envelopeGeo = new THREE.BoxGeometry(1.4, 0.9, 0.08);
    const envelopeMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      roughness: 0.25,
      metalness: 0.8,
      emissive: 0xfacc15,
      emissiveIntensity: 0.45,
    });
    const envelope = new THREE.Mesh(envelopeGeo, envelopeMat);
    wishScrollGroup.add(envelope);

    // Red Holiday Wax Seal
    const sealGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.05, 24);
    const sealMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.2,
      emissive: 0xef4444,
      emissiveIntensity: 0.6,
    });
    const seal = new THREE.Mesh(sealGeo, sealMat);
    seal.rotation.x = Math.PI / 2;
    seal.position.set(0, 0, 0.05);
    wishScrollGroup.add(seal);

    // Golden Star on Seal
    const miniStar = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.08),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xfacc15, emissiveIntensity: 1 })
    );
    miniStar.position.set(0, 0, 0.09);
    wishScrollGroup.add(miniStar);

    // Clean-up list for tickers/materials
    const updateCallbacks: Array<(delta: number, elapsed: number) => void> = [];
    const createdTextures: THREE.Texture[] = [];

    // Helper: creates a crisp 3D double-sided metallic/neon text plaque
    const createTextPlaque = (
      text: string,
      opts: {
        width: number;
        height: number;
        bg: string;
        border: string;
        fg: string;
        glow: string;
        fontSize?: number;
        trimColor?: number;
      }
    ) => {
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = Math.round((512 * opts.height) / opts.width);
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Rounded background card
        const pad = 16;
        const r = 34;
        const w = canvas.width - pad * 2;
        const h = canvas.height - pad * 2;
        ctx.beginPath();
        ctx.roundRect(pad, pad, w, h, r);
        ctx.fillStyle = opts.bg;
        ctx.fill();
        ctx.lineWidth = 10;
        ctx.strokeStyle = opts.border;
        ctx.stroke();

        // Crisp glowing typography
        ctx.save();
        ctx.shadowColor = opts.glow;
        ctx.shadowBlur = 24;
        ctx.fillStyle = opts.fg;
        ctx.font = `900 ${opts.fontSize ?? Math.round(canvas.height * 0.56)}px system-ui, -apple-system, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 4);
        ctx.restore();
      }

      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      createdTextures.push(texture);

      const faceMat = new THREE.MeshStandardMaterial({
        map: texture,
        transparent: true,
        roughness: 0.25,
        metalness: 0.35,
        emissive: new THREE.Color(opts.glow),
        emissiveMap: texture,
        emissiveIntensity: 0.35,
      });
      const sideMat = new THREE.MeshStandardMaterial({
        color: opts.trimColor ?? 0xfacc15,
        roughness: 0.2,
        metalness: 0.9,
      });

      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(opts.width, opts.height, 0.12),
        [sideMat, sideMat, sideMat, sideMat, faceMat, faceMat]
      );
      return { mesh, faceMat, sideMat };
    };

    // Helper: adds celebratory 3D firework bursts in the background for basic themes
    const addAmbientFireworks = (colors: number[], shellCount = 2, size = 0.085) => {
      const pPerShell = 55;
      const totalP = shellCount * pPerShell;
      const fwGeo = new THREE.BufferGeometry();
      const fwPos = new Float32Array(totalP * 3);
      const fwVel = new Float32Array(totalP * 3);

      const resetShells = () => {
        for (let s = 0; s < shellCount; s++) {
          const cx = (s === 0 ? -1 : 1) * (1.4 + Math.random() * 1.1) + (Math.random() - 0.5) * 0.6;
          const cy = 0.9 + Math.random() * 1.2;
          const cz = -1.6 - Math.random() * 1.2;

          for (let i = 0; i < pPerShell; i++) {
            const idx = s * pPerShell + i;
            fwPos[idx * 3] = cx;
            fwPos[idx * 3 + 1] = cy;
            fwPos[idx * 3 + 2] = cz;

            const theta = Math.random() * Math.PI * 2;
            const phi = (Math.random() - 0.5) * Math.PI;
            const spd = Math.random() * 0.055 + 0.015;
            fwVel[idx * 3] = Math.cos(theta) * Math.cos(phi) * spd;
            fwVel[idx * 3 + 1] = Math.sin(phi) * spd;
            fwVel[idx * 3 + 2] = Math.sin(theta) * Math.cos(phi) * spd;
          }
        }
      };

      resetShells();
      fwGeo.setAttribute("position", new THREE.BufferAttribute(fwPos, 3));
      const fwMat = new THREE.PointsMaterial({
        color: colors[0],
        size,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
      });
      const fwPoints = new THREE.Points(fwGeo, fwMat);
      rootGroup.add(fwPoints);

      let timer = 0;
      updateCallbacks.push(() => {
        timer += isOpenRef.current ? 0.028 : 0.018;
        const pos = fwGeo.attributes.position.array as Float32Array;
        if (timer > 2.4) {
          timer = 0;
          fwMat.color.setHex(colors[Math.floor(Math.random() * colors.length)]);
          resetShells();
        }
        for (let i = 0; i < totalP; i++) {
          pos[i * 3] += fwVel[i * 3];
          pos[i * 3 + 1] += fwVel[i * 3 + 1] - 0.0008;
          pos[i * 3 + 2] += fwVel[i * 3 + 2];
        }
        fwGeo.attributes.position.needsUpdate = true;
      });
    };

    // =========================================================================
    // BUILD DEDICATED 3D ART & ANIMATIONS PER THEME
    // =========================================================================

    // -------------------------------------------------------------------------
    // THEME 1: CYBERPUNK NEON (Holographic Cyber Cube & Matrix Grid)
    // -------------------------------------------------------------------------
    if (theme === "cyberpunk") {
      const cyberGroup = new THREE.Group();
      rootGroup.add(cyberGroup);

      // Cyber Grid Ground
      const grid = new THREE.GridHelper(10, 20, 0x00e5ff, 0x0284c7);
      grid.position.y = -1.6;
      cyberGroup.add(grid);

      // Central Floating Holographic Octahedron Diamond
      const diamondGeo = new THREE.OctahedronGeometry(0.85, 0);
      const diamondMat = new THREE.MeshStandardMaterial({
        color: 0x00e5ff,
        wireframe: true,
        emissive: 0x00e5ff,
        emissiveIntensity: 0.8,
      });
      const diamond = new THREE.Mesh(diamondGeo, diamondMat);
      cyberGroup.add(diamond);

      // Inner Core Solid Cube
      const coreGeo = new THREE.BoxGeometry(0.55, 0.55, 0.55);
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0xff007f,
        roughness: 0.2,
        metalness: 0.9,
        emissive: 0xff007f,
        emissiveIntensity: 0.4,
      });
      const core = new THREE.Mesh(coreGeo, coreMat);
      cyberGroup.add(core);

      // 2 Rotating Neon Gyro Rings
      const ringMat1 = new THREE.MeshBasicMaterial({ color: 0x00e5ff, side: THREE.DoubleSide });
      const ringMat2 = new THREE.MeshBasicMaterial({ color: 0xff007f, side: THREE.DoubleSide });
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.03, 16, 64), ringMat1);
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.03, 16, 64), ringMat2);
      cyberGroup.add(ring1);
      cyberGroup.add(ring2);

      // Cyber Matrix Particle Stream
      const pCount = 350;
      const pGeo = new THREE.BufferGeometry();
      const pPos = new Float32Array(pCount * 3);
      for (let i = 0; i < pCount; i++) {
        pPos[i * 3] = (Math.random() - 0.5) * 8;
        pPos[i * 3 + 1] = Math.random() * 6 - 2;
        pPos[i * 3 + 2] = (Math.random() - 0.5) * 8;
      }
      pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
      const pMat = new THREE.PointsMaterial({ color: 0x00e5ff, size: 0.06, transparent: true, opacity: 0.8 });
      const particles = new THREE.Points(pGeo, pMat);
      cyberGroup.add(particles);

      updateCallbacks.push((_, elapsed) => {
        diamond.rotation.y = elapsed * 0.8;
        diamond.rotation.x = elapsed * 0.4;
        core.rotation.y = -elapsed * 1.2;
        ring1.rotation.x = elapsed * 0.9;
        ring1.rotation.y = elapsed * 0.5;
        ring2.rotation.y = -elapsed * 0.7;
        ring2.rotation.z = elapsed * 0.6;

        // Particle stream upward
        const pos = pGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < pCount; i++) {
          pos[i * 3 + 1] += 0.02;
          if (pos[i * 3 + 1] > 4) pos[i * 3 + 1] = -2;
        }
        pGeo.attributes.position.needsUpdate = true;

        if (isOpenRef.current) {
          diamond.scale.setScalar(1 + Math.sin(elapsed * 8) * 0.2);
          ring1.scale.setScalar(1.4);
          ring2.scale.setScalar(1.6);
        }
      });

      addAmbientFireworks([0x00e5ff, 0xff007f, 0x38bdf8]);
    }

    // -------------------------------------------------------------------------
    // THEME 2: MIDNIGHT COUNTDOWN CLOCK 2027 (3D Glowing Clock Striking 12:00)
    // -------------------------------------------------------------------------
    else if (theme === "snowy") {
      const clockGroup = new THREE.Group();
      rootGroup.add(clockGroup);

      const bezelMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2, metalness: 0.85, emissive: 0x0284c7, emissiveIntensity: 0.35 });
      const faceMat = new THREE.MeshStandardMaterial({ color: 0x091226, roughness: 0.4, metalness: 0.3 });
      const handMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.2, metalness: 0.9, emissive: 0xfacc15, emissiveIntensity: 0.5 });

      // Clock Outer Bezel & Face
      const bezel = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.09, 20, 64), bezelMat);
      const face = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.14, 48), faceMat);
      face.rotation.x = Math.PI / 2;
      clockGroup.add(bezel);
      clockGroup.add(face);

      // 12 Hour Markers
      for (let h = 0; h < 12; h++) {
        const angle = (h / 12) * Math.PI * 2;
        const marker = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.06), handMat);
        marker.position.set(Math.sin(angle) * 1.08, Math.cos(angle) * 1.08, 0.09);
        marker.rotation.z = -angle;
        clockGroup.add(marker);
      }

      // Minute & Hour Hands
      const minPivot = new THREE.Group();
      minPivot.position.z = 0.12;
      const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.9, 0.04), handMat);
      minHand.position.y = 0.42;
      minPivot.add(minHand);
      clockGroup.add(minPivot);

      const hourPivot = new THREE.Group();
      hourPivot.position.z = 0.14;
      const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.6, 0.04), bezelMat);
      hourHand.position.y = 0.28;
      hourPivot.add(hourHand);
      clockGroup.add(hourPivot);

      // Center Pin
      const centerPin = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), handMat);
      centerPin.position.z = 0.16;
      clockGroup.add(centerPin);

      // Midnight Starlight Sparkles
      const starCount = 420;
      const sGeo = new THREE.BufferGeometry();
      const sPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        sPos[i * 3] = (Math.random() - 0.5) * 10;
        sPos[i * 3 + 1] = Math.random() * 8 - 2;
        sPos[i * 3 + 2] = (Math.random() - 0.5) * 10;
      }
      sGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
      const sMat = new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.07, transparent: true, opacity: 0.9 });
      const starPoints = new THREE.Points(sGeo, sMat);
      rootGroup.add(starPoints);

      updateCallbacks.push((_, elapsed) => {
        clockGroup.rotation.y = Math.sin(elapsed * 0.6) * 0.25;

        if (isOpenRef.current) {
          // Strike 12:00 Midnight!
          minPivot.rotation.z *= 0.9;
          hourPivot.rotation.z *= 0.9;
          bezel.scale.setScalar(1 + Math.sin(elapsed * 6) * 0.05);
        } else {
          // Ticking toward midnight
          minPivot.rotation.z = -elapsed * 0.8;
          hourPivot.rotation.z = -elapsed * 0.15;
        }

        const pos = sGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < starCount; i++) {
          pos[i * 3 + 1] += 0.018;
          if (pos[i * 3 + 1] > 5) pos[i * 3 + 1] = -2.5;
        }
        sGeo.attributes.position.needsUpdate = true;
      });

      addAmbientFireworks([0x38bdf8, 0xfacc15, 0xe0f2fe]);
    }

    // -------------------------------------------------------------------------
    // THEME 3: ROYAL GOLDEN 2027 (Slow 2026 -> 2027 Transition Monument)
    // -------------------------------------------------------------------------
    else if (theme === "golden") {
      const royalGroup = new THREE.Group();
      royalGroup.position.y = -0.15;
      rootGroup.add(royalGroup);

      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        roughness: 0.18,
        metalness: 0.92,
        emissive: 0xd97706,
        emissiveIntensity: 0.2,
      });
      const darkBaseMat = new THREE.MeshStandardMaterial({
        color: 0x2b1406,
        roughness: 0.45,
        metalness: 0.3,
      });

      // Ornate Royal Pedestal & Twin Pillars
      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.15, 0.36, 36), darkBaseMat);
      pedestal.position.y = -0.95;
      const pedestalRim = new THREE.Mesh(new THREE.TorusGeometry(1.92, 0.055, 16, 48), goldMat);
      pedestalRim.rotation.x = Math.PI / 2;
      pedestalRim.position.y = -0.77;
      royalGroup.add(pedestal, pedestalRim);

      [-1.55, 1.55].forEach((px) => {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.8, 16), goldMat);
        pillar.position.set(px, 0.1, -0.15);
        const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.14), goldMat);
        cap.position.set(px, 1.08, -0.15);
        royalGroup.add(pillar, cap);
      });

      // Top Golden Crown Starburst
      const crownStar = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.28),
        new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: 0xfacc15,
          emissiveIntensity: 0.9,
          metalness: 0.9,
          roughness: 0.15,
        })
      );
      crownStar.position.set(0, 1.28, 0);
      royalGroup.add(crownStar);

      // Static "20" Plaque on Left
      const plaque20 = createTextPlaque("20", {
        width: 1.28,
        height: 1.15,
        bg: "#261205",
        border: "#fbbf24",
        fg: "#fef08a",
        glow: "#f59e0b",
        fontSize: 280,
        trimColor: 0xfbbf24,
      });
      plaque20.mesh.position.set(-0.72, 0.1, 0);
      royalGroup.add(plaque20.mesh);

      // Outgoing "26" Plaque on Right (slowly fades & drifts away)
      const plaque26 = createTextPlaque("26", {
        width: 1.28,
        height: 1.15,
        bg: "#1f0e04",
        border: "#b45309",
        fg: "#fcd34d",
        glow: "#d97706",
        fontSize: 280,
        trimColor: 0xb45309,
      });
      plaque26.mesh.position.set(0.72, 0.1, 0);
      royalGroup.add(plaque26.mesh);

      // Incoming "27" Plaque on Right (slowly rises & glows bright gold)
      const plaque27 = createTextPlaque("27", {
        width: 1.28,
        height: 1.15,
        bg: "#2b1505",
        border: "#fde047",
        fg: "#ffffff",
        glow: "#facc15",
        fontSize: 280,
        trimColor: 0xfde047,
      });
      plaque27.mesh.position.set(0.72, -0.55, -0.2);
      plaque27.faceMat.opacity = 0;
      plaque27.sideMat.transparent = true;
      plaque27.sideMat.opacity = 0;
      plaque26.sideMat.transparent = true;
      royalGroup.add(plaque27.mesh);

      // Rising Golden Embers
      const eCount = 240;
      const eGeo = new THREE.BufferGeometry();
      const ePos = new Float32Array(eCount * 3);
      for (let i = 0; i < eCount; i++) {
        ePos[i * 3] = (Math.random() - 0.5) * 6;
        ePos[i * 3 + 1] = Math.random() * 5 - 1.5;
        ePos[i * 3 + 2] = (Math.random() - 0.5) * 5;
      }
      eGeo.setAttribute("position", new THREE.BufferAttribute(ePos, 3));
      const eMat = new THREE.PointsMaterial({
        color: 0xfde047,
        size: 0.085,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
      });
      const embers = new THREE.Points(eGeo, eMat);
      rootGroup.add(embers);

      let openLock = 0;
      updateCallbacks.push((_, elapsed) => {
        royalGroup.rotation.y = Math.sin(elapsed * 0.45) * 0.22;
        crownStar.rotation.y = elapsed * 1.1;

        // Smooth 7-second loop slowly transitioning 26 -> 27; locks on 27 when opened
        if (isOpenRef.current) {
          openLock = Math.min(1, openLock + 0.025);
        } else {
          openLock = Math.max(0, openLock - 0.025);
        }

        const loopT = (elapsed % 7.5) / 7.5;
        // t27 goes 0 -> 1 slowly between 0.16 and 0.56, holds until 0.88, then resets
        let t27 = 0;
        if (loopT < 0.16) {
          t27 = 0;
        } else if (loopT < 0.56) {
          const p = (loopT - 0.16) / 0.4;
          t27 = p * p * (3 - 2 * p); // smoothstep
        } else if (loopT < 0.88) {
          t27 = 1;
        } else {
          const p = (loopT - 0.88) / 0.12;
          t27 = 1 - p * p * (3 - 2 * p);
        }

        const blend = Math.max(t27, openLock);

        // Outgoing "26": slowly sinks, tilts, shrinks, and fades out
        const op26 = Math.max(0, 1 - blend * 1.15);
        plaque26.faceMat.opacity = op26;
        plaque26.sideMat.opacity = op26;
        plaque26.mesh.position.y = 0.1 - blend * 0.75;
        plaque26.mesh.position.z = -blend * 0.45;
        plaque26.mesh.rotation.x = blend * 0.55;
        plaque26.mesh.scale.setScalar(1 - blend * 0.3);
        plaque26.mesh.visible = op26 > 0.02;

        // Incoming "27": slowly rises, expands, and glows into place
        const op27 = Math.min(1, Math.max(0, (blend - 0.1) / 0.9));
        plaque27.faceMat.opacity = op27;
        plaque27.sideMat.opacity = op27;
        plaque27.mesh.position.y = -0.55 + blend * 0.65;
        plaque27.mesh.position.z = -0.35 + blend * 0.35;
        plaque27.mesh.scale.setScalar(0.7 + blend * 0.3 + (blend > 0.95 ? Math.sin(elapsed * 4) * 0.025 : 0));
        plaque27.mesh.visible = op27 > 0.02;

        const emberSpeed = isOpenRef.current ? 0.028 : 0.015;
        const pos = eGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < eCount; i++) {
          pos[i * 3 + 1] += emberSpeed;
          if (pos[i * 3 + 1] > 4) pos[i * 3 + 1] = -1.5;
        }
        eGeo.attributes.position.needsUpdate = true;
      });

      addAmbientFireworks([0xfacc15, 0xfbbf24, 0xfef08a]);
    }

    // -------------------------------------------------------------------------
    // THEME 4: 2027 CHAMPAGNE & CELEBRATION FOUNTAIN (3D Bottle, Flutes & Sparks)
    // -------------------------------------------------------------------------
    else if (theme === "cozy") {
      const partyGroup = new THREE.Group();
      partyGroup.position.y = -0.9;
      rootGroup.add(partyGroup);

      const glassGreenMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.2, metalness: 0.5 });
      const goldFoilMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.2, metalness: 0.9, emissive: 0xd97706, emissiveIntensity: 0.25 });
      const crystalMat = new THREE.MeshPhysicalMaterial({ color: 0xfef08a, transparent: true, opacity: 0.65, roughness: 0.1, transmission: 0.7 });

      // Champagne Bottle
      const bottleBody = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 1.3, 24), glassGreenMat);
      bottleBody.position.y = 0.65;
      const bottleNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.34, 0.65, 24), glassGreenMat);
      bottleNeck.position.y = 1.6;
      const bottleFoil = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.45, 24), goldFoilMat);
      bottleFoil.position.y = 1.85;
      const label = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.5, 24), goldFoilMat);
      label.position.y = 0.7;
      partyGroup.add(bottleBody, bottleNeck, bottleFoil, label);

      // Two Celebration Flutes flanking the bottle
      [-0.85, 0.85].forEach((xPos) => {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 12), crystalMat);
        stem.position.set(xPos, 0.3, 0);
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.05, 16), crystalMat);
        foot.position.set(xPos, 0.02, 0);
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.08, 0.65, 20), crystalMat);
        cup.position.set(xPos, 0.9, 0);
        partyGroup.add(stem, foot, cup);
      });

      // Effervescent Golden Fountain Particles
      const fCount = 320;
      const fGeo = new THREE.BufferGeometry();
      const fPos = new Float32Array(fCount * 3);
      const fVel = new Float32Array(fCount * 3);
      for (let i = 0; i < fCount; i++) {
        fPos[i * 3] = (Math.random() - 0.5) * 0.2;
        fPos[i * 3 + 1] = 2.0 + Math.random() * 2.0;
        fPos[i * 3 + 2] = (Math.random() - 0.5) * 0.2;
        const a = Math.random() * Math.PI * 2;
        const sp = Math.random() * 0.035 + 0.01;
        fVel[i * 3] = Math.cos(a) * sp;
        fVel[i * 3 + 1] = Math.random() * 0.05 + 0.02;
        fVel[i * 3 + 2] = Math.sin(a) * sp;
      }
      fGeo.setAttribute("position", new THREE.BufferAttribute(fPos, 3));
      const fMat = new THREE.PointsMaterial({ color: 0xfde047, size: 0.08, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending });
      const fountain = new THREE.Points(fGeo, fMat);
      partyGroup.add(fountain);

      updateCallbacks.push((_, elapsed) => {
        partyGroup.rotation.y = elapsed * 0.35;
        const pos = fGeo.attributes.position.array as Float32Array;
        const boost = isOpenRef.current ? 1.8 : 1.0;
        for (let i = 0; i < fCount; i++) {
          pos[i * 3] += fVel[i * 3] * boost;
          pos[i * 3 + 1] += fVel[i * 3 + 1] * boost;
          pos[i * 3 + 2] += fVel[i * 3 + 2] * boost;
          if (pos[i * 3 + 1] > 4.2) {
            pos[i * 3] = (Math.random() - 0.5) * 0.12;
            pos[i * 3 + 1] = 2.05;
            pos[i * 3 + 2] = (Math.random() - 0.5) * 0.12;
          }
        }
        fGeo.attributes.position.needsUpdate = true;
      });

      addAmbientFireworks([0xfde047, 0xf43f5e, 0x4ade80]);
    }

    // -------------------------------------------------------------------------
    // THEME 5: VIP HOLOGRAPHIC AURORA 2027 ($5 - Celestial Astrolabe & Ribbons)
    // -------------------------------------------------------------------------
    else if (theme === "p_aurora") {
      const auroraGroup = new THREE.Group();
      rootGroup.add(auroraGroup);

      // Central Faceted Aurora Prism
      const gemGeo = new THREE.IcosahedronGeometry(1.15, 0);
      const gemMat = new THREE.MeshPhysicalMaterial({
        color: 0x2dd4bf,
        emissive: 0x7c3aed,
        emissiveIntensity: 0.45,
        roughness: 0.08,
        transmission: 0.82,
        thickness: 1.5,
        ior: 2.1,
        reflectivity: 0.9,
      });
      const gem = new THREE.Mesh(gemGeo, gemMat);
      auroraGroup.add(gem);

      // Floating Holographic "2027" Core Plaque
      const holo2027 = createTextPlaque("2027", {
        width: 1.45,
        height: 0.72,
        bg: "#1e1035",
        border: "#2dd4bf",
        fg: "#f0fdfa",
        glow: "#c084fc",
        fontSize: 210,
        trimColor: 0x2dd4bf,
      });
      holo2027.mesh.position.set(0, 0, 1.15);
      auroraGroup.add(holo2027.mesh);

      // 3 Vibrant Aurora Gyroscopic Orbit Rings
      const ringColors = [0x2dd4bf, 0xc084fc, 0x38bdf8];
      const rings: THREE.Mesh[] = [];
      [1.65, 2.05, 2.45].forEach((radius, idx) => {
        const rMat = new THREE.MeshStandardMaterial({
          color: ringColors[idx],
          roughness: 0.15,
          metalness: 0.85,
          emissive: ringColors[idx],
          emissiveIntensity: 0.4,
        });
        const rMesh = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.035, 16, 64), rMat);
        rMesh.rotation.x = (idx * Math.PI) / 3;
        rMesh.rotation.y = (idx * Math.PI) / 4;
        auroraGroup.add(rMesh);
        rings.push(rMesh);
      });

      // Shimmering Aurora Curtain Particles
      const dCount = 520;
      const dGeo = new THREE.BufferGeometry();
      const dPos = new Float32Array(dCount * 3);
      for (let i = 0; i < dCount; i++) {
        const rad = 2.0 + Math.random() * 4.0;
        const theta = Math.random() * Math.PI * 2;
        const phi = (Math.random() - 0.5) * Math.PI;
        dPos[i * 3] = rad * Math.cos(theta) * Math.cos(phi);
        dPos[i * 3 + 1] = rad * Math.sin(phi);
        dPos[i * 3 + 2] = rad * Math.sin(theta) * Math.cos(phi);
      }
      dGeo.setAttribute("position", new THREE.BufferAttribute(dPos, 3));
      const dMat = new THREE.PointsMaterial({
        color: 0x2dd4bf,
        size: 0.085,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
      });
      const auroraParticles = new THREE.Points(dGeo, dMat);
      auroraGroup.add(auroraParticles);

      updateCallbacks.push((_, elapsed) => {
        gem.rotation.y = elapsed * 0.55;
        gem.rotation.x = elapsed * 0.25;
        holo2027.mesh.position.y = Math.sin(elapsed * 2) * 0.12;
        holo2027.mesh.rotation.y = Math.sin(elapsed * 0.8) * 0.18;

        rings[0].rotation.x = elapsed * 0.75;
        rings[1].rotation.y = -elapsed * 0.65;
        rings[2].rotation.z = elapsed * 0.85;

        auroraParticles.rotation.y = elapsed * 0.18;

        if (isOpenRef.current) {
          gem.scale.setScalar(1.25 + Math.sin(elapsed * 5) * 0.12);
          dMat.size = 0.13;
        }
      });
    }

    // -------------------------------------------------------------------------
    // THEME 6: COSMIC GALAXY 2027 CRUISER ($5 - 2027 Starship Rocket in Orbit)
    // -------------------------------------------------------------------------
    else if (theme === "p_galaxy") {
      const spaceGroup = new THREE.Group();
      rootGroup.add(spaceGroup);

      // Central Glowing Cosmic Star Core + "2027" Beacon
      const starCore = new THREE.Mesh(
        new THREE.SphereGeometry(0.75, 32, 32),
        new THREE.MeshStandardMaterial({
          color: 0x6366f1,
          emissive: 0x818cf8,
          emissiveIntensity: 1.2,
        })
      );
      spaceGroup.add(starCore);

      const galaxy2027 = createTextPlaque("2027", {
        width: 1.3,
        height: 0.62,
        bg: "#0f172a",
        border: "#818cf8",
        fg: "#e0e7ff",
        glow: "#6366f1",
        fontSize: 195,
        trimColor: 0x818cf8,
      });
      galaxy2027.mesh.position.set(0, 1.25, 0);
      spaceGroup.add(galaxy2027.mesh);

      // Spiral Galaxy Starfield
      const gStarCount = 900;
      const gGeo = new THREE.BufferGeometry();
      const gPos = new Float32Array(gStarCount * 3);
      for (let i = 0; i < gStarCount; i++) {
        const arm = i % 2 === 0 ? 0 : Math.PI;
        const dist = 0.9 + Math.random() * 4.5;
        const angle = dist * 1.5 + arm + (Math.random() - 0.5) * 0.6;
        gPos[i * 3] = Math.cos(angle) * dist;
        gPos[i * 3 + 1] = (Math.random() - 0.5) * 0.4;
        gPos[i * 3 + 2] = Math.sin(angle) * dist;
      }
      gGeo.setAttribute("position", new THREE.BufferAttribute(gPos, 3));
      const gMat = new THREE.PointsMaterial({
        color: 0xa5b4fc,
        size: 0.055,
        transparent: true,
        opacity: 0.85,
      });
      const galaxy = new THREE.Points(gGeo, gMat);
      spaceGroup.add(galaxy);

      // Flying 3D Cosmic 2027 Starship Rocket
      const rocket = new THREE.Group();
      const hullMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 });
      const goldNoseMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.2, emissive: 0xd97706, emissiveIntensity: 0.3 });
      const finMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.7, emissive: 0x0284c7, emissiveIntensity: 0.4 });

      const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.75, 20), hullMat);
      fuselage.rotation.x = Math.PI / 2;
      const noseCone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.38, 20), goldNoseMat);
      noseCone.rotation.x = Math.PI / 2;
      noseCone.position.z = 0.56;
      const porthole = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), new THREE.MeshBasicMaterial({ color: 0x00e5ff }));
      porthole.position.set(0, 0.14, 0.15);

      // 3 Delta Fins
      for (let f = 0; f < 3; f++) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.25), finMat);
        const angle = (f * Math.PI * 2) / 3;
        fin.position.set(Math.cos(angle) * 0.2, Math.sin(angle) * 0.2, -0.25);
        fin.rotation.z = angle + Math.PI / 2;
        rocket.add(fin);
      }

      // Plasma Thruster Exhaust
      const thrusterFlame = new THREE.Mesh(
        new THREE.ConeGeometry(0.13, 0.45, 16),
        new THREE.MeshBasicMaterial({ color: 0x00e5ff })
      );
      thrusterFlame.position.set(0, 0, -0.58);
      thrusterFlame.rotation.x = -Math.PI / 2;
      rocket.add(fuselage, noseCone, porthole, thrusterFlame);
      spaceGroup.add(rocket);

      updateCallbacks.push((_, elapsed) => {
        galaxy.rotation.y = elapsed * 0.22;
        galaxy2027.mesh.rotation.y = Math.sin(elapsed * 0.7) * 0.2;

        // Fly starship in smooth 3D elliptical orbit
        const speed = elapsed * 1.45;
        rocket.position.x = Math.cos(speed) * 2.4;
        rocket.position.z = Math.sin(speed) * 1.85;
        rocket.position.y = Math.sin(speed * 2) * 0.48;
        rocket.rotation.y = -speed;
        rocket.rotation.z = Math.sin(speed * 2) * 0.25;
        thrusterFlame.scale.y = 0.85 + Math.sin(elapsed * 20) * 0.3;

        if (isOpenRef.current) {
          starCore.scale.setScalar(1.35 + Math.sin(elapsed * 6) * 0.18);
        }
      });
    }

    // -------------------------------------------------------------------------
    // THEME 7: ENCHANTED 2027 CRYSTAL DOME ($5 - Golden Skyline & Time Dome)
    // -------------------------------------------------------------------------
    else if (theme === "p_snowglobe") {
      const globeGroup = new THREE.Group();
      globeGroup.position.y = -0.4;
      rootGroup.add(globeGroup);

      // Ornate Mahogany & Gold Pedestal
      const baseMat = new THREE.MeshStandardMaterial({ color: 0x2e1205, roughness: 0.4 });
      const goldTrim = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.2 });

      const baseCylinder = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.8, 0.5, 32), baseMat);
      baseCylinder.position.y = -0.25;
      const baseRing = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.06, 16, 48), goldTrim);
      baseRing.rotation.x = Math.PI / 2;
      globeGroup.add(baseCylinder, baseRing);

      // Golden Marble Stage Floor Inside Dome
      const stageFloor = new THREE.Mesh(
        new THREE.CylinderGeometry(1.45, 1.45, 0.1, 32),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.2 })
      );
      stageFloor.position.y = 0.05;
      globeGroup.add(stageFloor);

      // Miniature Golden 2027 City Skyline Towers
      const towerMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        metalness: 0.85,
        roughness: 0.2,
        emissive: 0xb45309,
        emissiveIntensity: 0.35,
      });
      const glassTowerMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        metalness: 0.7,
        roughness: 0.15,
        emissive: 0x0284c7,
        emissiveIntensity: 0.4,
      });
      const towers = [
        { x: -0.75, z: -0.25, h: 0.95, w: 0.26, mat: glassTowerMat },
        { x: -0.4, z: -0.45, h: 1.25, w: 0.28, mat: towerMat },
        { x: 0.42, z: -0.4, h: 1.15, w: 0.28, mat: towerMat },
        { x: 0.76, z: -0.2, h: 0.85, w: 0.25, mat: glassTowerMat },
      ];
      towers.forEach((t) => {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(t.w, t.h, t.w), t.mat);
        mesh.position.set(t.x, t.h / 2 + 0.08, t.z);
        globeGroup.add(mesh);
      });

      // Central Glowing "2027" Plaque Inside the Crystal Dome
      const dome2027 = createTextPlaque("2027", {
        width: 1.15,
        height: 0.56,
        bg: "#0f172a",
        border: "#facc15",
        fg: "#fef08a",
        glow: "#f59e0b",
        fontSize: 185,
        trimColor: 0xfacc15,
      });
      dome2027.mesh.position.set(0, 0.72, 0.22);
      globeGroup.add(dome2027.mesh);

      // Clear Refractive Glass Sphere Dome
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.28,
        roughness: 0.02,
        transmission: 0.92,
        thickness: 1.2,
        ior: 1.5,
        reflectivity: 0.9,
      });
      const glassDome = new THREE.Mesh(new THREE.SphereGeometry(1.7, 36, 36), glassMat);
      glassDome.position.y = 0.8;
      globeGroup.add(glassDome);

      // Rising Golden Starlight Sparkles Inside Dome
      const sparkCount = 360;
      const fGeo = new THREE.BufferGeometry();
      const fPos = new Float32Array(sparkCount * 3);
      for (let i = 0; i < sparkCount; i++) {
        const r = Math.random() * 1.35;
        const angle = Math.random() * Math.PI * 2;
        fPos[i * 3] = Math.cos(angle) * r;
        fPos[i * 3 + 1] = 0.2 + Math.random() * 1.8;
        fPos[i * 3 + 2] = Math.sin(angle) * r;
      }
      fGeo.setAttribute("position", new THREE.BufferAttribute(fPos, 3));
      const fMat = new THREE.PointsMaterial({
        color: 0xfde047,
        size: 0.065,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
      });
      const sparkles = new THREE.Points(fGeo, fMat);
      globeGroup.add(sparkles);

      updateCallbacks.push((_, elapsed) => {
        sparkles.rotation.y = elapsed * 0.9;
        dome2027.mesh.position.y = 0.72 + Math.sin(elapsed * 2.2) * 0.06;

        const pos = fGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < sparkCount; i++) {
          pos[i * 3 + 1] += 0.015;
          if (pos[i * 3 + 1] > 2.05) pos[i * 3 + 1] = 0.2;
        }
        fGeo.attributes.position.needsUpdate = true;

        if (isOpenRef.current) {
          glassDome.position.y = 0.8 + Math.sin(elapsed * 4) * 0.14;
        }
      });
    }

    // -------------------------------------------------------------------------
    // THEME 8: GRAND 2027 FIREWORKS SPECTACULAR ($5 - 3D Rockets & Neon 2027)
    // -------------------------------------------------------------------------
    else {
      const fwGroup = new THREE.Group();
      rootGroup.add(fwGroup);

      // Multi-stage Particle Fireworks System
      const shellCount = 4;
      const pPerShell = 95;
      const totalP = shellCount * pPerShell;
      const fwGeo = new THREE.BufferGeometry();
      const fwPos = new Float32Array(totalP * 3);
      const fwVel = new Float32Array(totalP * 3);
      const colors = [0xf43f5e, 0xfacc15, 0x38bdf8, 0x4ade80];

      for (let s = 0; s < shellCount; s++) {
        const cx = (s - 1.5) * 1.8;
        const cy = 0.5 + Math.random() * 1.2;
        const cz = (Math.random() - 0.5) * 1.5;

        for (let i = 0; i < pPerShell; i++) {
          const idx = s * pPerShell + i;
          fwPos[idx * 3] = cx;
          fwPos[idx * 3 + 1] = cy;
          fwPos[idx * 3 + 2] = cz;

          const theta = Math.random() * Math.PI * 2;
          const phi = (Math.random() - 0.5) * Math.PI;
          const spd = Math.random() * 0.075 + 0.02;

          fwVel[idx * 3] = Math.cos(theta) * Math.cos(phi) * spd;
          fwVel[idx * 3 + 1] = Math.sin(phi) * spd;
          fwVel[idx * 3 + 2] = Math.sin(theta) * Math.cos(phi) * spd;
        }
      }

      fwGeo.setAttribute("position", new THREE.BufferAttribute(fwPos, 3));
      const fwMat = new THREE.PointsMaterial({
        color: 0xfacc15,
        size: 0.11,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
      });
      const fireworks = new THREE.Points(fwGeo, fwMat);
      fwGroup.add(fireworks);

      // Centerpiece Glowing Neon "2027" Banner + Counter-Rotating Starburst Rings
      const signGroup = new THREE.Group();
      const banner2027 = createTextPlaque("2027", {
        width: 1.8,
        height: 0.86,
        bg: "#1f0812",
        border: "#f43f5e",
        fg: "#fef08a",
        glow: "#f43f5e",
        fontSize: 255,
        trimColor: 0xfacc15,
      });
      const outerRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.38, 0.045, 16, 48),
        new THREE.MeshBasicMaterial({ color: 0xf43f5e })
      );
      const innerRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.18, 0.03, 16, 48),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
      );
      signGroup.add(banner2027.mesh, outerRing, innerRing);
      fwGroup.add(signGroup);

      let shellTimer = 0;
      updateCallbacks.push((_, elapsed) => {
        shellTimer += 0.02;
        outerRing.rotation.z = elapsed * 0.55;
        innerRing.rotation.z = -elapsed * 0.75;
        banner2027.mesh.rotation.y = Math.sin(elapsed * 0.9) * 0.18;

        const pos = fwGeo.attributes.position.array as Float32Array;
        if (shellTimer > 2.8) {
          shellTimer = 0;
          fwMat.color.setHex(colors[Math.floor(Math.random() * colors.length)]);

          for (let s = 0; s < shellCount; s++) {
            const cx = (Math.random() - 0.5) * 4;
            const cy = Math.random() * 2.2;
            const cz = (Math.random() - 0.5) * 2;

            for (let i = 0; i < pPerShell; i++) {
              const idx = s * pPerShell + i;
              pos[idx * 3] = cx;
              pos[idx * 3 + 1] = cy;
              pos[idx * 3 + 2] = cz;
            }
          }
        }

        for (let i = 0; i < totalP; i++) {
          pos[i * 3] += fwVel[i * 3];
          pos[i * 3 + 1] += fwVel[i * 3 + 1] - 0.001;
          pos[i * 3 + 2] += fwVel[i * 3 + 2];
        }
        fwGeo.attributes.position.needsUpdate = true;

        if (isOpenRef.current) {
          signGroup.scale.setScalar(1.2 + Math.sin(elapsed * 6) * 0.12);
        }
      });
    }

    // --- 3. MOUSE & TOUCH PARALLAX INTERACTION ---
    let targetRotationX = 0;
    let targetRotationY = 0;

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
      const rect = container.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((clientY - rect.top) / rect.height) * 2 - 1);

      targetRotationY = x * 0.65;
      targetRotationX = -y * 0.35;
    };

    if (interactive) {
      window.addEventListener("mousemove", handlePointerMove);
      window.addEventListener("touchmove", handlePointerMove, { passive: true });
    }

    const handleTriggerOpen = () => {
      if (!onOpenGift || isOpenRef.current) return;
      onOpenGift();
    };

    container.addEventListener("click", handleTriggerOpen);

    // --- 4. RENDER LOOP ---
    let animationFrameId: number;
    let popProgress = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      // Smooth parallax tilt
      rootGroup.rotation.y += (targetRotationY - rootGroup.rotation.y) * 0.06;
      rootGroup.rotation.x += (targetRotationX - rootGroup.rotation.x) * 0.06;

      // Animate 3D Pop-Out Wish Envelope
      if (isOpenRef.current) {
        if (popProgress < 1) {
          popProgress += 0.035;
          wishScrollGroup.visible = true;
          const ease = Math.sin((popProgress * Math.PI) / 2);
          wishScrollGroup.position.y = -0.5 + ease * 1.9;
          wishScrollGroup.position.z = ease * 0.9;
          wishScrollGroup.scale.setScalar(ease * 1.1);
          wishScrollGroup.rotation.y = ease * Math.PI * 2;
          wishScrollGroup.rotation.x = -ease * 0.15;
        } else {
          wishScrollGroup.rotation.y += 0.015;
          wishScrollGroup.position.y = 1.4 + Math.sin(elapsed * 3) * 0.06;
        }
      } else {
        if (popProgress > 0) {
          popProgress = 0;
          wishScrollGroup.visible = false;
          wishScrollGroup.scale.set(0.001, 0.001, 0.001);
        }
      }

      // Run theme-specific 3D animations
      updateCallbacks.forEach((cb) => cb(delta, elapsed));

      renderer.render(scene, camera);
    };

    animate();

    // --- 5. RESIZE LISTENER ---
    const handleResize = () => {
      if (!container) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // CLEANUP
    return () => {
      cancelAnimationFrame(animationFrameId);
      if (interactive) {
        window.removeEventListener("mousemove", handlePointerMove);
        window.removeEventListener("touchmove", handlePointerMove);
      }
      container.removeEventListener("click", handleTriggerOpen);
      resizeObserver.disconnect();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      createdTextures.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, [theme]);

  return (
    <div
      ref={mountRef}
      style={{
        width: "100%",
        height: "100%",
        minHeight: "360px",
        position: "relative",
        cursor: interactive && !isOpen ? "pointer" : "default",
        touchAction: "none",
      }}
    />
  );
}
