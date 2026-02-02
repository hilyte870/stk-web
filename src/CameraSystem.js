import * as THREE from 'three';

export class CameraSystem {
    constructor(camera) {
        this.camera = camera;
        this.target = null;
        this.lean = 0;
        this.shake = 0;
        this.offset = new THREE.Vector3(0, 4, -8);
        this.lookAtOffset = new THREE.Vector3(0, 1, 2);
    }

    setTarget(object) {
        this.target = object;
    }

    update(dt, speedKmh, steering, isBoosting) {
        if (!this.target) return;

        const carPos = this.target.position;
        const carRot = this.target.quaternion;

        // 1. Dynamic Offset based on speed
        const currentOffset = this.offset.clone();
        currentOffset.z -= speedKmh * 0.05; // Pull back at high speed
        currentOffset.applyQuaternion(carRot);

        const targetPos = carPos.clone().add(currentOffset);
        this.camera.position.lerp(targetPos, 0.1);

        // 2. Camera Tilt during turns
        const targetTilt = -steering * 0.15;
        this.lean = THREE.MathUtils.lerp(this.lean, targetTilt, 0.05);

        // 3. Camera Shake at high speed or during boost
        this.shake = (speedKmh > 80 || isBoosting) ? (Math.random() - 0.5) * (speedKmh / 1000) : 0;
        if (isBoosting) this.shake *= 3;

        const lookAtPos = carPos.clone().add(this.lookAtOffset.clone().applyQuaternion(carRot));
        this.camera.lookAt(lookAtPos);

        // Apply tilt and shake to rotation
        this.camera.rotation.z += this.lean + this.shake;

        // 4. Dynamic FOV
        const targetFOV = 75 + (speedKmh * 0.2) + (isBoosting ? 15 : 0);
        this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFOV, 0.1);
        this.camera.updateProjectionMatrix();
    }
}
