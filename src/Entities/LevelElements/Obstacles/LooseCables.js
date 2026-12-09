import Trap from '../Trap.js';

const DAMAGE_PER_SECOND = 1;
const DAMAGE_INTERVAL = 1000;
const CONTACT_GAP = 100;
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
        this.lastOverlapTime = -Infinity;
        this.lastDamageTime = 0;
    }

    onOverlap(e) {
        if (e !== this.scene.player) return;

        const now = this.scene.time.now;
        const isNewContact = now - this.lastOverlapTime > CONTACT_GAP;

        if (isNewContact) {
            this.lastDamageTime = now;
            this.scene.sound.play(`spambotShot${Phaser.Math.Between(3, 4)}`, { volume: 0.2 });
            this.scene.cameras.main.shake(SHAKE_DURATION, SHAKE_INTENSITY);
            this.scene.Glitch({
                duration: 400,
                interval: 45,
                bandCount: 4,
                overlayAlpha: 0.05,
                bandAlpha: 0.35,
                depth: 900
            });
        }

        if (now - this.lastDamageTime >= DAMAGE_INTERVAL) {
            e.takeDamage(this.damagePerSecond);
            this.scene.sound.play(`usbFireZap${Phaser.Math.Between(1, 2)}`, { volume: 0.3 });
            this.lastDamageTime = now;
        }

        this.lastOverlapTime = now;
    }
}
