import * as THREE from 'three';
import {
  applyCrispTextShader,
  createBrushedMetalBumpTexture,
  createBrushedMetalRoughnessTexture,
  createGlassEdgeSheenTexture,
  createGlassReflectionTexture,
  createRoundedRectShape,
  createSoftShadowTexture,
  getDeviceGraphicsProfile,
  normalizeShapeUVs,
} from './webglUtils';

export interface SimpbookPhoneParts {
  group: THREE.Group;
  shadowMesh: THREE.Mesh | null;
  screenMaterial: THREE.MeshBasicMaterial;
  chassisMaterial: THREE.MeshPhysicalMaterial;
  backGlassMaterial: THREE.MeshPhysicalMaterial;
  cameraIslandMaterial: THREE.MeshPhysicalMaterial;
  shadowMaterial: THREE.MeshBasicMaterial;
  setTheme: (isDark: boolean) => void;
  setGlassGlint: (offsetX: number, offsetY: number, pulse?: number) => void;
  setContactShadow: (floatY: number, yaw: number, pitch: number, isDark: boolean) => void;
  setVoiceHalo: (intensity: number) => void;
}

function createExtrudedButton(w: number, h: number, d: number): THREE.ExtrudeGeometry {
  const shape = createRoundedRectShape(d, h, Math.min(d, h) * 0.46);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: w,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.0035,
    bevelSegments: 3,
    curveSegments: 14,
  });
  geo.rotateY(Math.PI / 2);
  geo.center();
  return geo;
}

function createExtrudedOval(w: number, h: number, d: number): THREE.ExtrudeGeometry {
  const shape = createRoundedRectShape(w, h, Math.min(w, h) * 0.48);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: 0.0025,
    bevelSize: 0.0025,
    bevelSegments: 2,
    curveSegments: 16,
  });
  geo.rotateX(Math.PI / 2);
  geo.center();
  return geo;
}

/**
 * Builds the original Simpbook Flagship Titanium Smartphone:
 * - Ultra-thin flat-contoured Grade-5 brushed natural/graphite titanium unibody
 * - Generous concentric minimalist rounded corners & ultra-minimal edge-to-edge bezels
 * - Dual-layer flush optical glass display with diagonal softbox sheen & 2.5D edge catchlight
 * - Whisper-thin recessed top bezel acoustic slit & flush micro-sensor (no generic punch-hole or trademark cutout)
 * - Sculpted side controls with signature Simpbook voice-key cobalt accent inlay
 * - Original rear horizontal precision titanium camera visor (distinctive dual-optic bar + laser-etched Simpbook ledger mark)
 */
