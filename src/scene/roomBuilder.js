import * as THREE from 'three';
import {
  createCatStickerTexture,
  createContactPosterTexture,
  createPolaroidTexture,
  createPosterTexture,
  createProjectArtTexture,
  createRugTexture,
  createSkillsPeriodicTexture,
  createWindowTexture,
} from './textures.js';

function mat(color, roughness = 0.85, metalness = 0.05) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function addOutlineBox(w, h, d, color, outlineColor = 0x432c24) {
  const group = new THREE.Group();
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);

  const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d));
  const line = new THREE.LineSegments(
    edges,
    new THREE.LineBasicMaterial({ color: outlineColor, transparent: true, opacity: 0.45 })
  );
  group.add(line);
  return group;
}

function makePottedPlant(scale = 1) {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22 * scale, 0.16 * scale, 0.32 * scale, 14),
    mat(0xd47a6a, 0.8)
  );
  pot.position.y = 0.16 * scale;
  pot.castShadow = true;
  g.add(pot);

  const leafMat = mat(0x7d996e, 0.75);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.16 * scale, 10, 8),
      leafMat
    );
    leaf.scale.set(1.2, 0.55, 0.85);
    leaf.position.set(
      Math.cos(angle) * 0.18 * scale,
      (0.36 + (i % 2) * 0.1) * scale,
      Math.sin(angle) * 0.18 * scale
    );
    leaf.rotation.y = -angle;
    leaf.rotation.z = 0.35;
    leaf.castShadow = true;
    g.add(leaf);
  }
  return g;
}

