import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { STOPS, StopId } from '../data/portfolio';

export interface ProjectedLabel {
  id: StopId;
  label: string;
  x: number;
  y: number;
  visible: boolean;
}

interface PlanetNode {
  id: StopId;
  group: THREE.Group;
  t: number; // position along closed spline [0, 1)
  radius: number;
  crystals?: Record<'cyan' | 'amber' | 'pink' | 'emerald', THREE.Mesh[]>;
}

const CRYSTAL_COLORS: Record<'cyan' | 'amber' | 'pink' | 'emerald', number> = {
  cyan: 0x38bdf8,
  amber: 0xf4cf57,
  pink: 0xee8aa8,
  emerald: 0x9cc45a,
};

function shortestSplineDelta(fromT: number, toT: number): number {
  let d = toT - fromT;
  if (d > 0.5) d -= 1;
  if (d < -0.5) d += 1;
  return d;
}

function wrapT(t: number): number {
  return ((t % 1) + 1) % 1;
}

export class SpaceWorld {
  private container: HTMLElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private controls: OrbitControls;

  private orbitCurve: THREE.CatmullRomCurve3;
  private sunGroup: THREE.Group;
  private planets: PlanetNode[] = [];
  private spaceship: THREE.Group;
  private thrusters: THREE.Mesh[] = [];
  private exhaustParticles: THREE.Points;
  private exhaustPositions: Float32Array;
  private exhaustAges: Float32Array;
  private stars: THREE.Points;

  private currentT = 0;
  private startT = 0;
  private targetT = 0;
  private flightProgress = 1; // 1 = docked
  private flightDuration = 1.65;

  private mode: 'hero' | 'station' | 'cockpit' = 'hero';
  private isCruising = false;
  private activeStop: StopId = 'home';
  private highlightedCrystal: 'cyan' | 'amber' | 'pink' | 'emerald' | null = null;

  private camTargetPos = new THREE.Vector3(0, 18, 42);
  private camLookTarget = new THREE.Vector3(0, 0, 0);
  private clock = new THREE.Clock();
  private rafId = 0;
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private pointerDownPos = { x: 0, y: 0 };

  private onSelectStop?: (id: StopId) => void;
  private onLabelsUpdate?: (labels: ProjectedLabel[]) => void;

  constructor(
    container: HTMLElement,
    callbacks: {
      onSelectStop?: (id: StopId) => void;
      onLabelsUpdate?: (labels: ProjectedLabel[]) => void;
    }
  ) {
    this.container = container;
    this.onSelectStop = callbacks.onSelectStop;
    this.onLabelsUpdate = callbacks.onLabelsUpdate;

    // Scene
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x06050e, 0.0045);

