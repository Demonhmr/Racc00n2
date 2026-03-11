import Phaser from 'phaser';

export class Human extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'human');
        scene.add.existing(this);

        this.setScale(0.7);
        this.setDepth(9);
        scene.physics.add.existing(this);

        this.setCollideWorldBounds(true);
        this.moveSpeed = 80;
        this.followDistance = 100;
    }

    // Called from GameScene.update() with explicit player reference
    followPlayer(player) {
        if (!player || !player.active) return;

        const distance = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);

        if (distance > this.followDistance) {
            this.scene.physics.moveToObject(this, player, this.moveSpeed);

            if (this.body.velocity.x > 0) {
                this.setFlipX(false);
            } else if (this.body.velocity.x < 0) {
                this.setFlipX(true);
            }
        } else {
            this.setVelocity(0);
        }
    }

    // Standard update for Phaser group runChildUpdate (not used, but safe)
    update(time, delta) {
        // No-op — we use followPlayer() explicitly
    }
}
