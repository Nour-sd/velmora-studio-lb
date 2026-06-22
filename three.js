import * as THREE from "https://unpkg.com/three@0.164.1/build/three.module.js";

const canvas = document.getElementById("threeScene");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isSmallScreen = window.innerWidth < 680;
function isPhoneViewport() { return window.innerWidth < 720; }
function isTabletViewport() { return window.innerWidth >= 720 && window.innerWidth < 1024; }

if (canvas && !reducedMotion) {
  initVelmoraScene();
}

function initVelmoraScene() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x040711, 0.018);

  const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 220);
  camera.position.set(0, 0.8, 16);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 720 ? 1.25 : 1.65));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const clock = new THREE.Clock();
  const mouse = new THREE.Vector2(0, 0);
  const targetMouse = new THREE.Vector2(0, 0);

  /* ---------------------------------------------
     LIGHTING
  --------------------------------------------- */
  const ambient = new THREE.AmbientLight(0x98a9ff, 0.46);
  scene.add(ambient);

  const heroLight = new THREE.PointLight(0x36e8ff, 5.8, 34);
  heroLight.position.set(-4, 3, 7);
  scene.add(heroLight);

  const fillLight = new THREE.PointLight(0xff4fd8, 4.4, 32);
  fillLight.position.set(5, -1, 7);
  scene.add(fillLight);

  const warmLight = new THREE.PointLight(0xffd36e, 2.8, 26);
  warmLight.position.set(0, 6, 0);
  scene.add(warmLight);

  /* ---------------------------------------------
     SPACE BACKGROUND
  --------------------------------------------- */
  const starDome = createStarDome();
  scene.add(starDome);

  const deepStars = createStarField(1800, 0.05, 0.75, 68);
  const nearStars = createStarField(850, 0.09, 0.9, 34);
  scene.add(deepStars);
  scene.add(nearStars);

  const grid = new THREE.GridHelper(120, 110, 0x284f9c, 0x162342);
  grid.position.y = -7.6;
  grid.position.z = -20;
  grid.material.transparent = true;
  grid.material.opacity = 0.11;
  scene.add(grid);

  /* ---------------------------------------------
     FLOATING V LOGO
  --------------------------------------------- */
  const logoGroup = createFloatingVLogo();
  logoGroup.position.set(isSmallScreen ? 0 : 4.2, 1.2, -5.8);
  scene.add(logoGroup);

  /* ---------------------------------------------
     SECTION PLANETS
  --------------------------------------------- */
  const planetConfigs = {
    hero: {
      key: "hero",
      title: "Earth",
      texture: {
        base: "#1d3f74",
        secondary: "#12264a",
        detail: "#4eaa6f",
        accent: "#d9f4ff",
        spots: 90,
        mode: "earth",
      },
      atmosphere: 0x60bfff,
      size: 2.4,
      ring: false,
      glow: 0.34,
    },
    services: {
      key: "services",
      title: "Mars",
      texture: {
        base: "#8f4d2a",
        secondary: "#5d2d1d",
        detail: "#bb7047",
        accent: "#e2b07e",
        spots: 80,
        mode: "mars",
      },
      atmosphere: 0xff9f6c,
      size: 2.12,
      ring: false,
      glow: 0.24,
    },
    work: {
      key: "work",
      title: "Neon Gas Giant",
      texture: {
        base: "#2c4d8b",
        secondary: "#1a2756",
        detail: "#a357e9",
        accent: "#7fd7ff",
        spots: 70,
        mode: "gas",
      },
      atmosphere: 0x7ab9ff,
      size: 2.32,
      ring: false,
      glow: 0.28,
    },
    about: {
      key: "about",
      title: "Moon",
      texture: {
        base: "#b2bccb",
        secondary: "#707987",
        detail: "#dbe0ea",
        accent: "#8e98a9",
        spots: 110,
        mode: "moon",
      },
      atmosphere: 0xaedaff,
      size: 2.04,
      ring: false,
      glow: 0.16,
    },
    process: {
      key: "process",
      title: "Ringed Planet",
      texture: {
        base: "#8e6d41",
        secondary: "#5a4327",
        detail: "#cfb386",
        accent: "#edd9a8",
        spots: 90,
        mode: "rings",
      },
      atmosphere: 0xffdf9a,
      size: 2.28,
      ring: true,
      glow: 0.28,
    },
    contact: {
      key: "contact",
      title: "Golden World",
      texture: {
        base: "#a37f35",
        secondary: "#5b4515",
        detail: "#f0c96b",
        accent: "#fff1c3",
        spots: 72,
        mode: "gold",
      },
      atmosphere: 0xffd76e,
      size: 2.18,
      ring: false,
      glow: 0.25,
    },
  };

  const sectionOrder = ["hero", "services", "work", "about", "process", "contact"];
  const planets = sectionOrder.map((key, index) => {
    const planet = createPlanet(planetConfigs[key]);
    planet.userData.sectionKey = key;
    planet.userData.order = index;
    scene.add(planet);
    return planet;
  });

  let activeSection = "hero";

  const sceneColors = {
    hero: { cyan: 0x36e8ff, pink: 0xff4fd8 },
    services: { cyan: 0xff9f6c, pink: 0xb061ff },
    work: { cyan: 0x7ab9ff, pink: 0xb061ff },
    about: { cyan: 0xcfe0ff, pink: 0x6f87b2 },
    process: { cyan: 0xffd36e, pink: 0xb061ff },
    contact: { cyan: 0xffd36e, pink: 0x36e8ff },
  };

  const colorObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const key = entry.target.dataset.sceneColor;
        if (sceneColors[key]) activeSection = key;
      });
    },
    { threshold: 0.36 }
  );

  document.querySelectorAll(".section-3d").forEach((section) => colorObserver.observe(section));

  window.addEventListener("pointermove", (event) => {
    targetMouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    targetMouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 720 ? 1.25 : 1.65));
  });

  /* ---------------------------------------------
     ANIMATION LOOP
  --------------------------------------------- */
  function animate() {
    const elapsed = clock.getElapsedTime();
    const scrollProgress = window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight);

    mouse.lerp(targetMouse, 0.05);

    const activeColors = sceneColors[activeSection] || sceneColors.hero;
    heroLight.color.lerp(new THREE.Color(activeColors.cyan), 0.03);
    fillLight.color.lerp(new THREE.Color(activeColors.pink), 0.03);

    /* Camera zooms deeper into space as the user scrolls */
    camera.position.x += (mouse.x * 1.05 - camera.position.x) * 0.03;
    camera.position.y += (0.8 + mouse.y * 0.5 - camera.position.y) * 0.03;
    camera.position.z += (((isPhoneViewport() ? 18 : 16) - scrollProgress * (isPhoneViewport() ? 5.6 : 7.2)) - camera.position.z) * 0.03;
    camera.lookAt(0, 0.4 - scrollProgress * 1.8, -9);

    /* Background motion */
    starDome.rotation.y += 0.00045;
    starDome.rotation.x = mouse.y * 0.04;
    deepStars.rotation.y = elapsed * 0.005 + mouse.x * 0.03;
    deepStars.rotation.x = mouse.y * 0.018;
    nearStars.rotation.y = elapsed * 0.01 + mouse.x * 0.05;
    nearStars.position.z = scrollProgress * 11;
    grid.position.z = -20 + (elapsed * 0.7) % 5 + scrollProgress * 18;

    /* Floating V logo */
    logoGroup.position.y = (isPhoneViewport() ? 0.72 : 1.2) + Math.sin(elapsed * 1.0) * 0.22 - scrollProgress * 1.45;
    logoGroup.position.x = (isPhoneViewport() ? 0 : 4.2) + mouse.x * 0.42;
    logoGroup.rotation.y = elapsed * 0.55 + mouse.x * 0.28;
    logoGroup.rotation.x = mouse.y * 0.12;

    /* Active planet behavior */
    const activeIndex = sectionOrder.indexOf(activeSection);
    planets.forEach((planet, index) => {
      const offset = index - activeIndex;
      const isActive = planet.userData.sectionKey === activeSection;
      const targetX = isPhoneViewport() ? 0 : (isTabletViewport() ? (offset === 0 ? -2.4 : offset * 3.6) : (offset === 0 ? -3.7 : offset * 4.6));
      const targetY = isActive ? 0.9 : 0.2 + offset * 0.16;
      const targetZ = isPhoneViewport() ? (isActive ? -10.8 : -19 - Math.abs(offset) * 2.8) : (isActive ? -9.5 : -18 - Math.abs(offset) * 2.6);
      const targetScale = isPhoneViewport() ? (isActive ? 0.72 : 0.32) : (isTabletViewport() ? (isActive ? 0.92 : 0.42) : (isActive ? 1.18 : 0.58));

      planet.position.lerp(new THREE.Vector3(targetX, targetY - scrollProgress * 1.1, targetZ), 0.045);
      planet.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.045);
      planet.rotation.y += 0.003 + index * 0.0003;
      planet.rotation.x = Math.sin(elapsed * 0.2 + index) * 0.04;

      const atmosphere = planet.userData.atmosphere;
      if (atmosphere) {
        atmosphere.material.opacity += ((isActive ? planet.userData.glow : 0.08) - atmosphere.material.opacity) * 0.055;
      }

      const ring = planet.userData.ring;
      if (ring) {
        ring.rotation.z += 0.0022;
      }

      const clouds = planet.userData.clouds;
      if (clouds) {
        clouds.rotation.y += 0.0012;
      }
    });

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  animate();
}

