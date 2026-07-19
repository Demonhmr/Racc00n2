import Phaser from 'phaser';
import { Zombie } from '../entities/Zombie';
import { FlyingMonkey } from '../entities/FlyingMonkey';

export class WaveManager {
    constructor(scene) {
        this.scene = scene;
        this.currentWave = 0;
        this.zombiesRemaining = 0;
        this.zombiesToSpawn = 0;
        this.monkeysToSpawn = 0;
        this.spawnTimer = null;
        this.isWaveActive = false;

        // Spawning bounds (inside right edge)
        this.spawnX = 750;
        this.spawnY = 450;
    }

    startNextWave() {
        this.currentWave++;
        let zombieCount = 2 + (this.currentWave * 2); // 4, 6, 8...

        if (this.scene.difficulty === 'light') {
            zombieCount = Math.floor(zombieCount * 0.8);
        }

        // Night mode: +50% zombies
        const isNight = this.scene.dayNightCycle && this.scene.dayNightCycle.isNight();
        if (isNight) {
            zombieCount = Math.ceil(zombieCount * 1.5);
        }

        // Flying monkeys appear from wave 2+ (except on Light mode)
        this.monkeysToSpawn = 0;
        if (this.currentWave >= 2 && this.scene.difficulty !== 'light') {
            this.monkeysToSpawn = Math.min(this.currentWave - 1, 4); // 1,2,3,4 max
        } else if (this.scene.difficulty === 'light') {
            this.monkeysToSpawn = 0;
        }

        this.zombiesToSpawn = zombieCount;
        // Total enemies = zombies + monkeys
        this.zombiesRemaining = this.zombiesToSpawn + this.monkeysToSpawn;
        this.isWaveActive = true;

        // Notify UI
        this.scene.events.emit('wave-started', this.currentWave);

        // Calculate spawn delay with rebalancing
        let baseDelay = Math.max(1000, 3000 - (this.currentWave * 200));
        if (this.currentWave <= 3) {
            // Waves 1-3: 50% slower
            baseDelay *= 1.5;
        } else {
            // Every 3 waves after wave 3: 10% faster
            const periods = Math.floor((this.currentWave - 1) / 3);
            baseDelay *= Math.pow(0.9, periods);
        }

        // Night mode: 20% faster spawns
        if (isNight) {
            baseDelay *= 0.8;
        }

        baseDelay = Math.max(600, baseDelay); // Absolute minimum

        // Schedule zombie spawns
        if (this.spawnTimer) this.spawnTimer.remove();

        this.spawnTimer = this.scene.time.addEvent({
            delay: baseDelay,
            callback: this.spawnZombie,
            callbackScope: this,
            repeat: this.zombiesToSpawn - 1
        });

        // Schedule monkey spawns (staggered)
        for (let i = 0; i < this.monkeysToSpawn; i++) {
            this.scene.time.delayedCall(2000 + i * 3000, () => {
                this.spawnMonkey();
            });
        }
    }

    spawnZombie() {
        // Only spawn if scene still doing okay
        if (!this.scene || !this.scene.zombies) return;

        const zombie = new Zombie(this.scene, this.spawnX, this.spawnY);
        // Buff zombies in later waves (only on norm).
        // baseSpeed is remembered so the dawn reset keeps the difficulty.
        zombie.baseSpeed = 50;
        if (this.scene.difficulty !== 'light') {
            zombie.baseSpeed += (this.currentWave * 5);
        }

        // Night mode: +30% speed for newly spawned zombies
        const isNight = this.scene.dayNightCycle && this.scene.dayNightCycle.isNight();
        zombie.moveSpeed = isNight ? zombie.baseSpeed * 1.3 : zombie.baseSpeed;

        this.scene.zombies.add(zombie);
    }

    spawnMonkey() {
        if (!this.scene || !this.scene.monkeys) return;

        // Spawn at right edge, lower height so player can reach
        const spawnY = Phaser.Math.Between(300, 450);
        const monkey = new FlyingMonkey(this.scene, this.spawnX, spawnY);
        monkey.moveSpeed = 35 + (this.currentWave * 3);
        this.scene.monkeys.add(monkey);
    }

    onZombieHealed() {
        if (!this.isWaveActive) return;

        this.zombiesRemaining--;
        this.scene.events.emit('zombies-updated', this.zombiesRemaining);

        if (this.zombiesRemaining <= 0) {
            this.endWave();
        }
    }

    endWave() {
        this.isWaveActive = false;
        this.scene.events.emit('wave-ended', this.currentWave);

        // Victory on the final wave sets isGameOver — don't schedule more waves
        if (this.scene.isGameOver) return;

        // Start next wave after delay
        this.scene.time.delayedCall(10000, () => {
            if (!this.scene.isGameOver) this.startNextWave();
        });
    }
}
