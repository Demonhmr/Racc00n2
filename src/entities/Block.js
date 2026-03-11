import Phaser from 'phaser';

// Block tiers: wood (3 HP), stone (6 HP), iron (10 HP)
const BLOCK_TIERS = {
    wood: { health: 3, cost: 1, color: 0x9B7040, stroke: 0x6B4020, label: '🪵', name: 'Wood' },
    stone: { health: 6, cost: 2, color: 0x888888, stroke: 0x555555, label: '🪨', name: 'Stone' },
    iron: { health: 10, cost: 3, color: 0x8899AA, stroke: 0x556677, label: '🔩', name: 'Iron' },
};

export { BLOCK_TIERS };

export class Block extends Phaser.GameObjects.Container {
    constructor(scene, x, y, tier = 'wood') {
        super(scene, x, y - 25);

        this.tier = tier;
        const cfg = BLOCK_TIERS[tier];
        this.health = cfg.health;
        this.maxHealth = cfg.health;

        // Block lifetime (30s on Light mode, otherwise 7s)
        this.lifetime = (scene.difficulty === 'light') ? 30000 : 7000;
        this.createdAt = scene.time.now;

        // Draw the block using the pre-generated texture
        this.sprite = scene.add.image(0, 0, `block_${tier}`);
        this.add(this.sprite);

        // HP label
        this.hpText = scene.add.text(0, -2, `${this.health}`, {
            fill: '#fff', fontSize: '12px', fontStyle: 'bold', fontFamily: 'monospace',
            shadow: { offsetX: 1, offsetY: 1, color: '#000', blur: 2, fill: true }
        }).setOrigin(0.5).setDepth(12);
        this.add(this.hpText);

        // Timer bar (progress bar at bottom of block)
        this.timerBarBg = scene.add.graphics().setDepth(12);
        this.timerBarBg.fillStyle(0x333333, 0.7);
        this.timerBarBg.fillRect(-22, 20, 44, 5);
        this.add(this.timerBarBg);

        this.timerBar = scene.add.graphics().setDepth(13);
        this.add(this.timerBar);

        scene.add.existing(this);
        this.setSize(50, 50);
        this.setDepth(6);

        // Add physics (static body)
        scene.physics.add.existing(this, true);

        // Lifetime warning tints + self-destruct
        scene.time.delayedCall(this.lifetime - 2000, () => {
            if (this.active) this.sprite.setTint(0xffaa44); // Orange warning at 2s
        });
        scene.time.delayedCall(this.lifetime - 1000, () => {
            if (this.active) this.sprite.setTint(0xff4444); // Red warning at 1s
        });
        scene.time.delayedCall(this.lifetime, () => {
            if (this.active) {
                // Fade-out + destroy
                scene.tweens.add({
                    targets: this,
                    alpha: 0,
                    scaleY: 0.3,
                    duration: 300,
                    onComplete: () => this.destroy()
                });
            }
        });

        // Update timer bar
        this._timerEvent = scene.time.addEvent({
            delay: 100,
            callback: () => {
                if (!this.active || !this.timerBar) return;
                const elapsed = scene.time.now - this.createdAt;
                const ratio = Math.max(0, 1 - elapsed / this.lifetime);
                const barWidth = Math.floor(44 * ratio);

                this.timerBar.clear();
                // Color transitions: green → yellow → orange → red
                let color;
                if (ratio > 0.5) color = 0x44cc44;      // Green
                else if (ratio > 0.3) color = 0xcccc44;  // Yellow
                else if (ratio > 0.15) color = 0xffaa44; // Orange
                else color = 0xff4444;                     // Red

                this.timerBar.fillStyle(color, 0.9);
                this.timerBar.fillRect(-22, 20, barWidth, 5);
            },
            loop: true
        });
    }

