
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

/* =========================================
   LORETTE — NOTRE MONDE
   MOTEUR 3D PRINCIPAL
========================================= */

const canvas = document.getElementById('game-canvas');
const loading = document.getElementById('loading-screen');

const scene = new THREE.Scene();
scene.background = new THREE.Color('#171027');
scene.fog = new THREE.FogExp2('#171027', 0.009);

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  300
);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance'
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

/* =========================================
   MATERIAUX
========================================= */

const material = (color, roughness = 0.8, metalness = 0) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness
  });

const mats = {
  ground: material('#393044'),
  stone: material('#8d7b79'),
  stoneDark: material('#504454'),
  gold: material('#d8b778', 0.35, 0.65),
  wood: material('#916444'),
  woodLight: material('#bd9366'),

  glass: new THREE.MeshStandardMaterial({
    color: '#b3a4ca',
    roughness: 0.2,
    metalness: 0.3,
    emissive: '#5d416e',
    emissiveIntensity: 0.35
  }),

  roof: material('#47344e'),
  black: material('#211b2a')
};

/* =========================================
   OUTILS DE CONSTRUCTION 3D
========================================= */

function box(parent, x, y, z, w, h, d, mat) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    mat
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  parent.add(mesh);

  return mesh;
}

function cylinder(parent, x, y, z, radiusTop, radiusBottom, height, mat) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(
      radiusTop,
      radiusBottom,
      height,
      12
    ),
    mat
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;

  parent.add(mesh);

  return mesh;
}

function sphere(parent, x, y, z, radius, mat) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 16, 12),
    mat
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;

  parent.add(mesh);

  return mesh;
}

/* =========================================
   ECLAIRAGE DU MONDE
========================================= */

scene.add(
  new THREE.HemisphereLight(
    '#c6b5eb',
    '#30243a',
    1.8
  )
);

const moonLight = new THREE.DirectionalLight(
  '#e2d4ff',
  2.2
);

moonLight.position.set(-25, 35, 15);
moonLight.castShadow = true;

moonLight.shadow.mapSize.set(1024, 1024);
moonLight.shadow.camera.left = -40;
moonLight.shadow.camera.right = 40;
moonLight.shadow.camera.top = 40;
moonLight.shadow.camera.bottom = -40;

scene.add(moonLight);

/* =========================================
   LAMPADAIRES
========================================= */

function addLamp(x, z) {
  const group = new THREE.Group();

  group.position.set(x, 0, z);

  cylinder(
    group,
    0, 2, 0,
    0.055, 0.08, 4,
    mats.black
  );

  box(
    group,
    0, 4, 0,
    0.45, 0.12, 0.45,
    mats.gold
  );

  const bulb = sphere(
    group,
    0, 3.7, 0,
    0.17,
    material('#ffe2a1', 0.2)
  );

  bulb.material.emissive = new THREE.Color('#ffc76b');
  bulb.material.emissiveIntensity = 2;

  const light = new THREE.PointLight(
    '#ffd18c',
    35,
    11
  );

  light.position.set(0, 3.7, 0);

  group.add(light);
  scene.add(group);
}

/* =========================================
   SOL ET ENVIRONNEMENT
========================================= */

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  mats.ground
);

floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

// Grand parvis pavé
box(scene, 0, 0.025, 5, 48, 0.05, 48, mats.stoneDark);

// Pavés décoratifs
for (let x = -22; x <= 22; x += 3) {
  for (let z = -16; z <= 26; z += 3) {
    if (Math.random() > 0.55) {
      box(
        scene,
        x, 0.07, z,
        2.7, 0.04, 2.7,
        mats.stoneDark
      );
    }
  }
}

// Chemin central
box(scene, 0, 0.09, 6, 8, 0.08, 38, mats.stone);


/* =========================================
   GARE DE LA ROCHELLE
========================================= */

const station = new THREE.Group();

station.position.set(0, 0, -23);
scene.add(station);

