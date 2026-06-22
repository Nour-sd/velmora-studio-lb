
import * as THREE from "https://unpkg.com/three@0.164.1/build/three.module.js";

const canvas = document.getElementById("whaleWorld3D");

if (canvas) {
  initVelmoraCyberCity();
}

function initVelmoraCyberCity() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050712, 0.035);

  const camera = new THREE.PerspectiveCamera(
    38,
    window.innerWidth / Math.max(canvas.clientHeight, 560),
    0.15,
    120
  );

  camera.position.set(0, 3.0, 8.6);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true
  });

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.65;

  const clock = new THREE.Clock();

  const mouse = new THREE.Vector2(0, 0);
  const targetMouse = new THREE.Vector2(0, 0);

  const world = new THREE.Group();
  world.scale.setScalar(1.35);
  scene.add(world);

  /* =========================
     LIGHTS
  ========================= */
  scene.add(new THREE.AmbientLight(0xb8c4ff, 1.25));

const cyanLight = new THREE.PointLight(0x00eaff, 9.5, 60);
cyanLight.position.set(-4.5, 5.2, 5.2);
scene.add(cyanLight);

const pinkLight = new THREE.PointLight(0xff2bd6, 9.2, 60);
pinkLight.position.set(4.5, 4.4, 5);
scene.add(pinkLight);

const yellowLight = new THREE.PointLight(0xffc15a, 6.2, 42);
yellowLight.position.set(-5.2, 1.6, 5.5);
scene.add(yellowLight);

const frontLight = new THREE.PointLight(0xffffff, 3.8, 35);
frontLight.position.set(0, 2.5, 6.5);
scene.add(frontLight);

const bottomNeon = new THREE.PointLight(0x00eaff, 4.5, 28);
bottomNeon.position.set(0, -2.1, 3.2);
scene.add(bottomNeon);

