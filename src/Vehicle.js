import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class Vehicle {
    constructor(scene, physics) {
        this.scene = scene;
        this.physics = physics;

        // Car Body
        const chassisShape = new CANNON.Box(new CANNON.Vec3(1, 0.5, 2));
        this.chassisBody = new CANNON.Body({ mass: 150 });
        this.chassisBody.addShape(chassisShape);
        this.chassisBody.position.set(0, 4, 0);
        this.chassisBody.angularVelocity.set(0, 0, 0);

        // Chassis Visual
        const geometry = new THREE.BoxGeometry(2, 1, 4);
        const material = new THREE.MeshStandardMaterial({ color: 0xff0000 });
        this.mesh = new THREE.Mesh(geometry, material);
        this.scene.add(this.mesh);

        // Vehicle
        this.vehicle = new CANNON.RaycastVehicle({
            chassisBody: this.chassisBody,
        });

        // Wheel options
        const options = {
            radius: 0.5,
            directionLocal: new CANNON.Vec3(0, -1, 0),
            suspensionStiffness: 30,
            suspensionRestLength: 0.3,
            frictionSlip: 5,
            dampingRelaxation: 2.3,
            dampingCompression: 4.4,
            maxSuspensionForce: 100000,
            rollInfluence: 0.01,
            axleLocal: new CANNON.Vec3(1, 0, 0),
            chassisConnectionPointLocal: new CANNON.Vec3(1, 1, 0),
            maxSuspensionTravel: 0.3,
            customSlidingRotationalSpeed: -30,
            useCustomSlidingRotationalSpeed: true,
        };

        // Add 4 wheels
        const wheelPositions = [
            [-1, 0, 1.5], [1, 0, 1.5],
            [-1, 0, -1.5], [1, 0, -1.5]
        ];

        this.wheelVisuals = [];
        wheelPositions.forEach(pos => {
            options.chassisConnectionPointLocal.set(...pos);
            this.vehicle.addWheel(options);

            // Visual wheel
            const wGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.4, 20);
            wGeo.rotateZ(Math.PI / 2);
            const wMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
            const wMesh = new THREE.Mesh(wGeo, wMat);
            this.scene.add(wMesh);
            this.wheelVisuals.push(wMesh);
        });

        this.vehicle.addToWorld(this.physics.world);
    }

    update() {
        this.mesh.position.copy(this.chassisBody.position);
        this.mesh.quaternion.copy(this.chassisBody.quaternion);

        for (let i = 0; i < this.vehicle.wheelInfos.length; i++) {
            this.vehicle.updateWheelTransform(i);
            const t = this.vehicle.wheelInfos[i].worldTransform;
            this.wheelVisuals[i].position.copy(t.position);
            this.wheelVisuals[i].quaternion.copy(t.quaternion);
        }
    }

    applyInputs(inputs) {
        const engineForce = 1500;
        const maxSteerVal = 0.5;
        const brakeForce = 100;

        // Front wheels steering
        this.vehicle.setSteeringValue(inputs.left ? maxSteerVal : (inputs.right ? -maxSteerVal : 0), 0);
        this.vehicle.setSteeringValue(inputs.left ? maxSteerVal : (inputs.right ? -maxSteerVal : 0), 1);

        // Rear wheels engine
        this.vehicle.applyEngineForce(inputs.forward ? engineForce : (inputs.backward ? -engineForce : 0), 2);
        this.vehicle.applyEngineForce(inputs.forward ? engineForce : (inputs.backward ? -engineForce : 0), 3);

        if (inputs.brake) {
            this.vehicle.setBrake(brakeForce, 0);
            this.vehicle.setBrake(brakeForce, 1);
            this.vehicle.setBrake(brakeForce, 2);
            this.vehicle.setBrake(brakeForce, 3);
        } else {
            this.vehicle.setBrake(0, 0);
            this.vehicle.setBrake(0, 1);
            this.vehicle.setBrake(0, 2);
            this.vehicle.setBrake(0, 3);
        }
    }

    reset() {
        this.chassisBody.position.set(0, 4, 0);
        this.chassisBody.quaternion.set(0, 0, 0, 1);
        this.chassisBody.velocity.set(0, 0, 0);
        this.chassisBody.angularVelocity.set(0, 0, 0);
    }
}