// Corps principal
box(
  station,
  0, 4, 0,
  32, 8, 9,
  material('#b6a18c')
);

// Socle
box(
  station,
  0, 0.35, 0,
  33, 0.7, 9.5,
  mats.stoneDark
);

// Bandeau supérieur
box(
  station,
  0, 8.15, 0,
  32, 0.3, 9.2,
  mats.gold
);

// Toiture
box(
  station,
  0, 8.6, 0,
  35, 0.6, 11,
  mats.roof
);

// Façade
box(
  station,
  0, 6.8, 4.65,
  31, 0.2, 0.2,
  mats.gold
);

// Fenêtres
for (let x = -12; x <= 12; x += 4) {

  box(
    station,
    x, 3.7, 4.56,
    2.2, 3.7, 0.12,
    mats.glass
  );

  box(
    station,
    x, 3.7, 4.65,
    2.35, 0.12, 0.2,
    mats.gold
  );

  box(
    station,
    x, 3.7, 4.65,
    0.12, 3.8, 0.2,
    mats.gold
  );
}

// Entrée centrale
box(
  station,
  0, 2.1, 4.75,
  3.2, 4.1, 0.3,
  mats.black
);

box(
  station,
  0, 2, 4.95,
  2.5, 3.8, 0.12,
  mats.glass
);

// Colonnes
for (let x = -15; x <= 15; x += 10) {
  cylinder(
    station,
    x, 3.5, 5,
    0.2, 0.25, 7,
    mats.gold
  );
}

// Horloge décorative
const clockDecoration = new THREE.Group();

clockDecoration.position.set(0, 6.5, 5);
station.add(clockDecoration);

sphere(
  clockDecoration,
  0, 0, 0,
  0.85,
  mats.gold
);

sphere(
  clockDecoration,
  0, 0, 0.06,
  0.72,
  mats.black
);

box(
  clockDecoration,
  0, 0.1, 0.8,
  0.04, 0.6, 0.05,
  mats.gold
);

box(
  clockDecoration,
  0.2, -0.12, 0.8,
  0.4, 0.04, 0.05,
  mats.gold
);


/* =========================================
   PASSERELLE DERRIERE LE BANC
========================================= */

const bridge = new THREE.Group();

bridge.position.set(0, 0, -9);
scene.add(bridge);

// Plateforme surélevée
box(
  bridge,
  0, 4, 0,
  27, 0.55, 3.5,
  mats.stone
);

// Rambardes
for (const side of [-1, 1]) {

  box(
    bridge,
    0, 5.25, side * 1.65,
    27, 0.18, 0.18,
    mats.gold
  );

  for (let x = -13; x <= 13; x += 1.5) {

    box(
      bridge,
      x, 4.7, side * 1.65,
      0.09, 1.2, 0.09,
      mats.stone
    );

  }
}

// Escaliers
function makeStairs(x, direction) {

  for (let i = 0; i < 10; i++) {

    box(
      bridge,
      x + direction * i * 0.65,
      0.2 + i * 0.4,
      3 + i * 0.3,
      1.4,
      0.35 + i * 0.02,
      1.1,
      mats.stone
    );

  }

}

makeStairs(-13, 1);
makeStairs(13, -1);


/* =========================================
   LE BANC DE VOTRE PREMIERE RENCONTRE
========================================= */

const bench = new THREE.Group();

bench.position.set(0, 0, 3.8);
scene.add(bench);

// Assise
box(
  bench,
  0, 0.9, 0,
  2.8, 0.16, 0.65,
  mats.woodLight
);

// Dossier
box(
  bench,
  0, 1.45, -0.27,
  2.8, 0.8, 0.15,
  mats.wood
);

// Supports
for (const x of [-1, 1]) {

  box(
    bench,
    x, 0.48, 0,
    0.13, 0.9, 0.7,
    mats.black
  );

}

// Plaque dorée
box(
  bench,
  0, 1.46, -0.36,
  0.85, 0.18, 0.025,
  mats.gold
);

