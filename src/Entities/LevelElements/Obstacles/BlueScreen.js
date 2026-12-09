import Trap from '../Trap.js';

const IMMOBILIZATION_DURATION = 1;

/**
 * Briefly immobilizes the player when triggered.
 * @extends Trap
 */
export default class BlueScreen extends Trap {
    /**
     * @param {Phaser.Scene} scene
     * @param {number} x
     * @param {number} y
     * @param {number} width
     * @param {number} height
     */
    constructor(scene, x, y, width, height) {
        super(scene, x, y, width, height);
        this.immobilizationDuration = IMMOBILIZATION_DURATION;
        this.isOn = false;
    }

    onOverlap(e) {
        if (!this.isOn || e !== this.scene.player) {
            return;
        }

        if (!this.touched) {
            super.onOverlap();
            this.scene.sound.play('uiError', { volume: 0.4 });
            e.blockMovement();
            this.scene.time.delayedCall(this.immobilizationDuration * 1000, () => {
                e.unblockMovement();
                this.scene.time.delayedCall(1000, () => {
                    this.touched = false;
                });
            });
        }
    }
}
