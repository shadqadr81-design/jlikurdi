import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/** Low-poly shards floating around a faceted wire core — echoes the geometric tiger mark. */
export default function HeroScene() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x09090b, 9, 24);
    const camera = new THREE.PerspectiveCamera(45, el.clientWidth / el.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 13);

    scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    const key = new THREE.DirectionalLight(0xff6b1a, 3.2);
    key.position.set(-6, 4, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xf4efe6, 1.6);
    rim.position.set(7, 6, 3);
    scene.add(rim);
    const cool = new THREE.PointLight(0x3fd0e0, 14, 20);
    cool.position.set(5, -4, 4);
    scene.add(cool);

    const world = new THREE.Group();
    scene.add(world);

    // Faceted wire core
    const core = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(3.8, 1)),
      new THREE.LineBasicMaterial({ color: 0xff6b1a, transparent: true, opacity: 0.22 })
    );
    core.position.set(0, 0, -3);
    world.add(core);
    const core2 = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(5.6, 0)),
      new THREE.LineBasicMaterial({ color: 0xf4efe6, transparent: true, opacity: 0.06 })
    );
    core2.position.copy(core.position);
    world.add(core2);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(6.4, 0.012, 8, 200),
      new THREE.MeshBasicMaterial({ color: 0xff6b1a, transparent: true, opacity: 0.35 })
    );
    ring.rotation.x = Math.PI / 2.3;
    ring.position.z = -3;
    world.add(ring);

    // Shards
    const geos = [
      new THREE.IcosahedronGeometry(1, 0),
      new THREE.OctahedronGeometry(1, 0),
      new THREE.TetrahedronGeometry(1, 0),
    ];
    const mats = [
      new THREE.MeshStandardMaterial({ color: 0xff6b1a, roughness: 0.35, metalness: 0.35, flatShading: true }),
      new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.4, metalness: 0.1, flatShading: true }),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.25, metalness: 0.85, flatShading: true }),
      new THREE.MeshStandardMaterial({ color: 0xffa53a, roughness: 0.3, metalness: 0.5, flatShading: true }),
    ];
    type Shard = { mesh: THREE.Mesh; spin: THREE.Vector3; phase: number; base: THREE.Vector3 };
    const shards: Shard[] = [];
    const count = window.innerWidth < 768 ? 22 : 40;
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(geos[i % geos.length], mats[i % 7 === 0 ? 3 : i % mats.length === 3 ? 0 : i % 3]);
      const r = 4.5 + Math.random() * 6;
      const a = Math.random() * Math.PI * 2;
      const base = new THREE.Vector3(Math.cos(a) * r * 1.4, (Math.random() - 0.5) * 9, Math.sin(a) * r * 0.6 - 2);
      mesh.position.copy(base);
      const s = 0.12 + Math.random() * 0.45;
      mesh.scale.setScalar(s);
      mesh.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      world.add(mesh);
      shards.push({
        mesh,
        base,
        phase: Math.random() * Math.PI * 2,
        spin: new THREE.Vector3((Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 0.4),
      });
    }

    // Dust
    const pCount = 700;
    const pos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 30;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 18;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dust = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: 0xffc48a, size: 0.035, transparent: true, opacity: 0.6, depthWrite: false })
    );
    world.add(dust);

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove);

    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    });
    ro.observe(el);

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);

    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;

      if (!reduce) {
        core.rotation.y += dt * 0.12;
        core.rotation.x += dt * 0.05;
        core2.rotation.y -= dt * 0.05;
        ring.rotation.z += dt * 0.1;
        dust.rotation.y += dt * 0.012;
        for (const s of shards) {
          s.mesh.rotation.x += s.spin.x * dt;
          s.mesh.rotation.y += s.spin.y * dt;
          s.mesh.position.y = s.base.y + Math.sin(t * 0.6 + s.phase) * 0.35;
        }
      }
      world.rotation.y = mouse.x * 0.22;
      world.rotation.x = mouse.y * 0.12;
      world.position.y = window.scrollY * 0.004;
      camera.position.z = 13 + Math.min(window.scrollY * 0.004, 4);
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      ro.disconnect();
      io.disconnect();
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      pGeo.dispose();
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={ref} className="absolute inset-0" aria-hidden />;
}
