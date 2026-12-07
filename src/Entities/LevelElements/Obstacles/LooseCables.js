import Trap from '../Trap.js';

const DAMAGE_PER_SECOND = 1;
const SHAKE_DURATION = 25; // Duración del efecto de sacudida en milisegundos
const SHAKE_INTENSITY = 0.025; // Intensidad del efecto de sacudida

/**
 * Cables sueltos: se puede pasar por encima, pero dañan al jugador
 * Mientras permanece sobre ellos.
 * @extends Trap
 */
export default class LooseCables extends Trap {
    /**
     * @param {Phaser.Scene} scene
     * @param {number} x
     * @param {number} y
     * @param {number} width
     * @param {number} height
     */
    constructor(scene, x, y, width, height) {
        super(scene, x, y, width, height);
        this.blocksMovement = false;
        this.damagePerSecond = DAMAGE_PER_SECOND;
    }

    onOverlap(e) {
        if (!this.touched) {
            super.onOverlap();
            // La cámara solo tiembla si quien pisa los cables es el jugador
            if (e === e.scene.player) {
                e.scene.cameras.main.shake(SHAKE_DURATION, SHAKE_INTENSITY);
                e.scene.Glitch({
                    duration: 400,
                    interval: 45,
                    bandCount: 4,
                    overlayAlpha: 0.05,
                    bandAlpha: 0.35,
                    depth: 900
                });
            }
            this.touched = true;
            this.scene.time.delayedCall(1000, () => {
                this.touched = false;
            });
        }
    }
}
