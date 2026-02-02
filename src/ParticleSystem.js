import * as THREE from 'three';

export class ParticleSystem {
    constructor(scene) {
        this.scene = scene;
        this.particles = [];
        this.gravity = new THREE.Vector3(0, 0.5, 0); // Smoke rises
    }

    emit(position, velocity, color = 0x888888, size = 0.2, life = 1.0) {
        const geometry = new THREE.SphereGeometry(size, 8, 8);
        const material = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.6
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.copy(position);

        this.scene.add(mesh);
        this.particles.push({
            mesh: mesh,
            velocity: velocity.clone(),
            life: life,
            maxLife: life
        });
    }

    update(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.life -= dt;

            if (p.life <= 0) {
                this.scene.remove(p.mesh);
                p.mesh.geometry.dispose();
                p.mesh.material.dispose();
                this.particles.splice(i, 1);
                continue;
            }

            p.velocity.add(this.gravity.clone().multiplyScalar(dt));
            p.mesh.position.add(p.velocity.clone().multiplyScalar(dt));
            p.mesh.scale.setScalar(p.life / p.maxLife);
            p.mesh.material.opacity = (p.life / p.maxLife) * 0.6;
        }
    }
}
