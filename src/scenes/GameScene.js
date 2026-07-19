import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Zombie } from '../entities/Zombie';
import { Syringe } from '../entities/Syringe';
import { Human } from '../entities/Human';
import { Plant } from '../entities/Plant';
import { Inventory } from '../systems/Inventory';
import { Block, generateBlockTextures, BLOCK_TIERS } from '../entities/Block';
import { WaveManager } from '../systems/WaveManager';
import { AudioSystem } from '../systems/AudioSystem';
import { DayNightCycle } from '../systems/DayNightCycle';
import { FlyingMonkey } from '../entities/FlyingMonkey';
import { GAME_VERSION } from '../constants';

// Clearing this wave wins the game
export const FINAL_WAVE = 5;

export class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
    }

    preload() {
        // Generate ALL textures programmatically — no external PNGs needed
        this.generatePlayerTexture();
        this.generateZombieTexture();
        this.generateHumanTexture();
        this.generateSyringeTexture();
        this.generateTileTexture();
        this.generateForestBackground(0);
        generateBlockTextures(this);
        this.generateMonkeyTexture();
        this.generateBananaTexture();
    }

    // --- Programmatic Texture Generators ---

    generatePlayerTexture() {
        const g = this.add.graphics();
        // Raccoon body
        g.fillStyle(0x888888); // Grey body
        g.fillRoundedRect(8, 12, 48, 40, 6);
        // Head
        g.fillStyle(0x999999);
        g.fillRoundedRect(12, 0, 40, 30, 8);
        // Black mask
        g.fillStyle(0x222222);
        g.fillRoundedRect(14, 8, 14, 8, 3);
        g.fillRoundedRect(36, 8, 14, 8, 3);
        // Eyes (white)
        g.fillStyle(0xffffff);
        g.fillCircle(21, 11, 3);
        g.fillCircle(43, 11, 3);
        // Pupils
        g.fillStyle(0x000000);
        g.fillCircle(22, 11, 1.5);
        g.fillCircle(44, 11, 1.5);
        // Nose
        g.fillStyle(0x333333);
        g.fillCircle(32, 18, 2);
        // Ears
        g.fillStyle(0x777777);
        g.fillTriangle(14, 4, 8, -6, 20, 0);
        g.fillTriangle(50, 4, 56, -6, 44, 0);
        // Legs
        g.fillStyle(0x666666);
        g.fillRect(14, 50, 10, 14);
        g.fillRect(40, 50, 10, 14);
        // Tail (striped)
        g.fillStyle(0x888888);
        g.fillRoundedRect(50, 20, 14, 10, 4);
        g.fillStyle(0x333333);
        g.fillRect(54, 20, 4, 10);
        g.fillRect(62, 20, 3, 10);
        // Backpack (red)
        g.fillStyle(0xcc3333);
        g.fillRoundedRect(2, 18, 10, 20, 3);
        g.fillStyle(0xaa2222);
        g.fillRect(3, 22, 8, 2);

        g.generateTexture('player', 64, 64);
        g.destroy();
    }

    generateZombieTexture() {
        const g = this.add.graphics();
        // Body (greenish)
        g.fillStyle(0x5a8a4a);
        g.fillRoundedRect(10, 14, 44, 36, 5);
        // Torn shirt
        g.fillStyle(0x6b4226);
        g.fillRect(12, 14, 40, 8);
        g.fillStyle(0x5a8a4a);
        g.fillTriangle(20, 22, 25, 14, 30, 22);
        // Head
        g.fillStyle(0x6aaa5a);
        g.fillRoundedRect(14, 0, 36, 28, 6);
        // Eyes (red glowing)
        g.fillStyle(0xff2222);
        g.fillCircle(24, 10, 4);
        g.fillCircle(40, 10, 4);
        g.fillStyle(0xffaaaa);
        g.fillCircle(24, 9, 1.5);
        g.fillCircle(40, 9, 1.5);
        // Mouth
        g.fillStyle(0x333333);
        g.fillRect(22, 20, 20, 3);
        g.fillStyle(0xffffff);
        g.fillRect(25, 20, 3, 3);
        g.fillRect(32, 20, 3, 3);
        g.fillRect(39, 20, 3, 3);
        // Arms
        g.fillStyle(0x5a8a4a);
        g.fillRect(2, 18, 10, 6);
        g.fillRect(52, 18, 10, 6);
        // Legs
        g.fillStyle(0x4a6a3a);
        g.fillRect(16, 48, 10, 16);
        g.fillRect(38, 48, 10, 16);

        g.generateTexture('zombie', 64, 64);
        g.destroy();
    }

    generateHumanTexture() {
        const g = this.add.graphics();
        // Body (blue shirt)
        g.fillStyle(0x4488cc);
        g.fillRoundedRect(12, 16, 40, 30, 5);
        // Collar
        g.fillStyle(0x3377bb);
        g.fillTriangle(28, 16, 36, 16, 32, 22);
        // Head (skin)
        g.fillStyle(0xf0c8a0);
        g.fillRoundedRect(16, 0, 32, 26, 8);
        // Hair
        g.fillStyle(0x654321);
        g.fillRoundedRect(16, 0, 32, 10, 6);
        // Eyes
        g.fillStyle(0x2255aa);
        g.fillCircle(24, 12, 2.5);
        g.fillCircle(40, 12, 2.5);
        g.fillStyle(0x000000);
        g.fillCircle(24, 12, 1);
        g.fillCircle(40, 12, 1);
        // Smile
        g.lineStyle(1.5, 0x993333);
        g.beginPath();
        g.arc(32, 18, 6, 0.2, Math.PI - 0.2);
        g.strokePath();
        // Pants
        g.fillStyle(0x665544);
        g.fillRect(16, 44, 14, 16);
        g.fillRect(34, 44, 14, 16);
        // Shoes
        g.fillStyle(0x553322);
        g.fillRect(14, 58, 16, 6);
        g.fillRect(34, 58, 16, 6);

        g.generateTexture('human', 64, 64);
        g.destroy();
    }

    generateSyringeTexture() {
        const g = this.add.graphics();
        // Barrel
        g.fillStyle(0xccddee);
        g.fillRect(4, 10, 36, 12);
        // Liquid
        g.fillStyle(0x44aaff);
        g.fillRect(6, 12, 20, 8);
        // Plunger
        g.fillStyle(0xaabbcc);
        g.fillRect(0, 12, 6, 8);
        g.fillRect(-4, 10, 4, 12);
        // Needle
        g.fillStyle(0xcccccc);
        g.fillRect(40, 14, 20, 4);
        g.fillStyle(0xeeeeee);
        g.fillRect(58, 15, 6, 2);
        // Marks on barrel
        g.lineStyle(1, 0x667788);
        for (let i = 0; i < 5; i++) {
            g.lineBetween(10 + i * 5, 10, 10 + i * 5, 13);
        }

        g.generateTexture('syringe', 64, 32);
        g.destroy();
    }

    generateTileTexture() {
        const g = this.add.graphics();
        // Dirt tile with grass on top
        g.fillStyle(0x5a3a1a);
        g.fillRect(0, 4, 40, 36);
        // Grass layer
        g.fillStyle(0x4a8030);
        g.fillRect(0, 0, 40, 6);
        // Grass blades
        g.fillStyle(0x5a9838);
        for (let i = 0; i < 8; i++) {
            g.fillTriangle(i * 5 + 2, 0, i * 5 + 4, -4, i * 5 + 6, 0);
        }
        // Dirt texture spots
        g.fillStyle(0x4a2a0a);
        g.fillCircle(10, 20, 3);
        g.fillCircle(30, 28, 2);
        g.fillCircle(20, 32, 2.5);
        // Pebbles
        g.fillStyle(0x888888);
        g.fillCircle(8, 30, 1.5);
        g.fillCircle(35, 18, 1);

        g.generateTexture('tiles', 40, 40);
        g.destroy();
    }

    generateMonkeyTexture() {
        const g = this.add.graphics();
        // Wings
        g.fillStyle(0x8B6914);
        g.fillTriangle(4, 22, 18, 10, 18, 34);
        g.fillTriangle(60, 22, 46, 10, 46, 34);
        // Wing detail
        g.lineStyle(1, 0x6B4E10);
        g.lineBetween(8, 22, 18, 14);
        g.lineBetween(8, 22, 18, 30);
        g.lineBetween(56, 22, 46, 14);
        g.lineBetween(56, 22, 46, 30);
        // Body (brown)
        g.fillStyle(0xA0722A);
        g.fillRoundedRect(18, 10, 28, 36, 6);
        // Belly
        g.fillStyle(0xC8A060);
        g.fillRoundedRect(22, 20, 20, 18, 4);
        // Head
        g.fillStyle(0xB8823A);
        g.fillRoundedRect(20, 0, 24, 20, 8);
        // Face
        g.fillStyle(0xD4A86A);
        g.fillRoundedRect(24, 6, 16, 12, 4);
        // Eyes (red, angry)
        g.fillStyle(0xff2222);
        g.fillCircle(28, 10, 3);
        g.fillCircle(36, 10, 3);
        g.fillStyle(0xffaaaa);
        g.fillCircle(28, 9, 1);
        g.fillCircle(36, 9, 1);
        // Mouth
        g.fillStyle(0x333333);
        g.fillRect(28, 15, 8, 2);
        // Ears
        g.fillStyle(0xB8823A);
        g.fillCircle(20, 6, 4);
        g.fillCircle(44, 6, 4);
        g.fillStyle(0xD4A86A);
        g.fillCircle(20, 6, 2);
        g.fillCircle(44, 6, 2);
        // Tail (curled)
        g.lineStyle(3, 0x8B6914);
        g.beginPath();
        g.arc(46, 42, 8, -Math.PI * 0.5, Math.PI * 0.8);
        g.strokePath();
        // Arms/Hands
        g.fillStyle(0xA0722A);
        g.fillRect(14, 26, 6, 4);
        g.fillRect(44, 26, 6, 4);
        // Legs
        g.fillStyle(0x8B6914);
        g.fillRect(22, 44, 8, 10);
        g.fillRect(34, 44, 8, 10);
        // Feet
        g.fillStyle(0x6B4E10);
        g.fillRect(20, 52, 12, 4);
        g.fillRect(32, 52, 12, 4);

        g.generateTexture('flying_monkey', 64, 56);
        g.destroy();
    }

    generateBananaTexture() {
        const g = this.add.graphics();
        // Body (yellow curved)
        g.fillStyle(0xFFE135);
        g.fillRoundedRect(6, 6, 20, 10, 4);
        // Curve detail
        g.fillStyle(0xFFD700);
        g.fillEllipse(16, 10, 22, 8);
        // Brown tip
        g.fillStyle(0x8B5E3C);
        g.fillCircle(26, 10, 3);
        // Stem
        g.fillStyle(0x556b2f);
        g.fillRect(3, 8, 5, 3);
        // Highlight
        g.fillStyle(0xFFF68F, 0.6);
        g.fillEllipse(14, 8, 10, 3);

        g.generateTexture('banana', 32, 20);
        g.destroy();
    }

    // Wave-based color palettes for backgrounds
    getWavePalette(wave) {
        const palettes = [
            // Wave 0: Dark forest night
            { skyTop: [15, 30, 50], skyBot: [35, 70, 80], trunk: 0x1a2a1a, canopy: 0x1a4a2a, canopy2: 0x2a5a2a, fog: 0x4a6a5a, light: 0x88aa66 },
            // Wave 1: Dawn — purple/pink hues
            { skyTop: [40, 15, 55], skyBot: [80, 40, 50], trunk: 0x2a1a2a, canopy: 0x4a2a4a, canopy2: 0x5a3a5a, fog: 0x6a4a6a, light: 0xcc88aa },
            // Wave 2: Morning — warm golden
            { skyTop: [60, 40, 15], skyBot: [90, 75, 40], trunk: 0x3a2a1a, canopy: 0x4a6a1a, canopy2: 0x5a7a2a, fog: 0x8a7a4a, light: 0xddcc44 },
            // Wave 3: Day — bright green
            { skyTop: [30, 60, 90], skyBot: [50, 80, 60], trunk: 0x2a3a1a, canopy: 0x2a6a2a, canopy2: 0x3a8a3a, fog: 0x6a9a7a, light: 0xaaee66 },
            // Wave 4: Dusk — orange/red
            { skyTop: [70, 30, 15], skyBot: [50, 20, 30], trunk: 0x2a1a0a, canopy: 0x5a3a1a, canopy2: 0x6a4a2a, fog: 0x7a5a3a, light: 0xff8844 },
            // Wave 5: Blood moon — deep red
            { skyTop: [50, 10, 10], skyBot: [30, 15, 25], trunk: 0x1a0a0a, canopy: 0x3a1a1a, canopy2: 0x4a2a1a, fog: 0x5a2a2a, light: 0xff4444 },
        ];
        return palettes[wave % palettes.length];
    }

    generateForestBackground(wave) {
        const texKey = 'forest_bg';
        // Remove old texture if it exists (for wave changes)
        if (this.textures.exists(texKey)) {
            this.textures.remove(texKey);
        }

        const pal = this.getWavePalette(wave);
        const g = this.add.graphics();
        const w = 800, h = 600;
        // Use wave as seed offset for tree variation
        const seed = wave * 1.618;

        // Sky gradient
        for (let y = 0; y < h; y++) {
            const t = y / h;
            const r = Math.floor(pal.skyTop[0] + t * (pal.skyBot[0] - pal.skyTop[0]));
            const gr = Math.floor(pal.skyTop[1] + t * (pal.skyBot[1] - pal.skyTop[1]));
            const b = Math.floor(pal.skyTop[2] + t * (pal.skyBot[2] - pal.skyTop[2]));
            g.fillStyle(Phaser.Display.Color.GetColor(r, gr, b));
            g.fillRect(0, y, w, 1);
        }

        // Distant trees (back layer)
        for (let i = 0; i < 16; i++) {
            const x = i * 55 + Math.sin((i + seed) * 1.7) * 25;
            const treeH = 200 + Math.sin((i + seed) * 2.3) * 70;
            const treeW = 40 + Math.sin((i + seed) * 3.1) * 15;
            g.fillStyle(pal.trunk, 0.25);
            g.fillRect(x + treeW / 2 - 4, h - treeH, 8, treeH);
            g.fillStyle(pal.canopy, 0.2);
            g.fillCircle(x + treeW / 2, h - treeH - 10, treeW * 0.7);
            g.fillCircle(x + treeW / 2 - 15, h - treeH + 20, treeW * 0.5);
            g.fillCircle(x + treeW / 2 + 15, h - treeH + 15, treeW * 0.5);
        }

        // Mid-layer trees
        for (let i = 0; i < 10; i++) {
            const x = i * 85 + Math.cos((i + seed) * 2.1) * 35;
            const treeH = 280 + Math.sin((i + seed) * 1.5) * 80;
            const treeW = 50 + Math.cos((i + seed) * 2.7) * 20;
            g.fillStyle(pal.trunk, 0.3);
            g.fillRect(x + treeW / 2 - 5, h - treeH, 10, treeH);
            g.fillStyle(pal.canopy2, 0.25);
            g.fillCircle(x + treeW / 2, h - treeH - 20, treeW * 0.8);
            g.fillCircle(x + treeW / 2 - 20, h - treeH + 10, treeW * 0.6);
            g.fillCircle(x + treeW / 2 + 20, h - treeH + 5, treeW * 0.6);
            g.fillCircle(x + treeW / 2, h - treeH - 40, treeW * 0.5);
        }

        // Fog
        g.fillStyle(pal.fog, 0.12);
        g.fillEllipse(200 + seed * 20, 400, 300, 80);
        g.fillEllipse(600 - seed * 15, 350, 250, 60);
        g.fillEllipse(100 + seed * 10, 300, 200, 50);
        g.fillEllipse(700 - seed * 5, 450, 280, 70);

        // Light rays
        g.fillStyle(pal.light, 0.06);
        g.fillTriangle(300 + seed * 30, 0, 280 + seed * 25, 400, 350 + seed * 30, 400);
        g.fillTriangle(500 - seed * 20, 0, 470 - seed * 15, 350, 540 - seed * 20, 380);
        g.fillTriangle(150 + seed * 10, 0, 120 + seed * 8, 300, 180 + seed * 10, 320);

        // Wave number watermark (subtle)
        if (wave > 0) {
            g.fillStyle(pal.light, 0.04);
            // Moon/sun circle
            const celestialX = 650 + Math.sin(seed) * 80;
            const celestialY = 80 + Math.cos(seed) * 30;
            g.fillCircle(celestialX, celestialY, 30 + wave * 3);
        }

        g.generateTexture(texKey, w, h);
        g.destroy();
    }

    // Change background for a new wave
    changeBackground(wave) {
        this.generateForestBackground(wave);
        if (this.bgImage) {
            this.bgImage.setTexture('forest_bg');
        }
        // Flash effect for transition
        this.cameras.main.flash(500, 255, 255, 255, false, null, this);
    }

    create(data) {
        this.difficulty = data && data.difficulty ? data.difficulty : 'norm';
        this.playerName = (data && data.playerName) ? data.playerName : 'Raccoon';
        this.isGameOver = false;

        // === BLURRED FOREST BACKGROUND ===
        this.bgImage = this.add.image(400, 300, 'forest_bg').setDepth(0);

        // Tracking counters
        this.zombiesHealedCount = 0;

        // Block type selection (cycle with V key)
        this.blockTypes = ['wood', 'stone', 'iron'];
        this.selectedBlockIndex = 0;

        // Title (shows the name entered in the menu)
        this.add.text(10, 10, `Raccoon Rx: Blocky Cure (v${GAME_VERSION}) — 🦝 ${this.playerName}`, {
            fill: '#aaffaa', fontSize: '18px', fontFamily: 'monospace',
            shadow: { offsetX: 1, offsetY: 1, color: '#000', blur: 3, fill: true }
        }).setDepth(100);

        // Systems
        this.inventory = new Inventory();
        this.waveManager = new WaveManager(this);
        this.audioSys = new AudioSystem();
        this.dayNightCycle = new DayNightCycle(this);

        // UI Text
        this.uiText = this.add.text(10, 35, '', {
            fill: '#fff', fontSize: '14px', fontFamily: 'monospace',
            shadow: { offsetX: 1, offsetY: 1, color: '#000', blur: 2, fill: true }
        }).setDepth(100).setScrollFactor(0);

        this.healthText = this.add.text(10, 85, '', {
            fill: '#ff4444', fontSize: '18px', fontStyle: 'bold',
            shadow: { offsetX: 1, offsetY: 1, color: '#000', blur: 2, fill: true }
        }).setDepth(100).setScrollFactor(0);

        // Day/Night time display
        this.timeText = this.add.text(700, 10, '', {
            fill: '#ffeeaa', fontSize: '16px', fontStyle: 'bold', fontFamily: 'monospace',
            shadow: { offsetX: 1, offsetY: 1, color: '#000', blur: 3, fill: true }
        }).setDepth(100).setScrollFactor(0);

        // === GROUND with programmatic tiles ===
        this.ground = this.physics.add.staticGroup();
        for (let i = 0; i < 21; i++) {
            const tile = this.ground.create(i * 40, 584, 'tiles');
            tile.setDepth(5);
            tile.refreshBody();
        }

        // === PLAYER ===
        this.player = new Player(this, 100, 500);
        this.physics.add.collider(this.player, this.ground);

        // Groups
        this.zombies = this.physics.add.group({ classType: Zombie, runChildUpdate: true });
        this.humans = this.physics.add.group({ classType: Human, runChildUpdate: false });
        this.plants = this.add.group();
        this.blocks = this.physics.add.staticGroup({ classType: Block });
        this.monkeys = this.physics.add.group({ classType: FlyingMonkey, runChildUpdate: true });
        this.bananas = this.physics.add.group();

        // Initial plants
        this.spawnPlant(250, 560, 'tree');
        this.spawnPlant(400, 560, 'palm');
        this.spawnPlant(550, 560, 'chamomile');

        // Collisions
        this.physics.add.collider(this.zombies, this.ground);
        this.physics.add.collider(this.humans, this.ground);
        this.physics.add.collider(this.zombies, this.blocks, (zombie, block) => {
            // Damage block every 1 second on contact
            const now = this.time.now;
            if (!zombie.lastBlockHitTime || now - zombie.lastBlockHitTime > 1000) {
                zombie.lastBlockHitTime = now;
                zombie.isAttacking = true;
                if (block.takeDamage()) {
                    // Block destroyed — zombie resumes moving
                    zombie.isAttacking = false;
                }
            }
        });
        this.physics.add.collider(this.player, this.blocks);
        this.physics.add.collider(this.humans, this.blocks);

        // Syringes
        this.syringes = this.physics.add.group({ classType: Syringe, runChildUpdate: true });

        // Keys
        this.keyE = this.input.keyboard.addKey('E');
        this.keyC = this.input.keyboard.addKey('C');
        this.keyB = this.input.keyboard.addKey('B');
        this.keyV = this.input.keyboard.addKey('V'); // Cycle block type

        // Wave events. `off` first: scene event emitters survive a restart
        // ("Новая игра"), so re-registering in create() would stack handlers.
        this.events.off('wave-started');
        this.events.off('zombies-updated');
        this.events.off('wave-ended');
        this.events.off('time-changed');

        this.events.on('wave-started', (waveNum) => {
            // Change background on each new wave
            this.changeBackground(waveNum);
            this.updateUI();
        });
        this.events.on('zombies-updated', () => this.updateUI());
        this.events.on('wave-ended', (waveNum) => {
            // Victory: the final wave has been cleared
            if (waveNum >= FINAL_WAVE) {
                this.gameOver(true);
                return;
            }

            const text = this.add.text(400, 300, `Wave ${waveNum} Cleared!`, {
                fill: '#ff0', fontSize: '32px', fontStyle: 'bold',
                shadow: { offsetX: 2, offsetY: 2, color: '#000', blur: 4, fill: true }
            }).setOrigin(0.5).setDepth(100);
            this.time.delayedCall(3000, () => text.destroy());

            // Spawn 2 palms + 1 tree after wave cleared
            this.onWaveCleared(waveNum);
            this.updateUI();
        });

        // Day/Night phase change events
        this.events.on('time-changed', (phase) => {
            // Boost/reset zombie speeds based on time of day.
            // Uses baseSpeed so the dawn reset respects difficulty
            // (light-mode zombies must not inherit the norm wave buff).
            this.zombies.getChildren().forEach(zombie => {
                if (zombie.active && !zombie.isHealing && zombie.baseSpeed) {
                    if (phase === 'night') {
                        zombie.moveSpeed = zombie.baseSpeed * 1.3; // +30% at night
                    } else if (phase === 'dawn') {
                        zombie.moveSpeed = zombie.baseSpeed;
                    }
                }
            });
            this.updateUI();
        });

        // Start first wave
        this.time.delayedCall(3000, () => this.waveManager.startNextWave());

        // Shooting
        this.input.on('pointerdown', (pointer) => this.shootSyringe(pointer));

        // Overlaps
        this.physics.add.overlap(this.syringes, this.zombies, (syringe, zombie) => {
            // Already-healing zombies let syringes pass through — a second hit
            // must not waste ammo or decrement the wave counter twice
            if (zombie.isHealing) return;
            syringe.destroy();
            this.healZombie(zombie);
        });

        // Syringe heals flying monkey too
        this.physics.add.overlap(this.syringes, this.monkeys, (syringe, monkey) => {
            if (monkey.isHealing) return;
            syringe.destroy();
            monkey.heal();
            this.waveManager.onZombieHealed(); // Counts toward wave progress
            // Floating text
            const text = this.add.text(monkey.x, monkey.y - 40, '🐒💉 Healed!', {
                fill: '#66ff66', fontSize: '14px', fontStyle: 'bold',
                shadow: { offsetX: 1, offsetY: 1, color: '#000', blur: 2, fill: true }
            }).setOrigin(0.5).setDepth(100);
            this.tweens.add({ targets: text, y: text.y - 40, alpha: 0, duration: 1500, onComplete: () => text.destroy() });
        });

        // Banana hits player
        this.physics.add.overlap(this.player, this.bananas, (player, banana) => {
            if (player.isInvulnerable) return;
            banana.destroy();
            this.audioSys.playHurt();
            // Banana splash effect
            const splat = this.add.text(player.x, player.y - 30, '🍌💥', {
                fontSize: '20px'
            }).setOrigin(0.5).setDepth(100);
            this.tweens.add({ targets: splat, y: splat.y - 30, alpha: 0, duration: 800, onComplete: () => splat.destroy() });
            if (player.takeBananaDamage()) {
                this.gameOver(false);
            } else {
                this.updateUI();
            }
        });

        // Monkey touches player = damage
        this.physics.add.overlap(this.player, this.monkeys, (player, monkey) => {
            if (!monkey.isHealing && !player.isInvulnerable) {
                this.audioSys.playHurt();
                if (player.takeBananaDamage()) {
                    this.gameOver(false);
                } else {
                    this.updateUI();
                }
            }
        });

        this.physics.add.overlap(this.player, this.zombies, (player, zombie) => {
            if (!zombie.isHealing && !player.isInvulnerable) {
                this.audioSys.playHurt();
                if (player.takeDamage()) {
                    this.gameOver(false);
                } else {
                    this.updateUI();
                }
            }
        });

        // Update UI last
        this.updateUI();
        console.log('[GameScene] create() complete — all programmatic textures loaded');
    }

    spawnPlant(x, y, type) {
        const p = new Plant(this, x, y, type);
        this.plants.add(p);
        return p;
    }

    healZombie(zombie) {
        zombie.heal();
        this.waveManager.onZombieHealed();

        // Track healed zombies → spawn flower every 5
        this.zombiesHealedCount++;
        if (this.zombiesHealedCount % 5 === 0) {
            this.spawnRewardFlower();
        }

        // The scene owns the whole conversion (spawn Human, then remove the
        // zombie). Zombie.heal() must not self-destroy: two 2s timers racing
        // used to remove the zombie first, so the Human never spawned.
        this.time.delayedCall(2000, () => {
            if (this.isGameOver || !zombie.active) return;
            const h = new Human(this, zombie.x, zombie.y);
            this.humans.add(h);
            zombie.destroy();
        });
    }

    // Spawn a chamomile flower at a random free spot
    spawnRewardFlower() {
        const x = this.findFreeSpotX();
        this.spawnPlant(x, 560, 'chamomile');
        // Visual feedback
        const text = this.add.text(x, 520, '🌼 +1 Flower!', {
            fill: '#FFD700', fontSize: '14px', fontStyle: 'bold',
            shadow: { offsetX: 1, offsetY: 1, color: '#000', blur: 2, fill: true }
        }).setOrigin(0.5).setDepth(100);
        this.time.delayedCall(2000, () => text.destroy());
    }

    // Spawn 2 palms + 1 tree after wave cleared + berry every 2 waves
    onWaveCleared(waveNum) {
        const types = ['palm', 'palm', 'tree'];

        // Every 2 waves (or every wave on light mode): spawn a berry
        const spawnBerry = waveNum > 0 && (this.difficulty === 'light' || waveNum % 2 === 0);
        if (spawnBerry) {
            types.push('berry');
        }

        types.forEach((type, i) => {
            this.time.delayedCall(500 + i * 600, () => {
                const x = this.findFreeSpotX();
                const plant = this.spawnPlant(x, 560, type);

                // Berry pickup: walk over it to collect
                if (type === 'berry' && plant) {
                    // Use a small invisible body for overlap detection
                    this.physics.add.existing(plant, true);
                    this.physics.add.overlap(this.player, plant, () => {
                        if (!plant.active) return;
                        // Heal player by 1 heart (capped at max)
                        if (this.player.health < this.player.maxHealth) {
                            this.player.health++;
                        }
                        // Visual feedback
                        const pickupText = this.add.text(plant.x, plant.y - 40, '🫐 +1 ❤️', {
                            fill: '#ff4466', fontSize: '18px', fontStyle: 'bold',
                            shadow: { offsetX: 1, offsetY: 1, color: '#000', blur: 2, fill: true }
                        }).setOrigin(0.5).setDepth(100);
                        this.tweens.add({
                            targets: pickupText,
                            y: pickupText.y - 50,
                            alpha: 0,
                            duration: 1500,
                            onComplete: () => pickupText.destroy()
                        });
                        plant.destroy();
                        this.updateUI();
                    });

                    // Berry rots after 6 seconds
                    this.time.delayedCall(6000, () => {
                        if (!plant.active) return; // Already picked up
                        // Rot animation: tint brown, shrink, fade
                        if (plant.sprite) plant.sprite.setTint(0x664422);
                        const rotText = this.add.text(plant.x, plant.y - 30, '🍂 rotten!', {
                            fill: '#886633', fontSize: '12px', fontStyle: 'bold',
                            shadow: { offsetX: 1, offsetY: 1, color: '#000', blur: 2, fill: true }
                        }).setOrigin(0.5).setDepth(100);
                        this.tweens.add({
                            targets: rotText,
                            y: rotText.y - 30,
                            alpha: 0,
                            duration: 1200,
                            onComplete: () => rotText.destroy()
                        });
                        this.tweens.add({
                            targets: plant,
                            alpha: 0,
                            scaleX: 0.5,
                            scaleY: 0.3,
                            duration: 800,
                            onComplete: () => plant.destroy()
                        });
                    });
                }

                // Rising animation text
                const emojis = { palm: '🌴', tree: '🌳', berry: '🫐' };
                const emoji = emojis[type] || '🌱';
                const text = this.add.text(x, 520, `${emoji} +1 ${type}`, {
                    fill: type === 'berry' ? '#ff6688' : '#aaffaa', fontSize: '14px',
                    shadow: { offsetX: 1, offsetY: 1, color: '#000', blur: 2, fill: true }
                }).setOrigin(0.5).setDepth(100);
                this.tweens.add({
                    targets: text,
                    y: text.y - 40,
                    alpha: 0,
                    duration: 2000,
                    onComplete: () => text.destroy()
                });
            });
        });
    }

    // Find a random X position that doesn't overlap with existing plants
    findFreeSpotX() {
        const minX = 60, maxX = 740;
        const existing = this.plants.getChildren().map(p => p.x);
        let bestX = Phaser.Math.Between(minX, maxX);
        let bestDist = 0;

        // Try 20 random positions, pick the one farthest from existing plants
        for (let attempt = 0; attempt < 20; attempt++) {
            const candidateX = Phaser.Math.Between(minX, maxX);
            let minDist = Infinity;
            for (const ex of existing) {
                const d = Math.abs(candidateX - ex);
                if (d < minDist) minDist = d;
            }
            if (minDist > bestDist) {
                bestDist = minDist;
                bestX = candidateX;
            }
        }
        return bestX;
    }

    updateUI() {
        if (!this.player) return;

        const selTier = this.blockTypes[this.selectedBlockIndex];
        const tierCfg = BLOCK_TIERS[selTier];

        let waveInfo = this.waveManager.isWaveActive
            ? `⚔️ Wave ${this.waveManager.currentWave} — Zombies: ${this.waveManager.zombiesRemaining}`
            : `🕐 Wave ${this.waveManager.currentWave} Cleared. Next forming...`;

        this.uiText.setText(
            `${waveInfo}\n` +
            `🪵 Wood: ${this.inventory.resources.wood}  |  💉 Syringes: ${this.inventory.items.syringes}\n` +
            `[E] Chop | [C] Craft | [B] Build ${tierCfg.label}${tierCfg.name}(${tierCfg.cost}🪵,${tierCfg.health}HP) | [V] Switch`
        );

        // Render hearts with half-heart support
        let hearts = '';
        const fullHearts = Math.floor(this.player.health);
        const hasHalf = (this.player.health % 1) >= 0.5;
        for (let i = 0; i < fullHearts; i++) hearts += '❤️';
        if (hasHalf) hearts += '💔';
        const shown = fullHearts + (hasHalf ? 1 : 0);
        for (let i = shown; i < this.player.maxHealth; i++) hearts += '🖤';
        this.healthText.setText(`${hearts}`);

        // Day/Night time display
        if (this.dayNightCycle) {
            const emoji = this.dayNightCycle.getPhaseEmoji();
            const time = this.dayNightCycle.getTimeString();
            const phase = this.dayNightCycle.currentPhase;
            this.timeText.setText(`${emoji} ${time} (${phase})`);
        }
    }

    gameOver(won) {
        if (this.isGameOver) return; // e.g. banana + zombie hit in the same frame
        this.isGameOver = true;

        // Do NOT scene.pause() here: a paused scene stops processing input,
        // so the restart button would be dead. Freeze the world instead.
        this.physics.pause();
        this.time.removeAllEvents();   // pending spawns, wave timers, popups
        this.tweens.killAll();
        this.player.setAlpha(1).setAngle(0);

        const msg = won ? "🎉 YOU SURVIVED!" : "💀 GAME OVER";
        const color = won ? "#00ff00" : "#ff0000";
        this.add.text(400, 300, msg, {
            fill: color, fontSize: '48px', fontStyle: 'bold',
            shadow: { offsetX: 3, offsetY: 3, color: '#000', blur: 6, fill: true }
        }).setOrigin(0.5).setDepth(200);

        const btn = this.add.text(400, 380, '🔄 Новая игра', {
            fill: '#ffffff', fontSize: '28px', fontStyle: 'bold',
            backgroundColor: '#333333',
            padding: { x: 20, y: 10 },
            shadow: { offsetX: 2, offsetY: 2, color: '#000', blur: 4, fill: true }
        }).setOrigin(0.5).setDepth(200).setInteractive({ useHandCursor: true });

        btn.on('pointerover', () => btn.setStyle({ fill: '#ffff00' }));
        btn.on('pointerout', () => btn.setStyle({ fill: '#ffffff' }));
        btn.on('pointerdown', () => {
            this.scene.stop();
            this.scene.start('MenuScene');
        });
    }

    shootSyringe(pointer) {
        if (this.isGameOver) return;
        if (this.inventory.removeItem('syringes', 1)) {
            this.audioSys.playShoot();
            this.updateUI();
            const angle = Phaser.Math.Angle.Between(this.player.x, this.player.y, pointer.x, pointer.y);
            const syringe = new Syringe(this, this.player.x, this.player.y);
            this.syringes.add(syringe);
            syringe.fire(this.player.x, this.player.y, angle);
        } else {
            this.cameras.main.shake(100, 0.01);
        }
    }

    update(time, delta) {
        if (this.isGameOver || !this.player || !this.player.active) return;

        this.player.update();

        // Update day/night cycle
        if (this.dayNightCycle) {
            this.dayNightCycle.update(delta);
        }

        this.humans.getChildren().forEach(human => {
            if (human.active) human.followPlayer(this.player);
        });

        // Chop
        if (Phaser.Input.Keyboard.JustDown(this.keyE)) {
            let chopped = false;
            this.plants.getChildren().forEach(plant => {
                if (!chopped && plant.active && plant.isNearPlayer(this.player)) {
                    this.audioSys.playChop();
                    const yieldAmt = plant.hit();
                    if (yieldAmt > 0) {
                        this.inventory.addResource('wood', yieldAmt);
                        this.updateUI();
                    }
                    chopped = true;
                }
            });
        }

        // Craft
        if (Phaser.Input.Keyboard.JustDown(this.keyC)) {
            if (this.inventory.craftSyringe()) {
                this.updateUI();
                const text = this.add.text(this.player.x, this.player.y - 50, '+1 💉', { fill: '#0f0', fontSize: '16px' }).setDepth(100);
                this.time.delayedCall(1000, () => text.destroy());
            } else {
                const text = this.add.text(this.player.x, this.player.y - 50, 'Need 🪵', { fill: '#f00', fontSize: '14px' }).setDepth(100);
                this.time.delayedCall(1000, () => text.destroy());
            }
        }

        // Cycle block type with V
        if (Phaser.Input.Keyboard.JustDown(this.keyV)) {
            this.selectedBlockIndex = (this.selectedBlockIndex + 1) % this.blockTypes.length;
            const selTier = this.blockTypes[this.selectedBlockIndex];
            const cfg = BLOCK_TIERS[selTier];
            const text = this.add.text(this.player.x, this.player.y - 60,
                `${cfg.label} ${cfg.name} Block (${cfg.cost}🪵, ${cfg.health}HP)`, {
                fill: '#aaf', fontSize: '13px', fontStyle: 'bold',
                shadow: { offsetX: 1, offsetY: 1, color: '#000', blur: 2, fill: true }
            }).setOrigin(0.5).setDepth(100);
            this.tweens.add({ targets: text, y: text.y - 30, alpha: 0, duration: 1500, onComplete: () => text.destroy() });
            this.updateUI();
        }

        // Build Block (selected tier)
        if (Phaser.Input.Keyboard.JustDown(this.keyB)) {
            const selTier = this.blockTypes[this.selectedBlockIndex];
            const cfg = BLOCK_TIERS[selTier];
            if (this.inventory.removeResource('wood', cfg.cost)) {
                this.updateUI();
                const offset = this.player.flipX ? -60 : 60;
                const block = new Block(this, this.player.x + offset, this.player.y, selTier);
                this.blocks.add(block);
            } else {
                const text = this.add.text(this.player.x, this.player.y - 50,
                    `Need ${cfg.cost} 🪵`, { fill: '#f00', fontSize: '14px' }).setDepth(100);
                this.time.delayedCall(1000, () => text.destroy());
            }
        }
    }
}
