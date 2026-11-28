"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { CardThemeType, isThemePremium } from "@/lib/wishCardCodec";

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
    camera.position.set(0, 1.8, 5.5);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // --- 2. COLOR PALETTE PER THEME ---
    const themeConfig = {
      cyberpunk: {
        boxColor: 0x051b2c,
        ribbonColor: 0x00e5ff,
        glowColor: 0x00e5ff,
        particleColor: 0x00e5ff,
        secondaryColor: 0xff007f,
      },
      snowy: {
        boxColor: 0x0f2744,
        ribbonColor: 0x38bdf8,
        glowColor: 0xbae6fd,
        particleColor: 0xffffff,
        secondaryColor: 0x38bdf8,
      },
      golden: {
        boxColor: 0x2e1e05,
        ribbonColor: 0xfbbf24,
        glowColor: 0xfef08a,
        particleColor: 0xfde047,
        secondaryColor: 0xd97706,
      },
      cozy: {
        boxColor: 0x681212,
        ribbonColor: 0x22c55e,
        glowColor: 0xf87171,
        particleColor: 0xfef2f2,
        secondaryColor: 0x4ade80,
      },
      // PREMIUM THEMES ($5)
      p_aurora: {
        boxColor: 0x110e2e,
        ribbonColor: 0xa855f7,
        glowColor: 0xc084fc,
        particleColor: 0x38bdf8,
        secondaryColor: 0xf43f5e,
      },
      p_galaxy: {
        boxColor: 0x05051a,
        ribbonColor: 0x818cf8,
        glowColor: 0x6366f1,
        particleColor: 0xa5b4fc,
        secondaryColor: 0xc084fc,
      },
      p_snowglobe: {
        boxColor: 0x164e63,
        ribbonColor: 0x06b6d4,
        glowColor: 0x67e8f9,
        particleColor: 0xe0f2fe,
        secondaryColor: 0x22d3ee,
      },
      p_fireworks: {
        boxColor: 0x2d0b2e,
        ribbonColor: 0xf43f5e,
        glowColor: 0xfb7185,
        particleColor: 0xfacc15,
        secondaryColor: 0xec4899,
      },
    }[theme] || {
      boxColor: 0x051b2c,
      ribbonColor: 0x00e5ff,
      glowColor: 0x00e5ff,
      particleColor: 0x00e5ff,
      secondaryColor: 0xff007f,
    };

    // --- 3. LIGHTING ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(themeConfig.glowColor, 3, 20);
    pointLight.position.set(2, 4, 3);
    scene.add(pointLight);

    const fillLight = new THREE.PointLight(themeConfig.secondaryColor, 1.8, 15);
    fillLight.position.set(-3, -1, 2);
    scene.add(fillLight);

    // --- 4. 3D GIFT BOX GROUP ---
    const giftGroup = new THREE.Group();
    scene.add(giftGroup);

    // Box Base
    const boxSize = 1.3;
    const boxGeo = new THREE.BoxGeometry(boxSize, boxSize * 0.9, boxSize);
    const boxMat = new THREE.MeshStandardMaterial({
      color: themeConfig.boxColor,
      roughness: 0.25,
      metalness: 0.65,
    });
    const boxMesh = new THREE.Mesh(boxGeo, boxMat);
    boxMesh.position.y = -0.2;
    giftGroup.add(boxMesh);

    // Ribbons on Box Base
    const ribbonMat = new THREE.MeshStandardMaterial({
      color: themeConfig.ribbonColor,
      roughness: 0.15,
      metalness: 0.85,
      emissive: themeConfig.ribbonColor,
      emissiveIntensity: 0.2,
    });

    const ribbonGeoX = new THREE.BoxGeometry(boxSize * 1.01, boxSize * 0.91, 0.22);
    const ribbonMeshX = new THREE.Mesh(ribbonGeoX, ribbonMat);
    ribbonMeshX.position.y = -0.2;
    giftGroup.add(ribbonMeshX);

    const ribbonGeoZ = new THREE.BoxGeometry(0.22, boxSize * 0.91, boxSize * 1.01);
    const ribbonMeshZ = new THREE.Mesh(ribbonGeoZ, ribbonMat);
    ribbonMeshZ.position.y = -0.2;
    giftGroup.add(ribbonMeshZ);

    // Box Lid (Can fly open)
    const lidGroup = new THREE.Group();
    lidGroup.position.set(0, boxSize * 0.45 - 0.2, 0);

    const lidSize = boxSize * 1.06;
    const lidThickness = 0.25;
    const lidGeo = new THREE.BoxGeometry(lidSize, lidThickness, lidSize);
    const lidMesh = new THREE.Mesh(lidGeo, boxMat);
    lidMesh.position.y = lidThickness / 2;
    lidGroup.add(lidMesh);

    // Ribbon on Lid
    const lidRibbonX = new THREE.Mesh(new THREE.BoxGeometry(lidSize * 1.01, lidThickness * 1.02, 0.24), ribbonMat);
    lidRibbonX.position.y = lidThickness / 2;
    lidGroup.add(lidRibbonX);

    const lidRibbonZ = new THREE.Mesh(new THREE.BoxGeometry(0.24, lidThickness * 1.02, lidSize * 1.01), ribbonMat);
    lidRibbonZ.position.y = lidThickness / 2;
    lidGroup.add(lidRibbonZ);

    // Bow loops on top of lid
    const bowGroup = new THREE.Group();
    bowGroup.position.set(0, lidThickness + 0.05, 0);

    const torusGeo = new THREE.TorusGeometry(0.18, 0.06, 12, 24);
    const bowLeft = new THREE.Mesh(torusGeo, ribbonMat);
    bowLeft.position.set(-0.16, 0.12, 0);
    bowLeft.rotation.set(0, Math.PI / 4, Math.PI / 3);
    bowGroup.add(bowLeft);

    const bowRight = new THREE.Mesh(torusGeo, ribbonMat);
    bowRight.position.set(0.16, 0.12, 0);
    bowRight.rotation.set(0, -Math.PI / 4, -Math.PI / 3);
    bowGroup.add(bowRight);

    // Central knot
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), ribbonMat);
    knot.position.y = 0.06;
    bowGroup.add(knot);

    lidGroup.add(bowGroup);
    giftGroup.add(lidGroup);

    // --- 5. SPECIAL 3D PREMIUM THEME PROPS ---
    let premiumPropGroup: THREE.Group | null = null;

    if (theme === 'p_snowglobe') {
      // 3D Glass Snowglobe enclosing the scene
      premiumPropGroup = new THREE.Group();
      const glassGeo = new THREE.SphereGeometry(2.3, 32, 32);
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.35,
        roughness: 0.05,
        transmission: 0.9,
        ior: 1.45,
        reflectivity: 0.8,
      });
      const glassGlobe = new THREE.Mesh(glassGeo, glassMat);
      premiumPropGroup.add(glassGlobe);

      // Mini 3D Christmas Tree on top of gift box
      const treeGroup = new THREE.Group();
      treeGroup.position.set(0, 0.6, 0);
      const treeMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.5 });
      for (let layer = 0; layer < 3; layer++) {
        const cone = new THREE.Mesh(
          new THREE.ConeGeometry(0.5 - layer * 0.12, 0.5, 16),
          treeMat
        );
        cone.position.y = layer * 0.3;
        treeGroup.add(cone);
      }
      // Golden star on top
      const star = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.12),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xfacc15, emissiveIntensity: 0.8 })
      );
      star.position.y = 1.0;
      treeGroup.add(star);

      premiumPropGroup.add(treeGroup);
      scene.add(premiumPropGroup);
    } else if (theme === 'p_galaxy') {
      // Celestial orbit rings around the gift box
      premiumPropGroup = new THREE.Group();
      for (let r = 0; r < 3; r++) {
        const ringGeo = new THREE.RingGeometry(2.0 + r * 0.45, 2.05 + r * 0.45, 64);
        const ringMat = new THREE.MeshBasicMaterial({
          color: r % 2 === 0 ? themeConfig.glowColor : themeConfig.secondaryColor,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.6 - r * 0.15,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / 3 + r * 0.2;
        ring.rotation.y = r * 0.4;
        premiumPropGroup.add(ring);
      }
      scene.add(premiumPropGroup);
    }

    // --- 6. 3D PARTICLE SYSTEMS ---
    const particleCount = isThemePremium(theme) ? 600 : 350;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 1] = Math.random() * 10 - 2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;

      velocities[i * 3] = (Math.random() - 0.5) * 0.01;
      velocities[i * 3 + 1] = -(Math.random() * 0.02 + 0.008); // Fall down
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.01;
    }

    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    // Particle Material
    const particleMat = new THREE.PointsMaterial({
      color: themeConfig.particleColor,
      size: isThemePremium(theme) ? 0.09 : 0.065,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // --- 7. UNWRAPPING BURST PARTICLES ---
    const burstCount = 180;
    const burstGeo = new THREE.BufferGeometry();
    const burstPositions = new Float32Array(burstCount * 3);
    const burstVelocities = new Float32Array(burstCount * 3);

    for (let i = 0; i < burstCount; i++) {
      burstPositions[i * 3] = 0;
      burstPositions[i * 3 + 1] = 0.5;
      burstPositions[i * 3 + 2] = 0;

      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 0.12 + 0.04;
      burstVelocities[i * 3] = Math.cos(angle) * speed;
      burstVelocities[i * 3 + 1] = Math.random() * 0.14 + 0.06;
      burstVelocities[i * 3 + 2] = Math.sin(angle) * speed;
    }

    burstGeo.setAttribute("position", new THREE.BufferAttribute(burstPositions, 3));
    const burstMat = new THREE.PointsMaterial({
      color: themeConfig.glowColor,
      size: 0.12,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const burstParticles = new THREE.Points(burstGeo, burstMat);
    scene.add(burstParticles);

    // --- 8. MOUSE & TOUCH INTERACTION (PARALLAX) ---
    let targetRotationX = 0;
    let targetRotationY = 0;

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      const rect = container.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((clientY - rect.top) / rect.height) * 2 - 1);

      targetRotationY = x * 0.6;
      targetRotationX = -y * 0.3;
    };

    if (interactive) {
      window.addEventListener("mousemove", handlePointerMove);
      window.addEventListener("touchmove", handlePointerMove, { passive: true });
    }

    // Raycasting for clicking on the 3D gift box
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handleClick = (e: MouseEvent) => {
      if (!onOpenGift || isOpenRef.current) return;
      const rect = container.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -(((e.clientY - rect.top) / rect.height) * 2 + 1);

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(giftGroup.children, true);
      if (intersects.length > 0) {
        onOpenGift();
      }
    };

    container.addEventListener("click", handleClick);

    // --- 9. ANIMATION LOOP ---
    let animationFrameId: number;
    let lidLiftProgress = 0;
    let burstActive = false;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Smooth camera/gift parallax rotation
      giftGroup.rotation.y += (targetRotationY - giftGroup.rotation.y) * 0.05;
      giftGroup.rotation.x += (targetRotationX - giftGroup.rotation.x) * 0.05;

      // Gentle floating animation
      if (!isOpenRef.current) {
        const time = Date.now() * 0.002;
        giftGroup.position.y = Math.sin(time) * 0.08;
        giftGroup.rotation.y += 0.006;
      }

      // Handle Unwrapping Animation
      if (isOpenRef.current) {
        if (lidLiftProgress < 1) {
          lidLiftProgress += 0.035;
          // Smooth easing
          const ease = Math.sin((lidLiftProgress * Math.PI) / 2);
          lidGroup.position.y = (boxSize * 0.45 - 0.2) + ease * 2.2;
          lidGroup.position.z = -ease * 1.5;
          lidGroup.rotation.x = -ease * 0.8;
          lidGroup.rotation.z = ease * 0.3;

          burstActive = true;
          burstMat.opacity = Math.max(0, 1 - lidLiftProgress * 0.9);
        }

        // Expand burst particles
        if (burstActive) {
          const bPositions = burstGeo.attributes.position.array as Float32Array;
          for (let i = 0; i < burstCount; i++) {
            bPositions[i * 3] += burstVelocities[i * 3];
            bPositions[i * 3 + 1] += burstVelocities[i * 3 + 1];
            bPositions[i * 3 + 2] += burstVelocities[i * 3 + 2];
            burstVelocities[i * 3 + 1] -= 0.002; // Gravity
          }
          burstGeo.attributes.position.needsUpdate = true;
        }
      }

      // Animate background particles
      const posArray = particleGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        posArray[i * 3 + 1] += velocities[i * 3 + 1];
        posArray[i * 3] += velocities[i * 3];

        // Reset particle to top if fallen past ground
        if (posArray[i * 3 + 1] < -2.5) {
          posArray[i * 3 + 1] = 6;
          posArray[i * 3] = (Math.random() - 0.5) * 12;
          posArray[i * 3 + 2] = (Math.random() - 0.5) * 10;
        }
      }
      particleGeo.attributes.position.needsUpdate = true;

      // Premium theme prop rotations
      if (premiumPropGroup) {
        premiumPropGroup.rotation.y += 0.008;
      }

      renderer.render(scene, camera);
    };

    animate();

    // --- 10. RESIZE OBSERVER ---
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
      container.removeEventListener("click", handleClick);
      resizeObserver.disconnect();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      burstGeo.dispose();
      burstMat.dispose();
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
