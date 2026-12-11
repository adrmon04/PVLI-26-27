import Trap from '../Trap.js';

const MILLISECONDS_PER_SECOND = 1000;
const IMMOBILIZATION_DURATION_SECONDS = 1;
const REENTRY_DELAY_MS = MILLISECONDS_PER_SECOND;
const ERROR_SOUND_VOLUME = 0.4;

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
        this.immobilizationDuration = IMMOBILIZATION_DURATION_SECONDS;
        this.isOn = false;
    }

    onOverlap(e) {
        if (!this.isOn || e !== this.scene.player) {
            return;
        }

        if (!this.touched) {
            super.onOverlap();
            this.scene.sound.play('uiError', { volume: ERROR_SOUND_VOLUME });
            e.blockMovement();
            this.scene.time.delayedCall(
                this.immobilizationDuration * MILLISECONDS_PER_SECOND,
                () => {
                    e.unblockMovement();
                    this.scene.time.delayedCall(REENTRY_DELAY_MS, () => {
                        this.touched = false;
                    });
                }
            );
        }
    }
}
