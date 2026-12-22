
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/* =========================================
   LORETTE — NOTRE MONDE
   MOTEUR 3D — FIRST PERSON
========================================= */

// SCENE

const canvas = document.getElementById('game-canvas');

const scene = new THREE.Scene();

scene.background = new THREE.Color('#171027');

scene.fog = new THREE.FogExp2(
  '#21182e',
  0.008
);

// CAMERA PREMIERE PERSONNE

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  500
);

camera.position.set(0, 1.7, 12);

// RENDERER

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance'
});

renderer.setSize(
  window.innerWidth,
  window.innerHeight
);

renderer.setPixelRatio(
  Math.min(window.devicePixelRatio, 1.5)
);

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.outputColorSpace = THREE.SRGBColorSpace;

renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

// OUTILS

const clock = new THREE.Clock();

const loader = new GLTFLoader();

const world = new THREE.Group();
scene.add(world);

const objects = [];
const interactables = [];

// =========================================
// TEXTURES PROCEDURALES
// =========================================

function createTexture(base, detail, type = 'stone') {

  const size = 512;

  const textureCanvas = document.createElement('canvas');

  textureCanvas.width = size;
  textureCanvas.height = size;

  const ctx = textureCanvas.getContext('2d');

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  if (type === 'stone') {

    for (let i = 0; i < 18000; i++) {

      const x = Math.random() * size;
      const y = Math.random() * size;

      const alpha = Math.random() * 0.13;

      ctx.fillStyle = `rgba(255,255,255,${alpha})`;

      ctx.fillRect(x, y, 2, 2);

    }

    // Joints de pierre
    ctx.strokeStyle = detail;
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = 3;

    for (let y = 0; y < size; y += 128) {

      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();

    }

    for (let x = 0; x < size; x += 128) {

      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size);
      ctx.stroke();

    }

  }

  if (type === 'wood') {

    ctx.strokeStyle = detail;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 3;

    for (let i = 0; i < 45; i++) {

      const y = Math.random() * size;

      ctx.beginPath();
      ctx.moveTo(0, y);

      ctx.bezierCurveTo(
        130, y + 15,
        330, y - 12,
        size, y + 5
      );

      ctx.stroke();

    }

  }

  if (type === 'wall') {

    for (let i = 0; i < 10000; i++) {

      ctx.fillStyle = Math.random() > 0.5
        ? 'rgba(255,255,255,0.025)'
        : 'rgba(0,0,0,0.035)';

      ctx.fillRect(
        Math.random() * size,
        Math.random() * size,
        3,
        3
      );

    }

  }

  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(textureCanvas);

  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;

  texture.colorSpace = THREE.SRGBColorSpace;

  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

  return texture;

}

// =========================================
// MATERIAUX DU MONDE
// =========================================

const stoneTexture = createTexture(
  '#777078',
  '#302b36',
  'stone'
);

const wallTexture = createTexture(
  '#827384',
  '#49394e',
  'wall'
);

const woodTexture = createTexture(
  '#79543c',
  '#39251d',
  'wood'
);

const materials = {

  ground: new THREE.MeshStandardMaterial({
    map: stoneTexture,
    roughness: 0.95
  }),

  wall: new THREE.MeshStandardMaterial({
    map: wallTexture,
    roughness: 0.92
  }),

  wood: new THREE.MeshStandardMaterial({
    map: woodTexture,
    roughness: 0.8
  }),

  darkWood: new THREE.MeshStandardMaterial({
    color: '#49302a',
    roughness: 0.85
  }),

  gold: new THREE.MeshStandardMaterial({
    color: '#d8b778',
    metalness: 0.65,
    roughness: 0.32
  }),

  glass: new THREE.MeshPhysicalMaterial({
    color: '#b7a4d5',
    metalness: 0.15,
    roughness: 0.15,
    transparent: true,
    opacity: 0.55
  }),

  purple: new THREE.MeshStandardMaterial({
    color: '#493458',
    roughness: 0.8
  }),

  black: new THREE.MeshStandardMaterial({
    color: '#17121e',
    roughness: 0.9
  })

};

