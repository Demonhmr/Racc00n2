import Phaser from 'phaser';

export class Player extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'player');
        scene.add.existing(this);

        this.setScale(0.7);
        this.setDepth(10);
        scene.physics.add.existing(this);

        this.setCollideWorldBounds(true);
        this.setGravityY(300);
        this.cursors = scene.input.keyboard.createCursorKeys();
        this.keys = scene.input.keyboard.addKeys('W,A,S,D');

        this.maxHealth = 3;
        this.health = this.maxHealth;
        this.isWobbling = false;

        // Wobble tween setup
        this.wobbleTween = scene.tweens.add({
            targets: this,
            angle: { from: -10, to: 10 },
            duration: 150,
            yoyo: true,
            repeat: -1,
            paused: true
        });
    }

    update() {
        const speed = 200;
        let isMovingX = false;
        this.setVelocityX(0);

        if (this.cursors.left.isDown || this.keys.A.isDown) {
            this.setVelocityX(-speed);
            this.setFlipX(true); // Face left
            isMovingX = true;
        } else if (this.cursors.right.isDown || this.keys.D.isDown) {
            this.setVelocityX(speed);
            this.setFlipX(false); // Face right
            isMovingX = true;
        }

        if ((this.cursors.up.isDown || this.keys.W.isDown) && this.body.touching.down) {
            this.setVelocityY(-400);
            isMovingX = true;
        }

        // Handle animation state
        if (isMovingX && this.body.touching.down) {
            if (!this.wobbleTween.isPlaying()) {
                this.wobbleTween.resume();
            }
        } else {
            if (this.wobbleTween.isPlaying()) {
                this.wobbleTween.pause();
                this.setAngle(0); // Reset angle when stopping
            }
        }
    }

    takeDamage() {
        if (this.isInvulnerable) return false;

        this.health--;
        this.isInvulnerable = true;

        // Flashing effect for invulnerability
        this.scene.tweens.add({
            targets: this,
            alpha: 0.2,
            duration: 100,
            yoyo: true,
            repeat: 5,
            onComplete: () => {
                this.alpha = 1;
                this.isInvulnerable = false;
            }
        });

        return this.health <= 0;
    }

    takeBananaDamage() {
        if (this.isInvulnerable) return false;

        this.health -= 0.5;
        this.isInvulnerable = true;

        // Yellow flash for banana hit (shorter than zombie)
        this.scene.tweens.add({
            targets: this,
            alpha: 0.3,
            duration: 80,
            yoyo: true,
            repeat: 3,
            onComplete: () => {
                this.alpha = 1;
                this.isInvulnerable = false;
            }
        });

        return this.health <= 0;
    }

    shoot() {
        // Shooting logic will go here
    }
}
