import Phaser from 'phaser';

export class Plant extends Phaser.GameObjects.Container {
    constructor(scene, x, y, type) {
        super(scene, x, y);
        this.type = type;

        // Create the plant using Phaser Graphics for detailed rendering
        const g = scene.add.graphics();

        switch (type) {
            case 'tree':
                this.maxHealth = 3;
                this._drawTree(g);
                break;
            case 'palm':
                this.maxHealth = 2;
                this._drawPalm(g);
                break;
            case 'chamomile':
                this.maxHealth = 1;
                this._drawChamomile(g);
                break;
            case 'berry':
                this.maxHealth = 1;
                this.isBerry = true;
                this._drawBerry(g);
                break;
            default:
                this.maxHealth = 3;
                this._drawTree(g);
        }

        // Generate texture unique to this plant
        const texKey = `plant_${type}_${Phaser.Math.RND.uuid()}`;
        g.generateTexture(texKey, 80, 120);
        g.destroy();

        // Create sprite from generated texture
        this.sprite = scene.add.image(0, -40, texKey).setDepth(3);
        this.add(this.sprite);

        this.health = this.maxHealth;
        this.resourceYield = this.maxHealth;

        scene.add.existing(this);
        this.setSize(60, 100);
        this.setDepth(3);
    }

    _drawTree(g) {
        // Trunk
        g.fillStyle(0x6B3A1F);
        g.fillRect(32, 55, 16, 65);
        // Bark lines
        g.lineStyle(1, 0x4a2412);
        g.lineBetween(36, 58, 36, 118);
        g.lineBetween(42, 62, 42, 115);
        // Roots
        g.fillStyle(0x5a3018);
        g.fillTriangle(28, 115, 34, 100, 34, 115);
        g.fillTriangle(52, 115, 46, 100, 46, 115);

        // Canopy — layered circles for volume
        g.fillStyle(0x1a6b1a);
        g.fillCircle(40, 40, 28);
        g.fillStyle(0x228B22);
        g.fillCircle(28, 35, 22);
        g.fillCircle(52, 35, 22);
        g.fillStyle(0x2da02d);
        g.fillCircle(40, 28, 20);
        g.fillCircle(30, 45, 16);
        g.fillCircle(50, 42, 16);
        // Highlights
        g.fillStyle(0x3ab83a);
        g.fillCircle(35, 22, 10);
        g.fillCircle(48, 30, 8);
        // Dark shadows
        g.fillStyle(0x145a14);
        g.fillCircle(38, 50, 12);
    }

    _drawPalm(g) {
        // Curved trunk
        g.fillStyle(0xC4A36E);
        g.fillRect(36, 40, 10, 80);
        // Trunk segments
        g.lineStyle(2, 0xA0845A);
        for (let i = 0; i < 8; i++) {
            g.lineBetween(36, 45 + i * 10, 46, 45 + i * 10);
        }

        // Palm fronds (leaves spreading outward)
        g.fillStyle(0x2ecc40);
        // Left fronds
        g.fillTriangle(40, 35, 5, 20, 15, 45);
        g.fillTriangle(40, 35, 0, 35, 10, 50);
        g.fillStyle(0x27ae34);
        g.fillTriangle(40, 35, 8, 10, 20, 38);
        // Right fronds
        g.fillStyle(0x2ecc40);
        g.fillTriangle(42, 35, 75, 20, 65, 45);
        g.fillTriangle(42, 35, 80, 35, 70, 50);
        g.fillStyle(0x27ae34);
        g.fillTriangle(42, 35, 72, 10, 60, 38);
        // Top frond
        g.fillStyle(0x35e64a);
        g.fillTriangle(35, 38, 41, 5, 47, 38);

        // Coconuts
        g.fillStyle(0x8B5E3C);
        g.fillCircle(38, 40, 4);
        g.fillCircle(44, 42, 4);
    }

    _drawChamomile(g) {
        // Stem
        g.fillStyle(0x228B22);
        g.fillRect(38, 50, 4, 70);
        // Small leaf on stem
        g.fillStyle(0x2DA82D);
        g.fillEllipse(44, 75, 14, 6);
        g.fillEllipse(34, 85, 12, 5);

        // Flower petals (white)
        g.fillStyle(0xffffff);
        const cx = 40, cy = 40;
        for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 5) {
            const px = cx + Math.cos(angle) * 12;
            const py = cy + Math.sin(angle) * 12;
            g.fillEllipse(px, py, 10, 16);
        }
        // Center (yellow)
        g.fillStyle(0xFFD700);
        g.fillCircle(cx, cy, 8);
        // Center detail
        g.fillStyle(0xE6C200);
        g.fillCircle(cx - 2, cy - 2, 4);
    }

    _drawBerry(g) {
        // Stem
        g.fillStyle(0x228B22);
        g.fillRect(38, 55, 3, 60);

        // Small leaves
        g.fillStyle(0x2DA82D);
        g.fillEllipse(44, 70, 12, 5);
        g.fillEllipse(34, 78, 10, 4);

        // Berry body (bright red)
        g.fillStyle(0xDD2244);
        g.fillCircle(40, 42, 16);

        // Berry highlight
        g.fillStyle(0xFF6677);
        g.fillCircle(35, 36, 6);

        // Berry dark shading
        g.fillStyle(0xAA1133);
        g.fillCircle(44, 48, 8);

        // Small leaf on top of berry
        g.fillStyle(0x33AA33);
        g.fillEllipse(40, 28, 10, 5);
        g.fillEllipse(46, 30, 8, 4);

        // Tiny stem on berry top
        g.fillStyle(0x1a6b1a);
        g.fillRect(39, 24, 2, 6);
    }

    isNearPlayer(player) {
        const dist = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
        return dist < 80;
    }

    hit() {
        this.health--;

        // Shake feedback
        this.scene.tweens.add({
            targets: this,
            x: this.x + 5,
            yoyo: true,
            duration: 50,
            repeat: 2
        });

        if (this.health <= 0) {
            const yieldAmount = this.resourceYield;
            // Falling animation
            this.scene.tweens.add({
                targets: this,
                alpha: 0,
                angle: 30,
                y: this.y + 20,
                duration: 400,
                onComplete: () => this.destroy()
            });
            return yieldAmount;
        }
        return 0;
    }
}
