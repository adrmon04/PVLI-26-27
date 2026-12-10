import Trap from '../Trap.js';

const MILLISECONDS_PER_SECOND = 1000;
const DAMAGE_PER_SECOND = 1;
const DAMAGE_DELAY_MS = MILLISECONDS_PER_SECOND;
const CONTACT_GAP_MS = 100;
const IMPACT_SOUND_VOLUME = 0.25;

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
        if (e !== this.scene.player) return;

        if (!this.touched) {
            super.onOverlap();
            this.lastOverlapTime = this.scene.time.now;
            this.scene.time.delayedCall(DAMAGE_DELAY_MS, () => {
                if (this.scene.time.now - this.lastOverlapTime <= CONTACT_GAP_MS) {
                    e.takeDamage(this.damagePerSecond);
                    this.scene.sound.play(
                        `projectileImpact${Phaser.Math.Between(1, 8)}`,
                        { volume: IMPACT_SOUND_VOLUME }
                    );
                }
                this.touched = false;
            });
        }
        this.lastOverlapTime = this.scene.time.now;
    }

    preupdate(t, dt) {
        super.preupdate(t, dt);
    }
}
