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
    }

    // -------------------------------------------------------------------------
    // THEME 3: ROYAL GOLDEN (3D Ornate Golden Treasure Chest with Coins & Gems)
    // -------------------------------------------------------------------------
    else if (theme === "golden") {
      const chestGroup = new THREE.Group();
      chestGroup.position.y = -0.3;
      rootGroup.add(chestGroup);

      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        roughness: 0.2,
        metalness: 0.9,
      });
      const woodMat = new THREE.MeshStandardMaterial({
        color: 0x3e1f0b,
        roughness: 0.6,
      });

      // Chest Base
      const chestBase = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.8, 1.1), woodMat);
      chestGroup.add(chestBase);

      // Gold Trim Bands on Base
      const trimGeo = new THREE.BoxGeometry(1.64, 0.82, 0.16);
      const trimL = new THREE.Mesh(trimGeo, goldMat);
      trimL.position.x = -0.55;
      const trimR = new THREE.Mesh(trimGeo, goldMat);
      trimR.position.x = 0.55;
      chestGroup.add(trimL);
      chestGroup.add(trimR);

      // Hinged Lid Group
      const lidGroup = new THREE.Group();
      lidGroup.position.set(0, 0.4, -0.55); // Pivot at back top

      const lidCylinder = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.55, 1.6, 24, 1, false, 0, Math.PI),
        woodMat
      );
      lidCylinder.rotation.z = Math.PI / 2;
      lidCylinder.position.set(0, 0, 0.55);
      lidGroup.add(lidCylinder);

      const goldLatch = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.3, 0.1), goldMat);
      goldLatch.position.set(0, 0, 1.1);
      lidGroup.add(goldLatch);

      chestGroup.add(lidGroup);

      // Golden Coins Inside
      const coinCount = 60;
      const coinGroup = new THREE.Group();
      coinGroup.position.set(0, 0.35, 0);
      const coinGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.03, 16);
      for (let i = 0; i < coinCount; i++) {
        const coin = new THREE.Mesh(coinGeo, goldMat);
        coin.position.set(
          (Math.random() - 0.5) * 1.2,
          Math.random() * 0.15,
          (Math.random() - 0.5) * 0.8
        );
        coin.rotation.set(Math.random(), Math.random(), Math.random());
        coinGroup.add(coin);
      }
      chestGroup.add(coinGroup);

      // Floating Embers
      const eCount = 200;
      const eGeo = new THREE.BufferGeometry();
      const ePos = new Float32Array(eCount * 3);
      for (let i = 0; i < eCount; i++) {
        ePos[i * 3] = (Math.random() - 0.5) * 6;
        ePos[i * 3 + 1] = Math.random() * 5 - 1.5;
        ePos[i * 3 + 2] = (Math.random() - 0.5) * 6;
      }
      eGeo.setAttribute("position", new THREE.BufferAttribute(ePos, 3));
      const eMat = new THREE.PointsMaterial({ color: 0xfacc15, size: 0.08, transparent: true, opacity: 0.85 });
      const embers = new THREE.Points(eGeo, eMat);
      rootGroup.add(embers);

      let lidAngle = 0;
      updateCallbacks.push((_, elapsed) => {
        chestGroup.rotation.y = Math.sin(elapsed * 0.5) * 0.25;

        // Animate lid opening smoothly when unlocked
        if (isOpenRef.current) {
          if (lidAngle < Math.PI * 0.65) lidAngle += 0.03;
          lidGroup.rotation.x = -lidAngle;
          coinGroup.position.y = 0.35 + Math.sin(elapsed * 3) * 0.05; // Coins glimmering upward
        }

        const pos = eGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < eCount; i++) {
          pos[i * 3 + 1] += 0.015;
          if (pos[i * 3 + 1] > 4) pos[i * 3 + 1] = -1.5;
        }
        eGeo.attributes.position.needsUpdate = true;
      });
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
    }

    // -------------------------------------------------------------------------
    // THEME 5: VIP HOLOGRAPHIC AURORA ($5 - Giant Prismatic Diamond & Gyro Rings)
    // -------------------------------------------------------------------------
    else if (theme === "p_aurora") {
      const auroraGroup = new THREE.Group();
      rootGroup.add(auroraGroup);

      // Giant Faceted Crystal Gemstone
      const gemGeo = new THREE.IcosahedronGeometry(1.2, 0);
      const gemMat = new THREE.MeshPhysicalMaterial({
        color: 0xc084fc,
        emissive: 0x9333ea,
        emissiveIntensity: 0.4,
        roughness: 0.05,
        transmission: 0.85,
        thickness: 1.5,
        ior: 2.2,
        reflectivity: 0.9,
      });
      const gem = new THREE.Mesh(gemGeo, gemMat);
      auroraGroup.add(gem);

      // 3 Concentric Golden Gyroscopic Orbit Rings
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        roughness: 0.15,
        metalness: 0.9,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.3,
      });

      const rings: THREE.Mesh[] = [];
      [1.7, 2.1, 2.5].forEach((radius, idx) => {
        const rMesh = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.035, 16, 64), ringMat);
        rMesh.rotation.x = (idx * Math.PI) / 3;
        rMesh.rotation.y = (idx * Math.PI) / 4;
        auroraGroup.add(rMesh);
        rings.push(rMesh);
      });

      // Rainbow Diamond Particle Sparkles
      const dCount = 500;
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
        color: 0x38bdf8,
        size: 0.08,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
      });
      const diamondParticles = new THREE.Points(dGeo, dMat);
      auroraGroup.add(diamondParticles);

      updateCallbacks.push((_, elapsed) => {
        gem.rotation.y = elapsed * 0.6;
        gem.rotation.x = elapsed * 0.3;

        rings[0].rotation.x = elapsed * 0.8;
        rings[1].rotation.y = -elapsed * 0.7;
        rings[2].rotation.z = elapsed * 0.9;

        diamondParticles.rotation.y = elapsed * 0.15;

        if (isOpenRef.current) {
          gem.scale.setScalar(1.3 + Math.sin(elapsed * 6) * 0.15);
          dMat.size = 0.14;
        }
      });
    }

    // -------------------------------------------------------------------------
    // THEME 6: COSMIC GALAXY & CYBER SANTA ($5 - Flying Cyber Sleigh in Orbit)
    // -------------------------------------------------------------------------
    else if (theme === "p_galaxy") {
      const spaceGroup = new THREE.Group();
      rootGroup.add(spaceGroup);

      // Central Glowing Cosmic Star
      const starCore = new THREE.Mesh(
        new THREE.SphereGeometry(0.8, 32, 32),
        new THREE.MeshStandardMaterial({
          color: 0x6366f1,
          emissive: 0x818cf8,
          emissiveIntensity: 1.2,
        })
      );
      spaceGroup.add(starCore);

      // Spiral Galaxy Starfield
      const gStarCount = 900;
      const gGeo = new THREE.BufferGeometry();
      const gPos = new Float32Array(gStarCount * 3);
      for (let i = 0; i < gStarCount; i++) {
        const arm = i % 2 === 0 ? 0 : Math.PI;
        const dist = 0.8 + Math.random() * 4.5;
        const angle = dist * 1.5 + arm + (Math.random() - 0.5) * 0.6;
        gPos[i * 3] = Math.cos(angle) * dist;
        gPos[i * 3 + 1] = (Math.random() - 0.5) * 0.4;
        gPos[i * 3 + 2] = Math.sin(angle) * dist;
      }
      gGeo.setAttribute("position", new THREE.BufferAttribute(gPos, 3));
      const gMat = new THREE.PointsMaterial({
        color: 0xa5b4fc,
        size: 0.05,
        transparent: true,
        opacity: 0.85,
      });
      const galaxy = new THREE.Points(gGeo, gMat);
      spaceGroup.add(galaxy);

      // Flying 3D Cyber Sleigh
      const sleigh = new THREE.Group();
      const sBody = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.25, 0.8), new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.8 }));
      const sRunnerL = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 8), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9 }));
      sRunnerL.rotation.x = Math.PI / 2;
      sRunnerL.position.set(-0.25, -0.15, 0);
      const sRunnerR = sRunnerL.clone();
      sRunnerR.position.x = 0.25;
      sleigh.add(sBody);
      sleigh.add(sRunnerL);
      sleigh.add(sRunnerR);

      // Jet Thrusters on Sleigh
      const thrusterMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
      const thrusterL = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.3, 16), thrusterMat);
      thrusterL.position.set(-0.18, 0, -0.5);
      thrusterL.rotation.x = -Math.PI / 2;
      const thrusterR = thrusterL.clone();
      thrusterR.position.x = 0.18;
      sleigh.add(thrusterL);
      sleigh.add(thrusterR);

      spaceGroup.add(sleigh);

      updateCallbacks.push((_, elapsed) => {
        galaxy.rotation.y = elapsed * 0.2;

        // Fly sleigh in smooth 3D elliptical orbit
        const speed = elapsed * 1.4;
        const orbitRadiusX = 2.4;
        const orbitRadiusZ = 1.8;
        sleigh.position.x = Math.cos(speed) * orbitRadiusX;
        sleigh.position.z = Math.sin(speed) * orbitRadiusZ;
        sleigh.position.y = Math.sin(speed * 2) * 0.5;

        // Turn sleigh tangent to orbit
        sleigh.rotation.y = -speed + Math.PI / 2;
        sleigh.rotation.z = Math.sin(speed * 2) * 0.2;

        if (isOpenRef.current) {
          starCore.scale.setScalar(1.4 + Math.sin(elapsed * 6) * 0.2);
        }
      });
    }

    // -------------------------------------------------------------------------
    // THEME 7: ENCHANTED 3D CRYSTAL SNOWGLOBE ($5 - Realistic Glass Dome & Cabin)
    // -------------------------------------------------------------------------
    else if (theme === "p_snowglobe") {
      const globeGroup = new THREE.Group();
      globeGroup.position.y = -0.4;
      rootGroup.add(globeGroup);

      // Ornate Mahogany Pedestal
      const baseMat = new THREE.MeshStandardMaterial({ color: 0x2e1205, roughness: 0.4 });
      const goldTrim = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.2 });

      const baseCylinder = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.8, 0.5, 32), baseMat);
      baseCylinder.position.y = -0.25;
      const baseRing = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.06, 16, 48), goldTrim);
      baseRing.rotation.x = Math.PI / 2;
      baseRing.position.y = 0;
      globeGroup.add(baseCylinder);
      globeGroup.add(baseRing);

      // Inside: Miniature Snowy Village
      const ground = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.1, 32), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
      ground.position.y = 0.05;
      globeGroup.add(ground);

      // Mini Pine Tree
      const treeMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.7 });
      for (let layer = 0; layer < 3; layer++) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.55 - layer * 0.15, 0.55, 16), treeMat);
        cone.position.set(-0.5, 0.35 + layer * 0.3, -0.2);
        globeGroup.add(cone);
      }

      // Mini Glowing Cabin
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.5), new THREE.MeshStandardMaterial({ color: 0x78350f }));
      cabin.position.set(0.4, 0.3, 0.1);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.35, 4), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
      roof.rotation.y = Math.PI / 4;
      roof.position.set(0.4, 0.65, 0.1);
      globeGroup.add(cabin);
      globeGroup.add(roof);

      // Clear Refractive Glass Sphere Dome
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.3,
        roughness: 0.02,
        transmission: 0.92,
        thickness: 1.2,
        ior: 1.5,
        reflectivity: 0.9,
      });
      const glassDome = new THREE.Mesh(new THREE.SphereGeometry(1.7, 36, 36), glassMat);
      glassDome.position.y = 0.8;
      globeGroup.add(glassDome);

      // Swirling Snow Flurry Inside Globe
      const flurryCount = 400;
      const fGeo = new THREE.BufferGeometry();
      const fPos = new Float32Array(flurryCount * 3);
      for (let i = 0; i < flurryCount; i++) {
        const r = Math.random() * 1.4;
        const angle = Math.random() * Math.PI * 2;
        fPos[i * 3] = Math.cos(angle) * r;
        fPos[i * 3 + 1] = 0.2 + Math.random() * 1.8;
        fPos[i * 3 + 2] = Math.sin(angle) * r;
      }
      fGeo.setAttribute("position", new THREE.BufferAttribute(fPos, 3));
      const fMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.06, transparent: true, opacity: 0.9 });
      const flurry = new THREE.Points(fGeo, fMat);
      globeGroup.add(flurry);

      updateCallbacks.push((_, elapsed) => {
        // Swirl blizzard inside the globe
        flurry.rotation.y = elapsed * 1.2;

        const pos = fGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < flurryCount; i++) {
          pos[i * 3 + 1] -= 0.015;
          if (pos[i * 3 + 1] < 0.2) pos[i * 3 + 1] = 2.0;
        }
        fGeo.attributes.position.needsUpdate = true;

        if (isOpenRef.current) {
          glassDome.position.y = 0.8 + Math.sin(elapsed * 4) * 0.15; // Glass dome lifts gracefully
        }
      });
    }

    // -------------------------------------------------------------------------
    // THEME 8: GRAND NEW YEAR FIREWORKS ($5 - Live 3D Particle Rockets & 2027)
    // -------------------------------------------------------------------------
    else {
      const fwGroup = new THREE.Group();
      rootGroup.add(fwGroup);

      // Multi-stage Particle Fireworks System
      const shellCount = 4;
      const pPerShell = 90;
      const totalP = shellCount * pPerShell;
      const fwGeo = new THREE.BufferGeometry();
      const fwPos = new Float32Array(totalP * 3);
      const fwVel = new Float32Array(totalP * 3);

      const colors = [0xf43f5e, 0xfacc15, 0x38bdf8, 0x4ade80];

      // Setup initial shell particles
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
          const spd = Math.random() * 0.07 + 0.02;

          fwVel[idx * 3] = Math.cos(theta) * Math.cos(phi) * spd;
          fwVel[idx * 3 + 1] = Math.sin(phi) * spd;
          fwVel[idx * 3 + 2] = Math.sin(theta) * Math.cos(phi) * spd;
        }
      }

      fwGeo.setAttribute("position", new THREE.BufferAttribute(fwPos, 3));
      const fwMat = new THREE.PointsMaterial({
        color: 0xfacc15,
        size: 0.1,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
      });
      const fireworks = new THREE.Points(fwGeo, fwMat);
      fwGroup.add(fireworks);

      // Floating Neon "2027" Sign (represented by golden glowing rings & star)
      const signGroup = new THREE.Group();
      signGroup.position.set(0, 0, 0);
      const ring2027 = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.06, 16, 48), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
      const innerStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.45), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
      signGroup.add(ring2027);
      signGroup.add(innerStar);
      fwGroup.add(signGroup);

      let shellTimer = 0;
      updateCallbacks.push((_, elapsed) => {
        shellTimer += 0.02;
        ring2027.rotation.z = elapsed * 0.5;
        innerStar.rotation.y = elapsed * 1.2;

        const pos = fwGeo.attributes.position.array as Float32Array;

        // Reset explosion every ~3 seconds
        if (shellTimer > 3) {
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

        // Expand fireworks
        for (let i = 0; i < totalP; i++) {
          pos[i * 3] += fwVel[i * 3];
          pos[i * 3 + 1] += fwVel[i * 3 + 1] - 0.001; // Gravity
          pos[i * 3 + 2] += fwVel[i * 3 + 2];
        }
        fwGeo.attributes.position.needsUpdate = true;

        if (isOpenRef.current) {
          signGroup.scale.setScalar(1.3 + Math.sin(elapsed * 6) * 0.2);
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
