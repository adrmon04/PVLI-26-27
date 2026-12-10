import Trap from '../Trap.js';

const MILLISECONDS_PER_SECOND = 1000;
const SLOW_PERCENTAGE = 40;
// La ralentización se renueva cada frame que se está dentro y dura un poco más al salir
const SLOW_REFRESH_MS = 200;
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

        // El sonido solo suena al entrar (y como mucho una vez por segundo)
        if (!this.touched) {
            super.onOverlap();
            this.scene.sound.play(
                `spambotShot${Phaser.Math.Between(3, 4)}`,
                { volume: SPAMBOT_SOUND_VOLUME }
            );
            this.scene.time.delayedCall(REENTRY_DELAY_MS, () => {
                this.touched = false;
            });
        }

        // Mientras está dentro sigue ralentizado; Entity le devuelve la velocidad al acabar
        e.speedModifier = this.slowPercentage / 100;
        e.slowUntil = this.scene.time.now + SLOW_REFRESH_MS;
    }
}