export function buildSimpbookPhone(
  screenTexture: THREE.Texture,
  isDark: boolean,
  options: { scale?: number; includeShadow?: boolean; detachShadow?: boolean } = {}
): SimpbookPhoneParts {
  const { scale = 1, includeShadow = true, detachShadow = false } = options;
  const profile = getDeviceGraphicsProfile();
  const lowGeo = profile.lowDetailGeometry;
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  // Ultra-thin flagship industrial proportions with generous concentric corner harmony
  const phoneW = 1.56;
  const phoneH = 3.2;
  const phoneD = 0.098;
  const cornerR = 0.272;

  const brushedMap = createBrushedMetalRoughnessTexture();
  const brushedBumpMap = createBrushedMetalBumpTexture();
  const reflectionMap = createGlassReflectionTexture();
  reflectionMap.wrapS = THREE.ClampToEdgeWrapping;
  reflectionMap.wrapT = THREE.ClampToEdgeWrapping;
  const edgeSheenMap = createGlassEdgeSheenTexture();

  // 1. Ultra-Thin Grade-5 Brushed Titanium Frame (warm Natural Titanium light / Space Graphite Titanium dark)
  const bodyShape = createRoundedRectShape(phoneW, phoneH, cornerR);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: phoneD,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.015,
    bevelSegments: lowGeo ? 6 : 12,
    curveSegments: lowGeo ? 28 : 54,
  });
  bodyGeo.translate(0, 0, -phoneD / 2);
  bodyGeo.computeVertexNormals();

  const chassisMaterial = new THREE.MeshPhysicalMaterial({
    color: isDark ? 0x67645f : 0xbcb7ae,
    metalness: 0.94,
    roughness: 0.25,
    roughnessMap: brushedMap,
    bumpMap: brushedBumpMap,
    bumpScale: 0.0016,
    clearcoat: 0.28,
    clearcoatRoughness: 0.2,
    anisotropy: lowGeo ? 0 : 0.92,
    anisotropyRotation: Math.PI / 2,
    envMapIntensity: isDark ? 1.95 : 1.65,
  });

  const chassisMesh = new THREE.Mesh(bodyGeo, chassisMaterial);
  chassisMesh.castShadow = profile.useShadows;
  chassisMesh.receiveShadow = profile.useShadows;
  group.add(chassisMesh);

  // 2. Micro-Polished Titanium Front & Rear Chamfer Perimeter Lips
  const chamferTrimMat = new THREE.MeshPhysicalMaterial({
    color: isDark ? 0xa5a098 : 0xdad5cc,
    metalness: 0.98,
    roughness: 0.1,
    clearcoat: 0.85,
    clearcoatRoughness: 0.06,
    envMapIntensity: isDark ? 2.0 : 1.7,
  });

  const rimMat = new THREE.MeshPhysicalMaterial({
    color: isDark ? 0x7e7a74 : 0xc8c3ba,
    metalness: 0.95,
    roughness: 0.18,
    clearcoat: 0.55,
    clearcoatRoughness: 0.12,
    envMapIntensity: isDark ? 1.85 : 1.55,
  });

  // Razor-thin machined front titanium lip hugging the flush glass
  const frontChamferOuter = createRoundedRectShape(phoneW + 0.009, phoneH + 0.009, cornerR + 0.004);
  const frontChamferInner = createRoundedRectShape(phoneW - 0.018, phoneH - 0.018, cornerR - 0.009);
  frontChamferOuter.holes.push(frontChamferInner);
  const frontChamferGeo = new THREE.ExtrudeGeometry(frontChamferOuter, {
    depth: 0.005,
    bevelEnabled: true,
    bevelThickness: 0.0025,
    bevelSize: 0.0025,
    bevelSegments: lowGeo ? 2 : 3,
    curveSegments: lowGeo ? 26 : 48,
  });
  const frontChamferMesh = new THREE.Mesh(frontChamferGeo, chamferTrimMat);
  frontChamferMesh.position.z = phoneD / 2 + 0.0135;
  group.add(frontChamferMesh);

  // Flush precision matte PVD antenna breaks on titanium rails
  const antennaMat = new THREE.MeshStandardMaterial({
    color: isDark ? 0x343331 : 0x868178,
    roughness: 0.58,
    metalness: 0.24,
  });

  const antennaYPositions = [phoneH / 2 - 0.38, -phoneH / 2 + 0.38];
  for (const ay of antennaYPositions) {
    const leftBand = new THREE.Mesh(
      new THREE.BoxGeometry(0.01, 0.018, phoneD * 0.88),
      antennaMat
    );
    leftBand.position.set(-phoneW / 2 - 0.011, ay, 0);
    group.add(leftBand);

    const rightBand = new THREE.Mesh(
      new THREE.BoxGeometry(0.01, 0.018, phoneD * 0.88),
      antennaMat
    );
    rightBand.position.set(phoneW / 2 + 0.011, ay, 0);
    group.add(rightBand);
  }

  // 3. Ultra-Slim Sculpted Titanium Side Keys (Right Power + Left Volume Pair + Signature Voice Key)
  const btnPower = new THREE.Mesh(createExtrudedButton(0.017, 0.25, 0.024), rimMat);
  btnPower.position.set(phoneW / 2 + 0.017, 0.44, 0);
  btnPower.castShadow = profile.useShadows;
  group.add(btnPower);

  const btnVolUp = new THREE.Mesh(createExtrudedButton(0.016, 0.19, 0.022), rimMat);
  btnVolUp.position.set(-phoneW / 2 - 0.016, 0.78, 0);
  btnVolUp.castShadow = profile.useShadows;
  group.add(btnVolUp);

  const btnVolDown = new THREE.Mesh(createExtrudedButton(0.016, 0.19, 0.022), rimMat);
  btnVolDown.position.set(-phoneW / 2 - 0.016, 0.52, 0);
  btnVolDown.castShadow = profile.useShadows;
  group.add(btnVolDown);

  // Original Simpbook quick-voice hardware button on upper-left rail with subtle cobalt accent groove
  const btnVoice = new THREE.Mesh(createExtrudedButton(0.016, 0.105, 0.022), rimMat);
  btnVoice.position.set(-phoneW / 2 - 0.016, 1.06, 0);
  group.add(btnVoice);

  const voiceKeyAccentMat = new THREE.MeshPhysicalMaterial({
    color: isDark ? 0x2997ff : 0x0066cc,
    metalness: 0.72,
    roughness: 0.22,
    clearcoat: 0.85,
  });
  const voiceKeyAccent = new THREE.Mesh(
    new THREE.BoxGeometry(0.005, 0.052, 0.007),
    voiceKeyAccentMat
  );
  voiceKeyAccent.position.set(-phoneW / 2 - 0.025, 1.06, 0);
  group.add(voiceKeyAccent);

  // 4. Precision Bottom USB-C Port + Symmetrical Acoustic Micro-Perforations
  const portCollar = new THREE.Mesh(createExtrudedOval(0.22, 0.048, 0.014), chamferTrimMat);
  portCollar.position.set(0, -phoneH / 2 - 0.013, 0);
  group.add(portCollar);

  const portRecessMat = new THREE.MeshStandardMaterial({
    color: 0x060709,
    roughness: 0.92,
    metalness: 0.08,
  });
  const usbInner = new THREE.Mesh(createExtrudedOval(0.172, 0.032, 0.01), portRecessMat);
  usbInner.position.set(0, -phoneH / 2 - 0.016, 0);
  group.add(usbInner);

  const usbTongue = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.008, 0.006), rimMat);
  usbTongue.position.set(0, -phoneH / 2 - 0.017, 0);
  group.add(usbTongue);

  for (const side of [-1, 1]) {
    for (let s = 0; s < 5; s++) {
      const hole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0065, 0.0065, 0.01, 10),
        portRecessMat
      );
      hole.position.set(side * (0.22 + s * 0.036), -phoneH / 2 - 0.0155, 0);
      group.add(hole);
    }
  }

  // 5. Minimal Uniform Ceramic-Black Flush Glass Bezel (concentric with outer titanium radius)
  const bezelShape = createRoundedRectShape(phoneW - 0.018, phoneH - 0.018, cornerR - 0.009);
  const bezelGeo = new THREE.ShapeGeometry(bezelShape, lowGeo ? 26 : 48);
  const bezelMat = new THREE.MeshPhysicalMaterial({
    color: 0x050608,
    roughness: 0.038,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 1.5,
  });
  const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
  bezelMesh.position.z = phoneD / 2 + 0.0188;
  group.add(bezelMesh);

  // Subtle voice-reactive cobalt edge halo along the minimal inner glass contour
  const voiceGlowMat = new THREE.MeshBasicMaterial({
    color: isDark ? 0x2997ff : 0x0066cc,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const outerRimShape = createRoundedRectShape(phoneW - 0.044, phoneH - 0.046, cornerR - 0.022);
  const innerRimHole = createRoundedRectShape(phoneW - 0.068, phoneH - 0.07, cornerR - 0.034);
  outerRimShape.holes.push(innerRimHole);
  const voiceRimGeo = new THREE.ShapeGeometry(outerRimShape, lowGeo ? 20 : 38);
  const voiceRimMesh = new THREE.Mesh(voiceRimGeo, voiceGlowMat);
  voiceRimMesh.position.z = phoneD / 2 + 0.0204;
  group.add(voiceRimMesh);

  // 6. Edge-to-Edge Active OLED Display (minimal 0.032 uniform bezels, razor-sharp Simpbook UI)
  const scrW = phoneW - 0.064;
  const scrH = phoneH - 0.066;
  const scrR = cornerR - 0.036;
  const scrShape = createRoundedRectShape(scrW, scrH, scrR);
  const scrGeo = normalizeShapeUVs(
    new THREE.ShapeGeometry(scrShape, lowGeo ? 26 : 48),
    scrW,
    scrH
  );

  const screenMaterial = new THREE.MeshBasicMaterial({
    map: screenTexture,
    toneMapped: false,
  });
  applyCrispTextShader(screenMaterial);

  const screenMesh = new THREE.Mesh(scrGeo, screenMaterial);
  screenMesh.position.z = phoneD / 2 + 0.02;
  group.add(screenMesh);

  // 7. Dual-Layer Optical Cover Glass:
  // Layer A: Moving diagonal studio softbox sheen (zero milky haze over OLED text)
  let baseGlassOpacity = isDark ? 0.135 : 0.15;
  const glassMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    map: reflectionMap,
    transparent: true,
    opacity: baseGlassOpacity,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const glassMesh = new THREE.Mesh(scrGeo.clone(), glassMat);
  glassMesh.position.z = phoneD / 2 + 0.0216;
  glassMesh.renderOrder = 2;
  group.add(glassMesh);

  // Layer B: Crisp 2.5D flush perimeter glass edge fresnel catchlight (100% clear interior)
  const fullGlassShape = createRoundedRectShape(phoneW - 0.02, phoneH - 0.02, cornerR - 0.01);
  const fullGlassGeo = normalizeShapeUVs(
    new THREE.ShapeGeometry(fullGlassShape, lowGeo ? 24 : 44),
    phoneW - 0.02,
    phoneH - 0.02
  );
  const edgeSheenMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    map: edgeSheenMap,
    transparent: true,
    opacity: isDark ? 0.34 : 0.24,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    depthWrite: false,
  });
  const edgeSheenMesh = new THREE.Mesh(fullGlassGeo, edgeSheenMat);
  edgeSheenMesh.position.z = phoneD / 2 + 0.0222;
  edgeSheenMesh.renderOrder = 3;
  group.add(edgeSheenMesh);

  // 8. Ultra-Minimal Top Bezel Acoustic Micro-Slit & Flush Under-Bezel Micro-Sensor
  // (No generic Android circular punch-hole floating in screen, and no trademark Dynamic Island pill)
  const earFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.01, 0.0025),
    new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.4, metalness: 0.72 })
  );
  earFrame.position.set(0, phoneH / 2 - 0.021, phoneD / 2 + 0.0205);
  group.add(earFrame);

  const earSlit = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.006, 0.003),
    new THREE.MeshStandardMaterial({ color: 0x07080a, roughness: 0.9, metalness: 0.1 })
  );
  earSlit.position.set(0, phoneH / 2 - 0.021, phoneD / 2 + 0.021);
  group.add(earSlit);

  // Tiny flush optical micro-camera nestled cleanly at top bezel center (never obscures UI)
  const camLensMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b1c36,
    metalness: 0.24,
    roughness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.015,
    iridescence: 0.88,
    iridescenceIOR: 1.38,
    envMapIntensity: 1.9,
  });

  const frontMicroCam = new THREE.Mesh(new THREE.CircleGeometry(0.012, 24), camLensMat);
  frontMicroCam.position.set(0.155, phoneH / 2 - 0.021, phoneD / 2 + 0.0215);
  group.add(frontMicroCam);

  // 9. Rear Matte Satin-Etched Glass Back + Original Simpbook Horizontal Titanium Camera Visor
  const backShape = createRoundedRectShape(phoneW - 0.036, phoneH - 0.036, cornerR - 0.016);
  const backGeo = new THREE.ShapeGeometry(backShape, lowGeo ? 24 : 44);
  backGeo.rotateY(Math.PI);
  const backGlassMaterial = new THREE.MeshPhysicalMaterial({
    color: isDark ? 0x1b1b1e : 0xedeae4,
    roughness: 0.5,
    metalness: 0.05,
    clearcoat: 0.28,
    clearcoatRoughness: 0.36,
    envMapIntensity: 1.15,
  });
  const backPanel = new THREE.Mesh(backGeo, backGlassMaterial);
  backPanel.position.z = -phoneD / 2 - 0.0188;
  group.add(backPanel);

  // Original Architectural Horizontal Brushed-Titanium Camera Visor Bar (distinctly Simpbook, not iPhone square)
  const visorW = 1.08;
  const visorH = 0.34;
  const visorShape = createRoundedRectShape(visorW, visorH, 0.145);
  const visorGeo = new THREE.ExtrudeGeometry(visorShape, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: lowGeo ? 4 : 7,
    curveSegments: lowGeo ? 20 : 32,
  });
  visorGeo.rotateY(Math.PI);
  const cameraIslandMaterial = new THREE.MeshPhysicalMaterial({
    color: isDark ? 0x262528 : 0xd5d0c7,
    metalness: 0.88,
    roughness: 0.16,
    clearcoat: 0.86,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.65,
  });
  const cameraVisor = new THREE.Mesh(visorGeo, cameraIslandMaterial);
  cameraVisor.position.set(0, 1.04, -phoneD / 2 - 0.02);
  group.add(cameraVisor);

  // Recessed smoked-glass optic bay inside the horizontal titanium visor
  const bayShape = createRoundedRectShape(visorW - 0.06, visorH - 0.06, 0.118);
  const bayGeo = new THREE.ShapeGeometry(bayShape, lowGeo ? 18 : 28);
  bayGeo.rotateY(Math.PI);
  const bayMesh = new THREE.Mesh(bayGeo, bezelMat);
  bayMesh.position.set(0, 1.04, -phoneD / 2 - 0.0585);
  group.add(bayMesh);

  // Precision Dual Primary + Ultrawide Sapphire Optics aligned horizontally inside visor
  const lensSpecs: Array<[number, number, number]> = [
    [0.29, 1.04, 0.104],
    [0.01, 1.04, 0.092],
  ];
  for (const [lx, ly, r] of lensSpecs) {
    const outerHousing = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r * 1.08, 0.022, lowGeo ? 22 : 34),
      chamferTrimMat
    );
    outerHousing.rotation.x = Math.PI / 2;
    outerHousing.position.set(lx, ly, -phoneD / 2 - 0.062);
    group.add(outerHousing);

    const baffle = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.8, r * 0.8, 0.023, lowGeo ? 22 : 34),
      portRecessMat
    );
    baffle.rotation.x = Math.PI / 2;
    baffle.position.set(lx, ly, -phoneD / 2 - 0.064);
    group.add(baffle);

    const optic = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.62, r * 0.62, 0.024, lowGeo ? 22 : 34),
      camLensMat
    );
    optic.rotation.x = Math.PI / 2;
    optic.position.set(lx, ly, -phoneD / 2 - 0.066);
    group.add(optic);
  }

  // Dual-tone studio LED flash + acoustic rear mic pinhole cleanly balanced on left side of visor
  const flashRing = new THREE.Mesh(new THREE.RingGeometry(0.032, 0.04, 24), chamferTrimMat);
  flashRing.rotation.y = Math.PI;
  flashRing.position.set(-0.27, 1.04, -phoneD / 2 - 0.06);
  group.add(flashRing);

  const flash = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.012, 24),
    new THREE.MeshPhysicalMaterial({
      color: 0xfef3c7,
      roughness: 0.22,
      clearcoat: 0.9,
    })
  );
  flash.rotation.x = Math.PI / 2;
  flash.position.set(-0.27, 1.04, -phoneD / 2 - 0.056);
  group.add(flash);

  const rearMic = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.012, 16),
    portRecessMat
  );
  rearMic.rotation.x = Math.PI / 2;
  rearMic.position.set(-0.39, 1.04, -phoneD / 2 - 0.056);
  group.add(rearMic);

  // Original Minimalist Simpbook Rear Identity Mark (precision laser-etched titanium geometric ledger emblem — zero Apple logo)
  const emblemMat = new THREE.MeshPhysicalMaterial({
    color: isDark ? 0x8e8a83 : 0x9c978f,
    roughness: 0.2,
    metalness: 0.92,
    clearcoat: 0.75,
    envMapIntensity: 1.5,
  });

  // Outer refined ledger square frame
  const emblemOuter = createRoundedRectShape(0.22, 0.26, 0.052);
  const emblemHole = createRoundedRectShape(0.155, 0.195, 0.03);
  emblemOuter.holes.push(emblemHole);
  const emblemGeo = new THREE.ShapeGeometry(emblemOuter, 24);
  emblemGeo.rotateY(Math.PI);
  const emblemMesh = new THREE.Mesh(emblemGeo, emblemMat);
  emblemMesh.position.set(0, -0.06, -phoneD / 2 - 0.0204);
  group.add(emblemMesh);

  // Two subtle internal ledger lines inside the Simpbook mark
  const ledgerLineTop = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.016, 0.003), emblemMat);
  ledgerLineTop.position.set(0, -0.025, -phoneD / 2 - 0.0206);
  group.add(ledgerLineTop);

  const ledgerLineBot = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.016, 0.003), voiceKeyAccentMat);
  ledgerLineBot.position.set(0.014, -0.088, -phoneD / 2 - 0.0206);
  group.add(ledgerLineBot);

  // Minimal architectural titanium wordmark bar near lower rear
  const accentBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.014, 0.003), emblemMat);
  accentBar.position.set(0, -1.04, -phoneD / 2 - 0.0204);
  group.add(accentBar);

  // 10. Ground Contact Shadow Plane (can be detached onto studio floor so float/tilt looks physically real)
  const shadowMaterial = new THREE.MeshBasicMaterial({
    map: createSoftShadowTexture(),
    transparent: true,
    opacity: isDark ? 0.56 : 0.36,
    depthWrite: false,
  });

  let shadowMesh: THREE.Mesh | null = null;
  if (includeShadow) {
    shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 1.3), shadowMaterial);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.set(0, -phoneH / 2 - 0.38, 0);
    if (!detachShadow) {
      group.add(shadowMesh);
    }
  }

  const setTheme = (nextDark: boolean) => {
    chassisMaterial.color.setHex(nextDark ? 0x67645f : 0xbcb7ae);
    chassisMaterial.envMapIntensity = nextDark ? 1.95 : 1.65;
    chamferTrimMat.color.setHex(nextDark ? 0xa5a098 : 0xdad5cc);
    chamferTrimMat.envMapIntensity = nextDark ? 2.0 : 1.7;
    rimMat.color.setHex(nextDark ? 0x7e7a74 : 0xc8c3ba);
    rimMat.envMapIntensity = nextDark ? 1.85 : 1.55;
    antennaMat.color.setHex(nextDark ? 0x343331 : 0x868178);
    backGlassMaterial.color.setHex(nextDark ? 0x1b1b1e : 0xedeae4);
    cameraIslandMaterial.color.setHex(nextDark ? 0x262528 : 0xd5d0c7);
    emblemMat.color.setHex(nextDark ? 0x8e8a83 : 0x9c978f);
    voiceKeyAccentMat.color.setHex(nextDark ? 0x2997ff : 0x0066cc);
    baseGlassOpacity = nextDark ? 0.135 : 0.15;
    glassMat.opacity = baseGlassOpacity;
    edgeSheenMat.opacity = nextDark ? 0.34 : 0.24;
    shadowMaterial.opacity = nextDark ? 0.56 : 0.36;
    voiceGlowMat.color.setHex(nextDark ? 0x2997ff : 0x0066cc);
  };

  const setGlassGlint = (offsetX: number, offsetY: number, pulse = 0) => {
    reflectionMap.offset.set(
      THREE.MathUtils.clamp(offsetX * 0.24 + pulse * 0.16, -0.32, 0.32),
      THREE.MathUtils.clamp(offsetY * 0.18 - pulse * 0.08, -0.24, 0.24)
    );
    glassMat.opacity = THREE.MathUtils.clamp(
      baseGlassOpacity + Math.abs(pulse) * 0.06,
      0.08,
      0.22
    );
  };

  const setContactShadow = (floatY: number, yaw: number, pitch: number, nextDark: boolean) => {
    if (!shadowMesh) return;
    const heightFactor = THREE.MathUtils.clamp(floatY * 1.4, -0.15, 0.2);
    const yawSpread = 1 + Math.abs(Math.sin(yaw)) * 0.14;
    shadowMesh.scale.set(
      (1 + heightFactor * 0.45) * yawSpread,
      1 + heightFactor * 0.35 + Math.abs(pitch) * 0.2,
      1
    );
    if (detachShadow) {
      shadowMesh.position.x = -Math.sin(yaw) * 0.12;
      shadowMesh.position.z = Math.sin(pitch) * 0.1;
    }
    const baseOpacity = nextDark ? 0.56 : 0.36;
    shadowMaterial.opacity = THREE.MathUtils.clamp(baseOpacity * (1 - heightFactor * 0.85), 0.18, 0.64);
  };

  const setVoiceHalo = (intensity: number) => {
    voiceGlowMat.opacity = THREE.MathUtils.clamp(intensity, 0, 0.85);
  };

  return {
    group,
    shadowMesh,
    screenMaterial,
    chassisMaterial,
    backGlassMaterial,
    cameraIslandMaterial,
    shadowMaterial,
    setTheme,
    setGlassGlint,
    setContactShadow,
    setVoiceHalo,
  };
}