// Inscription décorative
box(
  bench,
  0, 1.46, -0.38,
  0.7, 0.09, 0.03,
  mats.black
);


/* =========================================
   LAMPADAIRES DU PARVIS
========================================= */

[
  [-9, 2],
  [9, 2],
  [-11, -7],
  [11, -7],
  [-14, -19],
  [14, -19],
  [-8, 17],
  [8, 17]
].forEach(([x, z]) => {
  addLamp(x, z);
});


/* =========================================
   ARBRES
========================================= */

function makeTree(x, z, scale = 1) {

  const tree = new THREE.Group();

  tree.position.set(x, 0, z);
  tree.scale.setScalar(scale);

  cylinder(
    tree,
    0, 1.3, 0,
    0.25, 0.35, 2.6,
    mats.wood
  );

  const leaves = material('#34354a');

  sphere(tree, 0, 3.1, 0, 1.45, leaves);
  sphere(tree, -0.65, 3.5, 0, 1, leaves);
  sphere(tree, 0.65, 3.6, 0, 1.05, leaves);

  scene.add(tree);

}

[
  [-19, 3],
  [19, 3],
  [-20, 15],
  [20, 15],
  [-22, -9],
  [22, -9],
  [-18, 26],
  [18, 26]
].forEach(([x, z]) => {
  makeTree(x, z, 1.15);
});

/* =========================================
   PERSONNAGE PRINCIPAL
========================================= */

const player = new THREE.Group();
scene.add(player);

const body = new THREE.Group();
player.add(body);

const skin = material('#d9b393');
const clothes = material('#32223f');
const coat = material('#58416a');
const shoes = material('#191522');

// Corps
const torso = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.38, 0.8, 5, 10),
  coat
);

torso.position.y = 1.35;
torso.castShadow = true;
body.add(torso);

// Tête
const head = new THREE.Mesh(
  new THREE.SphereGeometry(0.29, 20, 16),
  skin
);

head.position.y = 2.18;
head.castShadow = true;
body.add(head);

// Cheveux
const hair = new THREE.Mesh(
  new THREE.SphereGeometry(
    0.3, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.58
  ),
  material('#29202e')
);

hair.position.y = 2.28;
body.add(hair);

// Membres articulés
function makeLimb(x, y, length, mat) {

  const pivot = new THREE.Group();
  pivot.position.set(x, y, 0);

  const limb = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.12, length, 4, 8),
    mat
  );

  limb.position.y = -length * 0.35;
  limb.castShadow = true;

  pivot.add(limb);
  body.add(pivot);

  return pivot;
}

const leftArm = makeLimb(-0.45, 1.75, 0.65, coat);
const rightArm = makeLimb(0.45, 1.75, 0.65, coat);

const leftLeg = makeLimb(-0.2, 0.8, 0.65, clothes);
const rightLeg = makeLimb(0.2, 0.8, 0.65, clothes);

// Chaussures
const leftShoe = new THREE.Mesh(
  new THREE.BoxGeometry(0.3, 0.15, 0.45),
  shoes
);

leftShoe.position.set(-0.2, 0.12, 0.1);
body.add(leftShoe);

const rightShoe = leftShoe.clone();
rightShoe.position.x = 0.2;
body.add(rightShoe);

// Position de départ
player.position.set(0, 0, 13);


/* =========================================
   CAMERA TROISIEME PERSONNE
========================================= */

let cameraYaw = 0;
let cameraPitch = 0.35;
let cameraDistance = 9;

function updateCamera() {

  const target = new THREE.Vector3(
    player.position.x,
    player.position.y + 1.45,
    player.position.z
  );

  const horizontal = Math.cos(cameraPitch) * cameraDistance;
  const vertical = Math.sin(cameraPitch) * cameraDistance;

  const offset = new THREE.Vector3(
    Math.sin(cameraYaw) * horizontal,
    vertical,
    Math.cos(cameraYaw) * horizontal
  );

  camera.position.copy(target).add(offset);
  camera.lookAt(target);
}


