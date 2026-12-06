import * as THREE from 'three';
import {
  applyCrispTextShader,
  createBrushedMetalRoughnessTexture,
  createRoundedRectShape,
  createSoftShadowTexture,
  normalizeShapeUVs,
} from './webglUtils';

export interface SimpbookPhoneParts {
  group: THREE.Group;
  screenMaterial: THREE.MeshBasicMaterial;
  chassisMaterial: THREE.MeshPhysicalMaterial;
  backGlassMaterial: THREE.MeshPhysicalMaterial;
  cameraIslandMaterial: THREE.MeshPhysicalMaterial;
  shadowMaterial: THREE.MeshBasicMaterial;
  setTheme: (isDark: boolean) => void;
}

function createExtrudedButton(w: number, h: number, d: number): THREE.ExtrudeGeometry {
  const shape = createRoundedRectShape(d, h, Math.min(d, h) * 0.45);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: w,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 3,
    curveSegments: 12,
  });
  geo.rotateY(Math.PI / 2);
  geo.center();
  return geo;
}

export function buildSimpbookPhone(
  screenTexture: THREE.Texture,
  isDark: boolean,
  options: { scale?: number; includeShadow?: boolean } = {}
): SimpbookPhoneParts {
  const { scale = 1, includeShadow = true } = options;
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  // Flagship proportions (~9:19.5)
  const phoneW = 1.58;
  const phoneH = 3.24;
  const phoneD = 0.118;
  const cornerR = 0.22;

  const brushedMap = createBrushedMetalRoughnessTexture();

  // 1. Brushed titanium unibody chassis with precision 8-segment chamfer
  const bodyShape = createRoundedRectShape(phoneW, phoneH, cornerR);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: phoneD,
    bevelEnabled: true,
    bevelThickness: 0.024,
    bevelSize: 0.019,
    bevelSegments: 8,
    curveSegments: 40,
  });
  bodyGeo.translate(0, 0, -phoneD / 2);

  const chassisMaterial = new THREE.MeshPhysicalMaterial({
    color: isDark ? 0x2c302b : 0x3b4039,
    metalness: 0.92,
    roughness: 0.26,
    roughnessMap: brushedMap,
    clearcoat: 0.42,
    clearcoatRoughness: 0.18,
    anisotropy: 0.85,
    anisotropyRotation: Math.PI / 2,
    envMapIntensity: 1.45,
  });

  const chassisMesh = new THREE.Mesh(bodyGeo, chassisMaterial);
  chassisMesh.castShadow = true;
  chassisMesh.receiveShadow = true;
  group.add(chassisMesh);

  // 2. Precision polished inner bezel trim & antenna band accents
  const rimMat = new THREE.MeshPhysicalMaterial({
    color: isDark ? 0x454c43 : 0x565d53,
    metalness: 0.94,
    roughness: 0.18,
    clearcoat: 0.6,
    envMapIntensity: 1.4,
  });

  const antennaMat = new THREE.MeshStandardMaterial({
    color: isDark ? 0x191c18 : 0x262924,
    roughness: 0.55,
    metalness: 0.2,
  });

  const antennaYPositions = [phoneH / 2 - 0.34, -phoneH / 2 + 0.34];
  for (const ay of antennaYPositions) {
    const leftBand = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.022, phoneD * 0.85), antennaMat);
    leftBand.position.set(-phoneW / 2 - 0.012, ay, 0);
    group.add(leftBand);

    const rightBand = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.022, phoneD * 0.85), antennaMat);
    rightBand.position.set(phoneW / 2 + 0.012, ay, 0);
    group.add(rightBand);
  }

  // 3. Sculpted beveled pill-shaped hardware buttons (Power + Dual Volume Rockers)
  const btnPower = new THREE.Mesh(createExtrudedButton(0.024, 0.22, 0.028), rimMat);
  btnPower.position.set(phoneW / 2 + 0.02, 0.44, 0);
  btnPower.castShadow = true;
  group.add(btnPower);

  const btnVolUp = new THREE.Mesh(createExtrudedButton(0.022, 0.18, 0.026), rimMat);
  btnVolUp.position.set(phoneW / 2 + 0.019, 0.98, 0);
  btnVolUp.castShadow = true;
  group.add(btnVolUp);

  const btnVolDown = new THREE.Mesh(createExtrudedButton(0.022, 0.18, 0.026), rimMat);
  btnVolDown.position.set(phoneW / 2 + 0.019, 0.74, 0);
  btnVolDown.castShadow = true;
  group.add(btnVolDown);

  // Subtle left action button
  const btnAction = new THREE.Mesh(createExtrudedButton(0.02, 0.11, 0.024), rimMat);
  btnAction.position.set(-phoneW / 2 - 0.018, 0.86, 0);
  group.add(btnAction);

  // 4. Machined bottom USB-C port + metallic collar + speaker micro-grilles
  const portCollar = new THREE.Mesh(
    createRoundedRectShape(0.24, 0.044, 0.02)
      ? new THREE.BoxGeometry(0.24, 0.022, 0.056)
      : new THREE.BoxGeometry(0.24, 0.022, 0.056),
    rimMat
  );
  portCollar.position.set(0, -phoneH / 2 - 0.018, 0);
  group.add(portCollar);

  const portRecessMat = new THREE.MeshStandardMaterial({
    color: 0x070807,
    roughness: 0.9,
    metalness: 0.1,
  });
  const usbInner = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.016, 0.04), portRecessMat);
  usbInner.position.set(0, -phoneH / 2 - 0.023, 0);
  group.add(usbInner);

  for (const side of [-1, 1]) {
    for (let s = 0; s < 4; s++) {
      const hole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 0.012, 10),
        portRecessMat
      );
      hole.position.set(side * (0.26 + s * 0.042), -phoneH / 2 - 0.021, 0);
      group.add(hole);
    }
  }

  // 5. Front ceramic-black flush glass bezel frame
  const bezelShape = createRoundedRectShape(phoneW - 0.026, phoneH - 0.026, cornerR - 0.012);
  const bezelGeo = new THREE.ShapeGeometry(bezelShape, 40);
  const bezelMat = new THREE.MeshPhysicalMaterial({
    color: 0x090b09,
    roughness: 0.08,
    metalness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.3,
  });
  const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
  bezelMesh.position.z = phoneD / 2 + 0.0245;
  group.add(bezelMesh);

  // Subtle machined edge highlight ring framing the OLED screen
  const scrW = phoneW - 0.105;
  const scrH = phoneH - 0.108;
  const scrR = 0.165;
  const scrShape = createRoundedRectShape(scrW, scrH, scrR);
  const scrGeo = normalizeShapeUVs(new THREE.ShapeGeometry(scrShape, 40), scrW, scrH);

  // 6. Active OLED Screen Mesh with normalized UVs & crisp LOD-biased UI text sampling
  const screenMaterial = new THREE.MeshBasicMaterial({
    map: screenTexture,
    toneMapped: false,
  });
  applyCrispTextShader(screenMaterial);

  const screenMesh = new THREE.Mesh(scrGeo, screenMaterial);
  screenMesh.position.z = phoneD / 2 + 0.0258;
  group.add(screenMesh);

  // 7. Ultra-clear Gorilla Armor glass sheen layer (razor-sharp text, subtle edge reflection)
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4faf5,
    transparent: true,
    opacity: isDark ? 0.016 : 0.022,
    roughness: 0.02,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    ior: 1.52,
    envMapIntensity: 1.35,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const glassMesh = new THREE.Mesh(scrGeo.clone(), glassMat);
  glassMesh.position.z = phoneD / 2 + 0.0275;
  group.add(glassMesh);

  // 8. Front Multi-Coated Punch-Hole Camera & Etched Micro-Speaker Grille
  const camRing = new THREE.Mesh(
    new THREE.RingGeometry(0.024, 0.037, 32),
    new THREE.MeshPhysicalMaterial({
      color: 0x1b201c,
      metalness: 0.85,
      roughness: 0.2,
    })
  );
  camRing.position.set(0, scrH / 2 - 0.1, phoneD / 2 + 0.0282);
  group.add(camRing);

  const camLensMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f2442,
    metalness: 0.25,
    roughness: 0.03,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    iridescence: 0.7,
    iridescenceIOR: 1.35,
    envMapIntensity: 1.6,
  });
  const camLens = new THREE.Mesh(new THREE.CircleGeometry(0.024, 32), camLensMat);
  camLens.position.set(0, scrH / 2 - 0.1, phoneD / 2 + 0.0286);
  group.add(camLens);

  const earSlit = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.01, 0.004),
    new THREE.MeshStandardMaterial({ color: 0x1d211d, roughness: 0.65, metalness: 0.3 })
  );
  earSlit.position.set(0, phoneH / 2 - 0.036, phoneD / 2 + 0.0255);
  group.add(earSlit);

  // 9. Rear Frosted Matte Gorilla Glass Back + Raised Flagship Camera Plateau
  const backShape = createRoundedRectShape(phoneW - 0.055, phoneH - 0.055, cornerR - 0.02);
  const backGeo = new THREE.ShapeGeometry(backShape, 32);
  backGeo.rotateY(Math.PI);
  const backGlassMaterial = new THREE.MeshPhysicalMaterial({
    color: isDark ? 0x191d18 : 0xe6e2d6,
    roughness: 0.38,
    metalness: 0.08,
    clearcoat: 0.55,
    clearcoatRoughness: 0.28,
    envMapIntensity: 1.2,
  });
  const backPanel = new THREE.Mesh(backGeo, backGlassMaterial);
  backPanel.position.z = -phoneD / 2 - 0.0245;
  group.add(backPanel);

  // Raised Camera Plateau with beveled metallic perimeter
  const islandShape = createRoundedRectShape(0.64, 0.74, 0.15);
  const islandGeo = new THREE.ExtrudeGeometry(islandShape, {
    depth: 0.034,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 5,
    curveSegments: 24,
  });
  islandGeo.rotateY(Math.PI);
  const cameraIslandMaterial = new THREE.MeshPhysicalMaterial({
    color: isDark ? 0x222721 : 0x2b302a,
    metalness: 0.82,
    roughness: 0.22,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.4,
  });
  const cameraIsland = new THREE.Mesh(islandGeo, cameraIslandMaterial);
  cameraIsland.position.set(0.32, 0.96, -phoneD / 2 - 0.026);
  group.add(cameraIsland);

  // Stepped Dual + Telephoto Optical Lens Assemblies
  const lensOffsets: Array<[number, number, number]> = [
    [0.44, 1.13, 0.108],
    [0.44, 0.82, 0.108],
    [0.19, 0.975, 0.084],
  ];
  for (const [lx, ly, r] of lensOffsets) {
    // Anodized outer chamfer bezel
    const outerHousing = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r * 1.09, 0.024, 32),
      rimMat
    );
    outerHousing.rotation.x = Math.PI / 2;
    outerHousing.position.set(lx, ly, -phoneD / 2 - 0.072);
    group.add(outerHousing);

    // Recessed matte black optical baffle
    const baffle = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.82, r * 0.82, 0.025, 32),
      portRecessMat
    );
    baffle.rotation.x = Math.PI / 2;
    baffle.position.set(lx, ly, -phoneD / 2 - 0.074);
    group.add(baffle);

    // Multi-coated sapphire optical lens element
    const optic = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.66, r * 0.66, 0.026, 32),
      camLensMat
    );
    optic.rotation.x = Math.PI / 2;
    optic.position.set(lx, ly, -phoneD / 2 - 0.076);
    group.add(optic);
  }

  // Dual-tone LED flash + LiDAR sensor dot
  const flashRing = new THREE.Mesh(
    new THREE.RingGeometry(0.036, 0.044, 24),
    rimMat
  );
  flashRing.rotation.y = Math.PI;
  flashRing.position.set(0.19, 1.18, -phoneD / 2 - 0.073);
  group.add(flashRing);

  const flash = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.014, 24),
    new THREE.MeshPhysicalMaterial({
      color: 0xfef3c7,
      roughness: 0.25,
      clearcoat: 0.9,
    })
  );
  flash.rotation.x = Math.PI / 2;
  flash.position.set(0.19, 1.18, -phoneD / 2 - 0.068);
  group.add(flash);

  const lidar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.014, 24),
    portRecessMat
  );
  lidar.rotation.x = Math.PI / 2;
  lidar.position.set(0.19, 0.77, -phoneD / 2 - 0.068);
  group.add(lidar);

  // Precision Metallic Simpbook Rear Emblem Inlay
  const accentBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.028, 0.008),
    new THREE.MeshPhysicalMaterial({
      color: 0x198754,
      roughness: 0.22,
      metalness: 0.65,
      clearcoat: 0.8,
    })
  );
  accentBar.position.set(0, -0.82, -phoneD / 2 - 0.027);
  group.add(accentBar);

  // 10. Ground Contact Shadow Plane
  const shadowMaterial = new THREE.MeshBasicMaterial({
    map: createSoftShadowTexture(),
    transparent: true,
    opacity: isDark ? 0.52 : 0.34,
    depthWrite: false,
  });

  if (includeShadow) {
    const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.4), shadowMaterial);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -phoneH / 2 - 0.36, 0);
    group.add(shadowPlane);
  }

  const setTheme = (nextDark: boolean) => {
    chassisMaterial.color.setHex(nextDark ? 0x2c302b : 0x3b4039);
    backGlassMaterial.color.setHex(nextDark ? 0x191d18 : 0xe6e2d6);
    cameraIslandMaterial.color.setHex(nextDark ? 0x222721 : 0x2b302a);
    shadowMaterial.opacity = nextDark ? 0.52 : 0.34;
    glassMat.opacity = nextDark ? 0.016 : 0.022;
  };

  return {
    group,
    screenMaterial,
    chassisMaterial,
    backGlassMaterial,
    cameraIslandMaterial,
    shadowMaterial,
    setTheme,
  };
}

