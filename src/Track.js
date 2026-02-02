import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class Track {
    constructor(scene, physics) {
        this.scene = scene;
        this.physics = physics;
        this.checkpoints = [];

        // Environment
        this.scene.background = new THREE.Color(0x87ceeb);
        this.scene.fog = new THREE.Fog(0x87ceeb, 10, 200);

        // Ground Plane (Grass)
        const grassGeo = new THREE.PlaneGeometry(1000, 1000);
        const grassMat = new THREE.MeshStandardMaterial({ color: 0x2d5a27, roughness: 1 });
        const grass = new THREE.Mesh(grassGeo, grassMat);
        grass.rotation.x = -Math.PI / 2;
        grass.receiveShadow = true;
        this.scene.add(grass);

        // Physics Ground
        const groundShape = new CANNON.Plane();
        const groundBody = new CANNON.Body({ mass: 0 });
        groundBody.addShape(groundShape);
        groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
        this.physics.world.addBody(groundBody);

        this.createCircuit();
        this.addDecorations();
        this.setupLights();
        this.createCheckpoints();
    }

    createCircuit() {
        const radius = 60;
        const width = 14;
        const segments = 128;

        const trackGeo = new THREE.RingGeometry(radius - width / 2, radius + width / 2, segments);
        const trackMat = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.8 });
        const trackMesh = new THREE.Mesh(trackGeo, trackMat);
        trackMesh.rotation.x = -Math.PI / 2;
        trackMesh.position.y = 0.05;
        trackMesh.receiveShadow = true;
        this.scene.add(trackMesh);

        // Curbs
        const curbWidth = 1.0;
        for (let i = 0; i < segments; i++) {
            const angle = (i / segments) * Math.PI * 2;
            const xInner = Math.cos(angle) * (radius - width / 2 - curbWidth / 2);
            const zInner = Math.sin(angle) * (radius - width / 2 - curbWidth / 2);
            const xOuter = Math.cos(angle) * (radius + width / 2 + curbWidth / 2);
            const zOuter = Math.sin(angle) * (radius + width / 2 + curbWidth / 2);

            this.createCurbSegment(xInner, zInner, angle, i % 2 === 0);
            this.createCurbSegment(xOuter, zOuter, angle, i % 2 === 0);
        }

        // Start Line
        const startGeo = new THREE.PlaneGeometry(width, 2);
        const startMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 });
        const startLine = new THREE.Mesh(startGeo, startMat);
        startLine.rotation.x = -Math.PI / 2;
        startLine.position.set(radius, 0.1, 0);
        this.scene.add(startLine);

        this.createGrandstand(radius + width + 5, 0, Math.PI / 2);
    }

    createGrandstand(x, z, rotation) {
        const group = new THREE.Group();

        // Base
        const baseGeo = new THREE.BoxGeometry(10, 5, 20);
        const baseMat = new THREE.MeshStandardMaterial({ color: 0x555555 });
        const base = new THREE.Mesh(baseGeo, baseMat);
        base.position.y = 2.5;
        group.add(base);

        // Roof
        const roofGeo = new THREE.BoxGeometry(12, 0.5, 22);
        const roofMat = new THREE.MeshStandardMaterial({ color: 0xcc0000 });
        const roof = new THREE.Mesh(roofGeo, roofMat);
        roof.position.y = 7;
        group.add(roof);

        // Pillars
        const pillGeo = new THREE.CylinderGeometry(0.2, 0.2, 5);
        const pillMat = new THREE.MeshStandardMaterial({ color: 0xcccccc });
        const p1 = new THREE.Mesh(pillGeo, pillMat); p1.position.set(4, 5, 9); group.add(p1);
        const p2 = new THREE.Mesh(pillGeo, pillMat); p2.position.set(4, 5, -9); group.add(p2);

        group.position.set(x, 0, z);
        group.rotation.y = rotation;
        this.scene.add(group);
    }

    createCheckpoints() {
        const radius = 60;
        const width = 14;
        // 4 checkpoints around the track
        for (let i = 0; i < 4; i++) {
            const angle = (i / 4) * Math.PI * 2;
            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;

            this.checkpoints.push({
                pos: new THREE.Vector3(x, 0, z),
                radius: width
            });
        }
    }

    createCurbSegment(x, z, angle, isRed) {
        const geo = new THREE.BoxGeometry(1.2, 0.2, 3);
        const mat = new THREE.MeshStandardMaterial({ color: isRed ? 0xff0000 : 0xffffff });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, 0.1, z);
        mesh.rotation.y = -angle;
        this.scene.add(mesh);
    }

    addDecorations() {
        for (let i = 0; i < 60; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = 80 + Math.random() * 60;
            const x = Math.cos(angle) * dist;
            const z = Math.sin(angle) * dist;
            this.createTree(x, z);
        }
    }

    createTree(x, z) {
        const trunkGeo = new THREE.CylinderGeometry(0.5, 0.7, 5);
        const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4d2926 });
        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.set(x, 2.5, z);

        const leavesGeo = new THREE.ConeGeometry(3, 8, 8);
        const leavesMat = new THREE.MeshStandardMaterial({ color: 0x114411 });
        const leaves = new THREE.Mesh(leavesGeo, leavesMat);
        leaves.position.y = 5;
        trunk.add(leaves);

        trunk.castShadow = true;
        this.scene.add(trunk);
    }

    setupLights() {
        const ambient = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambient);

        const sun = new THREE.DirectionalLight(0xffffff, 1.2);
        sun.position.set(50, 100, 50);
        sun.castShadow = true;
        sun.shadow.mapSize.width = 2048;
        sun.shadow.mapSize.height = 2048;
        this.scene.add(sun);
    }
}