const rim = new THREE.DirectionalLight(0xffffff, 2.1);
rim.position.set(2, 6, 5);
scene.add(rim);
  /* =========================
     CITY ONLY - NO SKY / NO MOON / NO STARS
  ========================= */

  const ground = createGround();
  ground.position.y = -2.8;
  world.add(ground);

  const road = createRoad();
  road.position.set(0, -2.72, 1.1);
  world.add(road);

  const cityBack = createCityLayer(22, -7.5, 0.75);
  world.add(cityBack);

  const cityMid = createCityLayer(18, -4.8, 1);
  world.add(cityMid);

  const cityFront = createCityLayer(14, -2.3, 1.25);
  world.add(cityFront);

  /* =========================
     MAIN VELMORA BUILDING
  ========================= */
  const velmoraBuilding = createVelmoraBuilding();
  velmoraBuilding.position.set(1.9, -1.15, -0.7);
  velmoraBuilding.scale.setScalar(1.08);
  world.add(velmoraBuilding);

  /* =========================
     COFFEE SHOP
  ========================= */
  const coffeeShop = createCoffeeShop();
  coffeeShop.position.set(-4.2, -2.05, 0.25);
  coffeeShop.scale.setScalar(1.05);
  world.add(coffeeShop);

  /* =========================
     STREET DETAILS
  ========================= */
  for (let i = 0; i < 7; i++) {
    const lamp = createStreetLamp();
    lamp.position.set(-5.6 + i * 1.8, -2.25, 1.15);
    lamp.scale.setScalar(i % 2 === 0 ? 1 : 0.85);
    world.add(lamp);
  }

  for (let i = 0; i < 9; i++) {
    const holo = createHologramSign(i);
    holo.position.set(
      randomRange(-5.6, 5.4),
      randomRange(-0.8, 2.4),
      randomRange(-3.5, -1.5)
    );
    holo.rotation.y = randomRange(-0.2, 0.2);
    holo.scale.setScalar(randomRange(0.65, 1.05));
    world.add(holo);
  }

  const flyingCars = [];

  for (let i = 0; i < 8; i++) {
    const car = createFlyingCar(i);
    car.position.set(
      randomRange(-8, 8),
      randomRange(0.1, 3.2),
      randomRange(-4.2, -1)
    );
    car.userData.speed = randomRange(0.012, 0.035);
    car.userData.baseY = car.position.y;
    flyingCars.push(car);
    world.add(car);
  }

  const rain = createNeonRain();
  world.add(rain);

  const particles = createCyberParticles();
  world.add(particles);

  /* =========================
     EVENTS
  ========================= */
  window.addEventListener("pointermove", (event) => {
    const rect = canvas.getBoundingClientRect();

    targetMouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    targetMouse.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
  });

  window.addEventListener("resize", resize);

  function resize() {
    const width = window.innerWidth;
    const height = canvas.clientHeight || Math.max(560, window.innerHeight * 0.82);

    camera.aspect = width / height;

    if (width < 600) {
      camera.fov = 46;
      camera.position.set(0, 3.0, 10.6);
      world.scale.setScalar(1.08);
    } else if (width < 1000) {
      camera.fov = 42;
      camera.position.set(0, 3.0, 9.6);
      world.scale.setScalar(1.2);
    } else if (width < 1400) {
      camera.fov = 38;
      camera.position.set(0, 3.0, 8.6);
      world.scale.setScalar(1.35);
    } else {
      camera.fov = 36;
      camera.position.set(0, 3.0, 8.2);
      world.scale.setScalar(1.45);
    }

    camera.updateProjectionMatrix();

    renderer.setSize(width, height, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
  }

  /* =========================
     ANIMATION
  ========================= */
  function animate() {
    const t = clock.getElapsedTime();

    mouse.lerp(targetMouse, 0.055);

    world.rotation.y = mouse.x * 0.07;
    world.rotation.x = mouse.y * 0.025;

    cityBack.children.forEach((building, i) => {
      building.position.y += Math.sin(t * 0.8 + i) * 0.0006;
    });

    cityMid.children.forEach((building, i) => {
      building.position.y += Math.sin(t * 0.9 + i) * 0.0008;
    });

    cityFront.children.forEach((building, i) => {
      building.position.y += Math.sin(t + i) * 0.001;
    });

    coffeeShop.userData.sign.material.opacity =
      0.65 + Math.sin(t * 4.2) * 0.25;

    velmoraBuilding.userData.sign.material.opacity =
      0.75 + Math.sin(t * 3.4) * 0.2;

    velmoraBuilding.userData.logo.rotation.z =
      Math.sin(t * 1.2) * 0.06;

    world.traverse((obj) => {
      if (obj.userData && obj.userData.pulse && obj.material) {
        obj.material.opacity =
          obj.userData.baseOpacity +
          Math.sin(t * obj.userData.speed + obj.userData.offset) * 0.18;
      }
    });

    flyingCars.forEach((car, i) => {
      car.position.x += car.userData.speed;
      car.position.y = car.userData.baseY + Math.sin(t * 1.5 + i) * 0.08;

      if (car.position.x > 8.5) {
        car.position.x = -8.5;
        car.position.y = randomRange(0.2, 3.4);
        car.userData.baseY = car.position.y;
      }
    });

    const rainPositions = rain.geometry.attributes.position.array;

    for (let i = 0; i < rainPositions.length; i += 3) {
      rainPositions[i + 1] -= 0.06;

      if (rainPositions[i + 1] < -3.1) {
        rainPositions[i + 1] = 4.8;
        rainPositions[i] = randomRange(-7, 7);
      }
    }

    rain.geometry.attributes.position.needsUpdate = true;

    particles.rotation.y += 0.0015;
    particles.position.y = Math.sin(t * 0.6) * 0.08;

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  resize();
  animate();
}

/* =====================================================
   GROUND / ROAD
===================================================== */
function createGround() {
  const group = new THREE.Group();

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(18, 0.18, 7),
    new THREE.MeshStandardMaterial({
      color: 0x070914,
      roughness: 0.7,
      metalness: 0.25
    })
  );

  group.add(base);

  for (let i = 0; i < 16; i++) {
    const line = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.01, 7),
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x00eaff : 0xff2bd6,
        transparent: true,
        opacity: 0.22
      })
    );

    line.position.set(-8 + i, 0.1, 0);
    group.add(line);
  }

  return group;
}

function createRoad() {
  const group = new THREE.Group();

  const road = new THREE.Mesh(
    new THREE.BoxGeometry(15, 0.05, 1.15),
    new THREE.MeshStandardMaterial({
      color: 0x0c0f1d,
      roughness: 0.45,
      metalness: 0.45
    })
  );

  group.add(road);

  for (let i = 0; i < 13; i++) {
    const dash = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.015, 0.04),
      new THREE.MeshBasicMaterial({
        color: 0xffd36e,
        transparent: true,
        opacity: 0.8
      })
    );

    dash.position.set(-6.8 + i * 1.15, 0.04, 0);
    group.add(dash);
  }

  return group;
}

