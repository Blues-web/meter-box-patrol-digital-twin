OfflineRuntime.startStandalone(async () => {
  const THREE = OfflineRuntime.modules.three;
  const { OrbitControls } = OfflineRuntime.modules['three/addons/controls/OrbitControls.js'];

  const container = document.getElementById('sceneCanvasHost');
  const scene = new THREE.Scene();
  scene.name = '计量箱巡视数字孪生场景';
  scene.background = new THREE.Color('#eaf4f7');
  scene.fog = new THREE.Fog('#eaf4f7', 14, 28);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(6.8, 4.6, 9.4);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.target.set(0, 1.45, 0);
  controls.minDistance = 6.5;
  controls.maxDistance = 24;
  controls.minPolarAngle = Math.PI * 0.24;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.minAzimuthAngle = -Math.PI * 0.24;
  controls.maxAzimuthAngle = Math.PI * 0.24;
  controls.enablePan = false;

  scene.add(new THREE.HemisphereLight('#ffffff', '#78958e', 1.45));
  const key = new THREE.DirectionalLight('#ffffff', 2.3);
  key.position.set(5, 9, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -8;
  key.shadow.camera.right = 8;
  key.shadow.camera.top = 8;
  key.shadow.camera.bottom = -8;
  scene.add(key);
  const fill = new THREE.DirectionalLight('#bfe9ff', 0.75);
  fill.position.set(-6, 4, 4);
  scene.add(fill);

  const mat = (color, options = {}) => new THREE.MeshStandardMaterial({
    color,
    roughness: options.roughness ?? 0.66,
    metalness: options.metalness ?? 0.08,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1,
    emissive: options.emissive ?? '#000000',
    emissiveIntensity: options.emissiveIntensity ?? 0
  });

  const addBox = (parent, size, position, material, name = '') => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.name = name;
    parent.add(mesh);
    return mesh;
  };

  // —— 场地 ——
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    mat('#dcebe7', { roughness: 0.95 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const grid = new THREE.GridHelper(32, 32, '#8fb7ad', '#b9d2cc');
  grid.position.y = 0.006;
  grid.material.opacity = 0.24;
  grid.material.transparent = true;
  scene.add(grid);

  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 3.6),
    mat('#b7c7cc', { roughness: 0.95 })
  );
  road.rotation.x = -Math.PI / 2;
  road.rotation.z = -0.1;
  road.position.set(0, 0.012, 4.2);
  road.receiveShadow = true;
  scene.add(road);

  // 简化台区设备，衬托现场环境
  const transformer = new THREE.Group();
  transformer.position.set(-4.4, 0, -0.7);
  addBox(transformer, [1.6, 1.25, 1.35], [0, 0.72, 0], mat('#91a8b2', { metalness: 0.25 }));
  addBox(transformer, [1.35, 0.5, 1.12], [0, 1.55, 0], mat('#b8c8ce', { metalness: 0.2 }));
  for (const x of [-0.42, 0.42]) {
    const bushing = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.5, 16), mat('#536d79'));
    bushing.position.set(x, 2.02, 0);
    bushing.castShadow = true;
    transformer.add(bushing);
  }
  scene.add(transformer);

  const pole = new THREE.Group();
  pole.position.set(-3.3, 0, -2.8);
  const poleShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 5.2, 16), mat('#8298a2'));
  poleShaft.position.y = 2.6;
  poleShaft.castShadow = true;
  pole.add(poleShaft);
  addBox(pole, [2.2, 0.12, 0.12], [0, 4.65, 0], mat('#607985'));
  addBox(pole, [1.4, 0.1, 0.1], [0, 4.2, 0], mat('#607985'));
  scene.add(pole);

  const tree = new THREE.Group();
  tree.position.set(3.7, 0, -1.3);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 1.3, 12), mat('#7b6754'));
  trunk.position.y = 0.65;
  trunk.castShadow = true;
  tree.add(trunk);
  for (const [x, y, z, r] of [[0, 1.55, 0, 0.72], [-0.4, 1.35, 0.1, 0.5], [0.4, 1.38, -0.1, 0.52]]) {
    const crown = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), mat('#68aa82'));
    crown.position.set(x, y, z);
    crown.castShadow = true;
    tree.add(crown);
  }
  tree.userData.deviceId = 'environment';
  scene.add(tree);

  // —— 计量箱主体 ——
  const cabinet = new THREE.Group();
  cabinet.name = '计量箱';
  cabinet.position.set(0, 0, 0);
  scene.add(cabinet);

  const bodyMat = mat('#dfe8ed', { roughness: 0.52, metalness: 0.2 });
  const frameMat = mat('#aebfc9', { roughness: 0.48, metalness: 0.3 });
  const interiorMat = mat('#294653', { roughness: 0.78 });
  const darkMat = mat('#173642', { roughness: 0.7 });

  addBox(cabinet, [3.7, 3.0, 0.28], [0, 1.58, -0.04], interiorMat, '箱体背板');
  addBox(cabinet, [0.18, 3.05, 0.52], [-1.86, 1.58, 0.18], frameMat, '左侧框');
  addBox(cabinet, [0.18, 3.05, 0.52], [1.86, 1.58, 0.18], frameMat, '右侧框');
  addBox(cabinet, [3.9, 0.18, 0.52], [0, 3.08, 0.18], frameMat, '上侧框');
  addBox(cabinet, [3.9, 0.18, 0.52], [0, 0.08, 0.18], frameMat, '下侧框');
  addBox(cabinet, [3.9, 0.2, 1.0], [0, 3.18, -0.22], bodyMat, '箱顶');
  addBox(cabinet, [0.22, 3.1, 1.0], [-1.96, 1.58, -0.22], bodyMat, '左侧板');
  addBox(cabinet, [0.22, 3.1, 1.0], [1.96, 1.58, -0.22], bodyMat, '右侧板');

  const deviceGroups = { environment: [tree] };
  const registerDevice = (id, group) => {
    group.userData.deviceId = id;
    deviceGroups[id] = deviceGroups[id] || [];
    group.traverse(node => { node.userData.deviceId = id; });
    deviceGroups[id].push(group);
    cabinet.add(group);
    return group;
  };

  // 顶部导轨与互感器
  const topRail = new THREE.Group();
  addBox(topRail, [3.0, 0.1, 0.14], [0, 2.62, 0.25], mat('#a9bac2', { metalness: 0.45 }));
  registerDevice('transformer', topRail);

  const ctGroup = new THREE.Group();
  for (const x of [-0.28, 0.28]) {
    addBox(ctGroup, [0.46, 0.5, 0.34], [x, 2.43, 0.34], mat('#d6e1e6'), '低压互感器');
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 10, 24), mat('#536d79', { metalness: 0.35 }));
    ring.position.set(x, 2.43, 0.53);
    ctGroup.add(ring);
  }
  registerDevice('transformer', ctGroup);

  // 中部两块电能表
  function createMeter(x, reading) {
    const group = new THREE.Group();
    group.position.set(x, 1.68, 0.34);
    addBox(group, [1.18, 1.15, 0.34], [0, 0, 0], mat('#eef3f5', { roughness: 0.46 }), '电能表');
    addBox(group, [0.92, 0.36, 0.05], [0, 0.22, 0.2], darkMat, '液晶屏');

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 180;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#123c37';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#7ff4d4';
    ctx.font = '700 74px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(reading, 256, 82);
    ctx.font = '28px sans-serif';
    ctx.fillStyle = '#9de5d4';
    ctx.fillText('kWh · 有功总', 256, 145);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.86, 0.3),
      new THREE.MeshBasicMaterial({ map: texture })
    );
    screen.position.set(0, 0.22, 0.231);
    group.add(screen);

    addBox(group, [0.7, 0.19, 0.04], [-0.12, -0.25, 0.2], mat('#ccd9df'), '接线盖');
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), mat('#31d9a6', { emissive: '#31d9a6', emissiveIntensity: 1.5 }));
    led.position.set(0.43, -0.2, 0.22);
    group.add(led);
    registerDevice('meter', group);
  }
  createMeter(-0.67, '0018.62');
  createMeter(0.67, '0017.94');

  // 开关位于电能表下方
  function createSwitch(x, label, leverColor) {
    const group = new THREE.Group();
    group.position.set(x, 0.72, 0.34);
    addBox(group, [0.9, 0.68, 0.32], [0, 0, 0], mat('#e5ecef'), label);
    addBox(group, [0.54, 0.19, 0.06], [0, 0.17, 0.2], mat('#d2dde2'));
    const lever = addBox(group, [0.12, 0.3, 0.1], [0, 0.08, 0.26], mat(leverColor, { roughness: 0.42 }), '开关手柄');
    lever.rotation.x = -0.25;
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), mat('#35d7a5', { emissive: '#35d7a5', emissiveIntensity: 1.4 }));
    led.position.set(0.31, -0.17, 0.2);
    group.add(led);
    registerDevice(x < 0 ? 'preSwitch' : 'postSwitch', group);
  }
  createSwitch(-0.67, '表前开关', '#eb5b55');
  createSwitch(0.67, '表后开关', '#4c8fe4');

  // 底部端子排
  const terminal = new THREE.Group();
  terminal.position.set(-0.48, 0.25, 0.34);
  addBox(terminal, [2.0, 0.34, 0.28], [0, 0, 0], mat('#dce5e9'), '端子排');
  for (let i = 0; i < 10; i += 1) {
    const color = i % 2 ? '#e85b57' : '#4e91df';
    const terminalDot = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 12), mat(color));
    terminalDot.rotation.x = Math.PI / 2;
    terminalDot.position.set(-0.82 + i * 0.18, 0, 0.18);
    terminal.add(terminalDot);
  }
  cabinet.add(terminal);

  // 右下采集终端
  const collector = new THREE.Group();
  collector.position.set(1.27, 0.7, 0.34);
  addBox(collector, [0.86, 1.2, 0.36], [0, 0, 0], mat('#d3dfe4'), '采集终端');
  addBox(collector, [0.62, 0.3, 0.05], [0, 0.3, 0.22], darkMat, '状态屏');
  for (const [x, color] of [[-0.16, '#35d7a5'], [0.02, '#f1c84b'], [0.2, '#4e91df']]) {
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), mat(color, { emissive: color, emissiveIntensity: 1.3 }));
    led.position.set(x, -0.18, 0.22);
    collector.add(led);
  }
  registerDevice('terminal', collector);

  // 箱门：初始关闭，巡视后向外打开
  const doorMat = mat('#e8f0f4', { roughness: 0.48, metalness: 0.18 });
  const glassMat = mat('#c8e1e7', { roughness: 0.24, metalness: 0.08, transparent: true, opacity: 0.7 });

  const leftPivot = new THREE.Group();
  leftPivot.position.set(-1.78, 1.58, 0.53);
  const leftDoor = new THREE.Group();
  leftDoor.position.set(0.89, 0, 0);
  addBox(leftDoor, [1.78, 2.86, 0.14], [0, 0, 0], doorMat, '左箱门');
  addBox(leftDoor, [1.46, 1.78, 0.05], [0, 0.25, 0.1], glassMat, '左观察窗');
  addBox(leftDoor, [0.08, 0.5, 0.12], [0.76, -0.15, 0.13], mat('#748b96', { metalness: 0.45 }), '左门锁');
  leftPivot.add(leftDoor);
  cabinet.add(leftPivot);

  const rightPivot = new THREE.Group();
  rightPivot.position.set(1.78, 1.58, 0.53);
  const rightDoor = new THREE.Group();
  rightDoor.position.set(-0.89, 0, 0);
  addBox(rightDoor, [1.78, 2.86, 0.14], [0, 0, 0], doorMat, '右箱门');
  addBox(rightDoor, [1.46, 1.78, 0.05], [0, 0.25, 0.1], glassMat, '右观察窗');
  addBox(rightDoor, [0.08, 0.5, 0.12], [-0.76, -0.15, 0.13], mat('#748b96', { metalness: 0.45 }), '右门锁');

  const qrCanvas = document.createElement('canvas');
  qrCanvas.width = 256;
  qrCanvas.height = 256;
  const qr = qrCanvas.getContext('2d');
  qr.fillStyle = '#ffffff';
  qr.fillRect(0, 0, 256, 256);
  qr.fillStyle = '#274955';
  for (let y = 0; y < 7; y += 1) {
    for (let x = 0; x < 7; x += 1) {
      if ((x * 3 + y * 5 + x * y) % 3 !== 0) qr.fillRect(28 + x * 28, 28 + y * 28, 24, 24);
    }
  }
  const qrTexture = new THREE.CanvasTexture(qrCanvas);
  qrTexture.colorSpace = THREE.SRGBColorSpace;
  const qrMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), new THREE.MeshBasicMaterial({ map: qrTexture }));
  qrMesh.position.set(0, -0.75, 0.131);
  rightDoor.add(qrMesh);
  rightPivot.add(rightDoor);
  cabinet.add(rightPivot);

  leftPivot.userData.deviceId = 'appearance';
  rightPivot.userData.deviceId = 'appearance';
  leftPivot.traverse(node => { node.userData.deviceId = 'appearance'; });
  rightPivot.traverse(node => { node.userData.deviceId = 'appearance'; });
  deviceGroups.appearance = [leftPivot, rightPivot];

  // 巡视人员
  const worker = new THREE.Group();
  worker.position.set(-2.55, 0, 2.45);
  worker.visible = false;
  const workerGreen = mat('#20a77f');
  const workerDark = mat('#304f60');
  const skin = mat('#f0c4a2');
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.65, 6, 12), workerGreen);
  torso.position.y = 1.45;
  torso.castShadow = true;
  worker.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 18, 14), skin);
  head.position.y = 2.18;
  head.castShadow = true;
  worker.add(head);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.25, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), workerGreen);
  helmet.position.y = 2.24;
  worker.add(helmet);
  for (const x of [-0.16, 0.16]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.62, 4, 8), workerDark);
    leg.position.set(x, 0.55, 0);
    leg.castShadow = true;
    worker.add(leg);
  }
  const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.58, 0.07), mat('#173b4a', { emissive: '#19c997', emissiveIntensity: 0.25 }));
  tablet.position.set(0.48, 1.3, 0.18);
  tablet.rotation.z = -0.18;
  worker.add(tablet);
  scene.add(worker);

  // 扫描线
  const scanGeometry = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-2.1, 1.35, 2.45),
    new THREE.Vector3(-0.7, 1.65, 0.65)
  ]);
  const scanMaterial = new THREE.LineDashedMaterial({
    color: '#25e0ad',
    dashSize: 0.16,
    gapSize: 0.1,
    transparent: true,
    opacity: 0.95
  });
  const scanLine = new THREE.Line(scanGeometry, scanMaterial);
  scanLine.computeLineDistances();
  scanLine.visible = false;
  scene.add(scanLine);

  // 设备高亮辅助
  let activeId = null;
  let activeHelper = null;
  let doorOpen = false;
  let workerTargetX = -2.55;
  let cameraGoal = null;
  let environmentOrbit = null;
  const cabinetCameraPose = {
    position: new THREE.Vector3(6.8, 4.6, 9.4),
    target: new THREE.Vector3(0, 1.45, 0)
  };
  const environmentCameraPose = {
    position: new THREE.Vector3(11.5, 9.2, 15.5),
    target: new THREE.Vector3(-0.2, 0.9, 0.1)
  };
  const originalMaterials = new Map();

  function moveCameraTo(pose) {
    cameraGoal = {
      position: pose.position.clone(),
      target: pose.target.clone()
    };
    environmentOrbit = null;
    controls.enabled = true;
  }

  function rememberMaterials(root) {
    root.traverse(node => {
      if (!node.isMesh || !node.material) return;
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      materials.forEach(material => {
        if (!originalMaterials.has(material)) {
          originalMaterials.set(material, {
            emissive: material.emissive ? material.emissive.clone() : null,
            emissiveIntensity: material.emissiveIntensity ?? 0,
            opacity: material.opacity ?? 1,
            transparent: material.transparent ?? false
          });
        }
      });
    });
  }
  rememberMaterials(scene);

  function resetMaterials() {
    for (const [material, base] of originalMaterials) {
      if (material.emissive && base.emissive) material.emissive.copy(base.emissive);
      if ('emissiveIntensity' in material) material.emissiveIntensity = base.emissiveIntensity;
      material.opacity = base.opacity;
      material.transparent = base.transparent;
      material.needsUpdate = true;
    }
  }

  function highlight(id) {
    activeId = id && deviceGroups[id] ? id : null;
    moveCameraTo(activeId === 'environment' ? environmentCameraPose : cabinetCameraPose);
    if (activeId === 'environment') {
      environmentOrbit = {
        readyAt: performance.now() + 1400,
        running: false
      };
    }
    resetMaterials();

    if (activeHelper) {
      scene.remove(activeHelper);
      activeHelper.geometry?.dispose?.();
      activeHelper.material?.dispose?.();
      activeHelper = null;
    }

    const roots = Object.values(deviceGroups).flat();
    roots.forEach(root => {
      const isActive = activeId && root.userData.deviceId === activeId;
      root.traverse(node => {
        if (!node.isMesh || !node.material) return;
        const materials = Array.isArray(node.material) ? node.material : [node.material];
        materials.forEach(material => {
          if (isActive) {
            if (material.emissive) {
              material.emissive.set('#18c997');
              material.emissiveIntensity = 0.72;
            }
          } else if (activeId) {
            material.opacity = 0.34;
            material.transparent = true;
          }
          material.needsUpdate = true;
        });
      });
    });

    if (activeId && deviceGroups[activeId]?.length) {
      activeHelper = new THREE.BoxHelper(deviceGroups[activeId][0], '#24e2af');
      activeHelper.material.transparent = true;
      activeHelper.material.opacity = 0.95;
      scene.add(activeHelper);
    }
  }

  function setOpen(open) {
    doorOpen = Boolean(open);
  }

  function setWorker(visible) {
    worker.visible = Boolean(visible);
    workerTargetX = visible ? -2.55 : -5.2;
  }

  function setScanning(visible) {
    scanLine.visible = Boolean(visible);
  }

  function resize() {
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  const startTime = performance.now();
  let animationId = 0;
  function animate() {
    animationId = requestAnimationFrame(animate);
    const nowMs = performance.now();
    const t = (nowMs - startTime) / 1000;

    const leftTarget = doorOpen ? -2.28 : 0;
    const rightTarget = doorOpen ? 2.28 : 0;
    leftPivot.rotation.y += (leftTarget - leftPivot.rotation.y) * 0.035;
    rightPivot.rotation.y += (rightTarget - rightPivot.rotation.y) * 0.035;

    worker.position.x += (workerTargetX - worker.position.x) * 0.06;
    if (scanLine.visible) {
      scanMaterial.opacity = 0.55 + Math.sin(t * 6) * 0.35;
      scanLine.material.needsUpdate = true;
    }

    if (activeHelper && activeId) {
      activeHelper.update();
      activeHelper.material.opacity = 0.72 + Math.sin(t * 4.5) * 0.22;
      const pulse = 1 + Math.sin(t * 4.5) * 0.012;
      deviceGroups[activeId].forEach(group => group.scale.setScalar(pulse));
      Object.entries(deviceGroups).forEach(([id, groups]) => {
        if (id !== activeId) groups.forEach(group => group.scale.setScalar(1));
      });
    }

    if (environmentOrbit?.running) {
      const elapsed = nowMs - environmentOrbit.startedAt;
      const orbitDuration = 6500;
      const orbitT = Math.min(elapsed / orbitDuration, 1);
      const eased = orbitT < 0.5
        ? 4 * orbitT * orbitT * orbitT
        : 1 - Math.pow(-2 * orbitT + 2, 3) / 2;
      const angle = environmentOrbit.baseAngle + eased * Math.PI * 2;
      const target = controls.target;
      camera.position.set(
        target.x + Math.cos(angle) * environmentOrbit.radius,
        target.y + environmentOrbit.height,
        target.z + Math.sin(angle) * environmentOrbit.radius
      );
      camera.lookAt(target);
      if (orbitT >= 1) {
        camera.position.copy(environmentCameraPose.position);
        controls.target.copy(environmentCameraPose.target);
        camera.lookAt(controls.target);
        environmentOrbit = null;
        controls.enabled = true;
      }
    } else if (cameraGoal) {
      camera.position.lerp(cameraGoal.position, 0.045);
      controls.target.lerp(cameraGoal.target, 0.045);
      if (
        camera.position.distanceTo(cameraGoal.position) < 0.035
        && controls.target.distanceTo(cameraGoal.target) < 0.025
      ) {
        camera.position.copy(cameraGoal.position);
        controls.target.copy(cameraGoal.target);
        cameraGoal = null;
      }
    }

    if (
      activeId === 'environment'
      && environmentOrbit
      && !environmentOrbit.running
      && !cameraGoal
      && nowMs >= environmentOrbit.readyAt
    ) {
      const offset = camera.position.clone().sub(controls.target);
      environmentOrbit.running = true;
      environmentOrbit.startedAt = nowMs;
      environmentOrbit.baseAngle = Math.atan2(offset.z, offset.x);
      environmentOrbit.radius = Math.max(0.001, Math.hypot(offset.x, offset.z));
      environmentOrbit.height = offset.y;
      controls.enabled = false;
    }

    if (!environmentOrbit?.running) controls.update();
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('pagehide', () => {
    cancelAnimationFrame(animationId);
    observer.disconnect();
    controls.dispose();
    renderer.dispose();
  }, { once: true });

  window.meterBoxTwin = {
    setOpen,
    highlight,
    setWorker,
    setScanning,
    scene,
    renderer,
    camera
  };

  return { scene };
});