    // Camera
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 300);
    this.camera.position.set(0, 20, 44);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    container.appendChild(this.renderer.domElement);

    // Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxDistance = 75;
    this.controls.minDistance = 5;

    // Lighting (deep space + warm central starlight + balanced fill so planets pop)
    const ambient = new THREE.AmbientLight(0x9aa6dc, 0.75);
    this.scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0xa5b4fc, 0xc99a6b, 1.05);
    this.scene.add(hemi);

    const sunLight = new THREE.PointLight(0xffcf70, 2.8, 80, 1.0);
    sunLight.position.set(0, 0, 0);
    this.scene.add(sunLight);

    const keyFill = new THREE.DirectionalLight(0xffe6c7, 1.2);
    keyFill.position.set(22, 28, 26);
    this.scene.add(keyFill);

    const rimLight = new THREE.DirectionalLight(0xc2577a, 0.85);
    rimLight.position.set(-28, -12, -20);
    this.scene.add(rimLight);

    // Starfield
    this.stars = this.createStarfield();
    this.scene.add(this.stars);

    // Mid-shining central Sun
    this.sunGroup = this.createCentralSun();
    this.scene.add(this.sunGroup);

    // Orbital Path (8 planet stops)
    const waypoints = [
      new THREE.Vector3(0, 1.5, 19),
      new THREE.Vector3(14, 4.2, 13),
      new THREE.Vector3(21, -1.8, 0),
      new THREE.Vector3(14, 4.8, -14),
      new THREE.Vector3(0, -2.8, -19),
      new THREE.Vector3(-15, 3.8, -13),
      new THREE.Vector3(-21, -1.5, 1),
      new THREE.Vector3(-14, 2.2, 14),
    ];
    this.orbitCurve = new THREE.CatmullRomCurve3(waypoints, true, 'catmullrom', 0.5);
    this.createOrbitPathMesh();

    // Planets at each stop
    this.createPlanets();

    // Spaceship
    this.spaceship = this.createSpaceship();
    this.scene.add(this.spaceship);

    // Exhaust Particle System
    const count = 60;
    this.exhaustPositions = new Float32Array(count * 3);
    this.exhaustAges = new Float32Array(count).fill(1);
    const exGeo = new THREE.BufferGeometry();
    exGeo.setAttribute('position', new THREE.BufferAttribute(this.exhaustPositions, 3));
    const exMat = new THREE.PointsMaterial({
      color: 0xffb347,
      size: 0.32,
      transparent: true,
      opacity: 0.75,
    });
    this.exhaustParticles = new THREE.Points(exGeo, exMat);
    this.scene.add(this.exhaustParticles);

    // Events
    window.addEventListener('resize', this.handleResize);
    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.handlePointerUp);

    this.placeSpaceshipAt(0);
    this.animate();
  }

  private createStarfield(): THREE.Points {
    const count = 2000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color(0xf4e3c2),
      new THREE.Color(0x9fb2ff),
      new THREE.Color(0xf4cf57),
      new THREE.Color(0xffffff),
    ];

    for (let i = 0; i < count; i++) {
      const r = 52 + Math.random() * 120;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.45,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
    });
    return new THREE.Points(geo, mat);
  }

  private createCentralSun(): THREE.Group {
    const group = new THREE.Group();

    // Warm, restrained low-poly star core (does not wash out foreground text)
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.15, 2),
      new THREE.MeshStandardMaterial({
        color: 0xffb347,
        emissive: 0xe38b29,
        emissiveIntensity: 0.85,
        roughness: 0.55,
        flatShading: true,
      })
    );
    group.add(core);

    // Inner soft corona shell
    const innerCorona = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.75, 2),
      new THREE.MeshBasicMaterial({
        color: 0xf4cf57,
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
      })
    );
    group.add(innerCorona);

    // Outer subtle atmospheric halo
    const outerCorona = new THREE.Mesh(
      new THREE.SphereGeometry(4.1, 24, 24),
      new THREE.MeshBasicMaterial({
        color: 0xd2563e,
        transparent: true,
        opacity: 0.06,
        depthWrite: false,
      })
    );
    group.add(outerCorona);

    // Soft radial star glow sprite
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
      grad.addColorStop(0, 'rgba(255, 214, 130, 0.38)');
      grad.addColorStop(0.35, 'rgba(255, 179, 71, 0.14)');
      grad.addColorStop(0.7, 'rgba(210, 86, 62, 0.04)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
    }
    const spriteTex = new THREE.CanvasTexture(canvas);
    const glowSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: spriteTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    glowSprite.scale.set(8.5, 8.5, 1);
    group.add(glowSprite);

    return group;
  }

  private createOrbitPathMesh() {
    const points = this.orbitCurve.getPoints(180);
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.LineBasicMaterial({
      color: 0xe3b04b,
      transparent: true,
      opacity: 0.36,
    });
    const line = new THREE.LineLoop(geo, mat);
    this.scene.add(line);

    // Subtle glowing orbital waypoint beads
    const beadGeo = new THREE.SphereGeometry(0.14, 8, 8);
    const beadMat = new THREE.MeshBasicMaterial({
      color: 0xf4cf57,
      transparent: true,
      opacity: 0.65,
    });
    for (let i = 0; i < 42; i++) {
      const pt = this.orbitCurve.getPointAt(i / 42);
      const bead = new THREE.Mesh(beadGeo, beadMat);
      bead.position.copy(pt);
      this.scene.add(bead);
    }
  }

  private createPlanets() {
    const configs: {
      id: StopId;
      t: number;
      radius: number;
      color: number;
      accent: number;
      ring?: boolean;
    }[] = [
      { id: 'home', t: 0 / 8, radius: 2.6, color: 0xc47b45, accent: 0xffb347 },
      { id: 'about', t: 1 / 8, radius: 2.7, color: 0x6a9a3e, accent: 0x3fa39c, ring: true },
      { id: 'experience', t: 2 / 8, radius: 2.8, color: 0xd2563e, accent: 0xe3b04b },
      { id: 'education', t: 3 / 8, radius: 2.5, color: 0x4b3f72, accent: 0x8e9bd6, ring: true },
      { id: 'projects', t: 4 / 8, radius: 2.8, color: 0x23606e, accent: 0x3fa39c },
      { id: 'skills', t: 5 / 8, radius: 2.7, color: 0x513163, accent: 0xf4cf57 },
      { id: 'gallery', t: 6 / 8, radius: 2.6, color: 0xc2577a, accent: 0xf4e3c2, ring: true },
      { id: 'contact', t: 7 / 8, radius: 2.5, color: 0x4a2547, accent: 0xee8aa8 },
    ];

    configs.forEach((cfg, idx) => {
      const group = new THREE.Group();
      const posOnCurve = this.orbitCurve.getPointAt(cfg.t);
      // Offset planet slightly inward/outward from the flight path so spaceship docks beside it
      const inward = posOnCurve.clone().normalize().multiplyScalar(-3.6);
      group.position.copy(posOnCurve).add(inward);
      group.userData = { stopId: cfg.id };

      // Core low-poly planet sphere
      const geo = new THREE.IcosahedronGeometry(cfg.radius, 1);
      const mat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        emissive: cfg.color,
        emissiveIntensity: 0.16,
        flatShading: true,
        roughness: 0.65,
        metalness: 0.1,
      });
      const sphere = new THREE.Mesh(geo, mat);
      sphere.userData = { stopId: cfg.id };
      group.add(sphere);

      // Optional planetary ring
      if (cfg.ring) {
        const ringGeo = new THREE.RingGeometry(cfg.radius * 1.38, cfg.radius * 1.72, 24);
        const ringMat = new THREE.MeshStandardMaterial({
          color: cfg.accent,
          side: THREE.DoubleSide,
          flatShading: true,
          transparent: true,
          opacity: 0.72,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / 2.4;
        ring.rotation.y = idx * 0.4;
        group.add(ring);
      }

      // Landmark props per planet
      let crystals: PlanetNode['crystals'] | undefined;
      if (cfg.id === 'home') {
        // Spaceport beacon
        const pad = new THREE.Mesh(
          new THREE.CylinderGeometry(1.1, 1.3, 0.35, 8),
          new THREE.MeshStandardMaterial({ color: 0x3f3d56, flatShading: true })
        );
        pad.position.set(0, cfg.radius + 0.1, 0);
        group.add(pad);
        const beacon = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.42, 0),
          new THREE.MeshBasicMaterial({ color: 0xffb347 })
        );
        beacon.position.set(0, cfg.radius + 1.0, 0);
        group.add(beacon);
      } else if (cfg.id === 'experience') {
        // Glowing data spires
        for (let s = 0; s < 3; s++) {
          const spire = new THREE.Mesh(
            new THREE.ConeGeometry(0.32, 1.4, 5),
            new THREE.MeshStandardMaterial({
              color: 0xe3b04b,
              emissive: 0xe3b04b,
              emissiveIntensity: 0.35,
              flatShading: true,
            })
          );
          const angle = (s / 3) * Math.PI * 2;
          spire.position.set(
            Math.cos(angle) * 1.4,
            cfg.radius + 0.25,
            Math.sin(angle) * 1.4
          );
          group.add(spire);
        }
      } else if (cfg.id === 'projects') {
        // Holographic data tower
        const tower = new THREE.Mesh(
          new THREE.BoxGeometry(0.7, 1.8, 0.7),
          new THREE.MeshStandardMaterial({
            color: 0x3fa39c,
            emissive: 0x3fa39c,
            emissiveIntensity: 0.4,
            flatShading: true,
          })
        );
        tower.position.set(0, cfg.radius + 0.7, 0);
        group.add(tower);
      } else if (cfg.id === 'skills') {
        // 4 color-coded crystal clusters
        crystals = { cyan: [], amber: [], pink: [], emerald: [] };
        const keys: ('cyan' | 'amber' | 'pink' | 'emerald')[] = [
          'cyan',
          'amber',
          'pink',
          'emerald',
        ];
        keys.forEach((k, kIdx) => {
          const angle = (kIdx / keys.length) * Math.PI * 2;
          for (let c = 0; c < 2; c++) {
            const cMesh = new THREE.Mesh(
              new THREE.OctahedronGeometry(0.45 - c * 0.12, 0),
              new THREE.MeshStandardMaterial({
                color: CRYSTAL_COLORS[k],
                emissive: CRYSTAL_COLORS[k],
                emissiveIntensity: 0.3,
                flatShading: true,
              })
            );
            cMesh.position.set(
              Math.cos(angle + c * 0.25) * (cfg.radius + 0.65),
              (c - 0.5) * 0.8,
              Math.sin(angle + c * 0.25) * (cfg.radius + 0.65)
            );
            cMesh.scale.set(0.8, 1.6, 0.8);
            group.add(cMesh);
            crystals![k].push(cMesh);
          }
        });
      } else if (cfg.id === 'contact') {
        // Outpost lantern dish
        const dish = new THREE.Mesh(
          new THREE.ConeGeometry(0.85, 0.6, 8, 1, true),
          new THREE.MeshStandardMaterial({
            color: 0xf4e3c2,
            side: THREE.DoubleSide,
            flatShading: true,
          })
        );
        dish.position.set(0, cfg.radius + 0.6, 0);
        dish.rotation.x = Math.PI * 0.8;
        group.add(dish);
      }

      this.scene.add(group);
      this.planets.push({
        id: cfg.id,
        group,
        t: cfg.t,
        radius: cfg.radius,
        crystals,
      });
    });
  }

  private createSpaceship(): THREE.Group {
    const ship = new THREE.Group();

    // Main fuselage (cone + cylinder)
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xf4e3c2,
      flatShading: true,
      roughness: 0.4,
      metalness: 0.25,
    });
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.3, 6), bodyMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.z = 0.85;
    ship.add(nose);

    const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.58, 1.4, 6), bodyMat);
    hull.rotation.x = Math.PI / 2;
    hull.position.z = -0.35;
    ship.add(hull);

    // Cockpit canopy
    const canopy = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 8, 6),
      new THREE.MeshStandardMaterial({
        color: 0x67e8f9,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.45,
        flatShading: true,
      })
    );
    canopy.scale.set(0.85, 0.6, 1.4);
    canopy.position.set(0, 0.34, 0.2);
    ship.add(canopy);

    // Wings
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0xd2563e,
      flatShading: true,
      roughness: 0.5,
    });
    const wings = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 0.85), wingMat);
    wings.position.set(0, -0.05, -0.45);
    ship.add(wings);

    // Brass tail fin
    const fin = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.7, 0.65),
      new THREE.MeshStandardMaterial({ color: 0xe3b04b, flatShading: true })
    );
    fin.position.set(0, 0.42, -0.75);
    ship.add(fin);

    // Twin thruster glow cones
    const thrusterMat = new THREE.MeshBasicMaterial({ color: 0xffb347 });
    [-0.36, 0.36].forEach((x) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.65, 6), thrusterMat);
      cone.rotation.x = -Math.PI / 2;
      cone.position.set(x, -0.05, -1.25);
      ship.add(cone);
      this.thrusters.push(cone);
    });

    ship.scale.setScalar(1.1);
    return ship;
  }

  private placeSpaceshipAt(t: number) {
    const pos = this.orbitCurve.getPointAt(wrapT(t));
    const tangent = this.orbitCurve.getTangentAt(wrapT(t)).normalize();
    this.spaceship.position.copy(pos);
    const lookAt = pos.clone().add(tangent);
    this.spaceship.lookAt(lookAt);
  }

  public flyToStop(stopId: StopId) {
    const idx = STOPS.findIndex((s) => s.id === stopId);
    if (idx === -1) return;
    this.activeStop = stopId;
    this.startT = this.currentT;
    this.targetT = this.planets[idx].t;
    this.flightProgress = 0;
  }

  public setMode(mode: 'hero' | 'station' | 'cockpit') {
    this.mode = mode;
    if (mode !== 'cockpit') {
      this.isCruising = false;
    }
    this.controls.enabled = mode !== 'cockpit';
  }

  public setCruising(cruising: boolean) {
    this.isCruising = cruising;
  }

  public setHighlightedCrystal(color: 'cyan' | 'amber' | 'pink' | 'emerald' | null) {
    this.highlightedCrystal = color;
    const skillsPlanet = this.planets.find((p) => p.id === 'skills');
    if (!skillsPlanet?.crystals) return;

    (Object.keys(skillsPlanet.crystals) as ('cyan' | 'amber' | 'pink' | 'emerald')[]).forEach(
      (key) => {
        const meshes = skillsPlanet.crystals![key];
        const isHot = color === key;
        meshes.forEach((m) => {
          const mat = m.material as THREE.MeshStandardMaterial;
          mat.emissiveIntensity = isHot ? 1.5 : 0.25;
          m.scale.set(isHot ? 1.15 : 0.8, isHot ? 2.1 : 1.6, isHot ? 1.15 : 0.8);
        });
      }
    );
  }

  private handlePointerDown = (e: PointerEvent) => {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  private handlePointerUp = (e: PointerEvent) => {
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return; // ignore drags

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(
      this.planets.map((p) => p.group),
      true
    );
    if (hits.length > 0) {
      let obj: THREE.Object3D | null = hits[0].object;
      while (obj && !obj.userData.stopId) {
        obj = obj.parent;
      }
      if (obj?.userData.stopId && this.onSelectStop) {
        this.onSelectStop(obj.userData.stopId as StopId);
      }
    }
  };

  private handleResize = () => {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private animate = () => {
    this.rafId = requestAnimationFrame(this.animate);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    // Gentle starfield drift & central Sun pulse
    this.stars.rotation.y += dt * 0.008;
    this.sunGroup.rotation.y += dt * 0.14;
    const sunPulse = 1 + Math.sin(elapsed * 1.6) * 0.03;
    this.sunGroup.scale.setScalar(sunPulse);

    // Rotate planets gently
    this.planets.forEach((p, idx) => {
      p.group.rotation.y += dt * (0.12 + idx * 0.015);
    });

    // Spaceship flight along spline
    if (this.isCruising) {
      this.currentT = wrapT(this.currentT + dt * 0.055);
      this.placeSpaceshipAt(this.currentT);
    } else if (this.flightProgress < 1) {
      this.flightProgress = Math.min(1, this.flightProgress + dt / this.flightDuration);
      const ease =
        this.flightProgress < 0.5
          ? 4 * this.flightProgress * this.flightProgress * this.flightProgress
          : 1 - Math.pow(-2 * this.flightProgress + 2, 3) / 2;
      const delta = shortestSplineDelta(this.startT, this.targetT);
      this.currentT = wrapT(this.startT + delta * ease);
      this.placeSpaceshipAt(this.currentT);

      // Bank ship into turns during flight
      this.spaceship.rotateZ(Math.sin(ease * Math.PI) * 0.35);
    } else {
      this.placeSpaceshipAt(this.currentT);
      this.spaceship.position.y += Math.sin(elapsed * 2.2) * 0.16;
    }

    // Pulse thrusters
    const thrustScale = this.flightProgress < 1 || this.isCruising ? 1.55 : 0.85;
    this.thrusters.forEach((t) => {
      t.scale.y = thrustScale + Math.sin(elapsed * 22) * 0.22;
    });

    // Update exhaust particles
    const shipWorldPos = this.spaceship.position.clone();
    const backward = new THREE.Vector3(0, 0, -1.4).applyQuaternion(this.spaceship.quaternion);
    for (let i = 0; i < this.exhaustAges.length; i++) {
      this.exhaustAges[i] += dt * 1.8;
      if (this.exhaustAges[i] >= 1) {
        this.exhaustAges[i] = Math.random() * 0.2;
        const spawn = shipWorldPos.clone().add(backward);
        this.exhaustPositions[i * 3] = spawn.x + (Math.random() - 0.5) * 0.35;
        this.exhaustPositions[i * 3 + 1] = spawn.y + (Math.random() - 0.5) * 0.25;
        this.exhaustPositions[i * 3 + 2] = spawn.z + (Math.random() - 0.5) * 0.35;
      }
    }
    this.exhaustParticles.geometry.attributes.position.needsUpdate = true;

    // Camera choreography
    if (this.mode === 'hero') {
      const heroAngle = elapsed * 0.12;
      this.camTargetPos.set(
        Math.sin(heroAngle) * 40,
        17 + Math.sin(elapsed * 0.25) * 2,
        Math.cos(heroAngle) * 40
      );
      this.camLookTarget.set(0, 0, 0);
      this.camera.position.lerp(this.camTargetPos, 0.035);
      this.controls.target.lerp(this.camLookTarget, 0.05);
      this.controls.update();
    } else if (this.mode === 'cockpit') {
      const tangent = this.orbitCurve.getTangentAt(this.currentT).normalize();
      const up = new THREE.Vector3(0, 1, 0);
      const camPos = this.spaceship.position
        .clone()
        .addScaledVector(tangent, -3.2)
        .addScaledVector(up, 1.45);
      const lookAhead = this.spaceship.position.clone().addScaledVector(tangent, 12);
      this.camera.position.lerp(camPos, 0.14);
      this.camera.lookAt(lookAhead);
    } else {
      // Station view: frame active planet + docked spaceship on left side
      const planet = this.planets.find((p) => p.id === this.activeStop) ?? this.planets[0];
      const outward = planet.group.position.clone().normalize();
      const side = new THREE.Vector3(-outward.z, 0, outward.x).normalize();
      const isDesktop = window.innerWidth > 860;
      const offsetShift = isDesktop ? side.clone().multiplyScalar(3.2) : new THREE.Vector3();

      this.camTargetPos
        .copy(planet.group.position)
        .addScaledVector(outward, 11.5)
        .add(new THREE.Vector3(0, 4.2, 0))
        .add(offsetShift);
      this.camLookTarget.copy(planet.group.position).add(offsetShift);

      this.camera.position.lerp(this.camTargetPos, 0.055);
      this.controls.target.lerp(this.camLookTarget, 0.07);
      this.controls.update();
    }

    // Project planet labels
    if (this.onLabelsUpdate) {
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      const labels: ProjectedLabel[] = this.planets.map((p, i) => {
        const worldPos = p.group.position.clone();
        worldPos.y += p.radius + 1.25;
        worldPos.project(this.camera);
        return {
          id: p.id,
          label: STOPS[i].planetName,
          x: (worldPos.x * 0.5 + 0.5) * w,
          y: (-worldPos.y * 0.5 + 0.5) * h,
          visible: worldPos.z < 1,
        };
      });
      this.onLabelsUpdate(labels);
    }

    this.renderer.render(this.scene, this.camera);
  };

  public dispose() {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.removeEventListener('pointerup', this.handlePointerUp);
    this.controls.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
