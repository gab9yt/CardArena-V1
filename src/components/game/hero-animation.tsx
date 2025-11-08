'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import './hero-animation.css';

const HeroAnimation = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Scene, camera, renderer
    const scene = new THREE.Scene();
    const canvas = canvasRef.current;
    const sizes = { width: window.innerWidth, height: window.innerHeight };

    const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height);
    camera.position.set(0, 2, 2);
    scene.add(camera);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true });
    renderer.setSize(sizes.width, sizes.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.setClearColor(0x000000, 0);

    // Group for statue + torus
    const group = new THREE.Group();
    scene.add(group);

    // Torus lumineux
    const torusMat = new THREE.MeshStandardMaterial({ color: 0x2555FD, emissive: 0x2555FD, emissiveIntensity: 5, wireframe: true });
    const torusGeo = new THREE.TorusGeometry(0.2, 0.04, 4, 20);
    const torus = new THREE.Mesh(torusGeo, torusMat);
    torus.position.set(0, 1.8, 0);
    group.add(torus);

    // Lumières
    const torusLight = new THREE.PointLight(0xffffff, 0.01, 0.25, 0.0004);
    torusLight.position.set(0, 1.8, -2);
    scene.add(torusLight);

    const spotLight = new THREE.SpotLight(0xffffff, 17, 100, 10, 10);
    spotLight.position.set(0, 3, 0.5);
    spotLight.castShadow = true;
    scene.add(spotLight);

    const rimLight = new THREE.PointLight(0xffffff, 20, 1, 1.5);
    rimLight.position.set(1, 1, 1);
    scene.add(rimLight);

    // Bloom
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(sizes.width, sizes.height), 1, 1.0, 0));

    // Charger le modèle 3D
    const loader = new GLTFLoader();
    loader.load(
      "https://raw.githubusercontent.com/Sabur-Ahemad/roman-godess-3d/main/flora/scene.gltf",
      (gltf) => {
        const mesh = gltf.scene;
        mesh.traverse(child => { if ((child as THREE.Mesh).isMesh) { child.castShadow = true; child.receiveShadow = true; } });
        mesh.position.set(0, 10.8, -15);
        group.add(mesh);
        setIsLoading(false);
      },
      undefined,
      (err) => {
        console.error(err);
        setIsLoading(false); // Also hide preloader on error
      }
    );

    // Animation
    let time = 0;
    let animationFrameId: number;
    const tick = () => {
      time += 0.02;
      torusLight.intensity = 0.01 + Math.sin(time) * 10;
      torus.rotation.z += 0.01;
      composer.render();
      animationFrameId = requestAnimationFrame(tick);
    };
    tick();

    // Resize
    const handleResize = () => {
      sizes.width = window.innerWidth;
      sizes.height = window.innerHeight;
      camera.aspect = sizes.width / sizes.height;
      camera.updateProjectionMatrix();
      renderer.setSize(sizes.width, sizes.height);
      composer.setSize(sizes.width, sizes.height);
    };
    window.addEventListener("resize", handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      // Proper disposal of Three.js objects
      renderer.dispose();
      scene.traverse(object => {
        if (object instanceof THREE.Mesh) {
          if (object.geometry) object.geometry.dispose();
          if (object.material) {
            if (Array.isArray(object.material)) {
                object.material.forEach(material => material.dispose());
            } else {
                object.material.dispose();
            }
          }
        }
      });
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="webgl"></canvas>
      {isLoading && <div id="preloader">Loading model...</div>}
    </>
  );
};

export default HeroAnimation;