// =========================================
// OUTILS DE CONSTRUCTION
// =========================================

function createBox(
  parent,
  x, y, z,
  width, height, depth,
  mat,
  collision = true
) {

  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    mat
  );

  mesh.position.set(x, y, z);

  mesh.castShadow = true;
  mesh.receiveShadow = true;

  parent.add(mesh);

  if (collision) {

    objects.push(mesh);

  }

  return mesh;

}

function createCylinder(
  parent,
  x, y, z,
  radiusTop,
  radiusBottom,
  height,
  mat
) {

  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(
      radiusTop,
      radiusBottom,
      height,
      24
    ),
    mat
  );

  mesh.position.set(x, y, z);

  mesh.castShadow = true;
  mesh.receiveShadow = true;

  parent.add(mesh);

  objects.push(mesh);

  return mesh;

}

function createSphere(
  parent,
  x, y, z,
  radius,
  mat
) {

  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 24, 16),
    mat
  );

  mesh.position.set(x, y, z);

  mesh.castShadow = true;

  parent.add(mesh);

  return mesh;

}

// =========================================
// ECLAIRAGE CINEMATOGRAPHIQUE
// =========================================

const ambient = new THREE.HemisphereLight(
  '#d8c6f5',
  '#292032',
  1.5
);

scene.add(ambient);

const moon = new THREE.DirectionalLight(
  '#c6b5ec',
  2
);

moon.position.set(-35, 45, 20);

moon.castShadow = true;

moon.shadow.mapSize.set(2048, 2048);

moon.shadow.camera.left = -55;
moon.shadow.camera.right = 55;
moon.shadow.camera.top = 55;
moon.shadow.camera.bottom = -55;

scene.add(moon);

// Lumière dorée générale

const goldenLight = new THREE.PointLight(
  '#e5b878',
  45,
  35
);

goldenLight.position.set(0, 7, 4);

scene.add(goldenLight);

// =========================================
// SOL PRINCIPAL
// =========================================

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  materials.ground
);

ground.rotation.x = -Math.PI / 2;

ground.position.y = 0;

ground.receiveShadow = true;

world.add(ground);

// Sol pavé de la place

const plaza = createBox(
  world,
  0, -0.08, 3,
  60, 0.15, 65,
  materials.ground,
  false
);

// =========================================
// CIEL ETOILE
// =========================================

const starPositions = [];

for (let i = 0; i < 900; i++) {

  starPositions.push(
    (Math.random() - 0.5) * 350,
    25 + Math.random() * 90,
    (Math.random() - 0.5) * 350
  );

}

const starGeometry = new THREE.BufferGeometry();

starGeometry.setAttribute(
  'position',
  new THREE.Float32BufferAttribute(starPositions, 3)
);

const starMaterial = new THREE.PointsMaterial({
  color: '#f0d8a5',
  size: 0.35,
  transparent: true,
  opacity: 0.85
});

const stars = new THREE.Points(
  starGeometry,
  starMaterial
);

scene.add(stars);

// =========================================
// FIN DE LA PARTIE 1
// =========================================

/* =========================================
   LORETTE — PARTIE 2/3
   CONSTRUCTION DU MONDE
========================================= */

// =========================================
// OUTIL : LUMIERES DE DECOR
// =========================================

function addStreetLamp(x, z) {

  const lamp = new THREE.Group();

  lamp.position.set(x, 0, z);

  createCylinder(
    lamp, 0, 2, 0,
    0.07, 0.11, 4,
    materials.black
  );

  createBox(
    lamp,
    0, 4, 0,
    0.65, 0.16, 0.65,
    materials.gold,
    false
  );

  const glass = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 16, 12),
    new THREE.MeshStandardMaterial({
      color: '#ffe1a5',
      emissive: '#ffbd65',
      emissiveIntensity: 2
    })
  );

  glass.position.set(0, 3.75, 0);
  lamp.add(glass);

  const light = new THREE.PointLight(
    '#ffc77b',
    28,
    13
  );

  light.position.set(0, 3.7, 0);
  lamp.add(light);

  world.add(lamp);
}

// =========================================
// GARE DE LA ROCHELLE
// =========================================

