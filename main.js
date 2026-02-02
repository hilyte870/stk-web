import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { Physics } from './src/Physics.js';
import { Vehicle } from './src/Vehicle.js';
import { Track } from './src/Track.js';
import { ParticleSystem } from './src/ParticleSystem.js';
import { AudioSystem } from './src/AudioSystem.js';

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

        this.composer = new EffectComposer(this.renderer);
        this.composer.addPass(new RenderPass(this.scene, this.camera));
        this.bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.4, 0.4, 0.85);
        this.composer.addPass(this.bloomPass);

        this.physics = new Physics();
        this.particles = new ParticleSystem(this.scene);
        this.audio = new AudioSystem();
        this.track = new Track(this.scene, this.physics);
        this.vehicle = new Vehicle(this.scene, this.physics, this.particles);

        this.inputs = { forward: false, backward: false, left: false, right: false, brake: false, nitro: false };

        // Race Logic
        this.currentLap = 1;
        this.lastCheckpoint = -1;
        this.lapStartTime = Date.now();
        this.bestLapTime = Infinity;

        // UI
        this.speedElem = document.getElementById('speedometer');
        this.timerElem = document.getElementById('timer');
        this.bestLapElem = document.getElementById('best-lap');
        this.nitroBar = document.getElementById('nitro-bar');

        window.addEventListener('keydown', (e) => this.handleKey(e, true));
        window.addEventListener('keyup', (e) => this.handleKey(e, false));
        window.addEventListener('resize', () => this.onResize());

        // Click to start audio
        window.addEventListener('mousedown', () => this.audio.init());

        this.clock = new THREE.Clock();
        this.animate();
    }

    handleKey(e, isDown) {
        const key = e.key.toLowerCase();
        if (key === 'w' || key === 'arrowup') this.inputs.forward = isDown;
        if (key === 's' || key === 'arrowdown') this.inputs.backward = isDown;
        if (key === 'a' || key === 'arrowleft') this.inputs.left = isDown;
        if (key === 'd' || key === 'arrowright') this.inputs.right = isDown;
        if (key === ' ' || key === 'spacebar') this.inputs.brake = isDown;
        if (key === 'shift') this.inputs.nitro = isDown;
        if (key === 'r' && isDown) this.vehicle.reset();
    }

    onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.composer.setSize(window.innerWidth, window.innerHeight);
    }

    updateRaceLogic() {
        const carPos = this.vehicle.chassisBody.position;
        const checkpoints = this.track.checkpoints;

        for (let i = 0; i < checkpoints.length; i++) {
            const cp = checkpoints[i];
            const dist = cp.pos.distanceTo(new THREE.Vector3(carPos.x, 0, carPos.z));

            if (dist < cp.radius) {
                if (i === 0 && this.lastCheckpoint === checkpoints.length - 1) {
                    // Completed a lap
                    const lapTime = (Date.now() - this.lapStartTime) / 1000;
                    if (lapTime < this.bestLapTime) {
                        this.bestLapTime = lapTime;
                        const mins = Math.floor(lapTime / 60).toString().padStart(2, '0');
                        const secs = (lapTime % 60).toFixed(2).padStart(5, '0');
                        this.bestLapElem.innerText = `BEST: ${mins}:${secs}`;
                    }
                    this.currentLap++;
                    this.lapStartTime = Date.now();
                    this.lastCheckpoint = 0;
                } else if (i === this.lastCheckpoint + 1) {
                    this.lastCheckpoint = i;
                }
            }
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const dt = Math.min(this.clock.getDelta(), 0.1);
        this.physics.update(dt);
        this.particles.update(dt);
        this.vehicle.applyInputs(this.inputs, dt);
        this.vehicle.update(dt);
        this.updateRaceLogic();

        const speedKmh = this.vehicle.chassisBody.velocity.length() * 3.6;
        this.audio.updateEngine(speedKmh, this.inputs.forward);

        // Visual Effects
        const targetFOV = 75 + (speedKmh * 0.2) + (this.vehicle.isBoosting ? 15 : 0);
        this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFOV, 0.1);
        this.camera.updateProjectionMatrix();

        const carPos = this.vehicle.mesh.position;
        const carRot = this.vehicle.mesh.quaternion;
        const offset = new THREE.Vector3(0, 4, -8).applyQuaternion(carRot);
        this.camera.position.lerp(carPos.clone().add(offset), 0.1);
        this.camera.lookAt(carPos.clone().add(new THREE.Vector3(0, 1, 0)));

        // UI
        this.speedElem.innerText = `${Math.round(speedKmh)} km/h`;
        this.nitroBar.style.width = `${(this.vehicle.nitro / this.vehicle.maxNitro) * 100}%`;

        const time = (Date.now() - this.lapStartTime) / 1000;
        const mins = Math.floor(time / 60).toString().padStart(2, '0');
        const secs = (time % 60).toFixed(2).padStart(5, '0');
        this.timerElem.innerText = `LAP ${this.currentLap} - ${mins}:${secs}`;

        this.composer.render();
    }
}

new Game();
