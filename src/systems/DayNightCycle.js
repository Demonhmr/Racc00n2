/**
 * Day/Night Cycle System
 * Full cycle = 120 seconds (30s per phase)
 * Phases: dawn → day → dusk → night
 */
export class DayNightCycle {
    constructor(scene) {
        this.scene = scene;
        this.cycleDuration = 120000; // 120 seconds full cycle
        this.phaseDuration = 30000;  // 30 seconds per phase
        this.elapsed = 30000; // Start of the 'day' phase (phases: 0 dawn, 0.25 day, 0.5 dusk, 0.75 night)
        this.currentPhase = 'day';
        this.previousPhase = 'day';

        // Phase definitions
        this.phases = [
            { name: 'dawn', emoji: '🌅', start: 0 },
            { name: 'day', emoji: '☀️', start: 0.25 },
            { name: 'dusk', emoji: '🌆', start: 0.5 },
            { name: 'night', emoji: '🌙', start: 0.75 },
        ];

        // Darkness overlay
        this.overlay = scene.add.rectangle(400, 300, 800, 600, 0x000000, 0)
            .setDepth(50)
            .setScrollFactor(0);

        // Player light glow (circle around player, visible at night)
        this.lightGlow = scene.add.circle(0, 0, 90, 0xFFDD88, 0)
            .setDepth(49)
            .setBlendMode(Phaser.BlendModes.ADD);
    }

    update(delta) {
        this.elapsed += delta;
        if (this.elapsed >= this.cycleDuration) {
            this.elapsed -= this.cycleDuration;
        }

        const progress = this.elapsed / this.cycleDuration; // 0..1
        this.previousPhase = this.currentPhase;

        // Determine current phase
        if (progress < 0.25) {
            this.currentPhase = 'dawn';
        } else if (progress < 0.5) {
            this.currentPhase = 'day';
        } else if (progress < 0.5 + 0.25) {
            this.currentPhase = 'dusk';
        } else {
            this.currentPhase = 'night';
        }

        // Emit event on phase change
        if (this.currentPhase !== this.previousPhase) {
            this.scene.events.emit('time-changed', this.currentPhase);
        }

        // Update darkness overlay
        let targetAlpha = 0;
        switch (this.currentPhase) {
            case 'dawn':
                // Fading from dark to light
                const dawnProgress = progress / 0.25;
                targetAlpha = 0.5 * (1 - dawnProgress);
                break;
            case 'day':
                targetAlpha = 0;
                break;
            case 'dusk':
                // Fading from light to dark
                const duskProgress = (progress - 0.5) / 0.25;
                targetAlpha = 0.5 * duskProgress;
                break;
            case 'night':
                targetAlpha = 0.5;
                break;
        }
        this.overlay.setAlpha(targetAlpha);

        // Update player light
        const player = this.scene.player;
        if (player && player.active) {
            this.lightGlow.setPosition(player.x, player.y);
            // Light visible proportional to darkness
            this.lightGlow.setAlpha(targetAlpha > 0.1 ? targetAlpha * 0.6 : 0);
        }
    }

    isNight() {
        return this.currentPhase === 'night';
    }

    isDark() {
        return this.currentPhase === 'night' || this.currentPhase === 'dusk';
    }

    getPhaseEmoji() {
        const phase = this.phases.find(p => p.name === this.currentPhase);
        return phase ? phase.emoji : '☀️';
    }

    getTimeString() {
        // Map cycle progress to 24-hour clock
        const progress = this.elapsed / this.cycleDuration;
        const hours = Math.floor(progress * 24);
        const minutes = Math.floor((progress * 24 - hours) * 60);
        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    }
}