const station = new THREE.Group();

station.position.set(0, 0, -27);

world.add(station);

// Corps principal

createBox(
  station,
  0, 4, 0,
  34, 8, 12,
  materials.wall
);

// Socle

createBox(
  station,
  0, 0.35, 0,
  35, 0.7, 12.5,
  materials.purple
);

// Corniche

createBox(
  station,
  0, 8.1, 0,
  35, 0.35, 12.8,
  materials.gold,
  false
);

// Toiture

createBox(
  station,
  0, 8.7, 0,
  37, 0.8, 14,
  materials.darkWood
);

// Fronton

createBox(
  station,
  0, 9.5, 0,
  13, 0.8, 1.2,
  materials.purple
);

// Façade avant

for (let x = -14; x <= 14; x += 4) {

  createBox(
    station,
    x, 3.7, 6.05,
    2.4, 3.8, 0.15,
    materials.glass,
    false
  );

  createBox(
    station,
    x - 1.3, 3.7, 6.12,
    0.12, 4.1, 0.15,
    materials.gold,
    false
  );

  createBox(
    station,
    x + 1.3, 3.7, 6.12,
    0.12, 4.1, 0.15,
    materials.gold,
    false
  );

}

// Entrée principale

createBox(
  station,
  0, 2.2, 6.2,
  3.8, 4.4, 0.3,
  materials.black
);

createBox(
  station,
  0, 2.2, 6.4,
  2.8, 3.8, 0.12,
  materials.glass,
  false
);

// Colonnes décoratives

for (let x = -16; x <= 16; x += 8) {

  createCylinder(
    station,
    x, 3.5, 6.5,
    0.28, 0.28, 7,
    materials.gold
  );

}

// Horloge

createSphere(
  station,
  0, 6.5, 6.4,
  0.9,
  materials.gold
);

createSphere(
  station,
  0, 6.5, 6.55,
  0.76,
  materials.black
);

// Panneau de gare

createBox(
  station,
  0, 7.5, 6.5,
  8, 0.7, 0.15,
  materials.black,
  false
);

// Lumière de façade

const stationLight = new THREE.PointLight(
  '#ffd49a',
  50,
  24
);

stationLight.position.set(0, 5, 10);

station.add(stationLight);


// =========================================
// PASSERELLE
// =========================================

const bridge = new THREE.Group();

bridge.position.set(0, 0, -10);

world.add(bridge);

// Plateforme

createBox(
  bridge,
  0, 4.5, 0,
  30, 0.55, 4,
  materials.wall
);

// Sol de la passerelle

createBox(
  bridge,
  0, 4.8, 0,
  29, 0.12, 3.6,
  materials.purple,
  false
);

// Rambardes

for (const side of [-1, 1]) {

  createBox(
    bridge,
    0, 5.6, side * 1.85,
    30, 0.15, 0.18,
    materials.gold,
    false
  );

  for (let x = -14; x <= 14; x += 1.5) {

    createBox(
      bridge,
      x, 5.15, side * 1.85,
      0.09, 0.9, 0.09,
      materials.gold,
      false
    );

  }

}

// Escaliers

function buildStairs(parent, x, direction) {

  const stairGroup = new THREE.Group();

  stairGroup.position.set(x, 0, 2.3);

  parent.add(stairGroup);

  for (let i = 0; i < 12; i++) {

    createBox(
      stairGroup,
      direction * i * 0.62,
      0.2 + i * 0.37,
      i * 0.25,
      1.5,
      0.35 + i * 0.025,
      1.3,
      materials.wall
    );

  }

}

buildStairs(bridge, -14, 1);
buildStairs(bridge, 14, -1);


// =========================================
// LE BANC DE VOTRE RENCONTRE
// =========================================

const bench = new THREE.Group();

bench.position.set(0, 0, 3.8);

world.add(bench);

// Pieds métalliques

for (const x of [-1, 1]) {

  createBox(
    bench,
    x, 0.42, 0,
    0.14, 0.85, 0.6,
    materials.black
  );

}

// Assise

