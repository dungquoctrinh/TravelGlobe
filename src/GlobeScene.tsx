import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Destination } from './types';

interface GlobeSceneProps {
  destination: Destination;
  origin: Destination;
}

function latLngToVector3(lat: number, lng: number, radius: number) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

function makeArc(start: THREE.Vector3, end: THREE.Vector3, radius: number) {
  const mid = start.clone().add(end).normalize().multiplyScalar(radius * 1.45);
  return new THREE.QuadraticBezierCurve3(start, mid, end).getPoints(64);
}

export default function GlobeScene({ destination, origin }: GlobeSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const destinationRef = useRef(destination);
  destinationRef.current = destination;

  const countryDots = useMemo(
    () => [
      [48.8566, 2.3522],
      [35.6762, 139.6503],
      [40.7128, -74.006],
      [25.2048, 55.2708],
      [-8.3405, 115.092],
      [51.5072, -0.1276],
      [-33.8688, 151.2093],
      [1.3521, 103.8198],
      [41.9028, 12.4964],
      [-22.9068, -43.1729],
      [19.4326, -99.1332],
      [-33.9249, 18.4241],
    ],
    [],
  );

  useEffect(() => {
    if (!mountRef.current) return;

    const container = mountRef.current;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 8.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const globe = new THREE.Group();
    globe.rotation.set(-0.15, -0.55, 0.05);
    scene.add(globe);

    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 1024;
    textureCanvas.height = 512;
    const ctx = textureCanvas.getContext('2d')!;
    const seaGradient = ctx.createLinearGradient(0, 0, 1024, 512);
    seaGradient.addColorStop(0, '#0b79a6');
    seaGradient.addColorStop(0.45, '#064f7d');
    seaGradient.addColorStop(1, '#062e58');
    ctx.fillStyle = seaGradient;
    ctx.fillRect(0, 0, 1024, 512);
    [
      ['#6f8f4d', 190, 150, 68, 42, 0.15],
      ['#b69b62', 485, 212, 58, 86, 0.1],
      ['#738f4f', 615, 170, 92, 52, -0.35],
      ['#907a4f', 708, 238, 70, 54, 0.45],
      ['#66874f', 800, 278, 52, 42, -0.18],
      ['#779a5c', 300, 258, 42, 74, 0.25],
      ['#aa8c57', 510, 285, 72, 34, -0.2],
      ['#719254', 870, 355, 42, 34, 0.32],
      ['#977d53', 120, 310, 48, 42, -0.28],
    ].forEach(([color, x, y, w, h, rotation]) => {
      ctx.fillStyle = String(color);
      ctx.beginPath();
      ctx.ellipse(Number(x), Number(y), Number(w), Number(h), Number(rotation), 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = 'rgba(238, 218, 160, .42)';
    for (let i = 0; i < 90; i += 1) {
      const x = Math.random() * 1024;
      const y = Math.random() * 512;
      ctx.beginPath();
      ctx.arc(x, y, Math.random() * 1.8 + 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,255,255,.15)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 9; i += 1) {
      const y = 48 + i * 48;
      ctx.beginPath();
      ctx.moveTo(140, y);
      ctx.bezierCurveTo(330, y - 24, 600, y + 24, 875, y - 4);
      ctx.stroke();
    }
    const texture = new THREE.CanvasTexture(textureCanvas);

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(2.72, 96, 96),
      new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.68,
        metalness: 0.02,
      }),
    );
    globe.add(sphere);

    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(2.93, 96, 96),
      new THREE.MeshBasicMaterial({
        color: '#8fdcff',
        transparent: true,
        opacity: 0.17,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
      }),
    );
    globe.add(atmosphere);

    const grid = new THREE.Mesh(
      new THREE.SphereGeometry(2.875, 48, 24),
      new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true, transparent: true, opacity: 0.05 }),
    );
    globe.add(grid);

    const dotMaterial = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const markerGroup = new THREE.Group();
    countryDots.forEach(([lat, lng]) => {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 16), dotMaterial);
      dot.position.copy(latLngToVector3(lat, lng, 2.91));
      markerGroup.add(dot);
    });
    globe.add(markerGroup);

    const destinationMarker = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 24, 24),
      new THREE.MeshBasicMaterial({ color: '#ff6849' }),
    );
    globe.add(destinationMarker);

    const routeMaterial = new THREE.LineBasicMaterial({ color: '#d8f6ff', transparent: true, opacity: 0.82 });
    let routeLine = new THREE.Line(new THREE.BufferGeometry(), routeMaterial);
    globe.add(routeLine);

    const plane = new THREE.Mesh(
      new THREE.ConeGeometry(0.08, 0.2, 3),
      new THREE.MeshBasicMaterial({ color: '#0aa2c4' }),
    );
    globe.add(plane);

    const ambient = new THREE.AmbientLight('#ffffff', 1.8);
    scene.add(ambient);
    const key = new THREE.DirectionalLight('#ffffff', 2.8);
    key.position.set(-4, 3, 5);
    scene.add(key);
    const rim = new THREE.PointLight('#60d6ff', 3.8, 18);
    rim.position.set(4, 1.8, 3);
    scene.add(rim);

    const starGeometry = new THREE.BufferGeometry();
    const starPositions = new Float32Array(280 * 3);
    for (let i = 0; i < 280; i += 1) {
      starPositions[i * 3] = (Math.random() - 0.5) * 13;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 7;
      starPositions[i * 3 + 2] = -Math.random() * 5 - 1;
    }
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    scene.add(
      new THREE.Points(
        starGeometry,
        new THREE.PointsMaterial({ color: '#ffffff', size: 0.015, transparent: true, opacity: 0.72 }),
      ),
    );

    const updateDestination = () => {
      const dest = destinationRef.current;
      const destVector = latLngToVector3(dest.lat, dest.lng, 2.99);
      const startVector = latLngToVector3(origin.lat, origin.lng, 2.97);
      destinationMarker.position.copy(destVector);
      const points = makeArc(startVector, destVector, 3);
      routeLine.geometry.dispose();
      routeLine.geometry = new THREE.BufferGeometry().setFromPoints(points);
      plane.position.copy(points[Math.floor(points.length * 0.72)]);
      plane.lookAt(points[Math.floor(points.length * 0.82)] ?? destVector);
      const targetY = THREE.MathUtils.degToRad(-dest.lng - 30);
      const targetX = THREE.MathUtils.degToRad(dest.lat * 0.35 - 10);
      globe.userData.targetRotation = { x: targetX, y: targetY };
    };

    updateDestination();

    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const target = globe.userData.targetRotation ?? { x: -0.15, y: -0.55 };
      globe.rotation.x += (target.x - globe.rotation.x) * 0.035;
      globe.rotation.y += (target.y - globe.rotation.y) * 0.035;
      globe.rotation.z = Math.sin(Date.now() * 0.00045) * 0.035;
      destinationMarker.scale.setScalar(1 + Math.sin(Date.now() * 0.005) * 0.24);
      renderer.render(scene, camera);
    };
    animate();

    const resize = () => {
      if (!container.clientWidth || !container.clientHeight) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(container);

    const interval = window.setInterval(updateDestination, 160);

    return () => {
      window.clearInterval(interval);
      cancelAnimationFrame(frame);
      observer.disconnect();
      routeLine.geometry.dispose();
      routeMaterial.dispose();
      renderer.dispose();
      texture.dispose();
      container.removeChild(renderer.domElement);
    };
  }, [countryDots, origin.lat, origin.lng]);

  return <div className="globe-scene" ref={mountRef} aria-label={`Globe focused on ${destination.city}`} />;
}