    takeDamage() {
        this.health--;
        this.hpText.setText(`${this.health}`);

        // Color shift as health decreases
        const ratio = this.health / this.maxHealth;
        if (ratio <= 0.3) {
            this.sprite.setTint(0xff4444); // Red = critical
        } else if (ratio <= 0.6) {
            this.sprite.setTint(0xffaa44); // Orange = damaged
        }

        // Shake feedback
        this.scene.tweens.add({
            targets: this,
            x: this.x + 3,
            yoyo: true,
            duration: 50,
            repeat: 1
        });

        // Crack particles (simple)
        const crack = this.scene.add.text(this.x, this.y - 30, '💥', {
            fontSize: '16px'
        }).setDepth(20);
        this.scene.tweens.add({
            targets: crack,
            y: crack.y - 20,
            alpha: 0,
            duration: 600,
            onComplete: () => crack.destroy()
        });

        if (this.health <= 0) {
            // Destruction animation
            this.scene.tweens.add({
                targets: this,
                alpha: 0,
                scaleX: 1.3,
                scaleY: 0.3,
                duration: 200,
                onComplete: () => this.destroy()
            });
            return true; // Block destroyed
        }
        return false;
    }
}

// Static method to generate all block textures (called from GameScene.preload)
export function generateBlockTextures(scene) {
    // Wood block
    const gw = scene.add.graphics();
    gw.fillStyle(0x9B7040);
    gw.fillRect(2, 2, 46, 46);
    gw.lineStyle(2, 0x6B4020);
    gw.strokeRect(2, 2, 46, 46);
    // Wood grain
    gw.lineStyle(1, 0x7B5830);
    gw.lineBetween(8, 5, 8, 45);
    gw.lineBetween(20, 5, 20, 45);
    gw.lineBetween(32, 5, 32, 45);
    gw.lineBetween(42, 5, 42, 45);
    // Knots
    gw.fillStyle(0x6B4020);
    gw.fillCircle(14, 20, 3);
    gw.fillCircle(36, 35, 2.5);
    gw.generateTexture('block_wood', 50, 50);
    gw.destroy();

    // Stone block
    const gs = scene.add.graphics();
    gs.fillStyle(0x888888);
    gs.fillRect(2, 2, 46, 46);
    gs.lineStyle(2, 0x555555);
    gs.strokeRect(2, 2, 46, 46);
    // Stone cracks/mortar lines
    gs.lineStyle(1.5, 0x666666);
    gs.lineBetween(2, 16, 48, 16);
    gs.lineBetween(2, 34, 48, 34);
    gs.lineBetween(25, 2, 25, 16);
    gs.lineBetween(14, 16, 14, 34);
    gs.lineBetween(38, 16, 38, 34);
    gs.lineBetween(25, 34, 25, 48);
    // Specks
    gs.fillStyle(0x999999);
    gs.fillCircle(10, 8, 1.5);
    gs.fillCircle(35, 25, 1);
    gs.fillCircle(20, 42, 1.5);
    gs.generateTexture('block_stone', 50, 50);
    gs.destroy();

    // Iron block
    const gi = scene.add.graphics();
    gi.fillStyle(0x8899AA);
    gi.fillRect(2, 2, 46, 46);
    gi.lineStyle(2, 0x556677);
    gi.strokeRect(2, 2, 46, 46);
    // Metal plate pattern
    gi.lineStyle(1, 0x778899);
    gi.strokeRect(6, 6, 38, 38);
    // Rivets (corner dots)
    gi.fillStyle(0xAABBCC);
    gi.fillCircle(10, 10, 3);
    gi.fillCircle(40, 10, 3);
    gi.fillCircle(10, 40, 3);
    gi.fillCircle(40, 40, 3);
    // Rivet highlight
    gi.fillStyle(0xCCDDEE);
    gi.fillCircle(9, 9, 1.2);
    gi.fillCircle(39, 9, 1.2);
    gi.fillCircle(9, 39, 1.2);
    gi.fillCircle(39, 39, 1.2);
    // Center cross reinforcement
    gi.lineStyle(2, 0x667788);
    gi.lineBetween(25, 10, 25, 40);
    gi.lineBetween(10, 25, 40, 25);
    // Metallic sheen
    gi.fillStyle(0x99AACC, 0.15);
    gi.fillRect(6, 6, 38, 18);
    gi.generateTexture('block_iron', 50, 50);
    gi.destroy();
}