createBox(
  bench,
  0, 0.88, 0,
  2.8, 0.17, 0.65,
  materials.wood
);

// Lattes du siège

for (let x = -1; x <= 1; x += 0.5) {

  createBox(
    bench,
    x, 0.99, 0,
    0.46, 0.035, 0.68,
    materials.darkWood,
    false
  );

}

// Dossier

createBox(
  bench,
  0, 1.45, -0.27,
  2.8, 0.8, 0.15,
  materials.wood
);

// Lattes du dossier

for (let y = 1.2; y <= 1.7; y += 0.25) {

  createBox(
    bench,
    0, y, -0.36,
    2.75, 0.13, 0.04,
    materials.darkWood,
    false
  );

}

// Plaque commémorative

createBox(
  bench,
  0, 1.46, -0.39,
  0.9, 0.2, 0.04,
  materials.gold,
  false
);

// Petit éclairage sous le banc

const benchLight = new THREE.PointLight(
  '#d8b778',
  4,
  5
);

benchLight.position.set(0, 0.3, 0);

bench.add(benchLight);


// =========================================
// ARBRES
// =========================================

function createTree(x, z, scale = 1) {

  const tree = new THREE.Group();

  tree.position.set(x, 0, z);
  tree.scale.setScalar(scale);

  createCylinder(
    tree,
    0, 1.3, 0,
    0.2, 0.3, 2.6,
    materials.darkWood
  );

  const foliage = new THREE.MeshStandardMaterial({
    color: '#354238',
    roughness: 1
  });

  for (let i = 0; i < 5; i++) {

    const leaves = new THREE.Mesh(
      new THREE.IcosahedronGeometry(
        1.15 - i * 0.08,
        2
      ),
      foliage
    );

    leaves.position.set(
      Math.sin(i * 2) * 0.5,
      2.6 + i * 0.35,
      Math.cos(i * 2) * 0.5
    );

    leaves.castShadow = true;

    tree.add(leaves);

  }

  world.add(tree);

}

[
  [-21, 4],
  [21, 4],
  [-23, 16],
  [23, 16],
  [-24, -10],
  [24, -10],
  [-19, 28],
  [19, 28]
].forEach(([x, z]) => {
  createTree(x, z, 1.2);
});


// =========================================
// LAMPADAIRES DE LA PLACE
// =========================================

[
  [-10, 3],
  [10, 3],
  [-12, -6],
  [12, -6],
  [-16, -22],
  [16, -22],
  [-8, 17],
  [8, 17]
].forEach(([x, z]) => {
  addStreetLamp(x, z);
});


// =========================================
// BATIMENTS AUTOUR DE LA PLACE
// =========================================

function createBuilding(x, z, width, depth, height) {

  const building = new THREE.Group();

  building.position.set(x, 0, z);

  world.add(building);

  createBox(
    building,
    0, height / 2, 0,
    width, height, depth,
    materials.wall
  );

  createBox(
    building,
    0, height + 0.3, 0,
    width + 0.7, 0.6, depth + 0.7,
    materials.darkWood
  );

  // Fenêtres avant

  const windows = Math.max(
    1,
    Math.floor(width / 3)
  );

  for (let i = 0; i < windows; i++) {

    const wx =
      -width / 2 +
      (i + 1) * width / (windows + 1);

    createBox(
      building,
      wx, height * 0.65, depth / 2 + 0.04,
      1.1, 1.5, 0.12,
      materials.glass,
      false
    );

    createBox(
      building,
      wx, height * 0.65, depth / 2 + 0.12,
      1.25, 0.08, 0.15,
      materials.gold,
      false
    );

  }

  // Porte

  createBox(
    building,
    0, 1.2, depth / 2 + 0.08,
    1.5, 2.4, 0.15,
    materials.darkWood
  );

  // Enseigne lumineuse

  const signLight = new THREE.PointLight(
    '#d8b778',
    6,
    8
  );

  signLight.position.set(
    0,
    height - 1,
    depth / 2 + 1
  );

  building.add(signLight);

}

// Petits bâtiments autour de la place

createBuilding(-30, 5, 9, 10, 9);
createBuilding(30, 5, 9, 10, 9);

