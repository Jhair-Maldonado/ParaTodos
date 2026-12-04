import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SHAPES, shapeFor } from '../../data/garmentShapes';
import { colorInfo, isLight } from '../../data/colorInfo';

// Vista 3D de la prenda, construida a partir de la misma silueta que la ilustración 2D.
// El volumen se pinta con el color exacto de la variante elegida, de modo que lo que
// se ve en 3D coincide siempre con el nombre del color. Se gira con el dedo, el mouse
// o las flechas del teclado. Se carga solo en el detalle de producto.

const DEPTH = 8;
const BEVEL = 13;
const FRONT_Z = DEPTH + BEVEL + 0.6;

// Textura de tejido generada en el navegador: da relieve sin cambiar el color
const fabricTexture = () => {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#808080';
  g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 4) {
    for (let x = 0; x < 128; x += 4) {
      const v = 112 + ((x / 4 + y / 4) % 2) * 32 + Math.random() * 14;
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(x, y, 4, 4);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / 24, 1 / 24);
  return t;
};

const stripeTexture = (a, b) => {
  const c = document.createElement('canvas');
  c.width = 4; c.height = 20;
  const g = c.getContext('2d');
  g.fillStyle = a; g.fillRect(0, 0, 4, 10);
  g.fillStyle = b; g.fillRect(0, 10, 4, 10);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.NearestFilter;
  t.repeat.set(1 / 200, 1 / 20);
  return t;
};

const loader = new SVGLoader();
const svgPaths = (d) => loader.parse(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 230"><path d="${d}"/></svg>`).paths;

const buildGarment = (product, colorName, bump) => {
  const shape = SHAPES[shapeFor(product)];
  const info = colorInfo(colorName || product.colorText);
  const group = new THREE.Group();

  const material = new THREE.MeshStandardMaterial({
    color: info.stripe ? 0xffffff : info.hex,
    map: info.stripe ? stripeTexture(info.hex, info.stripe) : null,
    roughness: 0.92,
    metalness: 0,
    bumpMap: bump,
    bumpScale: 0.6,
  });

  svgPaths(shape.body).forEach((p) => {
    SVGLoader.createShapes(p).forEach((s) => {
      const geo = new THREE.ExtrudeGeometry(s, {
        depth: DEPTH, bevelEnabled: true, bevelThickness: BEVEL, bevelSize: 8, bevelSegments: 12, curveSegments: 32,
      });
      group.add(new THREE.Mesh(geo, material));
    });
  });

  // Costuras y botones sobre la cara frontal
  const lineColor = isLight(info.hex) ? 0x2b3552 : 0xffffff;
  const seamMat = new THREE.MeshStandardMaterial({ color: lineColor, roughness: 1, transparent: true, opacity: isLight(info.hex) ? 0.55 : 0.45 });
  shape.details.forEach((d) => {
    svgPaths(d).forEach((p) => p.subPaths.forEach((sp) => {
      const pts = sp.getPoints(12).map((v) => new THREE.Vector3(v.x, v.y, FRONT_Z));
      if (pts.length < 2) return;
      const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, pts.length * 4, 1.4, 6, false), seamMat));
    }));
  });
  (shape.dots || []).forEach(([x, y]) => {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(3.6, 16, 12), seamMat);
    dot.position.set(x, y, FRONT_Z - 0.5);
    group.add(dot);
  });

  // El SVG crece hacia abajo; se invierte Y y se centra en el origen
  group.scale.set(1, -1, 1);
  const box = new THREE.Box3().setFromObject(group);
  const center = box.getCenter(new THREE.Vector3());
  const pivot = new THREE.Group();
  group.position.set(-center.x, -center.y, -center.z);
  pivot.add(group);
  return pivot;
};

// Foto real en 3D: la silueta recortada de la foto se extruye y la foto se pega en el frente.
// Así la prenda que se gira es la de la foto, con su tono real.
// Tamaño máximo en la escena (la cámara ve ~280 de alto y ~225 de ancho); deja margen para girar
const PHOTO_MAX_H = 215;
const PHOTO_MAX_W = 175;
const buildPhotoGarment = (data, texture) => {
  const s = Math.min(PHOTO_MAX_H / data.h, PHOTO_MAX_W / data.w);
  const shape = new THREE.Shape();
  for (let i = 0; i < data.pts.length; i += 2) {
    const x = data.pts[i] * s; const y = (data.h - data.pts[i + 1]) * s;
    if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
  }
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.repeat.set(1 / (data.w * s), 1 / (data.h * s));
  texture.anisotropy = 4;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 6, bevelEnabled: true, bevelThickness: 5, bevelSize: 2.5, bevelSegments: 6, curveSegments: 4,
  });
  const face = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.9, metalness: 0 });
  const edge = new THREE.MeshStandardMaterial({ color: data.side, roughness: 0.95, metalness: 0 });
  const mesh = new THREE.Mesh(geo, [face, edge]);
  const box = new THREE.Box3().setFromObject(mesh);
  const center = box.getCenter(new THREE.Vector3());
  mesh.position.set(-center.x, -center.y, -center.z);
  const pivot = new THREE.Group();
  pivot.add(mesh);
  return pivot;
};