/* =========================================
   COMMANDES CLAVIER
========================================= */

const keys = {};

window.addEventListener('keydown', event => {

  keys[event.key.toLowerCase()] = true;

  if (event.key.toLowerCase() === 'e') {
    interact();
  }

});

window.addEventListener('keyup', event => {

  keys[event.key.toLowerCase()] = false;

});


/* =========================================
   JOYSTICK MOBILE
========================================= */

const joystickBase = document.getElementById('joystick-base');
const joystickKnob = document.getElementById('joystick-knob');

let joystick = {
  x: 0,
  y: 0
};

let joystickActive = false;

function moveJoystick(event) {

  const rect = joystickBase.getBoundingClientRect();

  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  let dx = event.clientX - cx;
  let dy = event.clientY - cy;

  const max = 33;
  const distance = Math.hypot(dx, dy);

  if (distance > max) {

    dx = dx / distance * max;
    dy = dy / distance * max;

  }

  joystick.x = dx / max;
  joystick.y = dy / max;

  joystickKnob.style.transform =
    `translate(${dx}px, ${dy}px)`;

}

joystickBase.addEventListener('pointerdown', event => {

  joystickActive = true;

  joystickBase.setPointerCapture(event.pointerId);

  moveJoystick(event);

});

joystickBase.addEventListener('pointermove', event => {

  if (joystickActive) {
    moveJoystick(event);
  }

});

function releaseJoystick() {

  joystickActive = false;

  joystick.x = 0;
  joystick.y = 0;

  joystickKnob.style.transform = 'translate(0,0)';

}

joystickBase.addEventListener('pointerup', releaseJoystick);
joystickBase.addEventListener('pointercancel', releaseJoystick);


/* =========================================
   CAMERA TACTILE
========================================= */

let dragging = false;

let lastPointer = {
  x: 0,
  y: 0
};

renderer.domElement.addEventListener('pointerdown', event => {

  if (
    event.clientX < window.innerWidth * 0.3 &&
    event.clientY > window.innerHeight * 0.65
  ) {
    return;
  }

  dragging = true;

  lastPointer.x = event.clientX;
  lastPointer.y = event.clientY;

});

window.addEventListener('pointermove', event => {

  if (!dragging) return;

  const dx = event.clientX - lastPointer.x;
  const dy = event.clientY - lastPointer.y;

  cameraYaw -= dx * 0.005;
  cameraPitch += dy * 0.003;

  cameraPitch = THREE.MathUtils.clamp(
    cameraPitch,
    0.12,
    0.9
  );

  lastPointer.x = event.clientX;
  lastPointer.y = event.clientY;

});

window.addEventListener('pointerup', () => {

  dragging = false;

});


/* =========================================
   DEPLACEMENT ET ANIMATIONS
========================================= */

let moving = false;
let walkTime = 0;

const clock = new THREE.Clock();

function updatePlayer(delta) {

  let forward = 0;
  let sideways = 0;

  if (keys['w'] || keys['z'] || keys['arrowup']) forward += 1;
  if (keys['s'] || keys['arrowdown']) forward -= 1;
  if (keys['a'] || keys['q'] || keys['arrowleft']) sideways -= 1;
  if (keys['d'] || keys['arrowright']) sideways += 1;

  forward += -joystick.y;
  sideways += joystick.x;

  const magnitude = Math.hypot(forward, sideways);

  moving = magnitude > 0.08;

  if (!moving) {

    body.position.y = 0;

    leftLeg.rotation.x = 0;
    rightLeg.rotation.x = 0;
    leftArm.rotation.x = 0;
    rightArm.rotation.x = 0;

    return;
  }

  forward /= Math.max(1, magnitude);
  sideways /= Math.max(1, magnitude);

  const speed = keys['shift'] ? 9 : 5;
  const direction = cameraYaw;

  const moveX =
    sideways * Math.cos(direction) +
    forward * Math.sin(direction);

  const moveZ =
    -sideways * Math.sin(direction) -
    forward * Math.cos(direction);

  player.position.x += moveX * speed * delta;
  player.position.z += moveZ * speed * delta;

  player.position.x = THREE.MathUtils.clamp(
    player.position.x,
    -23,
    23
  );

  player.position.z = THREE.MathUtils.clamp(
    player.position.z,
    -34,
    34
  );

  player.rotation.y = Math.atan2(moveX, moveZ);

  // Animation de marche
  walkTime += delta * 11;

  const swing = Math.sin(walkTime) * 0.65;

  leftLeg.rotation.x = swing;
  rightLeg.rotation.x = -swing;

  leftArm.rotation.x = -swing * 0.65;
  rightArm.rotation.x = swing * 0.65;

  body.position.y =
    Math.abs(Math.sin(walkTime * 2)) * 0.045;

}

