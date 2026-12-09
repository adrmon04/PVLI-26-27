import Trap from '../Trap.js';

const SLOW_PERCENTAGE = 40;
const SLOW_DURATION = 1;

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
            this.scene.sound.play(`spambotShot${Phaser.Math.Between(3, 4)}`, { volume: 0.2 });
            e.speedModifier = this.slowPercentage / 100;
            this.scene.time.delayedCall(SLOW_DURATION * 1000, () => {
                e.speedModifier = 1;
                this.scene.time.delayedCall(1000, () => {
                    this.touched = false;
                });
            });
        }
    }

    preupdate(t, dt) {
        super.preupdate(t, dt);
    }
}