/* =====================================================
   CITY BUILDINGS
===================================================== */
function createCityLayer(count, z, scale) {
  const group = new THREE.Group();

  for (let i = 0; i < count; i++) {
    const width = randomRange(0.45, 0.9) * scale;
    const height = randomRange(1.3, 4.2) * scale;
    const depth = randomRange(0.35, 0.75) * scale;

    const building = new THREE.Group();

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      new THREE.MeshStandardMaterial({
        color: randomPick([0x10152c, 0x151836, 0x111128, 0x1c1738]),
        roughness: 0.48,
        metalness: 0.35
      })
    );

    body.position.y = height / 2 - 2.8;
    building.add(body);

    const windowRows = Math.floor(height / 0.34);
    const windowCols = Math.max(1, Math.floor(width / 0.18));

    for (let r = 0; r < windowRows; r++) {
      for (let c = 0; c < windowCols; c++) {
        if (Math.random() > 0.62) continue;

        const win = new THREE.Mesh(
          new THREE.PlaneGeometry(0.055, 0.095),
          new THREE.MeshBasicMaterial({
            color: randomPick([0x00eaff, 0xff2bd6, 0xffd36e, 0x8f5cff]),
            transparent: true,
            opacity: randomRange(0.45, 0.95)
          })
        );

        win.position.set(
          -width / 2 + 0.13 + c * 0.16,
          -2.8 + 0.25 + r * 0.28,
          depth / 2 + 0.006
        );

        win.userData.pulse = true;
        win.userData.baseOpacity = randomRange(0.35, 0.8);
        win.userData.speed = randomRange(1.8, 4);
        win.userData.offset = randomRange(0, Math.PI * 2);

        building.add(win);
      }
    }

    const antenna = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, randomRange(0.25, 0.8), 8),
      new THREE.MeshBasicMaterial({
        color: 0x00eaff,
        transparent: true,
        opacity: 0.75
      })
    );

    antenna.position.set(
      0,
      height - 2.72 + antenna.geometry.parameters.height / 2,
      0
    );

    building.add(antenna);

    building.position.set(
      -8 + i * (16 / count) + randomRange(-0.25, 0.25),
      0,
      z
    );

    group.add(building);
  }

  return group;
}

/* =====================================================
   VELMORA BUILDING
===================================================== */
function createVelmoraBuilding() {
  const group = new THREE.Group();

  const mainMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x141a32,
    emissive: 0x050817,
    emissiveIntensity: 0.2,
    roughness: 0.32,
    metalness: 0.6,
    clearcoat: 0.3
  });

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.25, 3.85, 0.85),
    mainMaterial
  );

  body.position.y = 0.1;
  group.add(body);

  const topFloor = new THREE.Mesh(
    new THREE.BoxGeometry(2.05, 0.85, 0.92),
    new THREE.MeshPhysicalMaterial({
      color: 0x1a2344,
      roughness: 0.28,
      metalness: 0.55,
      clearcoat: 0.45
    })
  );

  topFloor.position.y = 1.75;
  group.add(topFloor);

  const signCanvas = makeTextCanvas("VELMORA", "STUDIO LB", {
    bg: "rgba(5,8,20,0.78)",
    main: "#00eaff",
    sub: "#ff2bd6"
  });

  const signTexture = new THREE.CanvasTexture(signCanvas);

  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.65, 0.56),
    new THREE.MeshBasicMaterial({
      map: signTexture,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending
    })
  );

  sign.position.set(0, 1.78, 0.47);
  group.add(sign);

  const logo = new THREE.Group();

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.26, 0.025, 10, 48),
    new THREE.MeshBasicMaterial({
      color: 0x00eaff,
      transparent: true,
      opacity: 0.9
    })
  );

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.17, 1),
    new THREE.MeshBasicMaterial({
      color: 0xff2bd6,
      transparent: true,
      opacity: 0.85,
      wireframe: true
    })
  );

  logo.add(ring);
  logo.add(core);
  logo.position.set(0, 2.43, 0.48);
  group.add(logo);

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 5; c++) {
      const win = new THREE.Mesh(
        new THREE.PlaneGeometry(0.18, 0.13),
        new THREE.MeshBasicMaterial({
          color: randomPick([0x00eaff, 0xff2bd6, 0x8f5cff]),
          transparent: true,
          opacity: randomRange(0.35, 0.85)
        })
      );

      win.position.set(-0.75 + c * 0.38, -1.35 + r * 0.35, 0.46);
      win.userData.pulse = true;
      win.userData.baseOpacity = randomRange(0.4, 0.75);
      win.userData.speed = randomRange(2, 5);
      win.userData.offset = randomRange(0, 10);

      group.add(win);
    }
  }

  const door = new THREE.Mesh(
    new THREE.PlaneGeometry(0.45, 0.7),
    new THREE.MeshBasicMaterial({
      color: 0x00eaff,
      transparent: true,
      opacity: 0.5
    })
  );

  door.position.set(0, -1.72, 0.47);
  group.add(door);

  group.userData.sign = sign;
  group.userData.logo = logo;

  return group;
}

