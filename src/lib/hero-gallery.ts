import { localeBase } from '../i18n/ui';
import {
  drawBookplateCanvas,
  isDarkTheme,
  isReducedMotion,
  watchEnvironment,
  type HeroCoverItem,
} from './hero-cover-canvas';

const EBRU_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Autonomous living Ebru marbled-paper shader (no pointer disturbance)
const EBRU_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec2 uResolution;
  uniform float uDark;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 m = mat2(0.8, -0.6, 0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = m * p * 2.04;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 aspect = vec2(uResolution.x / max(1.0, uResolution.y), 1.0);
    vec2 p = (vUv - 0.5) * aspect * 2.0;

    float t = uTime * 0.045;
    vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(4.7, 1.8 - t * 0.7)));
    vec2 r = vec2(
      fbm(p + 3.0 * q + vec2(1.7, 9.2) + t * 0.4),
      fbm(p + 3.0 * q + vec2(8.3, 2.8) - t * 0.3)
    );
    float f = fbm(p + 2.4 * r);

    float fDx = fbm(p + vec2(0.014, 0.0) + 2.4 * r) - f;
    float fDy = fbm(p + vec2(0.0, 0.014) + 2.4 * r) - f;
    vec3 normal = normalize(vec3(-fDx * 12.0, -fDy * 12.0, 1.0));
    vec3 lightDir = normalize(vec3(0.45, 0.55, 0.7));
    float spec = pow(max(dot(normal, lightDir), 0.0), 14.0);

    float inkVein = smoothstep(0.455, 0.498, abs(fract(f * 3.4) - 0.5));
    float goldVein = smoothstep(0.484, 0.5, abs(fract(f * 6.8 + 0.22) - 0.5));
    float paperGrain = (noise(vUv * 220.0) - 0.5) * 0.02;

    vec3 lPaper = vec3(0.976, 0.964, 0.934);
    vec3 lSage = vec3(0.85, 0.90, 0.835);
    vec3 lInk = vec3(0.20, 0.35, 0.28);
    vec3 lGold = vec3(0.58, 0.44, 0.17);
    vec3 lightCol = mix(lPaper, lSage, smoothstep(0.26, 0.78, f));
    lightCol = mix(lightCol, lInk, inkVein * 0.28);
    lightCol = mix(lightCol, lGold, goldVein * (0.48 + spec * 0.52)) + paperGrain;

    vec3 dBase = vec3(0.086, 0.090, 0.088);
    vec3 dMoss = vec3(0.135, 0.150, 0.140);
    vec3 dSage = vec3(0.28, 0.36, 0.31);
    vec3 dGold = vec3(0.84, 0.73, 0.50);
    vec3 darkCol = mix(dBase, dMoss, smoothstep(0.22, 0.8, f));
    darkCol = mix(darkCol, dSage, inkVein * 0.34);
    darkCol = mix(darkCol, dGold, goldVein * (0.48 + spec * 0.65)) + paperGrain * 0.6;

    float vig = smoothstep(1.38, 0.28, length(vUv - 0.5));
    vec3 col = mix(lightCol, darkCol, uDark) * mix(0.94, 1.0, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const BOOK_CURVE_VERTEX = /* glsl */ `
  uniform float uVelocity;
  uniform float uHover;
  uniform float uHeight;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float normY = clamp((pos.y + uHeight * 0.5) / uHeight, 0.0, 1.0);
    float normX = clamp((pos.x + 0.56) / 1.12, 0.0, 1.0);
    float wave = sin(normY * 3.14159265);
    float bend = sin(normX * 3.14159265) * 0.028 * uHover;
    pos.z += wave * uVelocity * 0.2 + bend;
    pos.x -= wave * uVelocity * 0.045;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const BOOK_CURVE_FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uHover;
  uniform float uTime;
  uniform float uMeshAspect;
  uniform float uTexAspect;
  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;
    if (uTexAspect > uMeshAspect) {
      float scale = uMeshAspect / uTexAspect;
      uv.x = (uv.x - 0.5) * scale + 0.5;
    } else if (uTexAspect < uMeshAspect) {
      float scale = uTexAspect / uMeshAspect;
      uv.y = (uv.y - 0.5) * scale + 0.5;
    }

    vec4 tex = texture2D(uMap, uv);

    // Subtle cloth-bound spine crease & framing border
    float spineShadow = mix(0.84, 1.0, smoothstep(0.0, 0.075, vUv.x));
    float frameBorder = step(0.014, vUv.x) * step(vUv.x, 0.986) * step(0.011, vUv.y) * step(vUv.y, 0.989);
    float diag = vUv.x * 0.7 + vUv.y * 0.5;
    float sheen = exp(-pow((diag - fract(uTime * 0.22) * 1.6) * 5.0, 2.0)) * 0.16 * uHover;

    vec3 col = tex.rgb * spineShadow * mix(0.92, 1.0, frameBorder) + vec3(0.98, 0.94, 0.84) * sheen;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const BOOK_BODY_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    float pageLines = 0.96 + 0.04 * sin(vUv.x * 90.0);
    gl_FragColor = vec4(uColor * pageLines, 1.0);
  }
`;

function createShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
    grad.addColorStop(0, 'rgba(14, 20, 16, 0.28)');
    grad.addColorStop(0.55, 'rgba(14, 20, 16, 0.12)');
    grad.addColorStop(1, 'rgba(14, 20, 16, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  return canvas;
}

export async function mountHeroGallery(
  host: HTMLElement,
  covers: HeroCoverItem[],
  locale: 'en' | 'ar',
): Promise<() => void> {
  const stage = host.querySelector<HTMLElement>('[data-hero-canvas]');
  if (!stage || !covers.length) return () => {};

  let three: typeof import('three');
  try {
    three = await import('three');
  } catch {
    return () => {};
  }

  let renderer: import('three').WebGLRenderer;
  try {
    renderer = new three.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch {
    return () => {};
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = three.SRGBColorSpace;
  stage.replaceChildren(renderer.domElement);

  let dark = isDarkTheme();
  const isRtl = document.documentElement.dir === 'rtl';

  // Background Pass: Autonomous Living Ebru
  const bgScene = new three.Scene();
  const bgCam = new three.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const bgUniforms = {
    uTime: { value: 2.0 },
    uResolution: { value: new three.Vector2(1, 1) },
    uDark: { value: dark ? 1 : 0 },
  };
  const bgGeo = new three.PlaneGeometry(2, 2);
  const bgMat = new three.ShaderMaterial({
    vertexShader: EBRU_VERTEX,
    fragmentShader: EBRU_FRAGMENT,
    uniforms: bgUniforms,
    depthWrite: false,
  });
  bgScene.add(new three.Mesh(bgGeo, bgMat));

  // Foreground Pass: Elevated 3D Curved Gallery
  const fgScene = new three.Scene();
  const fgCam = new three.PerspectiveCamera(34, 1, 0.1, 35);
  fgCam.position.set(0, 0.04, 7.65);

  const arcGroup = new three.Group();
  fgScene.add(arcGroup);

  const count = 9;
  const radius = 5.15;
  const arcSpan = 1.9;
  const bookW = 1.08;
  const bookH = 1.5;
  const meshAspect = bookW / bookH;

  const frontGeo = new three.PlaneGeometry(bookW, bookH, 16, 22);
  const bodyGeo = new three.BoxGeometry(1.1, 1.52, 0.085, 8, 22, 1);
  const shadowGeo = new three.PlaneGeometry(1.45, 1.85);
  const shadowTex = new three.CanvasTexture(createShadowTexture());
  const shadowMat = new three.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });

  interface GalleryBook {
    group: import('three').Group;
    frontMesh: import('three').Mesh;
    mat: import('three').ShaderMaterial;
    bodyMat: import('three').ShaderMaterial;
    item: HeroCoverItem;
    baseAngle: number;
    staggerY: number;
    hoverAmount: number;
    hasPhotoCover: boolean;
  }

  const books: GalleryBook[] = [];
  const loader = new three.TextureLoader();
  loader.setCrossOrigin('anonymous');
  const bodyColor = () => new three.Color(dark ? 0x262f26 : 0xe4dfd0);
  let disposed = false;

  for (let i = 0; i < count; i++) {
    const item = covers[i % covers.length];
    const canvasTex = new three.CanvasTexture(drawBookplateCanvas(item, dark));
    canvasTex.colorSpace = three.SRGBColorSpace;

    const sharedVel = { value: 0 };
    const sharedHover = { value: 0 };

    const mat = new three.ShaderMaterial({
      vertexShader: BOOK_CURVE_VERTEX,
      fragmentShader: BOOK_CURVE_FRAGMENT,
      uniforms: {
        uMap: { value: canvasTex },
        uVelocity: sharedVel,
        uHover: sharedHover,
        uHeight: { value: bookH },
        uTime: { value: 0 },
        uMeshAspect: { value: meshAspect },
        uTexAspect: { value: meshAspect },
      },
    });

    const bodyMat = new three.ShaderMaterial({
      vertexShader: BOOK_CURVE_VERTEX,
      fragmentShader: BOOK_BODY_FRAGMENT,
      uniforms: {
        uVelocity: sharedVel,
        uHover: sharedHover,
        uHeight: { value: 1.52 },
        uColor: { value: bodyColor() },
      },
    });

    const group = new three.Group();
    const shadowMesh = new three.Mesh(shadowGeo, shadowMat);
    shadowMesh.position.set(0.06, -0.09, -0.09);

    const spineMesh = new three.Mesh(bodyGeo, bodyMat);
    const frontMesh = new three.Mesh(frontGeo, mat);
    frontMesh.position.z = 0.046;
    group.add(shadowMesh, spineMesh, frontMesh);

    const t = i / (count - 1) - 0.5;
    const baseAngle = t * arcSpan;
    const staggerY = ((i % 2 === 0 ? 1 : -1) * 0.085) - Math.abs(t) * 0.14;
    group.position.set(Math.sin(baseAngle) * radius, staggerY, Math.cos(baseAngle) * radius - radius + 1.0);
    group.rotation.y = -baseAngle * 0.85;
    arcGroup.add(group);

    const entry: GalleryBook = {
      group,
      frontMesh,
      mat,
      bodyMat,
      item,
      baseAngle,
      staggerY,
      hoverAmount: 0,
      hasPhotoCover: false,
    };
    books.push(entry);

    if (item.imageUrl) {
      loader.load(
        item.imageUrl,
        (photoTex) => {
          if (disposed) {
            photoTex.dispose();
            return;
          }
          photoTex.colorSpace = three.SRGBColorSpace;
          const img = photoTex.image as { width?: number; height?: number } | undefined;
          if (img?.width && img?.height) {
            entry.mat.uniforms.uTexAspect.value = img.width / img.height;
          }
          entry.mat.uniforms.uMap.value.dispose();
          entry.mat.uniforms.uMap.value = photoTex;
          entry.hasPhotoCover = true;
        },
        undefined,
        () => {
          /* Keep bookplate if cover host fails. */
        },
      );
    }
  }

  // Quiet floating caption shown only when hovering a book
  const base = localeBase(locale);
  const captionBar = document.createElement('a');
  captionBar.className = 'hero-book-caption';
  captionBar.hidden = true;
  captionBar.href = `${base}catalogue/`;
  stage.append(captionBar);

  const raycaster = new three.Raycaster();
  const pointerNdc = new three.Vector2(99, 99);
  let targetScroll = 0;
  let currentScroll = 0;
  let scrollVelocity = 0;
  let dragging = false;
  let dragStartX = 0;
  let hoveredIndex = -1;

  const onPointerMove = (e: PointerEvent) => {
    const r = stage.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
    const ny = -((e.clientY - r.top) / Math.max(1, r.height)) * 2 + 1;
    pointerNdc.set(nx, ny);

    if (dragging) {
      targetScroll = Math.max(-0.58, Math.min(0.58, targetScroll + (e.clientX - dragStartX) * 0.002));
      dragStartX = e.clientX;
    } else {
      targetScroll = -nx * 0.28;
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    dragging = true;
    dragStartX = e.clientX;
  };
  const onPointerUp = (e: PointerEvent) => {
    const moved = Math.abs(e.clientX - dragStartX);
    dragging = false;
    if (moved < 6 && hoveredIndex >= 0) {
      const target = books[hoveredIndex]?.item;
      if (target) window.location.assign(`${base}resources/${target.id}/`);
    }
  };
  const onPointerLeave = () => {
    dragging = false;
    pointerNdc.set(99, 99);
    hoveredIndex = -1;
    captionBar.hidden = true;
    stage.style.cursor = '';
  };

  stage.addEventListener('pointermove', onPointerMove, { passive: true });
  stage.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  stage.addEventListener('pointerleave', onPointerLeave);

  function resize() {
    const r = stage.getBoundingClientRect();
    const w = Math.max(1, r.width);
    const h = Math.max(1, r.height);
    fgCam.aspect = w / h;
    fgCam.updateProjectionMatrix();
    const offset = w < 760 ? 0 : Math.min(2.45, Math.max(1.6, fgCam.aspect * 1.1));
    arcGroup.position.x = isRtl ? -offset : offset;
    arcGroup.position.y = w < 760 ? -0.35 : 0;
    bgUniforms.uResolution.value.set(w, h);
    renderer.setSize(w, h, false);
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(stage);

  const stopEnv = watchEnvironment(() => {
    const nextDark = isDarkTheme();
    if (nextDark !== dark) {
      dark = nextDark;
      bgUniforms.uDark.value = dark ? 1 : 0;
      const nextColor = bodyColor();
      for (const b of books) {
        b.bodyMat.uniforms.uColor.value.copy(nextColor);
        if (!b.hasPhotoCover) {
          b.mat.uniforms.uMap.value.dispose();
          b.mat.uniforms.uMap.value = new three.CanvasTexture(drawBookplateCanvas(b.item, dark));
          b.mat.uniforms.uMap.value.colorSpace = three.SRGBColorSpace;
          b.mat.uniforms.uTexAspect.value = meshAspect;
        }
      }
    }
  });

  renderer.autoClear = false;
  let raf = 0;
  let visible = true;
  const start = performance.now();

  function renderFrame(now: number) {
    const t = (now - start) / 1000;
    const reduced = isReducedMotion();

    const prevScroll = currentScroll;
    currentScroll += (targetScroll - currentScroll) * (reduced ? 1 : 0.068);
    scrollVelocity += ((currentScroll - prevScroll) * 12 - scrollVelocity) * 0.16;
    const clampedVel = reduced ? 0 : Math.max(-0.55, Math.min(0.55, scrollVelocity));

    raycaster.setFromCamera(pointerNdc, fgCam);
    const hits = raycaster.intersectObjects(books.map((b) => b.frontMesh));
    const hitMesh = hits[0]?.object;
    const nextHover = hitMesh ? books.findIndex((b) => b.frontMesh === hitMesh) : -1;

    if (nextHover !== hoveredIndex) {
      hoveredIndex = nextHover;
      stage.style.cursor = hoveredIndex >= 0 ? 'pointer' : '';
      if (hoveredIndex >= 0) {
        const cur = books[hoveredIndex].item;
        captionBar.href = `${base}resources/${cur.id}/`;
        captionBar.textContent = cur.ddc ? `${cur.title.split(';')[0]} · DDC ${cur.ddc}` : cur.title.split(';')[0];
        captionBar.hidden = false;
      } else {
        captionBar.hidden = true;
      }
    }

    books.forEach((b, idx) => {
      const a = b.baseAngle + currentScroll;
      const isHovered = idx === hoveredIndex ? 1 : 0;
      b.hoverAmount += (isHovered - b.hoverAmount) * 0.14;

      const targetZ = Math.cos(a) * radius - radius + 1.0 + b.hoverAmount * 0.65;
      const targetY = b.staggerY + (reduced ? 0 : Math.sin(t * 0.72 + idx * 0.65) * 0.045) + b.hoverAmount * 0.14;

      b.group.position.x = Math.sin(a) * radius;
      b.group.position.z += (targetZ - b.group.position.z) * 0.14;
      b.group.position.y += (targetY - b.group.position.y) * 0.14;
      b.group.rotation.y = -a * 0.85 * (1 - b.hoverAmount * 0.55);

      b.mat.uniforms.uVelocity.value = clampedVel;
      b.mat.uniforms.uHover.value = b.hoverAmount;
      b.mat.uniforms.uTime.value = t;
    });

    if (!reduced) {
      bgUniforms.uTime.value = 2.0 + t;
    }

    renderer.clear();
    renderer.render(bgScene, bgCam);
    renderer.clearDepth();
    renderer.render(fgScene, fgCam);
  }

  function tick(now: number) {
    raf = 0;
    if (!visible || document.hidden || isReducedMotion()) return;
    renderFrame(now);
    raf = requestAnimationFrame(tick);
  }

  function syncLoop() {
    if (isReducedMotion()) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      renderFrame(start);
      return;
    }
    if (visible && !document.hidden && !raf) {
      raf = requestAnimationFrame(tick);
    }
  }

  const intersection = new IntersectionObserver(
    (entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (!visible && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else syncLoop();
    },
    { threshold: 0.05 },
  );
  intersection.observe(host);

  const onVisibility = () => {
    if (document.hidden && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else syncLoop();
  };
  document.addEventListener('visibilitychange', onVisibility);

  host.setAttribute('data-gallery-ready', 'true');
  syncLoop();

  return () => {
    disposed = true;
    if (raf) cancelAnimationFrame(raf);
    ro.disconnect();
    intersection.disconnect();
    stopEnv();
    document.removeEventListener('visibilitychange', onVisibility);
    stage.style.cursor = '';
    stage.removeEventListener('pointermove', onPointerMove);
    stage.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointerup', onPointerUp);
    stage.removeEventListener('pointerleave', onPointerLeave);
    captionBar.remove();
    bgGeo.dispose();
    bgMat.dispose();
    frontGeo.dispose();
    bodyGeo.dispose();
    shadowGeo.dispose();
    shadowTex.dispose();
    shadowMat.dispose();
    for (const b of books) {
      b.mat.uniforms.uMap.value.dispose();
      b.mat.dispose();
      b.bodyMat.dispose();
    }
    renderer.dispose();
  };
}
