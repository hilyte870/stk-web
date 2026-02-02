import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { Physics } from './src/Physics.js';
import { Vehicle } from './src/Vehicle.js';
import { Track } from './src/Track.js';

class Game {
    constructor() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ReinhardToneMapping;
        document.getElementById('app').appendChild(this.renderer.domElement);

        // Post-processing
        this.composer = new EffectComposer(this.renderer);
        this.composer.addPass(new RenderPass(this.scene, this.camera));

        this.bloomPass = new UnrealBloomPass(
            new THREE.Vector2(window.innerWidth, window.innerHeight),
            0.4, // strength
            0.4, // radius
            0.85 // threshold
        );
        this.composer.addPass(this.bloomPass);

        this.physics = new Physics();
        this.track = new Track(this.scene, this.physics);
        this.vehicle = new Vehicle(this.scene, this.physics);

        this.inputs = {
            forward: false,
            backward: false,
            left: false,
            right: false,
            brake: false
        };

        this.clock = new THREE.Clock();
        this.speedElem = document.getElementById('speedometer');
        this.timerElem = document.getElementById('timer');
        this.startTime = Date.now();

        window.addEventListener('keydown', (e) => this.handleKey(e, true));
        window.addEventListener('keyup', (e) => this.handleKey(e, false));
        window.addEventListener('resize', () => this.onResize());

        this.animate();
    }

    handleKey(e, isDown) {
        const key = e.key.toLowerCase();

        if (key === 'w' || key === 'arrowup') this.inputs.forward = isDown;
        if (key === 's' || key === 'arrowdown') this.inputs.backward = isDown;
        if (key === 'a' || key === 'arrowleft') this.inputs.left = isDown;
        if (key === 'd' || key === 'arrowright') this.inputs.right = isDown;
        if (key === ' ' || key === 'spacebar') this.inputs.brake = isDown;
        if (key === 'r' && isDown) this.vehicle.reset();

        // Debug log to help identify if keys are working
        if (isDown) console.log(`Key pressed: ${key} | Forward: ${this.inputs.forward}`);
    }

    onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.composer.setSize(window.innerWidth, window.innerHeight);
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const dt = Math.min(this.clock.getDelta(), 0.1);
        this.physics.update(dt);
        this.vehicle.applyInputs(this.inputs);
        this.vehicle.update();

        // Speed Logic
        const speedKmh = this.vehicle.chassisBody.velocity.length() * 3.6;

        // 1. Follow Camera with FOV effect
        const targetFOV = 75 + (speedKmh * 0.2);
        this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFOV, 0.1);
        this.camera.updateProjectionMatrix();

        const carPos = this.vehicle.mesh.position;
        const carRot = this.vehicle.mesh.quaternion;

        const offset = new THREE.Vector3(0, 4, -8);
        offset.applyQuaternion(carRot);

        const idealPos = carPos.clone().add(offset);
        this.camera.position.lerp(idealPos, 0.1);

        const lookAtTarget = carPos.clone().add(new THREE.Vector3(0, 1, 0));
        this.camera.lookAt(lookAtTarget);

        // 2. UI Updates
        this.speedElem.innerText = `${Math.round(speedKmh)} km/h`;

        const time = (Date.now() - this.startTime) / 1000;
        const mins = Math.floor(time / 60).toString().padStart(2, '0');
        const secs = (time % 60).toFixed(2).padStart(5, '0');
        this.timerElem.innerText = `${mins}:${secs}`;

        // 3. Render with effects
        this.composer.render();
    }
}

new Game();
