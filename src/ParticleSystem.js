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

    emitTrail(position, color = 0x111111) {
        const geometry = new THREE.PlaneGeometry(0.8, 0.8);
        const material = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.3,
            depthWrite: false
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.copy(position);
        mesh.position.y = 0.06;
        mesh.rotation.x = -Math.PI / 2;

        this.scene.add(mesh);
        this.particles.push({
            mesh: mesh,
            velocity: new THREE.Vector3(),
            life: 5.0, // Long life for tracks
            maxLife: 5.0,
            isTrail: true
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

            if (!p.isTrail) {
                p.velocity.add(this.gravity.clone().multiplyScalar(dt));
                p.mesh.position.add(p.velocity.clone().multiplyScalar(dt));
                p.mesh.scale.setScalar(p.life / p.maxLife);
                p.mesh.material.opacity = (p.life / p.maxLife) * 0.6;
            } else {
                p.mesh.material.opacity = (p.life / p.maxLife) * 0.3;
            }
        }
    }
}