createBuilding(-32, -12, 10, 11, 8);
createBuilding(32, -12, 10, 11, 8);

// =========================================
// FIN DE LA PARTIE 2
// =========================================

/* =========================================
   LORETTE — PARTIE 3/3
   MOTEUR INTERACTIF
========================================= */

// =========================================
// JOUEUR PREMIERE PERSONNE
// =========================================

const player = {
  position: new THREE.Vector3(0, 0, 12),
  height: 1.7,
  speed: 5,
  radius: 0.38
};

camera.position.copy(player.position);
camera.position.y += player.height;

camera.rotation.order = 'YXZ';

let yaw = 0;
let pitch = 0;

const keys = {};

let paused = false;
let moving = false;
let walkTime = 0;

// =========================================
// COLLISIONS
// =========================================

const collisionBoxes = [];

world.updateMatrixWorld(true);

for (const object of objects) {

  let parent = object;
  let isBench = false;

  while (parent) {
    if (parent === bench) {
      isBench = true;
      break;
    }
    parent = parent.parent;
  }

  if (isBench) continue;

  const box = new THREE.Box3().setFromObject(object);

  if (box.isEmpty()) continue;

  collisionBoxes.push(box);

}

function canMoveTo(x, z) {

  const radius = player.radius;

  const playerBox = new THREE.Box3(
    new THREE.Vector3(
      x - radius,
      0.1,
      z - radius
    ),
    new THREE.Vector3(
      x + radius,
      1.65,
      z + radius
    )
  );

  for (const box of collisionBoxes) {

    if (playerBox.intersectsBox(box)) {
      return false;
    }

  }

  return true;

}

// =========================================
// CLAVIER
// =========================================

window.addEventListener('keydown', event => {

  keys[event.key.toLowerCase()] = true;

  if (
    event.key.toLowerCase() === 'e' &&
    !event.repeat
  ) {
    interact();
  }

  if (event.key === 'Escape') {

    paused = !paused;

    document
      .getElementById('game-menu')
      .classList.toggle('hidden', !paused);

  }

});

window.addEventListener('keyup', event => {

  keys[event.key.toLowerCase()] = false;

});

// =========================================
// CAMERA SOURIS
// =========================================

let mouseDragging = false;
let lastMouseX = 0;
let lastMouseY = 0;

renderer.domElement.addEventListener(
  'pointerdown',
  event => {

    if (event.pointerType === 'mouse') {

      if (event.button !== 0) return;

      mouseDragging = true;

      lastMouseX = event.clientX;
      lastMouseY = event.clientY;

    } else {

      mouseDragging = true;

      lastMouseX = event.clientX;
      lastMouseY = event.clientY;

    }

  }
);

window.addEventListener('pointermove', event => {

  if (!mouseDragging || paused) return;

  const dx = event.clientX - lastMouseX;
  const dy = event.clientY - lastMouseY;

  yaw -= dx * 0.004;
  pitch -= dy * 0.003;

  pitch = THREE.MathUtils.clamp(
    pitch,
    -1.15,
    1.15
  );

  lastMouseX = event.clientX;
  lastMouseY = event.clientY;

});

window.addEventListener('pointerup', () => {

  mouseDragging = false;

});

window.addEventListener('pointercancel', () => {

  mouseDragging = false;

});

// =========================================
// JOYSTICK TELEPHONE
// =========================================

const joystickBase =
  document.getElementById('joystick-base');

const joystickKnob =
  document.getElementById('joystick-knob');

let joystickX = 0;
let joystickY = 0;
let joystickActive = false;

function updateJoystick(event) {

  const rect = joystickBase.getBoundingClientRect();

  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  let dx = event.clientX - centerX;
  let dy = event.clientY - centerY;

  const max = 33;

  const distance = Math.hypot(dx, dy);

  if (distance > max) {

    dx = dx / distance * max;
    dy = dy / distance * max;

  }

  joystickX = dx / max;
  joystickY = dy / max;

  joystickKnob.style.transform =
    `translate(${dx}px, ${dy}px)`;

}

