import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class Vehicle {
    constructor(scene, physics, particles) {
        this.scene = scene;
        this.physics = physics;
        this.particles = particles;

        // Nitro
        this.nitro = 100;
        this.maxNitro = 100;
        this.isBoosting = false;

        // Visual exhaust points
        this.exhaustPoints = [
            new THREE.Vector3(-0.3, 0.3, -1.8),
            new THREE.Vector3(0.3, 0.3, -1.8)
        ];

        // Car Body
        const chassisShape = new CANNON.Box(new CANNON.Vec3(1, 0.5, 2));
        this.chassisBody = new CANNON.Body({ mass: 150 });
        this.chassisBody.addShape(chassisShape);
        this.chassisBody.position.set(0, 4, 0);
        this.chassisBody.angularVelocity.set(0, 0, 0);
        this.chassisBody.linearDamping = 0.5; // Better control
        this.chassisBody.angularDamping = 0.5;

        // Create Kart Visual Group
        this.mesh = new THREE.Group();
        this.scene.add(this.mesh);

        // Body Colors
        const primaryColor = 0xcc0000;
        const detailColor = 0x222222;

        // Main Chassis Lower
        const bodyLowerGeo = new THREE.BoxGeometry(1.8, 0.4, 3.8);
        const bodyMat = new THREE.MeshStandardMaterial({ color: primaryColor, roughness: 0.3, metalness: 0.2 });
        const bodyLower = new THREE.Mesh(bodyLowerGeo, bodyMat);
        bodyLower.position.y = 0.2;
        bodyLower.castShadow = true;
        this.mesh.add(bodyLower);

        // Cockpit Sides
        const sideGeo = new THREE.BoxGeometry(0.2, 0.5, 1.5);
        const sideL = new THREE.Mesh(sideGeo, bodyMat);
        sideL.position.set(-0.8, 0.5, 0);
        this.mesh.add(sideL);
        const sideR = new THREE.Mesh(sideGeo, bodyMat);
        sideR.position.set(0.8, 0.5, 0);
        this.mesh.add(sideR);

        // Seat
        const seatGeo = new THREE.BoxGeometry(1.2, 0.8, 0.2);
        const seatMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
        const seat = new THREE.Mesh(seatGeo, seatMat);
        seat.position.set(0, 0.6, -0.4);
        seat.rotation.x = -0.2;
        this.mesh.add(seat);

        // Spoiler
        const spoilerSupportGeo = new THREE.BoxGeometry(0.1, 0.8, 0.1);
        const supL = new THREE.Mesh(spoilerSupportGeo, seatMat);
        supL.position.set(-0.6, 0.6, -1.6);
        this.mesh.add(supL);
        const supR = new THREE.Mesh(spoilerSupportGeo, seatMat);
        supR.position.set(0.6, 0.6, -1.6);
        this.mesh.add(supR);

        const spoilerGeo = new THREE.BoxGeometry(2.0, 0.1, 0.8);
        const spoiler = new THREE.Mesh(spoilerGeo, bodyMat);
        spoiler.position.set(0, 1.0, -1.7);
        spoiler.rotation.x = 0.1;
        this.mesh.add(spoiler);

        // Engine Block (Simplified)
        const engineGeo = new THREE.BoxGeometry(1.0, 0.6, 0.8);
        const engine = new THREE.Mesh(engineGeo, seatMat);
        engine.position.set(0, 0.4, -1.0);
        this.mesh.add(engine);

        // Exhausts
        const exhaustGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.4);
        exhaustGeo.rotateX(Math.PI / 2);
        const exhL = new THREE.Mesh(exhaustGeo, new THREE.MeshStandardMaterial({ color: 0x555555, metalness: 0.8 }));
        exhL.position.set(-0.3, 0.3, -1.7);
        this.mesh.add(exhL);
        const exhR = exhL.clone();
        exhR.position.set(0.3, 0.3, -1.7);
        this.mesh.add(exhR);

        // Vehicle
        this.vehicle = new CANNON.RaycastVehicle({
            chassisBody: this.chassisBody,
        });

        // Wheel options
        const options = {
            radius: 0.5,
            directionLocal: new CANNON.Vec3(0, -1, 0),
            suspensionStiffness: 35,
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

    update(dt) {
        this.mesh.position.copy(this.chassisBody.position);
        this.mesh.quaternion.copy(this.chassisBody.quaternion);

        // Body Leaning (Supreme Juice)
        const currentSpeed = this.chassisBody.velocity.length();

        // Calculate lean based on angular velocity (turning)
        const angularZ = this.chassisBody.angularVelocity.y;
        const targetLean = -angularZ * 0.15 * Math.min(currentSpeed / 10, 1.0);
        this.leanAmount = THREE.MathUtils.lerp(this.leanAmount || 0, targetLean, 0.1);

        // Apply lean to the inner visual group
        this.mesh.children.forEach(child => {
            if (child.type === 'Mesh' || child.type === 'Group') {
                child.rotation.z = this.leanAmount;
            }
        });

        for (let i = 0; i < this.vehicle.wheelInfos.length; i++) {
            this.vehicle.updateWheelTransform(i);
            const t = this.vehicle.wheelInfos[i].worldTransform;
            this.wheelVisuals[i].position.copy(t.position);
            this.wheelVisuals[i].quaternion.copy(t.quaternion);
        }

        // Emit particles & Tire Marks
        if (currentSpeed > 1) {
            this.exhaustPoints.forEach(p => {
                const worldPos = p.clone().applyQuaternion(this.chassisBody.quaternion).add(this.chassisBody.position);
                const driftColor = this.isBoosting ? 0xff6600 : 0x888888;
                const size = this.isBoosting ? 0.4 : 0.2;
                this.particles.emit(worldPos, new THREE.Vector3(0, 1, 0), driftColor, size, 0.5);
            });

            // Tire marks logic (rear wheels)
            for (let i = 2; i < 4; i++) {
                const wheel = this.vehicle.wheelInfos[i];
                const t = wheel.worldTransform;

                // If sliding or high torque
                if (wheel.sideImpulse > 10 || (this.isBoosting && currentSpeed < 20)) {
                    this.particles.emitTrail(new THREE.Vector3(t.position.x, 0, t.position.z));
                }
            }
        }

        // Nitro Regeneration
        if (!this.isBoosting && this.nitro < this.maxNitro) {
            this.nitro += dt * 5;
        }
    }

    applyInputs(inputs, dt) {
        let engineForce = 8000; // Signficantly increased force
        const maxSteerVal = 0.5;
        const brakeForce = 150;

        // Nitro Logic
        this.isBoosting = inputs.nitro && this.nitro > 0;
        if (this.isBoosting) {
            engineForce *= 2.5;
            this.nitro -= dt * 30;
        }

        // Steering on front wheels
        this.vehicle.setSteeringValue(inputs.left ? maxSteerVal : (inputs.right ? -maxSteerVal : 0), 0);
        this.vehicle.setSteeringValue(inputs.left ? maxSteerVal : (inputs.right ? -maxSteerVal : 0), 1);

        // Drift Logic: Reduce side friction when steering sharply at high speeds
        const isTurning = inputs.left || inputs.right;
        const currentSpeedKmh = this.chassisBody.velocity.length() * 3.6;
        if (isTurning && currentSpeedKmh > 50) {
            this.vehicle.wheelInfos.forEach(w => w.frictionSlip = 1.0); // Slippery
        } else {
            this.vehicle.wheelInfos.forEach(w => w.frictionSlip = 5.0); // Grippy
        }

        // All-Wheel Drive (AWD) for better torque
        const force = inputs.forward ? engineForce : (inputs.backward ? -engineForce : 0);
        for (let i = 0; i < 4; i++) this.vehicle.applyEngineForce(force, i);

        if (inputs.brake) {
            for (let i = 0; i < 4; i++) this.vehicle.setBrake(brakeForce, i);
        } else {
            for (let i = 0; i < 4; i++) this.vehicle.setBrake(0, i);
        }
    }

    reset() {
        this.chassisBody.position.set(0, 4, 0);
        this.chassisBody.quaternion.set(0, 0, 0, 1);
        this.chassisBody.velocity.set(0, 0, 0);
        this.chassisBody.angularVelocity.set(0, 0, 0);
    }
}