/* =====================================================
   COFFEE SHOP
===================================================== */
function createCoffeeShop() {
  const group = new THREE.Group();

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 1.25, 0.8),
    new THREE.MeshPhysicalMaterial({
      color: 0x201327,
      roughness: 0.35,
      metalness: 0.25,
      clearcoat: 0.35
    })
  );

  base.position.y = 0.2;
  group.add(base);

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(1.95, 0.18, 0.95),
    new THREE.MeshStandardMaterial({
      color: 0xff2bd6,
      emissive: 0x4b093c,
      emissiveIntensity: 0.6,
      roughness: 0.4
    })
  );

  roof.position.y = 0.9;
  group.add(roof);

  const shopCanvas = makeTextCanvas("NEON", "COFFEE", {
    bg: "rgba(15,5,20,0.8)",
    main: "#ffd36e",
    sub: "#00eaff"
  });

  const shopTexture = new THREE.CanvasTexture(shopCanvas);

  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.2, 0.43),
    new THREE.MeshBasicMaterial({
      map: shopTexture,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending
    })
  );

  sign.position.set(0, 0.55, 0.43);
  group.add(sign);

  const door = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 0.58),
    new THREE.MeshBasicMaterial({
      color: 0xffc15a,
      transparent: true,
      opacity: 0.65
    })
  );

  door.position.set(-0.48, -0.22, 0.43);
  group.add(door);

  const window = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.42),
    new THREE.MeshBasicMaterial({
      color: 0x00eaff,
      transparent: true,
      opacity: 0.5
    })
  );

  window.position.set(0.35, -0.05, 0.43);
  group.add(window);

  const cup = createCoffeeCup();
  cup.position.set(0.82, 0.45, 0.46);
  cup.scale.setScalar(0.32);
  group.add(cup);

  group.userData.sign = sign;

  return group;
}

function createCoffeeCup() {
  const group = new THREE.Group();

  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.16, 0.34, 24),
    new THREE.MeshBasicMaterial({
      color: 0xffd36e,
      transparent: true,
      opacity: 0.9
    })
  );

  group.add(cup);

  const steamMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.35
  });

  for (let i = 0; i < 3; i++) {
    const steam = new THREE.Mesh(
      new THREE.TorusGeometry(0.12 + i * 0.03, 0.008, 8, 24),
      steamMaterial
    );

    steam.position.set(0, 0.28 + i * 0.12, 0);
    steam.rotation.x = Math.PI / 2;
    group.add(steam);
  }

  return group;
}

/* =====================================================
   STREET OBJECTS
===================================================== */
function createStreetLamp() {
  const group = new THREE.Group();

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 1.1, 12),
    new THREE.MeshStandardMaterial({
      color: 0x111827,
      metalness: 0.6,
      roughness: 0.35
    })
  );

  pole.position.y = 0.45;
  group.add(pole);

  const lamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 18, 18),
    new THREE.MeshBasicMaterial({
      color: 0x00eaff,
      transparent: true,
      opacity: 0.95
    })
  );

  lamp.position.y = 1.06;
  group.add(lamp);

  const glow = createGlowCircle(0x00eaff, 0.42, 0.18);
  glow.position.set(0, 1.06, 0.02);
  group.add(glow);

  return group;
}