/* =====================================================
   SCENE OBJECT HELPERS
===================================================== */

function createFloatingVLogo() {
  const group = new THREE.Group();

  const vMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    emissive: 0x36e8ff,
    emissiveIntensity: 0.68,
    metalness: 0.42,
    roughness: 0.16,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
  });

  const edgeMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd36e,
    emissive: 0xff4fd8,
    emissiveIntensity: 0.25,
    metalness: 0.18,
    roughness: 0.2,
  });

  const leftStroke = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.2, 0.26), vMaterial);
  leftStroke.position.set(-0.62, 0, 0);
  leftStroke.rotation.z = 0.39;
  group.add(leftStroke);

  const rightStroke = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.2, 0.26), vMaterial);
  rightStroke.position.set(0.62, 0, 0);
  rightStroke.rotation.z = -0.39;
  group.add(rightStroke);

  const innerAccent = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.95, 0.16), edgeMaterial);
  innerAccent.position.set(0, -1.1, 0.08);
  group.add(innerAccent);

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(2.1, 0.03, 14, 120),
    new THREE.MeshBasicMaterial({ color: 0x36e8ff, transparent: true, opacity: 0.16 })
  );
  halo.rotation.x = Math.PI / 2.2;
  group.add(halo);

  const haloTwo = new THREE.Mesh(
    new THREE.TorusGeometry(1.35, 0.022, 12, 100),
    new THREE.MeshBasicMaterial({ color: 0xff4fd8, transparent: true, opacity: 0.14 })
  );
  haloTwo.rotation.y = Math.PI / 2.6;
  group.add(haloTwo);

  return group;
}

