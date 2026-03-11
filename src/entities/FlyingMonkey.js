import Phaser from 'phaser';

export class FlyingMonkey extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'flying_monkey');
        scene.add.existing(this);

        this.setScale(0.7);
        this.setDepth(9);
        scene.physics.add.existing(this);

        this.setCollideWorldBounds(true);
        this.body.setAllowGravity(false); // Flying!

        this.isHealing = false;
        this.moveSpeed = 40;
        this.flyHeight = y; // Remember spawn height
        this.flyAmplitude = 30; // Bobbing up/down
        this.flyTimer = Math.random() * Math.PI * 2; // Random start phase
        this.direction = -1;

        // Banana throwing
        this.throwCooldown = 3000; // ms between throws
        this.lastThrowTime = 0;
        this.throwRange = 300; // How close player needs to be to trigger throw
    }

    update(time, delta) {
        if (this.isHealing) {
            this.setVelocity(0, 0);
            return;
        }

        // Horizontal movement
        this.setVelocityX(this.moveSpeed * this.direction);

        // Bobbing flight (sine wave)
        this.flyTimer += delta * 0.003;
        const bobY = Math.sin(this.flyTimer) * this.flyAmplitude;
        this.setVelocityY(bobY * 2);

        // Bounce off walls
        if (this.body.blocked.left || this.body.blocked.right) {
            this.direction *= -1;
        }

        // Face movement direction
        this.setFlipX(this.direction > 0);

        // Try to throw banana at player
        const player = this.scene.player;
        if (player && player.active && time - this.lastThrowTime > this.throwCooldown) {
            const dist = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
            if (dist < this.throwRange) {
                this.throwBanana(player);
                this.lastThrowTime = time;
            }
        }
    }

    throwBanana(player) {
        if (!this.scene || !this.scene.bananas) return;

        const banana = this.scene.physics.add.sprite(this.x, this.y, 'banana');
        banana.setScale(0.6);
        banana.setDepth(9);

        // Calculate angle to player with slight prediction
        const angle = Phaser.Math.Angle.Between(this.x, this.y, player.x, player.y);
        const speed = 200;
        banana.setVelocity(
            Math.cos(angle) * speed,
            Math.sin(angle) * speed
        );
        banana.body.setAllowGravity(true);
        banana.body.setGravityY(-300); // Reduced gravity for arc

        // Spin animation
        this.scene.tweens.add({
            targets: banana,
            angle: 360,
            duration: 600,
            repeat: -1
        });

        this.scene.bananas.add(banana);

        // Auto-destroy after 3 seconds
        this.scene.time.delayedCall(3000, () => {
            if (banana && banana.active) banana.destroy();
        });
    }

    heal() {
        this.isHealing = true;
        this.setTint(0x00ff00);
        this.setVelocity(0, 0);

        this.scene.time.delayedCall(2000, () => {
            if (this.active) this.destroy();
        });
    }
}
