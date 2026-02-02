import * as THREE from 'three';
import { Physics } from './src/Physics.js';
import { Vehicle } from './src/Vehicle.js';
import { Track } from './src/Track.js';

class Game {
    constructor() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        document.getElementById('app').appendChild(this.renderer.domElement);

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
        this.startTime = Date.now();

        window.addEventListener('keydown', (e) => this.handleKey(e, true));
        window.addEventListener('keyup', (e) => this.handleKey(e, false));
        window.addEventListener('resize', () => this.onResize());

        this.animate();
    }

    handleKey(e, isDown) {
        switch (e.key.toLowerCase()) {
            case 'w': case 'arrowup': this.inputs.forward = isDown; break;
            case 's': case 'arrowdown': this.inputs.backward = isDown; break;
            case 'a': case 'arrowleft': this.inputs.left = isDown; break;
            case 'd': case 'arrowright': this.inputs.right = isDown; break;
            case ' ': this.inputs.brake = isDown; break;
            case 'r': if (isDown) this.vehicle.reset(); break;
        }
    }

    onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const dt = this.clock.getDelta();
        this.physics.update(dt);
        this.vehicle.applyInputs(this.inputs);
        this.vehicle.update();

        // Follow Camera
        const carPos = this.vehicle.mesh.position;
        const carRot = this.vehicle.mesh.quaternion;

        const offset = new THREE.Vector3(0, 5, -10);
        offset.applyQuaternion(carRot);
        this.camera.position.lerp(carPos.clone().add(offset), 0.1);
        this.camera.lookAt(carPos);

        // Update UI
        const speed = Math.round(this.vehicle.chassisBody.velocity.length() * 3.6);
        this.speedElem.innerText = `${speed} km/h`;

        const time = (Date.now() - this.startTime) / 1000;
        const mins = Math.floor(time / 60).toString().padStart(2, '0');
        const secs = (time % 60).toFixed(2).padStart(5, '0');
        document.getElementById('timer').innerText = `${mins}:${secs}`;

        this.renderer.render(this.scene, this.camera);
    }
}

new Game();
