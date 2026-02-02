import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class Physics {
    constructor() {
        this.world = new CANNON.World();
        this.world.gravity.set(0, -9.82, 0);
        this.world.broadphase = new CANNON.SAPBroadphase(this.world);
        this.world.defaultContactMaterial.friction = 0.5;

        // Ground material
        this.groundMaterial = new CANNON.Material('ground');
        this.wheelMaterial = new CANNON.Material('wheel');

        const wheelGroundContact = new CANNON.ContactMaterial(
            this.wheelMaterial,
            this.groundMaterial,
            {
                friction: 1.2, // Increased friction
                restitution: 0.1,
                contactEquationStiffness: 10000, // Stiffer contact
            }
        );
        this.world.addContactMaterial(wheelGroundContact);
    }

    update(dt) {
        this.world.step(1 / 60, dt);
    }
}
