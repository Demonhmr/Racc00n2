import Phaser from 'phaser';
import { GAME_VERSION } from '../constants';

export class MenuScene extends Phaser.Scene {
    constructor() {
        super('MenuScene');
    }

    create() {
        const W = 800, H = 600;

        // Dark background
        const bg = this.add.graphics();
        bg.fillStyle(0x1a2a1a, 1);
        bg.fillRect(0, 0, W, H);

        // Decorative gradient overlay
        for (let y = 0; y < H; y++) {
            const alpha = 0.03 * Math.sin(y * 0.02);
            bg.fillStyle(0x4a8a4a, Math.abs(alpha));
            bg.fillRect(0, y, W, 1);
        }

        // Title
        this.add.text(W / 2, 50, '🦝 Raccoon Rx: Blocky Cure', {
            fill: '#aaffaa', fontSize: '36px', fontStyle: 'bold', fontFamily: 'monospace',
            shadow: { offsetX: 3, offsetY: 3, color: '#000', blur: 8, fill: true }
        }).setOrigin(0.5);

        // === Controls Panel ===
        const panelX = W / 2;
        const panelY = 170;

        // Panel background
        const panel = this.add.graphics();
        panel.fillStyle(0x000000, 0.5);
        panel.fillRoundedRect(panelX - 280, panelY - 30, 560, 220, 12);
        panel.lineStyle(2, 0x66aa66, 0.6);
        panel.strokeRoundedRect(panelX - 280, panelY - 30, 560, 220, 12);

        this.add.text(panelX, panelY - 10, '📋 Управление', {
            fill: '#ffdd44', fontSize: '22px', fontStyle: 'bold', fontFamily: 'monospace',
            shadow: { offsetX: 1, offsetY: 1, color: '#000', blur: 4, fill: true }
        }).setOrigin(0.5);

        const controls = [
            ['⬅️➡️ / A, D', 'Движение влево-вправо'],
            ['⬆️ / W', 'Прыжок'],
            ['🖱️ Клик мыши', 'Выстрел шприцом'],
            ['E', 'Рубить дерево'],
            ['C', 'Скрафтить шприц'],
            ['B', 'Построить блок'],
            ['V', 'Сменить тип блока'],
        ];

        controls.forEach(([key, desc], i) => {
            const y = panelY + 20 + i * 25;
            this.add.text(panelX - 250, y, key, {
                fill: '#88ddff', fontSize: '15px', fontStyle: 'bold', fontFamily: 'monospace',
                shadow: { offsetX: 1, offsetY: 1, color: '#000', blur: 2, fill: true }
            });
            this.add.text(panelX - 50, y, desc, {
                fill: '#cccccc', fontSize: '15px', fontFamily: 'monospace',
                shadow: { offsetX: 1, offsetY: 1, color: '#000', blur: 2, fill: true }
            });
        });

        // === Difficulty Selection ===
        let selectedDifficulty = 'norm';
        const diffY = 400;
        this.add.text(panelX, diffY - 20, 'Уровень сложности:', {
            fill: '#ffffff', fontSize: '16px', fontFamily: 'monospace',
            shadow: { offsetX: 1, offsetY: 1, color: '#000', blur: 3, fill: true }
        }).setOrigin(0.5);

        const createDiffBtn = (x, text, diffValue) => {
            const btn = this.add.text(x, diffY + 10, text, {
                fill: '#ffffff', fontSize: '18px', fontStyle: 'bold', fontFamily: 'monospace',
                backgroundColor: '#334433',
                padding: { x: 15, y: 8 },
            }).setOrigin(0.5).setInteractive({ useHandCursor: true });

            return btn;
        };

        const btnLight = createDiffBtn(panelX - 70, '👶 Light', 'light');
        const btnNorm = createDiffBtn(panelX + 70, '🎮 Norm', 'norm');

        const updateDiffBtns = () => {
            btnLight.setStyle({ backgroundColor: selectedDifficulty === 'light' ? '#3a8a3a' : '#334433', fill: selectedDifficulty === 'light' ? '#ffff00' : '#ffffff' });
            btnNorm.setStyle({ backgroundColor: selectedDifficulty === 'norm' ? '#3a8a3a' : '#334433', fill: selectedDifficulty === 'norm' ? '#ffff00' : '#ffffff' });
        };
        updateDiffBtns();

        btnLight.on('pointerdown', () => { selectedDifficulty = 'light'; updateDiffBtns(); });
        btnNorm.on('pointerdown', () => { selectedDifficulty = 'norm'; updateDiffBtns(); });

        // === Name Input (DOM element) ===
        const inputY = 470;
        this.add.text(panelX, inputY - 30, '✏️ Введите имя:', {
            fill: '#ffffff', fontSize: '18px', fontFamily: 'monospace',
            shadow: { offsetX: 1, offsetY: 1, color: '#000', blur: 3, fill: true }
        }).setOrigin(0.5);

        // Use a DOM element for text input
        const inputElement = this.add.dom(panelX, inputY, 'input', [
            'width: 250px',
            'height: 36px',
            'font-size: 18px',
            'font-family: monospace',
            'text-align: center',
            'border: 2px solid #66aa66',
            'border-radius: 8px',
            'background: #1a2a1a',
            'color: #aaffaa',
            'outline: none',
            'padding: 0 10px',
        ].join(';'));
        inputElement.node.placeholder = 'Raccoon';
        inputElement.node.maxLength = 16;

        // === Start Button ===
        const btnY = 540;
        const startBtn = this.add.text(panelX, btnY, '🎮 Начать игру', {
            fill: '#ffffff', fontSize: '30px', fontStyle: 'bold',
            backgroundColor: '#2a6a2a',
            padding: { x: 30, y: 12 },
            shadow: { offsetX: 2, offsetY: 2, color: '#000', blur: 6, fill: true }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        // Hover effects
        startBtn.on('pointerover', () => {
            startBtn.setStyle({ fill: '#ffff00', backgroundColor: '#3a8a3a' });
            this.tweens.add({ targets: startBtn, scaleX: 1.05, scaleY: 1.05, duration: 100 });
        });
        startBtn.on('pointerout', () => {
            startBtn.setStyle({ fill: '#ffffff', backgroundColor: '#2a6a2a' });
            this.tweens.add({ targets: startBtn, scaleX: 1, scaleY: 1, duration: 100 });
        });
        startBtn.on('pointerdown', () => {
            const playerName = inputElement.node.value.trim() || 'Raccoon';
            this.scene.start('GameScene', { playerName, difficulty: selectedDifficulty });
        });

        // Pulsing animation on the button
        this.tweens.add({
            targets: startBtn,
            alpha: { from: 0.85, to: 1 },
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Footer
        this.add.text(panelX, H - 20, `v${GAME_VERSION} — Вылечи зомби! 💉🧟`, {
            fill: '#557755', fontSize: '13px', fontFamily: 'monospace'
        }).setOrigin(0.5);
    }
}