export function buildCozyRoom(scene) {
  const interactiveObjects = [];
  const animated = {
    catBody: null,
    steamParticles: [],
    fairyBulbs: [],
    hangingStars: [],
    windowPaneMat: null,
    dayTextures: {},
    lights: {},
    libraryDoorPivot: null,
    doorTargetAngle: 0,
    windowLeftPivot: null,
    windowRightPivot: null,
    windowOpen: false,
    windowTargetAngle: 0,
  };

  function registerInteractive(obj, stationId, label) {
    obj.traverse((child) => {
      if (child.isMesh) {
        child.userData.stationId = stationId;
        child.userData.label = label;
        interactiveObjects.push(child);
      }
    });
  }

  // --- Lighting ---
  const hemiLight = new THREE.HemisphereLight(0xfff5e8, 0xd8bca8, 1.05);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff0dd, 1.15);
  sunLight.position.set(4.5, 7.5, 5.5);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 20;
  sunLight.shadow.camera.left = -7;
  sunLight.shadow.camera.right = 7;
  sunLight.shadow.camera.top = 7;
  sunLight.shadow.camera.bottom = -7;
  scene.add(sunLight);

  const deskLampLight = new THREE.PointLight(0xffbe6b, 1.3, 8, 1.5);
  deskLampLight.position.set(-1.35, 2.0, -0.3);
  scene.add(deskLampLight);

  const fairyLight = new THREE.PointLight(0xffd28a, 0.9, 9, 1.6);
  fairyLight.position.set(1.2, 3.8, -4.1);
  scene.add(fairyLight);

  animated.lights = { hemiLight, sunLight, deskLampLight, fairyLight };

  // --- Room Shell (11 x 5.4 x 10) ---
  const roomW = 11;
  const roomH = 5.4;
  const roomD = 10;

  // Floor
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(roomW, roomD),
    mat(0xd7b394, 0.9)
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Woven Circular Rug
  const rug = new THREE.Mesh(
    new THREE.CircleGeometry(2.35, 48),
    new THREE.MeshStandardMaterial({ map: createRugTexture(), roughness: 0.95 })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.015, 0.4);
  rug.receiveShadow = true;
  scene.add(rug);

  // Walls (Back, Left, Right)
  const wallMat = mat(0xf6eadc, 0.92);
  const wainscotMat = mat(0xebd4c0, 0.88);

  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomH), wallMat);
  backWall.position.set(0, roomH / 2, -roomD / 2);
  backWall.receiveShadow = true;
  scene.add(backWall);

  const backTrim = new THREE.Mesh(new THREE.BoxGeometry(roomW, 1.05, 0.08), wainscotMat);
  backTrim.position.set(0, 0.525, -roomD / 2 + 0.04);
  scene.add(backTrim);

  // Solid Double-Sided Dividing Wall between Main Studio and Projects Library (x = -5.5)
  const dividerThickness = 0.22;

  const leftWallBack = addOutlineBox(dividerThickness, roomH, 3.5, 0xf3e4d3);
  leftWallBack.position.set(-roomW / 2, roomH / 2, -3.25);
  scene.add(leftWallBack);

  const leftWallFront = addOutlineBox(dividerThickness, roomH, 4.1, 0xf3e4d3);
  leftWallFront.position.set(-roomW / 2, roomH / 2, 2.95);
  scene.add(leftWallFront);

  const leftWallTop = addOutlineBox(dividerThickness, roomH - 3.5, 2.4, 0xf3e4d3);
  leftWallTop.position.set(-roomW / 2, 3.5 + (roomH - 3.5) / 2, -0.3);
  scene.add(leftWallTop);

  // Wainscoting trim on BOTH sides of the dividing wall (Studio side & Library side)
  const leftTrimBackLib = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, 3.5), wainscotMat);
  leftTrimBackLib.position.set(-roomW / 2 - dividerThickness / 2 - 0.02, 0.525, -3.25);
  scene.add(leftTrimBackLib);

  const leftTrimFrontLib = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, 4.1), wainscotMat);
  leftTrimFrontLib.position.set(-roomW / 2 - dividerThickness / 2 - 0.02, 0.525, 2.95);
  scene.add(leftTrimFrontLib);

  // Wooden Doorway Frame + Sign into Library
  const doorFrameLeft = addOutlineBox(0.24, 3.5, 0.14, 0xa8764f);
  doorFrameLeft.position.set(-roomW / 2, 1.75, -1.5);
  scene.add(doorFrameLeft);

  const doorFrameRight = addOutlineBox(0.24, 3.5, 0.14, 0xa8764f);
  doorFrameRight.position.set(-roomW / 2, 1.75, 0.9);
  scene.add(doorFrameRight);

  const doorFrameTop = addOutlineBox(0.26, 0.18, 2.68, 0xa8764f);
  doorFrameTop.position.set(-roomW / 2, 3.55, -0.3);
  scene.add(doorFrameTop);

  const doorSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 0.48),
    new THREE.MeshStandardMaterial({
      map: createPosterTexture('Projects Library →', 'Click door or Projects to open!', '#f4d8cf'),
    })
  );
  doorSign.rotation.y = Math.PI / 2;
  doorSign.position.set(-roomW / 2 + dividerThickness / 2 + 0.02, 4.15, -0.3);
  scene.add(doorSign);
  registerInteractive(doorSign, 'library-door', 'Open Projects Library Door 🚪');

  // Hinged Wooden Door (closed at first, swings open when visiting Projects)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-roomW / 2, 0, -1.5);
  const doorPanel = addOutlineBox(0.12, 3.44, 2.34, 0xb58056);
  doorPanel.position.set(0, 1.72, 1.17);
  doorPivot.add(doorPanel);

  // Decorative recessed wood panels
  const upperInset = addOutlineBox(0.15, 1.15, 1.5, 0x9e6c45);
  upperInset.position.set(0, 2.45, 1.17);
  doorPivot.add(upperInset);

  const lowerInset = addOutlineBox(0.15, 1.15, 1.5, 0x9e6c45);
  lowerInset.position.set(0, 0.95, 1.17);
  doorPivot.add(lowerInset);

  // Brass Doorknob on both sides
  const knob = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xf2c14e, roughness: 0.3, metalness: 0.65 })
  );
  knob.position.set(0.11, 1.62, 2.08);
  doorPivot.add(knob);
  const knobBack = knob.clone();
  knobBack.position.x = -0.11;
  doorPivot.add(knobBack);

  // Door Plaque
  const doorPlaque = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 0.52),
    new THREE.MeshStandardMaterial({
      map: createPosterTexture('Library ♡', 'Projects Inside', '#f4d8cf'),
    })
  );
  doorPlaque.rotation.y = Math.PI / 2;
  doorPlaque.position.set(0.085, 2.45, 1.17);
  doorPivot.add(doorPlaque);

  scene.add(doorPivot);
  animated.libraryDoorPivot = doorPivot;
  registerInteractive(doorPivot, 'library-door', 'Projects Library Door (Click to Open 🚪)');

  const leftTrimBack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, 3.5), wainscotMat);
  leftTrimBack.position.set(-roomW / 2 + dividerThickness / 2 + 0.02, 0.525, -3.25);
  scene.add(leftTrimBack);

  const leftTrimFront = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, 4.1), wainscotMat);
  leftTrimFront.position.set(-roomW / 2 + dividerThickness / 2 + 0.02, 0.525, 2.95);
  scene.add(leftTrimFront);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(roomD, roomH), wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(roomW / 2, roomH / 2, 0);
  rightWall.receiveShadow = true;
  scene.add(rightWall);

  const rightTrim = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, roomD), wainscotMat);
  rightTrim.position.set(roomW / 2 - 0.04, 0.525, 0);
  scene.add(rightTrim);

  // --- CENTER: Cozy Desk (Home + Achievements + Sleeping Cat) ---
  const deskGroup = new THREE.Group();
  deskGroup.position.set(0, 0, -0.4);
  scene.add(deskGroup);

  const deskTop = addOutlineBox(3.4, 0.12, 1.5, 0xc9966b);
  deskTop.position.set(0, 1.05, 0);
  deskGroup.add(deskTop);

  [
    [-1.5, 0.5, -0.6],
    [1.5, 0.5, -0.6],
    [-1.5, 0.5, 0.6],
    [1.5, 0.5, 0.6],
  ].forEach(([lx, ly, lz]) => {
    const leg = addOutlineBox(0.12, 1.0, 0.12, 0xa8764f);
    leg.position.set(lx, ly, lz);
    deskGroup.add(leg);
  });

  // Laptop
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(0, 1.12, 0.05);
  const laptopBase = addOutlineBox(0.86, 0.04, 0.56, 0x8f8894);
  laptopGroup.add(laptopBase);

  const laptopLid = new THREE.Group();
  laptopLid.position.set(0, 0.02, -0.27);
  laptopLid.rotation.x = -0.28;
  const lidBack = addOutlineBox(0.86, 0.56, 0.03, 0x8f8894);
  lidBack.position.set(0, 0.28, 0);
  laptopLid.add(lidBack);

  const laptopScreenTex = new THREE.TextureLoader().load('/images/my-story-desktop.jpg');
  laptopScreenTex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.46),
    new THREE.MeshStandardMaterial({
      map: laptopScreenTex,
      emissive: 0xffe8d6,
      emissiveIntensity: 0.2,
    })
  );
  screen.position.set(0, 0.28, 0.018);
  laptopLid.add(screen);

  const catSticker = new THREE.Mesh(
    new THREE.PlaneGeometry(0.22, 0.22),
    new THREE.MeshBasicMaterial({ map: createCatStickerTexture(), transparent: true })
  );
  catSticker.rotation.y = Math.PI;
  catSticker.position.set(0, 0.28, -0.018);
  laptopLid.add(catSticker);

  laptopGroup.add(laptopLid);
  deskGroup.add(laptopGroup);
  registerInteractive(laptopGroup, 'desktop', "Study Desk Laptop — Open My Story Desktop 💻");

  // Cozy Chair in front of desk
  const chair = new THREE.Group();
  chair.position.set(0, 0, 0.95);
  const seat = addOutlineBox(0.75, 0.1, 0.7, 0xe8a598);
  seat.position.y = 0.65;
  chair.add(seat);
  const chairBack = addOutlineBox(0.75, 0.75, 0.1, 0xe8a598);
  chairBack.position.set(0, 1.05, 0.3);
  chair.add(chairBack);
  const chairStem = addOutlineBox(0.12, 0.6, 0.12, 0x5c4338);
  chairStem.position.y = 0.32;
  chair.add(chairStem);
  deskGroup.add(chair);

  // Helper to build an adorable 3D Teddy Bear (Brown or Panda!)
  const makeTeddyBear = (opts) => {
    const {
      bodyColor = 0xb97a52,
      headColor = bodyColor,
      limbColor = bodyColor,
      earColor = limbColor,
      innerEarColor = 0xdfb295,
      snoutColor = 0xe8c7ae,
      bellyColor = snoutColor,
      eyePatchColor = null,
      bowColor = null,
      scale = 1,
    } = opts;

    const bear = new THREE.Group();

    // Sitting torso
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 14), mat(bodyColor, 0.92));
    body.scale.set(1.0, 1.12, 0.92);
    body.position.y = 0.18;
    body.castShadow = true;
    bear.add(body);

    // Belly patch
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), mat(bellyColor, 0.95));
    belly.scale.set(0.95, 1.08, 0.45);
    belly.position.set(0, 0.17, 0.13);
    bear.add(belly);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.155, 18, 16), mat(headColor, 0.92));
    head.scale.set(1.06, 0.96, 0.98);
    head.position.set(0, 0.42, 0.01);
    head.castShadow = true;
    bear.add(head);

    // Round ears
    [-0.125, 0.125].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), mat(earColor, 0.92));
      ear.position.set(ex, 0.545, -0.01);
      bear.add(ear);

      if (!eyePatchColor) {
        const inner = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), mat(innerEarColor, 0.95));
        inner.position.set(ex, 0.545, 0.035);
        bear.add(inner);
      }
    });

    // Snout & button nose
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), mat(snoutColor, 0.95));
    snout.scale.set(1.18, 0.85, 0.82);
    snout.position.set(0, 0.385, 0.135);
    bear.add(snout);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), mat(0x2a1d19, 0.4));
    nose.position.set(0, 0.405, 0.185);
    bear.add(nose);

    // Eyes (with dark panda patches if panda)
    [-0.062, 0.062].forEach((ex) => {
      if (eyePatchColor !== null) {
        const patch = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), mat(eyePatchColor, 0.9));
        patch.scale.set(0.95, 1.15, 0.45);
        patch.position.set(ex, 0.445, 0.13);
        patch.rotation.z = ex < 0 ? 0.25 : -0.25;
        bear.add(patch);
      }
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.017, 8, 8),
        mat(eyePatchColor !== null ? 0xffffff : 0x241915, 0.3)
      );
      eye.position.set(ex, 0.445, eyePatchColor !== null ? 0.155 : 0.145);
      bear.add(eye);
    });

    // Cute arms resting on belly
    [-0.16, 0.16].forEach((ax) => {
      const arm = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), mat(limbColor, 0.92));
      arm.scale.set(0.85, 1.45, 0.85);
      arm.position.set(ax, 0.24, 0.07);
      arm.rotation.z = ax < 0 ? 0.45 : -0.45;
      arm.rotation.x = -0.35;
      arm.castShadow = true;
      bear.add(arm);
    });

    // Chubby sitting feet
    [-0.1, 0.1].forEach((fx) => {
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 10), mat(limbColor, 0.92));
      foot.scale.set(0.92, 0.72, 1.28);
      foot.position.set(fx, 0.06, 0.13);
      foot.castShadow = true;
      bear.add(foot);
    });

    // Optional cute bow tie
    if (bowColor !== null) {
      const bowCenter = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), mat(bowColor, 0.8));
      bowCenter.position.set(0, 0.31, 0.145);
      bear.add(bowCenter);
      [-0.04, 0.04].forEach((bx) => {
        const wing = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.055, 8), mat(bowColor, 0.8));
        wing.position.set(bx, 0.31, 0.142);
        wing.rotation.z = bx < 0 ? -Math.PI / 2 : Math.PI / 2;
        bear.add(wing);
      });
    }

    bear.scale.setScalar(scale);
    return { bear, body };
  };

  // Cute Panda Teddy Bear on Desk Left (Coffee Break 404 Easter Egg!)
  const { bear: pandaBear, body: pandaBody } = makeTeddyBear({
    bodyColor: 0xfffaf4,
    headColor: 0xfffaf4,
    limbColor: 0x262121,
    earColor: 0x262121,
    snoutColor: 0xfffaf4,
    bellyColor: 0xfffaf4,
    eyePatchColor: 0x262121,
    bowColor: 0xe8a598,
    scale: 0.78,
  });
  pandaBear.position.set(-0.98, 1.11, 0.24);
  pandaBear.rotation.y = 0.42;
  deskGroup.add(pandaBear);
  animated.catBody = pandaBody;
  registerInteractive(pandaBear, 'coffee', 'Cute Panda Teddy Bear (Click for a surprise 🐼)');

  // Desk Lamp
  const lamp = new THREE.Group();
  lamp.position.set(-1.35, 1.12, -0.35);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.06, 14), mat(0x5c4338));
  lamp.add(lampBase);
  const lampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.65, 8), mat(0x5c4338));
  lampArm.position.y = 0.34;
  lamp.add(lampArm);
  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.24, 16, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xf4d8cf, emissive: 0xffb86b, emissiveIntensity: 0.4, side: THREE.DoubleSide })
  );
  lampShade.position.set(0.08, 0.66, 0);
  lampShade.rotation.z = -0.25;
  lamp.add(lampShade);
  deskGroup.add(lamp);

  // Coffee Mug + Steam
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.15, 14), mat(0xfffaf4));
  mug.position.set(0.68, 1.19, 0.32);
  mug.castShadow = true;
  deskGroup.add(mug);

  for (let i = 0; i < 4; i++) {
    const steam = new THREE.Mesh(
      new THREE.SphereGeometry(0.03, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 })
    );
    steam.position.set(0.68 + (i % 2) * 0.02, 1.32 + i * 0.1, 0.32);
    steam.userData.baseY = 1.32;
    steam.userData.phase = i * 1.4;
    deskGroup.add(steam);
    animated.steamParticles.push(steam);
  }

  // Stacked Books + Golden Trophy (Achievements) on Desk Right
  const achGroup = new THREE.Group();
  achGroup.position.set(1.18, 1.12, -0.1);
  const bookColors = [0x8e6b5d, 0x7f9a71, 0xd97c6c, 0x6c8299];
  bookColors.forEach((col, idx) => {
    const book = addOutlineBox(0.54, 0.09, 0.38, col);
    book.position.y = 0.045 + idx * 0.092;
    book.rotation.y = (idx % 2 === 0 ? 1 : -1) * 0.08;
    achGroup.add(book);
  });

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf2c14e, roughness: 0.35, metalness: 0.5 });
  const trophyCup = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.08, 0.24, 14), goldMat);
  trophyCup.position.y = 0.56;
  trophyCup.castShadow = true;
  achGroup.add(trophyCup);
  const trophyStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.12, 10), goldMat);
  trophyStem.position.y = 0.41;
  achGroup.add(trophyStem);
  deskGroup.add(achGroup);
  registerInteractive(achGroup, 'achievements', 'Achievements — Trophy & Books 🏆');

  // --- ADJACENT LIBRARY ROOM (x = -5.5 to -13.5): Laptop Desk & 4 Project Frames ---
  const libW = 8.0;
  const libCenterX = -roomW / 2 - libW / 2; // -9.5

  const libFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(libW, roomD),
    mat(0xc9a07b, 0.88)
  );
  libFloor.rotation.x = -Math.PI / 2;
  libFloor.position.set(libCenterX, 0.005, 0);
  libFloor.receiveShadow = true;
  scene.add(libFloor);

  // Runner rug leading through doorway into library
  const runnerRug = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 1.8),
    mat(0xe8c4b8, 0.95)
  );
  runnerRug.rotation.x = -Math.PI / 2;
  runnerRug.position.set(-7.6, 0.015, -0.3);
  runnerRug.receiveShadow = true;
  scene.add(runnerRug);

  const libWallMat = mat(0xf3e4d3, 0.92);
  const libFarWall = new THREE.Mesh(new THREE.PlaneGeometry(roomD, roomH), libWallMat);
  libFarWall.rotation.y = Math.PI / 2;
  libFarWall.position.set(-roomW / 2 - libW, roomH / 2, 0);
  libFarWall.receiveShadow = true;
  scene.add(libFarWall);

  const libBackWall = new THREE.Mesh(new THREE.PlaneGeometry(libW, roomH), libWallMat);
  libBackWall.position.set(libCenterX, roomH / 2, -roomD / 2);
  libBackWall.receiveShadow = true;
  scene.add(libBackWall);

  const libFrontWall = new THREE.Mesh(new THREE.PlaneGeometry(libW, roomH), libWallMat);
  libFrontWall.rotation.y = Math.PI;
  libFrontWall.position.set(libCenterX, roomH / 2, roomD / 2);
  libFrontWall.receiveShadow = true;
  scene.add(libFrontWall);

  // Library warm light
  const libLight = new THREE.PointLight(0xffd699, 1.35, 12, 1.4);
  libLight.position.set(-9.5, 4.1, -0.3);
  scene.add(libLight);

  // Tall Aesthetic Library Bookcases along back & front library walls
  function makeBookcase(x, z, rotY = 0) {
    const bc = new THREE.Group();
    bc.position.set(x, 0, z);
    bc.rotation.y = rotY;

    // Back panel + outer wooden frame + crown molding
    const backPanel = addOutlineBox(2.52, 3.35, 0.08, 0x855a3a);
    backPanel.position.set(0, 1.675, -0.22);
    bc.add(backPanel);

    const leftSide = addOutlineBox(0.1, 3.4, 0.56, 0x9c6e49);
    leftSide.position.set(-1.26, 1.7, 0);
    bc.add(leftSide);

    const rightSide = addOutlineBox(0.1, 3.4, 0.56, 0x9c6e49);
    rightSide.position.set(1.26, 1.7, 0);
    bc.add(rightSide);

    const topCrown = addOutlineBox(2.74, 0.14, 0.64, 0x8f623e);
    topCrown.position.set(0, 3.42, 0.02);
    bc.add(topCrown);

    const bottomPlinth = addOutlineBox(2.68, 0.24, 0.6, 0x8f623e);
    bottomPlinth.position.set(0, 0.12, 0.01);
    bc.add(bottomPlinth);

    const spineColors = [0xd97c6c, 0x7f9a71, 0x6c8299, 0xe6b35c, 0xb88ea8, 0xf2cfc7];
    for (let shelf = 0; shelf < 4; shelf++) {
      const sy = 0.52 + shelf * 0.72;
      const plank = addOutlineBox(2.44, 0.07, 0.52, 0xa8764f);
      plank.position.set(0, sy, 0);
      bc.add(plank);

      for (let b = 0; b < 8; b++) {
        // Leave space on shelf 2 for a cute mini plant
        if (shelf === 2 && b >= 6) continue;
        const bh = 0.38 + ((b + shelf) % 3) * 0.07;
        const book = addOutlineBox(0.17, bh, 0.32, spineColors[(b + shelf) % spineColors.length]);
        book.position.set(-0.98 + b * 0.24, sy + 0.035 + bh / 2, 0.04);
        if (b === 7 && shelf === 1) book.rotation.z = 0.18;
        bc.add(book);
      }
    }

    // Mini potted plant on shelf
    const shelfPlant = makePottedPlant(0.5);
    shelfPlant.position.set(0.75, 1.99, 0.05);
    bc.add(shelfPlant);

    // Warm little bookcase top lamp
    const sconce = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xffe49e, emissive: 0xffc857, emissiveIntensity: 0.9 })
    );
    sconce.position.set(0, 3.25, 0.26);
    bc.add(sconce);

    scene.add(bc);
    registerInteractive(bc, 'academics', 'Library Bookshelf — Click for Academic Roadmap 📚');
  }
  makeBookcase(-8.4, -4.55, 0);
  makeBookcase(-11.4, -4.55, 0);
  makeBookcase(-9.8, 4.55, Math.PI);

  // Library Laptop Desk
  const libDesk = new THREE.Group();
  libDesk.position.set(-10.1, 0, -0.3);
  libDesk.rotation.y = Math.PI / 2;

  const libDeskTop = addOutlineBox(2.6, 0.12, 1.25, 0xb8835a);
  libDeskTop.position.y = 1.05;
  libDesk.add(libDeskTop);
  [
    [-1.1, 0.5, -0.5],
    [1.1, 0.5, -0.5],
    [-1.1, 0.5, 0.5],
    [1.1, 0.5, 0.5],
  ].forEach(([lx, ly, lz]) => {
    const leg = addOutlineBox(0.1, 1.0, 0.1, 0x8f623e);
    leg.position.set(lx, ly, lz);
    libDesk.add(leg);
  });

  // Library Laptop
  const libLaptop = new THREE.Group();
  libLaptop.position.set(0, 1.12, 0.05);
  libLaptop.add(addOutlineBox(0.8, 0.04, 0.52, 0x7b7582));
  const libLid = new THREE.Group();
  libLid.position.set(0, 0.02, -0.25);
  libLid.rotation.x = -0.25;
  const libLidBack = addOutlineBox(0.8, 0.52, 0.03, 0x7b7582);
  libLidBack.position.y = 0.26;
  libLid.add(libLidBack);
  const libScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.72, 0.44),
    new THREE.MeshStandardMaterial({
      map: createPosterTexture('Communities ♡', 'GDG on Campus AOT • Algorand • Tech Events', '#dbe7f2'),
      emissive: 0xffe8d6,
      emissiveIntensity: 0.25,
    })
  );
  libScreen.position.set(0, 0.26, 0.018);
  libLid.add(libScreen);
  libLaptop.add(libLid);
  libDesk.add(libLaptop);

  // Library Chair
  const libChair = new THREE.Group();
  libChair.position.set(0, 0, 0.85);
  const libSeat = addOutlineBox(0.7, 0.1, 0.65, 0x7f9a71);
  libSeat.position.y = 0.65;
  libChair.add(libSeat);
  const libBack = addOutlineBox(0.7, 0.7, 0.1, 0x7f9a71);
  libBack.position.set(0, 1.02, 0.28);
  libChair.add(libBack);
  const libStem = addOutlineBox(0.1, 0.6, 0.1, 0x5c4338);
  libStem.position.y = 0.32;
  libChair.add(libStem);
  libDesk.add(libChair);

  scene.add(libDesk);
  registerInteractive(libDesk, 'communities', 'Communities Laptop — Click to open list 📓');

  // 4 Project Frames on Library Far Wall: Nexus, Tic tac toe, To do list, Liferpg
  const libraryProjects = [
    { id: 'project-nexus', name: 'Nexus', tag: 'AI-Powered Smart Campus Ecosystem.', bg: '#f4d8cf', icon: 'nexus', z: -3.15 },
    { id: 'project-tictactoe', name: 'Tic tac toe', tag: 'Interactive Two-Player Strategy Game.', bg: '#d4e2ec', icon: 'tictactoe', z: -1.25 },
    { id: 'project-todolist', name: 'To do list', tag: 'Sleek Daily Task Organizer.', bg: '#dbe7cf', icon: 'todolist', z: 0.65 },
    { id: 'project-liferpg', name: 'Liferpg', tag: 'Gamified Habit & Quest Tracker.', bg: '#f6dfcf', icon: 'liferpg', z: 2.55 },
  ];

  libraryProjects.forEach((proj) => {
    const frameGroup = new THREE.Group();
    frameGroup.position.set(-roomW / 2 - libW + 0.08, 2.55, proj.z);
    frameGroup.rotation.y = Math.PI / 2;

    const frame = addOutlineBox(1.52, 1.72, 0.08, 0xa8764f);
    frameGroup.add(frame);

    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(1.34, 1.54),
      new THREE.MeshStandardMaterial({
        map: createProjectArtTexture(proj.name, proj.tag, proj.bg, proj.icon),
        roughness: 0.7,
      })
    );
    art.position.z = 0.045;
    frameGroup.add(art);

    scene.add(frameGroup);
    registerInteractive(frameGroup, proj.id, `${proj.name} — Click for Info, Live Demo & Repo →`);
  });

  // Lower Left (Front of Doorway): Skills Pegboard & Shelf
  const skillsGroup = new THREE.Group();
  skillsGroup.position.set(-roomW / 2 + 0.36, 0, 2.75);
  const shelfUnit = addOutlineBox(0.65, 1.65, 1.9, 0xe8d0ba);
  shelfUnit.position.y = 0.825;
  skillsGroup.add(shelfUnit);

  const skillsPoster = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 1.05),
    new THREE.MeshStandardMaterial({
      map: createPosterTexture('My Skills ♡', 'C, C++, JS, Python • React, Tailwind • Git, Figma • AI/ML & Web3', '#d7e5cf'),
    })
  );
  skillsPoster.rotation.y = Math.PI / 2;
  skillsPoster.position.set(0.34, 1.15, 0);
  skillsGroup.add(skillsPoster);

  // Headphones on top of Skills shelf
  const hpGroup = new THREE.Group();
  hpGroup.position.set(0, 1.82, -0.4);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 8, 20, Math.PI), mat(0xd97c6c));
  hpGroup.add(band);
  [-0.16, 0.16].forEach((hx) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 12), mat(0x432c24));
    cup.rotation.z = Math.PI / 2;
    cup.position.set(hx, 0, 0);
    hpGroup.add(cup);
  });
  skillsGroup.add(hpGroup);
  scene.add(skillsGroup);
  registerInteractive(skillsGroup, 'skills', 'My Skills — Languages & Tools 🎧');

  // --- BACK WALL: Twinkling Fairy Lights + Cozy Window in front of Desk Laptop ---
  // Fairy lights string draped above the window
  const fairyGroup = new THREE.Group();
  fairyGroup.position.set(0, 4.35, -roomD / 2 + 0.12);
  for (let i = 0; i < 13; i++) {
    const bx = -2.7 + i * 0.45;
    const by = 0.25 - Math.sin((i / 12) * Math.PI) * 0.22;
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xffe49e, emissive: 0xffc857, emissiveIntensity: 0.85 })
    );
    bulb.position.set(bx, by, 0.05);
    bulb.userData.phase = i * 0.7;
    fairyGroup.add(bulb);
    animated.fairyBulbs.push(bulb);
  }
  scene.add(fairyGroup);

  // Cozy Studio Window directly in front of the desk laptop
  const winGroup = new THREE.Group();
  winGroup.position.set(0, 2.75, -roomD / 2 + 0.08);

  const winFrame = addOutlineBox(3.1, 2.5, 0.12, 0xfffaf4);
  winGroup.add(winFrame);

  animated.dayTextures.day = createWindowTexture(false);
  animated.dayTextures.night = createWindowTexture(true);
  animated.windowPaneMat = new THREE.MeshBasicMaterial({ map: animated.dayTextures.day });
  const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 2.15), animated.windowPaneMat);
  winGlass.position.z = 0.065;
  winGroup.add(winGlass);

  // Window crossbars (behind opening panes)
  const vBar = addOutlineBox(0.05, 2.15, 0.03, 0xfffaf4);
  vBar.position.z = 0.072;
  winGroup.add(vBar);
  const hBar = addOutlineBox(2.75, 0.05, 0.03, 0xfffaf4);
  hBar.position.z = 0.072;
  winGroup.add(hBar);

  // Hinged Left & Right Window Shutters (click to open / close)
  const makeWindowSash = (isLeft) => {
    const pivot = new THREE.Group();
    const sashW = 1.37;
    const sashH = 2.15;
    pivot.position.set(isLeft ? -1.375 : 1.375, 0, 0.09);

    const offsetX = isLeft ? sashW / 2 : -sashW / 2;
    const sashFrame = new THREE.Group();
    sashFrame.position.x = offsetX;

    // Outer wooden sash frame
    const frameColor = 0xfdf5ec;
    const topBar = addOutlineBox(sashW, 0.09, 0.05, frameColor);
    topBar.position.y = sashH / 2 - 0.045;
    sashFrame.add(topBar);
    const botBar = addOutlineBox(sashW, 0.09, 0.05, frameColor);
    botBar.position.y = -sashH / 2 + 0.045;
    sashFrame.add(botBar);
    const outerSide = addOutlineBox(0.09, sashH, 0.05, frameColor);
    outerSide.position.x = isLeft ? -sashW / 2 + 0.045 : sashW / 2 - 0.045;
    sashFrame.add(outerSide);
    const innerSide = addOutlineBox(0.09, sashH, 0.05, frameColor);
    innerSide.position.x = isLeft ? sashW / 2 - 0.045 : -sashW / 2 + 0.045;
    sashFrame.add(innerSide);

    // Subtle translucent glass tint
    const pane = new THREE.Mesh(
      new THREE.PlaneGeometry(sashW - 0.16, sashH - 0.16),
      new THREE.MeshStandardMaterial({
        color: 0xfffaf4,
        transparent: true,
        opacity: 0.22,
        roughness: 0.15,
        metalness: 0.05,
        side: THREE.DoubleSide,
      })
    );
    sashFrame.add(pane);

    // Cross muntin bar
    const midH = addOutlineBox(sashW - 0.14, 0.045, 0.035, frameColor);
    sashFrame.add(midH);

    // Cute brass handle
    const handle = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xe6b35c, roughness: 0.35, metalness: 0.6 })
    );
    handle.position.set(isLeft ? sashW / 2 - 0.12 : -sashW / 2 + 0.12, -0.05, 0.05);
    sashFrame.add(handle);

    pivot.add(sashFrame);
    return pivot;
  };

  animated.windowLeftPivot = makeWindowSash(true);
  animated.windowRightPivot = makeWindowSash(false);
  winGroup.add(animated.windowLeftPivot);
  winGroup.add(animated.windowRightPivot);

  registerInteractive(winGlass, 'window', 'Click to open window 🪟');
  registerInteractive(animated.windowLeftPivot, 'window', 'Click to open window 🪟');
  registerInteractive(animated.windowRightPivot, 'window', 'Click to open window 🪟');

  // Wooden Windowsill
  const winSill = addOutlineBox(3.4, 0.1, 0.36, 0xc9966b);
  winSill.position.set(0, -1.28, 0.14);
  winGroup.add(winSill);

  // Soft Cozy Curtains on left & right of the window
  const curtainMat = mat(0xf4d8cf, 0.9);
  [-1.58, 1.58].forEach((cx) => {
    const curtain = new THREE.Mesh(new THREE.BoxGeometry(0.48, 2.75, 0.16), curtainMat);
    curtain.position.set(cx, -0.05, 0.12);
    curtain.castShadow = true;
    winGroup.add(curtain);
  });

  // Curtain rod
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.8, 10), mat(0x5c4338));
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, 1.38, 0.14);
  winGroup.add(rod);

  // Tiny plant on windowsill
  const sillPlant = makePottedPlant(0.55);
  sillPlant.position.set(1.05, -1.23, 0.16);
  winGroup.add(sillPlant);

  scene.add(winGroup);

  // Hanging decorative stars on the window & back wall
  const makeStarGeometry = (outerR, innerR) => {
    const shape = new THREE.Shape();
    const spikes = 5;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth: 0.025, bevelEnabled: false });
  };

  const starGeoCache = {};
  const addHangingStar = (x, topY, z, stringLen, size = 0.13, color = 0xffe29a, phase = 0) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, topY, z);

    const cord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, stringLen, 6),
      new THREE.MeshBasicMaterial({ color: 0x8f6b58 })
    );
    cord.position.y = -stringLen / 2;
    pivot.add(cord);

    const key = size.toFixed(2);
    if (!starGeoCache[key]) starGeoCache[key] = makeStarGeometry(size, size * 0.48);
    const starMat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.35,
      roughness: 0.4,
      metalness: 0.15,
    });
    const star = new THREE.Mesh(starGeoCache[key], starMat);
    star.position.set(0, -stringLen - size * 0.2, -0.012);
    pivot.add(star);

    pivot.userData.phase = phase;
    pivot.userData.starMat = starMat;
    scene.add(pivot);
    animated.hangingStars.push(pivot);
  };

  const wallZ = -roomD / 2 + 0.2;
  // Stars hanging across the window curtain rod
  [
    [-1.12, 4.12, 0.42, 0.13, 0xffe29a],
    [-0.56, 4.12, 0.78, 0.11, 0xf7c6b7],
    [0.02, 4.12, 0.52, 0.15, 0xffe29a],
    [0.58, 4.12, 0.86, 0.11, 0xd8ead2],
    [1.14, 4.12, 0.48, 0.13, 0xffe29a],
  ].forEach(([sx, sy, len, sz, col], i) => {
    addHangingStar(sx, sy, wallZ + 0.04, len, sz, col, i * 0.9);
  });

  // Stars hanging along the left & right wall above Skills & Contact posters
  [
    [-3.7, 4.65, 0.58, 0.12, 0xffe29a],
    [-2.95, 4.65, 0.36, 0.14, 0xf4d8cf],
    [-2.2, 4.65, 0.68, 0.11, 0xd8ead2],
    [2.25, 4.65, 0.64, 0.11, 0xffe29a],
    [2.95, 4.65, 0.38, 0.14, 0xf7c6b7],
    [3.65, 4.65, 0.56, 0.12, 0xffe29a],
  ].forEach(([sx, sy, len, sz, col], i) => {
    addHangingStar(sx, sy, wallZ - 0.04, len, sz, col, 1.5 + i * 0.8);
  });

  // Polaroid-style Contact Me Poster beside the window on the back wall
  const wallContactPoster = new THREE.Group();
  wallContactPoster.position.set(2.95, 2.68, -roomD / 2 + 0.08);
  wallContactPoster.rotation.z = -0.04;

  const posterBacking = addOutlineBox(1.58, 2.02, 0.04, 0xfff5ea);
  wallContactPoster.add(posterBacking);

  const posterFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.52, 1.94),
    new THREE.MeshStandardMaterial({ map: createContactPosterTexture(), roughness: 0.75 })
  );
  posterFace.position.z = 0.024;
  wallContactPoster.add(posterFace);

  scene.add(wallContactPoster);
  registerInteractive(wallContactPoster, 'contact', 'Contact Me ♡ — Click to open');

  // Periodic Table of Skills Poster on the left side of the back-wall window
  const wallSkillsPoster = new THREE.Group();
  wallSkillsPoster.position.set(-2.95, 2.68, -roomD / 2 + 0.08);
  wallSkillsPoster.rotation.z = 0.03;

  const skillsBacking = addOutlineBox(1.64, 2.02, 0.04, 0xfff8ef);
  wallSkillsPoster.add(skillsBacking);

  const skillsFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.58, 1.94),
    new THREE.MeshStandardMaterial({ map: createSkillsPeriodicTexture(), roughness: 0.75 })
  );
  skillsFace.position.z = 0.024;
  wallSkillsPoster.add(skillsFace);

  scene.add(wallSkillsPoster);
  registerInteractive(wallSkillsPoster, 'skills', 'Periodic Table of Skills — Click to open');

  // --- RIGHT WALL: Standing Canvas Easel ("My Memory Wall") + Contact Desk ---

  // Standing Canvas Board with Stand ("My Memory Wall ♡")
  const easelGroup = new THREE.Group();
  easelGroup.position.set(4.1, 0, -2.0);
  easelGroup.rotation.y = -Math.PI / 3;

  const leftLeg = addOutlineBox(0.09, 2.25, 0.09, 0xa8764f);
  leftLeg.position.set(-0.55, 1.08, 0.04);
  leftLeg.rotation.z = -0.14;
  leftLeg.rotation.x = -0.14;
  easelGroup.add(leftLeg);

  const rightLeg = addOutlineBox(0.09, 2.25, 0.09, 0xa8764f);
  rightLeg.position.set(0.55, 1.08, 0.04);
  rightLeg.rotation.z = 0.14;
  rightLeg.rotation.x = -0.14;
  easelGroup.add(rightLeg);

  const backLeg = addOutlineBox(0.09, 2.2, 0.09, 0x8f623e);
  backLeg.position.set(0, 1.05, -0.35);
  backLeg.rotation.x = 0.28;
  easelGroup.add(backLeg);

  const easelTray = addOutlineBox(1.85, 0.08, 0.18, 0xa8764f);
  easelTray.position.set(0, 0.92, 0.08);
  easelGroup.add(easelTray);

  const easelBoard = addOutlineBox(1.85, 1.35, 0.07, 0xc9966b);
  easelBoard.position.set(0, 1.62, 0.0);
  easelBoard.rotation.x = -0.14;
  easelGroup.add(easelBoard);

  const artCanvas = new THREE.Mesh(
    new THREE.PlaneGeometry(1.72, 1.22),
    new THREE.MeshStandardMaterial({
      map: createPosterTexture('My Memory Wall ♡', 'Polaroids & Favourite Moments — Click to open!', '#f4d8cf'),
    })
  );
  artCanvas.position.set(0, 1.62, 0.042);
  artCanvas.rotation.x = -0.14;
  easelGroup.add(artCanvas);

  scene.add(easelGroup);
  registerInteractive(easelGroup, 'memory', 'My Memory Wall ♡ — Click to open');

  // Side-Wall Trophy & Achievements Desk
  const trophyDeskGroup = new THREE.Group();
  trophyDeskGroup.position.set(4.55, 0, 1.6);
  trophyDeskGroup.rotation.y = -Math.PI / 2;

  const sideTable = addOutlineBox(2.2, 0.92, 0.92, 0xc9966b);
  sideTable.position.y = 0.46;
  trophyDeskGroup.add(sideTable);

  const deskTopRim = addOutlineBox(2.3, 0.08, 1.0, 0xa8764f);
  deskTopRim.position.y = 0.94;
  trophyDeskGroup.add(deskTopRim);

  // Helper to build a cute 3D trophy cup on a wooden base
  const buildTrophy = (x, z, color, scale = 1) => {
    const t = new THREE.Group();
    t.position.set(x, 0.98, z);

    const base = addOutlineBox(0.28 * scale, 0.1 * scale, 0.28 * scale, 0x5c4338);
    base.position.y = 0.05 * scale;
    t.add(base);

    const metalMat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.28,
      metalness: 0.65,
    });

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032 * scale, 0.055 * scale, 0.16 * scale, 12),
      metalMat
    );
    stem.position.y = 0.18 * scale;
    t.add(stem);

    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16 * scale, 0.085 * scale, 0.28 * scale, 16),
      metalMat
    );
    cup.position.y = 0.38 * scale;
    cup.castShadow = true;
    t.add(cup);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.155 * scale, 0.018 * scale, 8, 20),
      metalMat
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.52 * scale;
    t.add(rim);

    // Side handles
    [-1, 1].forEach((dir) => {
      const handle = new THREE.Mesh(
        new THREE.TorusGeometry(0.075 * scale, 0.014 * scale, 8, 14, Math.PI),
        metalMat
      );
      handle.position.set(dir * 0.145 * scale, 0.39 * scale, 0);
      handle.rotation.z = dir * (Math.PI / 2);
      t.add(handle);
    });

    return t;
  };

  // Three gleaming trophies (Center Gold, Left Silver, Right Bronze)
  trophyDeskGroup.add(buildTrophy(0, 0.08, 0xf2c14e, 1.2));
  trophyDeskGroup.add(buildTrophy(-0.66, 0.12, 0xd4dce3, 0.92));
  trophyDeskGroup.add(buildTrophy(0.66, 0.12, 0xd6905c, 0.92));

  // Framed Achievements Plaque on the wall behind the Trophy Desk
  const achPosterFrame = addOutlineBox(1.9, 1.05, 0.06, 0xa8764f);
  achPosterFrame.position.set(0, 1.98, -0.45);
  trophyDeskGroup.add(achPosterFrame);

  const achPoster = new THREE.Mesh(
    new THREE.PlaneGeometry(1.74, 0.9),
    new THREE.MeshStandardMaterial({
      map: createPosterTexture('Here are my few achievements...', 'Click any trophy to explore!', '#f9e3b4'),
    })
  );
  achPoster.position.set(0, 1.98, -0.415);
  trophyDeskGroup.add(achPoster);

  scene.add(trophyDeskGroup);
  registerInteractive(trophyDeskGroup, 'achievements', 'Achievements Trophy Desk — Click to view 🏆');

  // --- Potted Plants in Room Corners ---
  const p1 = makePottedPlant(1.3);
  p1.position.set(-4.4, 0, -4.1);
  scene.add(p1);

  const p2 = makePottedPlant(1.1);
  p2.position.set(4.4, 0, -4.0);
  scene.add(p2);

  const p3 = makePottedPlant(0.95);
  p3.position.set(-4.3, 0, 3.3);
  scene.add(p3);

  // --- FRONT WALL (z = +5.0) & Ceiling so turning around feels cozy & full ---
  const frontWall = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomH), wallMat);
  frontWall.rotation.y = Math.PI;
  frontWall.position.set(0, roomH / 2, roomD / 2);
  frontWall.receiveShadow = true;
  scene.add(frontWall);

  const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(roomW, 1.05, 0.08), wainscotMat);
  frontTrim.position.set(0, 0.525, roomD / 2 - 0.04);
  scene.add(frontTrim);

  // Cozy warm ceiling with wooden beams
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(roomW + libW, roomD), mat(0xfbf3ea, 0.95));
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(-libW / 2, roomH, 0);
  scene.add(ceiling);

  [-2.5, 0.5, 3.5].forEach((bx) => {
    const beam = addOutlineBox(0.2, 0.16, roomD, 0xc9966b);
    beam.position.set(bx, roomH - 0.08, 0);
    scene.add(beam);
  });

  // --- COZY BED (Front-Right corner) ---
  const bedGroup = new THREE.Group();
  bedGroup.position.set(2.9, 0, 3.85);
  bedGroup.rotation.y = Math.PI;

  // Wooden bed frame + headboard (all offsets distinct to prevent z-fighting)
  const bedBase = addOutlineBox(3.0, 0.36, 1.86, 0xb8835a);
  bedBase.position.y = 0.18;
  bedGroup.add(bedBase);

  const headboard = addOutlineBox(0.16, 1.35, 1.96, 0x9c6e49);
  headboard.position.set(-1.54, 0.675, 0);
  bedGroup.add(headboard);

  // Mattress
  const mattress = addOutlineBox(2.84, 0.28, 1.72, 0xfffaf4);
  mattress.position.set(0.02, 0.5, 0);
  bedGroup.add(mattress);

  // Soft pastel blush duvet / blanket
  const duvet = addOutlineBox(1.88, 0.29, 1.78, 0xf2cfc7);
  duvet.position.set(0.46, 0.515, 0);
  bedGroup.add(duvet);

  // Folded sage accent throw at foot of bed
  const throwBlanket = addOutlineBox(0.56, 0.31, 1.84, 0x8ca37d);
  throwBlanket.position.set(1.2, 0.525, 0);
  bedGroup.add(throwBlanket);

  // Two fluffy pillows
  [-0.42, 0.42].forEach((pz) => {
    const pillow = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 16, 12),
      mat(0xfffdf8, 0.92)
    );
    pillow.scale.set(0.85, 0.42, 1.25);
    pillow.position.set(-1.02, 0.72, pz);
    pillow.castShadow = true;
    bedGroup.add(pillow);
  });

  // Cute Brown Teddy Bear sitting on the bed
  const { bear: bedTeddy } = makeTeddyBear({
    bodyColor: 0xb5764c,
    headColor: 0xc28359,
    limbColor: 0xa66941,
    earColor: 0xa66941,
    innerEarColor: 0xe6be9e,
    snoutColor: 0xeed1b8,
    bellyColor: 0xeed1b8,
    bowColor: 0xdf8272,
    scale: 1.25,
  });
  bedTeddy.position.set(-0.52, 0.62, 0.18);
  bedTeddy.rotation.y = Math.PI * 0.55;
  bedGroup.add(bedTeddy);

  scene.add(bedGroup);

  // --- BEDSIDE NIGHTSTAND + WARM LAMP ---
  const nightstand = new THREE.Group();
  nightstand.position.set(0.65, 0, 4.35);
  const nsBody = addOutlineBox(0.75, 0.72, 0.65, 0xc9966b);
  nsBody.position.y = 0.36;
  nightstand.add(nsBody);

  const nsDrawer = addOutlineBox(0.6, 0.24, 0.04, 0xa8764f);
  nsDrawer.position.set(0, 0.44, -0.33);
  nightstand.add(nsDrawer);

  const nsLampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.2, 12), mat(0xfffaf4));
  nsLampBase.position.y = 0.82;
  nightstand.add(nsLampBase);

  const nsLampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.24, 16, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0xf4d8cf,
      emissive: 0xffc87a,
      emissiveIntensity: 0.45,
      side: THREE.DoubleSide,
    })
  );
  nsLampShade.position.y = 1.05;
  nightstand.add(nsLampShade);
  scene.add(nightstand);

  // Framed hand-drawn portrait above the bed
  const bedsideFrameGroup = new THREE.Group();
  bedsideFrameGroup.position.set(2.9, 2.75, roomD / 2 - 0.06);
  bedsideFrameGroup.rotation.y = Math.PI;

  const bedsideFrame = addOutlineBox(1.88, 1.5, 0.06, 0xa8764f);
  bedsideFrameGroup.add(bedsideFrame);

  const bedsideTex = new THREE.TextureLoader().load('/images/bedside-drawing.jpg');
  bedsideTex.colorSpace = THREE.SRGBColorSpace;
  const bedsideArt = new THREE.Mesh(
    new THREE.PlaneGeometry(1.72, 1.34),
    new THREE.MeshStandardMaterial({ map: bedsideTex, roughness: 0.78 })
  );
  bedsideArt.position.z = 0.036;
  bedsideFrameGroup.add(bedsideArt);

  scene.add(bedsideFrameGroup);

  // --- COZY READING POUF / BEANBAG (Front-Left corner) ---
  const pouf = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 14), mat(0xdf8272, 0.92));
  pouf.scale.set(1.15, 0.65, 1.1);
  pouf.position.set(-2.35, 0.34, 4.05);
  pouf.castShadow = true;
  pouf.receiveShadow = true;
  scene.add(pouf);

  const sideStool = new THREE.Group();
  sideStool.position.set(-3.35, 0, 4.2);
  const stoolTop = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 16), mat(0xb8835a));
  stoolTop.position.y = 0.56;
  sideStool.add(stoolTop);
  const stoolLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.52, 12), mat(0x8f623e));
  stoolLeg.position.y = 0.26;
  sideStool.add(stoolLeg);
  const miniBook = addOutlineBox(0.36, 0.08, 0.28, 0x7f9a71);
  miniBook.position.y = 0.64;
  sideStool.add(miniBook);
  scene.add(sideStool);

  const frontShelfPoster = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 1.05),
    new THREE.MeshStandardMaterial({
      map: createPosterTexture('Stay Curious ✨', 'Coffee, Novels & Good Vibes', '#d7e5cf'),
    })
  );
  frontShelfPoster.rotation.y = Math.PI;
  frontShelfPoster.position.set(-2.1, 2.55, roomD / 2 - 0.05);
  scene.add(frontShelfPoster);

  return { interactiveObjects, animated };
}