joystickBase.addEventListener('pointerdown', event => {

  event.preventDefault();

  joystickActive = true;

  joystickBase.setPointerCapture(event.pointerId);

  updateJoystick(event);

});

joystickBase.addEventListener('pointermove', event => {

  if (!joystickActive) return;

  updateJoystick(event);

});

function releaseJoystick() {

  joystickActive = false;

  joystickX = 0;
  joystickY = 0;

  joystickKnob.style.transform = 'translate(0,0)';

}

joystickBase.addEventListener('pointerup', releaseJoystick);
joystickBase.addEventListener('pointercancel', releaseJoystick);

// =========================================
// MAINS VISIBLES
// =========================================

const hands = new THREE.Group();

camera.add(hands);

scene.add(camera);

const skinMaterial = new THREE.MeshStandardMaterial({
  color: '#c99576',
  roughness: 0.82
});

const sleeveMaterial = new THREE.MeshStandardMaterial({
  color: '#493458',
  roughness: 0.9
});

function createHand(side) {

  const hand = new THREE.Group();

  const sleeve = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.105,
      0.13,
      0.42,
      12
    ),
    sleeveMaterial
  );

  sleeve.rotation.z = side * 0.2;

  sleeve.position.y = -0.15;

  hand.add(sleeve);

  const palm = new THREE.Mesh(
    new THREE.BoxGeometry(
      0.19,
      0.22,
      0.09
    ),
    skinMaterial
  );

  palm.position.y = 0.08;

  hand.add(palm);

  for (let i = 0; i < 4; i++) {

    const finger = new THREE.Mesh(
      new THREE.CapsuleGeometry(
        0.025,
        0.09,
        3,
        6
      ),
      skinMaterial
    );

    finger.position.set(
      (i - 1.5) * 0.045,
      0.21,
      0
    );

    hand.add(finger);

  }

  hand.position.set(
    side * 0.34,
    -0.48,
    -0.65
  );

  hand.rotation.z = side * -0.3;

  hands.add(hand);

  return hand;

}

const leftHand = createHand(-1);
const rightHand = createHand(1);

// =========================================
// DEPLACEMENT
// =========================================

function updateMovement(delta) {

  if (paused) return;

  let forward = 0;
  let sideways = 0;

  if (
    keys['z'] ||
    keys['w'] ||
    keys['arrowup']
  ) forward += 1;

  if (
    keys['s'] ||
    keys['arrowdown']
  ) forward -= 1;

  if (
    keys['q'] ||
    keys['a'] ||
    keys['arrowleft']
  ) sideways -= 1;

  if (
    keys['d'] ||
    keys['arrowright']
  ) sideways += 1;

  forward -= joystickY;
  sideways += joystickX;

  const length = Math.hypot(forward, sideways);

  moving = length > 0.08;

  if (!moving) {

    hands.position.y = 0;

    return;

  }

  forward /= Math.max(1, length);
  sideways /= Math.max(1, length);

  const speed =
    keys['shift'] ? 8 : player.speed;

  const sin = Math.sin(yaw);
  const cos = Math.cos(yaw);

  const dx =
    sideways * cos - forward * sin;

  const dz =
    -sideways * sin - forward * cos;

  const nextX =
    player.position.x + dx * speed * delta;

  const nextZ =
    player.position.z + dz * speed * delta;

  // Collisions indépendantes sur chaque axe

  if (canMoveTo(nextX, player.position.z)) {
    player.position.x = nextX;
  }

  if (canMoveTo(player.position.x, nextZ)) {
    player.position.z = nextZ;
  }

  // Limites du monde actuel

  player.position.x = THREE.MathUtils.clamp(
    player.position.x,
    -48,
    48
  );

  player.position.z = THREE.MathUtils.clamp(
    player.position.z,
    -48,
    48
  );

  camera.position.set(
    player.position.x,
    player.height,
    player.position.z
  );

  camera.rotation.set(
    pitch,
    yaw,
    0,
    'YXZ'
  );

  // Animation des mains

  walkTime += delta * 9;

  hands.position.y =
    Math.sin(walkTime * 2) * 0.025;

  leftHand.rotation.x =
    Math.sin(walkTime) * 0.08;

  rightHand.rotation.x =
    -Math.sin(walkTime) * 0.08;

}

