import Phaser from 'phaser';

export class Syringe extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'syringe');
        scene.add.existing(this);

        this.setScale(0.5);
        this.setDepth(9);
        scene.physics.add.existing(this);
    }

    fire(x, y, angle) {
        this.setPosition(x, y);
        this.setRotation(angle);

        const speed = 400;
        this.scene.physics.velocityFromRotation(angle, speed, this.body.velocity);
    }

    update() {
        // Rotate towards velocity for "realistic" flight
        if (this.body.velocity.length() > 0) {
            this.rotation = Math.atan2(this.body.velocity.y, this.body.velocity.x);
        }

        if (this.y > 600 || this.y < 0 || this.x > 800 || this.x < 0) {
            this.destroy();
        }
    }
}
