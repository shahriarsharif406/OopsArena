'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

// Open-air stone arena at golden hour with two team towers.
export default function Arena({ scores = [2, 3], goal = 8, smash = 0, winner = -1 }) {
  const host = useRef(null);
  const live = useRef(scores);
  live.current = scores;
  const fx = useRef({ smash, winner });
  fx.current = { smash, winner };

  useEffect(() => {
    const el = host.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch { return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(46, 1, 0.1, 300);

    const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 p;void main(){float h=clamp(p.y/70.,0.,1.);vec3 a=vec3(1.,.66,.36),b=vec3(1.,.45,.52),c=vec3(.13,.62,.86);vec3 col=h<.25?mix(a,b,h/.25):mix(b,c,clamp((h-.25)/.5,0.,1.));gl_FragColor=vec4(col,1.);}',
    }));
    scene.add(sky);
    scene.add(new THREE.HemisphereLight(0xbfe8ff, 0x5b8f3a, 1.5));
    const sun = new THREE.DirectionalLight(0xffd9a0, 2.4);
    sun.position.set(-14, 18, 10); sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20 });
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun);

    const mat = (color, rough = 0.85) => new THREE.MeshStandardMaterial({ color, roughness: rough, flatShading: true });
    const add = (geo, m, x = 0, y = 0, z = 0) => {
      const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; scene.add(o); return o;
    };
    add(new THREE.CylinderGeometry(80, 80, 1, 48), mat(0x5fae45), 0, -1, 0);
    add(new THREE.CylinderGeometry(9, 9.4, 0.6, 64), mat(0xe8c48f), 0, -0.25, 0);
    // terraced seating behind the court
    for (let t = 0; t < 4; t++) for (let i = 0; i < 26; i++) {
      const a = Math.PI + (i / 25) * Math.PI, r = 11 + t * 1.5;
      const s = add(new THREE.BoxGeometry(r * 0.118, 0.8, 1.45), mat(t % 2 ? 0xd9a873 : 0xc98f62), Math.cos(a) * r, t * 0.8, Math.sin(a) * r);
      s.rotation.y = -a + Math.PI / 2;
    }
    // trees and distant hills
    for (let i = 0; i < 34; i++) {
      const a = Math.PI * 0.9 + (i / 33) * Math.PI * 1.2, r = 20 + ((i * 7) % 6), x = Math.cos(a) * r, z = Math.sin(a) * r, k = 1 + ((i * 3) % 4) * 0.18;
      add(new THREE.CylinderGeometry(0.2, 0.3, 2 * k, 6), mat(0x8a5a35), x, k, z);
      add(new THREE.IcosahedronGeometry(1.5 * k, 1), mat([0x2f8f46, 0x3fa34d, 0x77b843][i % 3]), x, 2.8 * k, z);
    }
    [[-38, -45, 20], [5, -60, 28], [42, -40, 18]].forEach(([x, z, r]) => add(new THREE.SphereGeometry(r, 24, 12), mat(0x3d9c7a), x, -r * 0.55, z));

    const teams = [0xff5a3d, 0x00b8a9].map((color, i) => {
      const x = i ? 3.6 : -3.6;
      const blocks = Array.from({ length: goal }, (_, n) => {
        const b = add(new THREE.BoxGeometry(2, 0.55, 2), mat(n % 2 ? color : new THREE.Color(color).offsetHSL(0, 0, 0.1), 0.5), x, 0.35 + n * 0.58, -1);
        b.scale.setScalar(0.001); return b;
      });
      const pole = add(new THREE.CylinderGeometry(0.07, 0.07, 2, 8), mat(0xfff1d0), x, 1, -1);
      const flagGeo = new THREE.PlaneGeometry(1.5, 0.9, 12, 4);
      const flag = add(flagGeo, new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide }), x + 0.8, 1.6, -1);
      return { x, blocks, pole, flag, base: flagGeo.attributes.position.array.slice() };
    });

    // The 'Oops' crystal: it shatters when a mistake gets fixed.
    const rock = add(new THREE.IcosahedronGeometry(1.25, 0), new THREE.MeshStandardMaterial({ color: 0x8b4dff, emissive: 0x3a1090, roughness: 0.25, metalness: 0.2, flatShading: true }), 0, 2.4, 0.6);
    add(new THREE.CylinderGeometry(1.1, 1.4, 0.7, 8), mat(0xfff1d0), 0, 0.35, 0.6);
    const colors = [0xffc53d, 0xff5a3d, 0x00b8a9, 0x8b4dff, 0xffffff];
    const bit = new THREE.TetrahedronGeometry(0.22);
    const bits = Array.from({ length: 140 }, (_, n) => {
      const b = add(bit, new THREE.MeshBasicMaterial({ color: colors[n % colors.length] }));
      b.visible = false; b.userData = { v: new THREE.Vector3(), life: 0 }; return b;
    });
    const burst = (x, y, z, n, power) => {
      let left = n;
      for (const b of bits) {
        if (b.userData.life > 0) continue;
        b.position.set(x, y, z); b.visible = true; b.userData.life = 1 + Math.random();
        b.userData.v.set(Math.random() - 0.5, Math.random() * 0.9 + 0.2, Math.random() - 0.5).multiplyScalar(power);
        if (--left <= 0) break;
      }
    };
    let seenSmash = fx.current.smash, hit = 0, last = 0, firework = 0;

    const size = () => {
      const w = el.clientWidth || 1, h = el.clientHeight || 1;
      renderer.setSize(w, h); cam.aspect = w / h; cam.fov = w / h < 1 ? 66 : 46; cam.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(size); ro.observe(el); size();

    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame;
    const draw = (ms) => {
      const t = calm ? 0 : ms / 1000;
      teams.forEach((tm, i) => {
        const score = Math.min(live.current[i] || 0, goal);
        tm.blocks.forEach((b, n) => b.scale.setScalar(THREE.MathUtils.lerp(b.scale.x, n < score ? 1 : 0.001, calm ? 1 : 0.12)));
        const top = score * 0.58 + 0.1;
        tm.pole.position.y = top + 1; tm.flag.position.y = top + 1.6;
        const p = tm.flag.geometry.attributes.position;
        for (let v = 0; v < p.count; v++) {
          const bx = tm.base[v * 3];
          p.setZ(v, Math.sin(bx * 4 - t * 5) * 0.12 * (bx + 0.75));
        }
        p.needsUpdate = true;
      });
      const dt = Math.min((ms - last) / 1000 || 0.016, 0.05); last = ms;
      if (fx.current.smash !== seenSmash) {
        seenSmash = fx.current.smash;
        if (seenSmash) { hit = 1; if (!calm) burst(0, 2.4, 0.6, 70, 9); }
      }
      hit = Math.max(0, hit - dt * 0.8);
      rock.rotation.y = t * 0.6; rock.rotation.x = t * 0.23;
      rock.position.y = 2.4 + Math.sin(t * 1.7) * 0.14;
      rock.scale.setScalar(hit > 0.45 ? 0.001 : 1 - hit);
      const win = fx.current.winner;
      if (win >= 0 && !calm && (firework -= dt) <= 0) { firework = 0.45; burst((win ? 3.6 : -3.6) + Math.random() * 3 - 1.5, 6 + Math.random() * 2, -1, 40, 6); }
      for (const b of bits) {
        const u = b.userData;
        if (u.life <= 0) continue;
        u.life -= dt; u.v.y -= 9 * dt; b.position.addScaledVector(u.v, dt); b.rotation.x += dt * 7; b.rotation.z += dt * 5;
        if (u.life <= 0) b.visible = false;
      }
      const sway = Math.sin(t * 0.25) * 0.22 + (win >= 0 ? (win ? 0.18 : -0.18) : 0);
      const dist = 13.5 - (calm ? 0 : hit * 1.6);
      cam.position.set(Math.sin(sway) * dist, 7, Math.cos(sway) * dist);
      cam.lookAt(0, 2.2, -1.5);
      renderer.render(scene, cam);
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame); ro.disconnect();
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
      renderer.dispose(); renderer.domElement.remove();
    };
  }, [goal]);

  return <div ref={host} className="arena" role="img" aria-label={`Arena. Coral team ${scores[0]}, teal team ${scores[1]}.`} />;
}
