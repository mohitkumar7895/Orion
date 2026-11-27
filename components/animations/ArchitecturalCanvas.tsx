"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export function ArchitecturalCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.innerWidth < 1024) return; // Keep mobile ultra-fast

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 7;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
    } catch {
      return;
    }
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    container.appendChild(renderer.domElement);

    // Architectural wireframe monolith + golden dust field
    const group = new THREE.Group();
    const boxGeo = new THREE.BoxGeometry(2.6, 3.8, 1.8, 3, 5, 2);
    const edges = new THREE.EdgesGeometry(boxGeo);
    const lineMat = new THREE.LineBasicMaterial({ color: 0xc9a66b, transparent: true, opacity: 0.22 });
    const wireframe = new THREE.LineSegments(edges, lineMat);
    group.add(wireframe);

    const innerGeo = new THREE.BoxGeometry(1.5, 2.5, 1.1, 2, 3, 2);
    const innerWire = new THREE.LineSegments(
      new THREE.EdgesGeometry(innerGeo),
      new THREE.LineBasicMaterial({ color: 0x9b7954, transparent: true, opacity: 0.28 })
    );
    innerWire.position.set(0.6, -0.35, 0.35);
    group.add(innerWire);
    scene.add(group);

    // Subtle floating gold particles
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({ color: 0xc9a66b, size: 0.045, transparent: true, opacity: 0.45 });
    const points = new THREE.Points(pGeo, pMat);
    scene.add(points);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      group.rotation.y += 0.0018;
      group.rotation.x = Math.sin(Date.now() * 0.0003) * 0.08;
      points.rotation.y -= 0.0006;
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      boxGeo.dispose();
      edges.dispose();
      lineMat.dispose();
      innerGeo.dispose();
      pGeo.dispose();
      pMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-75" />;
}