function createPlanet(config) {
  const group = new THREE.Group();

  const texture = createPlanetTexture(config.texture);
  texture.anisotropy = 8;

  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(config.size, 64, 64),
    new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.95,
      metalness: 0.02,
      emissive: new THREE.Color(config.atmosphere).multiplyScalar(0.06),
      emissiveIntensity: 0.4,
    })
  );
  group.add(sphere);

  let clouds = null;
  if (config.texture.mode === "earth") {
    clouds = new THREE.Mesh(
      new THREE.SphereGeometry(config.size * 1.012, 48, 48),
      new THREE.MeshPhysicalMaterial({
        map: createCloudTexture(),
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
        roughness: 1,
        metalness: 0,
      })
    );
    group.add(clouds);
  }

  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(config.size * 1.08, 48, 48),
    new THREE.MeshBasicMaterial({
      color: config.atmosphere,
      transparent: true,
      opacity: config.glow,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
    })
  );
  group.add(atmosphere);

  let ring = null;
  if (config.ring) {
    ring = new THREE.Mesh(
      new THREE.RingGeometry(config.size * 1.35, config.size * 2.15, 96),
      new THREE.MeshBasicMaterial({
        map: createRingTexture(),
        transparent: true,
        opacity: 0.75,
        side: THREE.DoubleSide,
      })
    );
    ring.rotation.x = Math.PI / 2.6;
    ring.rotation.z = 0.35;
    group.add(ring);
  }

  group.userData.atmosphere = atmosphere;
  group.userData.ring = ring;
  group.userData.clouds = clouds;
  group.userData.glow = config.glow;
  group.scale.setScalar(0.72);

  return group;
}

function createStarDome() {
  const texture = createSpaceTexture();
  const material = new THREE.MeshBasicMaterial({ map: texture, side: THREE.BackSide, transparent: true, opacity: 1 });
  return new THREE.Mesh(new THREE.SphereGeometry(115, 48, 48), material);
}

function createStarField(count, size, opacity, depth) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const palette = [new THREE.Color(0xffffff), new THREE.Color(0xbfd9ff), new THREE.Color(0x8fe4ff), new THREE.Color(0xd5b8ff)];

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    positions[i3] = randomRange(-42, 42);
    positions[i3 + 1] = randomRange(-24, 24);
    positions[i3 + 2] = randomRange(-depth, 18);

    const color = palette[Math.floor(Math.random() * palette.length)];
    colors[i3] = color.r;
    colors[i3 + 1] = color.g;
    colors[i3 + 2] = color.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  return new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      size,
      vertexColors: true,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
}

/* =====================================================
   TEXTURE HELPERS
===================================================== */

function createSpaceTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");

  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, "#02040b");
  gradient.addColorStop(0.5, "#050913");
  gradient.addColorStop(1, "#010205");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawNebula(ctx, canvas.width * 0.22, canvas.height * 0.36, 240, "rgba(54, 232, 255, 0.18)");
  drawNebula(ctx, canvas.width * 0.42, canvas.height * 0.55, 300, "rgba(176, 97, 255, 0.16)");
  drawNebula(ctx, canvas.width * 0.72, canvas.height * 0.34, 220, "rgba(255, 79, 216, 0.12)");
  drawNebula(ctx, canvas.width * 0.85, canvas.height * 0.68, 180, "rgba(255, 211, 110, 0.10)");

  for (let i = 0; i < 2200; i += 1) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const size = Math.random() * 2.3;
    const alpha = Math.random() * 0.95 + 0.05;
    const hue = Math.random() < 0.8 ? 0 : 210 + Math.random() * 60;
    ctx.fillStyle = `hsla(${hue}, 100%, ${70 + Math.random() * 30}%, ${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }

  return new THREE.CanvasTexture(canvas);
}

function createPlanetTexture(options) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  const baseGradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  baseGradient.addColorStop(0, options.base);
  baseGradient.addColorStop(0.55, options.secondary);
  baseGradient.addColorStop(1, options.base);
  ctx.fillStyle = baseGradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (options.mode === "gas" || options.mode === "rings") {
    for (let i = 0; i < 18; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? hexWithAlpha(options.detail, 0.22) : hexWithAlpha(options.accent, 0.18);
      ctx.fillRect(0, i * 28 + Math.random() * 8, canvas.width, 18 + Math.random() * 16);
    }
  }

  for (let i = 0; i < options.spots; i += 1) {
    const radius = 10 + Math.random() * (options.mode === "moon" ? 32 : 55);
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const color = i % 3 === 0 ? options.detail : i % 3 === 1 ? options.accent : options.secondary;
    const alpha = options.mode === "earth" ? 0.55 : options.mode === "moon" ? 0.16 : 0.26;
    const blob = ctx.createRadialGradient(x, y, 2, x, y, radius);
    blob.addColorStop(0, hexWithAlpha(color, alpha));
    blob.addColorStop(1, hexWithAlpha(color, 0));
    ctx.fillStyle = blob;
    ctx.beginPath();

    if (options.mode === "earth") {
      ctx.ellipse(x, y, radius * 1.45, radius * 0.75, Math.random() * Math.PI, 0, Math.PI * 2);
    } else if (options.mode === "moon") {
      ctx.arc(x, y, radius * 0.65, 0, Math.PI * 2);
    } else {
      ctx.ellipse(x, y, radius * 1.1, radius * 0.8, Math.random() * Math.PI, 0, Math.PI * 2);
    }

    ctx.fill();
  }

  if (options.mode === "moon") {
    for (let i = 0; i < 70; i += 1) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const radius = 3 + Math.random() * 12;
      ctx.strokeStyle = hexWithAlpha(options.secondary, 0.25);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  if (options.mode === "earth") {
    for (let i = 0; i < 25; i += 1) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const cloud = ctx.createRadialGradient(x, y, 0, x, y, 32 + Math.random() * 40);
      cloud.addColorStop(0, "rgba(255,255,255,0.16)");
      cloud.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = cloud;
      ctx.beginPath();
      ctx.arc(x, y, 26 + Math.random() * 26, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return new THREE.CanvasTexture(canvas);
}

function createCloudTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < 140; i += 1) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const radius = 12 + Math.random() * 38;
    const cloud = ctx.createRadialGradient(x, y, 0, x, y, radius);
    cloud.addColorStop(0, "rgba(255,255,255,0.42)");
    cloud.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = cloud;
    ctx.beginPath();
    ctx.ellipse(x, y, radius * 1.4, radius * 0.65, Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  return new THREE.CanvasTexture(canvas);
}

function createRingTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
  gradient.addColorStop(0, "rgba(255, 211, 110, 0.0)");
  gradient.addColorStop(0.15, "rgba(255, 211, 110, 0.55)");
  gradient.addColorStop(0.5, "rgba(255, 255, 255, 0.75)");
  gradient.addColorStop(0.85, "rgba(255, 211, 110, 0.5)");
  gradient.addColorStop(1, "rgba(255, 211, 110, 0.0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 24; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.10)" : "rgba(255,211,110,0.12)";
    ctx.fillRect(0, i * 5, canvas.width, 2);
  }

  return new THREE.CanvasTexture(canvas);
}

function drawNebula(ctx, x, y, radius, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(0.35, color.replace(/0\.[0-9]+\)/, "0.08)"));
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function hexWithAlpha(hex, alpha) {
  const c = new THREE.Color(hex);
  return `rgba(${Math.round(c.r * 255)}, ${Math.round(c.g * 255)}, ${Math.round(c.b * 255)}, ${alpha})`;
}

function randomRange(min, max) {
  return Math.random() * (max - min) + min;
}

Full Page
Invite & Earn