/* =========================================
   INTERACTIONS AVEC LE MONDE
========================================= */

const interactionMessage =
  document.getElementById('interaction-message');

let nearBench = false;

function updateInteractions() {

  const distance = player.position.distanceTo(bench.position);

  nearBench = distance < 3.8;

  if (nearBench) {

    interactionMessage.textContent =
      'Un souvenir vous attend ici... Appuie sur E pour examiner.';

    interactionMessage.classList.add('visible');

  } else {

    interactionMessage.classList.remove('visible');

  }

}


/* =========================================
   PREMIER SOUVENIR : LE BANC
========================================= */

function interact() {

  if (nearBench) {

    interactionMessage.textContent =
      'Le banc de votre première rencontre. Un souvenir inoubliable.';

    document.getElementById('mission-status').textContent =
      'SOUVENIR DECOUVERT';

    document
      .getElementById('location-name')
      .querySelector('h2')
      .textContent = 'Le banc de La Rochelle';

  }

}

document
  .getElementById('interact-button')
  .addEventListener('click', interact);


/* =========================================
   MENU PRINCIPAL ET PAUSE
========================================= */

const menu = document.getElementById('game-menu');

let paused = false;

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

    player.position.set(0, 0, 13);

    cameraYaw = 0;
    cameraPitch = 0.35;

    document.getElementById('mission-status').textContent =
      'EXPLORATION';

    document
      .getElementById('location-name')
      .querySelector('h2')
      .textContent = 'Un nouveau départ';

    interactionMessage.classList.remove('visible');

    paused = false;

    menu.classList.add('hidden');

  });


/* =========================================
   ETOILES DANS LE CIEL
========================================= */

const starGeometry = new THREE.BufferGeometry();

const starPositions = [];

for (let i = 0; i < 500; i++) {

  starPositions.push(
    (Math.random() - 0.5) * 180,
    12 + Math.random() * 65,
    (Math.random() - 0.5) * 180
  );

}

starGeometry.setAttribute(
  'position',
  new THREE.Float32BufferAttribute(starPositions, 3)
);

const stars = new THREE.Points(
  starGeometry,
  new THREE.PointsMaterial({
    color: '#f5dfb2',
    size: 0.35,
    transparent: true,
    opacity: 0.8
  })
);

scene.add(stars);


/* =========================================
   REDIMENSIONNEMENT TELEPHONE
========================================= */

window.addEventListener('resize', () => {

  camera.aspect =
    window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 1.7)
  );

});


/* =========================================
   BOUCLE PRINCIPALE DU JEU
========================================= */

function animate() {

  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  if (!paused) {

    updatePlayer(delta);

    updateInteractions();

  }

  updateCamera();

  renderer.render(scene, camera);

}


/* =========================================
   LANCEMENT DU MONDE
========================================= */

updateCamera();

animate();

setTimeout(() => {

  loading.style.opacity = '0';

  setTimeout(() => {

    loading.style.display = 'none';

  }, 850);

}, 1500);

