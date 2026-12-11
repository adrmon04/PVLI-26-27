import Trap from '../Trap.js';

const MILLISECONDS_PER_SECOND = 1000;
const DAMAGE_PER_SECOND = 4;
const DAMAGE_INTERVAL_MS = MILLISECONDS_PER_SECOND;
const CONTACT_GAP_MS = 100;
const IMPACT_SOUND_VOLUME = 0.25;

/**
 * Damages the player while they remain on the affected floor.
 * Hace daño nada más pisarlo y luego una vez por segundo mientras se siga encima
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
        this.lastOverlapTime = -Infinity;
        this.lastDamageTime = -Infinity;
    }

    onOverlap(e) {
        if (e !== this.scene.player) return;

        const now = this.scene.time.now;

        // Es un contacto nuevo si en el frame anterior no estaba encima
        const isNewContact = now - this.lastOverlapTime > CONTACT_GAP_MS;
        const intervalPassed = now - this.lastDamageTime >= DAMAGE_INTERVAL_MS;

        if (isNewContact || intervalPassed) {
            e.takeDamage(this.damagePerSecond);
            this.scene.sound.play(
                `projectileImpact${Phaser.Math.Between(1, 8)}`,
                { volume: IMPACT_SOUND_VOLUME }
            );
            this.lastDamageTime = now;
        }

        this.lastOverlapTime = now;
    }
}