function createGlowCircle(color, size, opacity) {
  return new THREE.Mesh(
    new THREE.CircleGeometry(size, 48),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending
    })
  );
}

function createHologramSign(index) {
  const labels = [
    ["CODE", "LAB"],
    ["3D", "ART"],
    ["WEB", "DEV"],
    ["PHOTO", "STUDIO"],
    ["LOGO", "DESIGN"]
  ];

  const selected = labels[index % labels.length];

  const signCanvas = makeTextCanvas(selected[0], selected[1], {
    bg: "rgba(0,0,0,0.35)",
    main: index % 2 === 0 ? "#00eaff" : "#ff2bd6",
    sub: "#ffffff"
  });

  const texture = new THREE.CanvasTexture(signCanvas);

  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 0.42),
    new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    })
  );

  sign.userData.pulse = true;
  sign.userData.baseOpacity = 0.62;
  sign.userData.speed = randomRange(2, 5);
  sign.userData.offset = randomRange(0, 20);

  return sign;
}

function createFlyingCar(index) {
  const group = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.18, 0.22),
    new THREE.MeshStandardMaterial({
      color: index % 2 === 0 ? 0x10152c : 0x22122e,
      roughness: 0.3,
      metalness: 0.65
    })
  );

  group.add(body);

  const windshield = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.09, 0.23),
    new THREE.MeshBasicMaterial({
      color: 0x00eaff,
      transparent: true,
      opacity: 0.7
    })
  );

  windshield.position.y = 0.09;
  group.add(windshield);

  const trail = new THREE.Mesh(
    new THREE.PlaneGeometry(0.7, 0.04),
    new THREE.MeshBasicMaterial({
      color: index % 2 === 0 ? 0xff2bd6 : 0x00eaff,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    })
  );

  trail.position.x = -0.58;
  group.add(trail);

  return group;
}

/* =====================================================
   RAIN / PARTICLES
===================================================== */
function createNeonRain() {
  const count = 260;
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;

    positions[i3] = randomRange(-7, 7);
    positions[i3 + 1] = randomRange(-3, 5);
    positions[i3 + 2] = randomRange(-4.5, 2);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  return new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      size: 0.035,
      color: 0x00eaff,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending
    })
  );
}

function createCyberParticles() {
  const count = 160;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const palette = [
    new THREE.Color(0x00eaff),
    new THREE.Color(0xff2bd6),
    new THREE.Color(0xffd36e),
    new THREE.Color(0x8f5cff)
  ];

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;

    positions[i3] = randomRange(-6.5, 6.5);
    positions[i3 + 1] = randomRange(-2.3, 4);
    positions[i3 + 2] = randomRange(-5, 1.5);

    const color = palette[i % palette.length];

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
      size: 0.045,
      vertexColors: true,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending
    })
  );
}

/* =====================================================
   TEXT CANVAS
===================================================== */
function makeTextCanvas(mainText, subText, colors = {}) {
  const textCanvas = document.createElement("canvas");

  textCanvas.width = 512;
  textCanvas.height = 220;

  const ctx = textCanvas.getContext("2d");

  ctx.clearRect(0, 0, 512, 220);

  ctx.fillStyle = colors.bg || "rgba(0,0,0,0.55)";
  roundRect(ctx, 12, 12, 488, 196, 26);
  ctx.fill();

  ctx.strokeStyle = colors.main || "#00eaff";
  ctx.lineWidth = 5;
  roundRect(ctx, 18, 18, 476, 184, 22);
  ctx.stroke();

  ctx.shadowBlur = 24;
  ctx.shadowColor = colors.main || "#00eaff";
  ctx.fillStyle = colors.main || "#00eaff";
  ctx.font = "bold 58px Orbitron, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(mainText, 256, 92);

  ctx.shadowColor = colors.sub || "#ff2bd6";
  ctx.fillStyle = colors.sub || "#ff2bd6";
  ctx.font = "bold 34px Inter, Arial, sans-serif";
  ctx.fillText(subText, 256, 145);

  ctx.shadowBlur = 0;

  return textCanvas;
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/* =====================================================
   HELPERS
===================================================== */
function randomRange(min, max) {
  return Math.random() * (max - min) + min;
}

function randomPick(array) {
  return array[Math.floor(Math.random() * array.length)];
}
