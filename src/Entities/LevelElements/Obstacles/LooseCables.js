import Trap from '../Trap.js';

const MILLISECONDS_PER_SECOND = 1000;
const DAMAGE_PER_SECOND = 1;
const DAMAGE_INTERVAL_MS = MILLISECONDS_PER_SECOND;
const CONTACT_GAP_MS = 100;
const SHAKE_DURATION = 25; // Duración del efecto de sacudida en milisegundos
const SHAKE_INTENSITY = 0.025; // Intensidad del efecto de sacudida
const SPAMBOT_SOUND_VOLUME = 0.2;
const PROJECTILE_SOUND_VOLUME = 0.3;
const GLITCH_DURATION_MS = 400;
const GLITCH_INTERVAL_MS = 45;
const GLITCH_BAND_COUNT = 4;
const GLITCH_OVERLAY_ALPHA = 0.05;
const GLITCH_BAND_ALPHA = 0.35;
const GLITCH_DEPTH = 900;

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
        const isNewContact = now - this.lastOverlapTime > CONTACT_GAP_MS;

        if (isNewContact) {
            this.lastDamageTime = now;
            this.scene.sound.play(
                `spambotShot${Phaser.Math.Between(3, 4)}`,
                { volume: SPAMBOT_SOUND_VOLUME }
            );
            this.scene.cameras.main.shake(SHAKE_DURATION, SHAKE_INTENSITY);
            this.scene.Glitch({
                duration: GLITCH_DURATION_MS,
                interval: GLITCH_INTERVAL_MS,
                bandCount: GLITCH_BAND_COUNT,
                overlayAlpha: GLITCH_OVERLAY_ALPHA,
                bandAlpha: GLITCH_BAND_ALPHA,
                depth: GLITCH_DEPTH
            });
        }

        if (now - this.lastDamageTime >= DAMAGE_INTERVAL_MS) {
            e.takeDamage(this.damagePerSecond);
            this.scene.sound.play(
                `usbFireZap${Phaser.Math.Between(1, 2)}`,
                { volume: PROJECTILE_SOUND_VOLUME }
            );
            this.lastDamageTime = now;
        }

        this.lastOverlapTime = now;
    }
}
