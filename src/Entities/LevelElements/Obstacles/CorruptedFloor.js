import Trap from '../Trap.js';

const DAMAGE_PER_SECOND = 1;

/**
 * Damages the player while they remain on the affected floor.
 * @extends Trap
 */
export default class CorruptedFloor extends Trap {
    /**
     * @param {Phaser.Scene} scene
     * @param {number} x
     * @param {number} y
     * @param {number} width
     * @param {number} height
     */
    constructor(scene, x, y, width, height) {
        super(scene, x, y, width, height);
        this.damagePerSecond = DAMAGE_PER_SECOND;
    }

    onOverlap(e) {
        if (!this.touched) {
            super.onOverlap();
            this.scene.time.delayedCall(1000, () => { e.takeDamage(this.damagePerSecond); this.touched = false; });
        }
    }

    preupdate(t, dt) {
        super.preupdate(t, dt);
    }
}