export interface FloatingPlaqueParts {
  group: THREE.Group;
  faceMaterial: THREE.MeshBasicMaterial;
  frameMaterial: THREE.MeshPhysicalMaterial;
  setTheme: (isDark: boolean) => void;
}

export function createFloatingPlaque(
  width: number,
  height: number,
  texture: THREE.Texture,
  isDark: boolean,
  radius = 0.09
): FloatingPlaqueParts {
  const group = new THREE.Group();
  // Sleek precision Apple-grade hardware glass tile thickness (half as chunky as before)
  const depth = 0.018;

  const frameShape = createRoundedRectShape(width, height, radius);
  const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 4,
    curveSegments: 24,
  });
  frameGeo.translate(0, 0, -depth / 2);

  const frameMaterial = new THREE.MeshPhysicalMaterial({
    color: isDark ? 0x323830 : 0xd5d0c3,
    metalness: 0.78,
    roughness: 0.24,
    clearcoat: 0.65,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.35,
  });

  const frameMesh = new THREE.Mesh(frameGeo, frameMaterial);
  frameMesh.castShadow = true;
  frameMesh.receiveShadow = true;
  group.add(frameMesh);

  const faceW = width - 0.014;
  const faceH = height - 0.014;
  const faceShape = createRoundedRectShape(faceW, faceH, Math.max(0.03, radius - 0.008));
  const faceGeo = normalizeShapeUVs(new THREE.ShapeGeometry(faceShape, 28), faceW, faceH);

  const faceMaterial = new THREE.MeshBasicMaterial({
    map: texture,
    toneMapped: false,
  });
  applyCrispTextShader(faceMaterial);

  const faceMesh = new THREE.Mesh(faceGeo, faceMaterial);
  faceMesh.position.z = depth / 2 + 0.0058;
  group.add(faceMesh);

  // Ultra-subtle optical glass coat without washing out text contrast
  const sheenMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.015,
    roughness: 0.03,
    clearcoat: 1.0,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const sheenMesh = new THREE.Mesh(faceGeo.clone(), sheenMat);
  sheenMesh.position.z = depth / 2 + 0.007;
  group.add(sheenMesh);

  const setTheme = (nextDark: boolean) => {
    frameMaterial.color.setHex(nextDark ? 0x323830 : 0xd5d0c3);
  };

  return { group, faceMaterial, frameMaterial, setTheme };
}