const disposeTree = (obj) => obj.traverse((o) => {
  if (o.geometry) o.geometry.dispose();
  (Array.isArray(o.material) ? o.material : o.material ? [o.material] : []).forEach((m) => { m.map?.dispose(); m.dispose(); });
});

const Garment3D = ({ product, colorName, photo3d, reducedMotion, onReady, apiRef, onPhotoError }) => {
  const mountRef = useRef(null);
  const stateRef = useRef(null);

  // Escena, cámara y controles: se crean una vez
  useEffect(() => {
    const mount = mountRef.current;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping; // sin alterar el tono del color
    mount.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-hidden', 'true');

    const scene = new THREE.Scene();
    // Luz muy pareja: el frente se ve casi con el color exacto
    scene.add(new THREE.HemisphereLight(0xffffff, 0xdde3ee, 2.1));
    const key = new THREE.DirectionalLight(0xffffff, 1.1);
    key.position.set(120, 200, 400);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xffffff, 0.5);
    rim.position.set(-300, 50, -200);
    scene.add(rim);

    const camera = new THREE.PerspectiveCamera(28, 1, 1, 3000);
    camera.position.set(0, 0, 560);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = !reducedMotion;
    controls.dampingFactor = 0.08;
    controls.minPolarAngle = Math.PI / 2 - 0.5;
    controls.maxPolarAngle = Math.PI / 2 + 0.5;
    // Deslizar en vertical sigue desplazando la página en el celular; en horizontal gira la prenda
    renderer.domElement.style.touchAction = 'pan-y';

    const bump = fabricTexture();
    const holder = new THREE.Group();
    holder.rotation.y = -0.3; // leve giro inicial para que se note el volumen
    scene.add(holder);

    const resize = () => {
      const w = mount.clientWidth; const h = mount.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(mount);
    resize();

    let target = null; // giro animado pedido por botones o teclado
    let frame;
    const loop = () => {
      frame = requestAnimationFrame(loop);
      if (target !== null) {
        const diff = target - holder.rotation.y;
        if (reducedMotion || Math.abs(diff) < 0.002) { holder.rotation.y = target; target = null; } else holder.rotation.y += diff * 0.15;
      }
      controls.update();
      renderer.render(scene, camera);
    };
    loop();

    stateRef.current = { scene, holder, bump, controls, camera };
    if (apiRef) {
      apiRef.current = {
        rotateBy: (rad) => { target = (target ?? holder.rotation.y) + rad; },
        front: () => { controls.reset(); target = Math.round(holder.rotation.y / (2 * Math.PI)) * 2 * Math.PI; },
        back: () => { controls.reset(); target = Math.round(holder.rotation.y / (2 * Math.PI)) * 2 * Math.PI + Math.PI; },
      };
    }
    onReady?.();

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      controls.dispose();
      disposeTree(scene);
      bump.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      if (apiRef) apiRef.current = null;
    };
  }, [reducedMotion, onReady, apiRef]);

  // Prenda: se reconstruye al cambiar de producto o de color
  useEffect(() => {
    const st = stateRef.current;
    if (!st) return undefined;
    let model = null;
    let cancelled = false;
    const show = (m) => {
      if (cancelled) { disposeTree(m); return; }
      model = m;
      st.holder.add(m);
    };
    if (photo3d) {
      Promise.all([
        fetch(`${photo3d}.json`).then((r) => { if (!r.ok) throw new Error('sin silueta'); return r.json(); }),
        new THREE.TextureLoader().loadAsync(`${photo3d}.webp`),
      ])
        .then(([data, tex]) => show(buildPhotoGarment(data, tex)))
        .catch(() => { if (!cancelled) { show(buildGarment(product, colorName, st.bump)); onPhotoError?.(); } });
    } else {
      show(buildGarment(product, colorName, st.bump));
    }
    return () => {
      cancelled = true;
      if (model) { st.holder.remove(model); disposeTree(model); }
    };
  }, [product, colorName, photo3d, reducedMotion, onPhotoError]);

  return <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />;
};

export default Garment3D;
