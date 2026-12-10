import Trap from '../Trap.js';

const MILLISECONDS_PER_SECOND = 1000;
const SLOW_PERCENTAGE = 40;
const SLOW_DURATION_SECONDS = 1;
const REENTRY_DELAY_MS = MILLISECONDS_PER_SECOND;
const SPAMBOT_SOUND_VOLUME = 0.2;

/**
 * Slows the player while they remain inside the affected area.
 * @extends Trap
 */
export default class LagZone extends Trap {
    /**
     * @param {Phaser.Scene} scene
     * @param {number} x
     * @param {number} y
     * @param {number} width
     * @param {number} height
     */
    constructor(scene, x, y, width, height) {
        super(scene, x, y, width, height);
        this.slowPercentage = SLOW_PERCENTAGE;
    }

    onOverlap(e) {
        if (e !== this.scene.player) return;

        if (!this.touched) {
            super.onOverlap();
            this.scene.sound.play(
                `spambotShot${Phaser.Math.Between(3, 4)}`,
                { volume: SPAMBOT_SOUND_VOLUME }
            );
            e.speedModifier = this.slowPercentage / 100;
            this.scene.time.delayedCall(SLOW_DURATION_SECONDS * MILLISECONDS_PER_SECOND, () => {
                e.speedModifier = 1;
                this.scene.time.delayedCall(REENTRY_DELAY_MS, () => {
                    this.touched = false;
                });
            });
        }
    }

    preupdate(t, dt) {
        super.preupdate(t, dt);
    }
}