// =========================================
// INTERACTIONS
// =========================================

const interactionMessage =
  document.getElementById('interaction-message');

const locationName =
  document.getElementById('location-name');

const missionStatus =
  document.getElementById('mission-status');

let benchDiscovered = false;

function updateInteractions() {

  const distance = camera.position.distanceTo(
    bench.position.clone().add(
      new THREE.Vector3(0, 1, 0)
    )
  );

  const direction = new THREE.Vector3(0, 0, -1);

  direction.applyQuaternion(camera.quaternion);

  const toBench = bench.position
    .clone()
    .sub(camera.position)
    .normalize();

  const facing = direction.dot(toBench);

  const nearBench = distance < 4 && facing > 0.35;

  if (nearBench) {

    interactionMessage.textContent =
      '✦ Examiner le banc — Appuie sur E';

    interactionMessage.classList.add('visible');

  } else {

    interactionMessage.classList.remove('visible');

  }

}

function interact() {

  const distance = camera.position.distanceTo(
    bench.position.clone().add(
      new THREE.Vector3(0, 1, 0)
    )
  );

  if (distance < 4) {

    benchDiscovered = true;

    locationName.textContent =
      'Le banc de La Rochelle';

    missionStatus.textContent =
      'Premier souvenir découvert';

    interactionMessage.textContent =
      '28 juillet 2025. Tout a commencé par un message. Puis un jour, vous vous êtes retrouvés ici, devant cette gare.';

    interactionMessage.classList.add('visible');

  }

}

document
  .getElementById('interact-button')
  .addEventListener('click', interact);

// =========================================
// SONS PROCEDURAUX
// =========================================

let audioContext = null;
let ambientStarted = false;

function startAudio() {

  if (ambientStarted) return;

  const AudioContextClass =
    window.AudioContext ||
    window.webkitAudioContext;

  if (!AudioContextClass) return;

  audioContext = new AudioContextClass();

  const oscillator = audioContext.createOscillator();

  const volume = audioContext.createGain();

  oscillator.type = 'sine';

  oscillator.frequency.value = 110;

  volume.gain.value = 0.012;

  oscillator.connect(volume);
  volume.connect(audioContext.destination);

  oscillator.start();

  ambientStarted = true;

}

window.addEventListener('pointerdown', startAudio, {
  once: true
});

// =========================================
// MENU
// =========================================

const menu = document.getElementById('game-menu');

document
  .getElementById('menu-button')
  .addEventListener('click', () => {

    paused = true;

    menu.classList.remove('hidden');

  });

document
  .getElementById('resume-button')
  .addEventListener('click', () => {

    paused = false;

    menu.classList.add('hidden');

  });

document
  .getElementById('restart-button')
  .addEventListener('click', () => {

    player.position.set(0, 0, 12);

    camera.position.set(0, 1.7, 12);

    yaw = 0;
    pitch = 0;

    benchDiscovered = false;

    locationName.textContent =
      'Un nouveau départ';

    missionStatus.textContent =
      'Explorer les environs';

    interactionMessage.classList.remove('visible');

    paused = false;

    menu.classList.add('hidden');

  });

// =========================================
// RESOLUTION ECRAN
// =========================================

window.addEventListener('resize', () => {

  camera.aspect =
    window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 1.5)
  );

});

// =========================================
// BOUCLE PRINCIPALE
// =========================================

function animate() {

  requestAnimationFrame(animate);

  const delta = Math.min(
    clock.getDelta(),
    0.05
  );

  if (!paused) {

    updateMovement(delta);

    updateInteractions();

  }

  renderer.render(scene, camera);

}

// =========================================
// DEMARRAGE
// =========================================

camera.position.set(0, 1.7, 12);

camera.rotation.set(0, 0, 0);

animate();

const loadingScreen =
  document.getElementById('loading-screen');

setTimeout(() => {

  loadingScreen.style.opacity = '0';

  setTimeout(() => {

    loadingScreen.style.display = 'none';

  }, 1000);

}, 1800);

