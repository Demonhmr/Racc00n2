import Phaser from 'phaser';

export class Zombie extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'zombie');
        scene.add.existing(this);

        this.setScale(0.7);
        this.setDepth(8);
        scene.physics.add.existing(this);

        this.setCollideWorldBounds(true);
        this.isHealing = false;
        this.isAttacking = false;
        this.attackTimer = 0;
        this.moveSpeed = 50;
        this.direction = -1; // Default moving left towards player area
    }

    update(time, delta) {
        if (this.isHealing) {
            this.setVelocityX(0);
            return;
        }

        if (this.isAttacking) {
            this.setVelocityX(0);
            this.attackTimer += delta;

            // Attack every 1 second
            if (this.attackTimer > 1000) {
                // We check collision with blocks in GameScene to trigger actual damage
                // But if we aren't touching anything horizontally, the block is gone
                if (!this.body.touching.left && !this.body.touching.right) {
                    this.isAttacking = false;
                    this.attackTimer = 0;
                }
            }
            return;
        }

        // Normal movement
        this.setVelocityX(this.moveSpeed * this.direction);

        if (this.body.blocked.left || this.body.blocked.right) {
            this.direction *= -1;
        }
    }

    heal() {
        // Freeze and mark as healing. The scene handles the actual conversion
        // (spawning the Human and destroying this zombie) — a second timer
        // here used to destroy the zombie first and the Human never spawned.
        this.isHealing = true;
        this.setTint(0x00ff00); // Visual indicator for healing
    }
}
