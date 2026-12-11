import Enemy from '../Enemy.js';

const MAX_HEALTH = 300,
    DAMAGE = 12.5,
    SPEED = 50,
    SPRITESHEET_KEY = 'corruptedTeacher_right',
    FRAME = 0,
    RANGE = 30,
    ATTACK_SPEED = 1;
const IMPACT_SOUND_VOLUME = 0.4;
const SHUTDOWN_SOUND_VOLUME = 0.4;

/**
 * Clase que representa al profesor corrupto
 * Hereda de la clase Enemy
 * @extends Enemy
 */
export default class CorruptedTeacher extends Enemy {
    /**
     * Constructor del enemigo Corrupted Teacher con sus parametros
     * @param {Phaser.Scene} scene - Escena en la que aparece
     * @param {number} x - Coordenada x
     * @param {number} y - Coordenada y
     * @param {Player} player - Referencia al jugador
     */
    constructor(scene, x, y, player) {
        super(MAX_HEALTH, DAMAGE, scene, x, y, SPEED, ATTACK_SPEED, SPRITESHEET_KEY, FRAME, player);

        this.range = RANGE;

        // Dirección del movimiento
        this.lastDirection = 'right';

        // Reproducimos un impacto al atacar y un ruido de apagado al morir
        this.on('animationstart', (anim) => {
            if (anim.key.startsWith('corruptedTeacher_attack_')) {
                this.scene.sound.play(
                    `corruptedTeacherImpact${Phaser.Math.Between(0, 4)}`,
                    { volume: IMPACT_SOUND_VOLUME }
                );
            }
            else if (anim.key.startsWith('corruptedTeacher_death_')) {
                this.scene.sound.play('corruptedTeacherShutdown', { volume: SHUTDOWN_SOUND_VOLUME });
            }
        });
    }

    // Actualiza la entidad en cada frame.
    preUpdate(t, dt) {

        // Llamada al constructor de la clase Enemy
        super.preUpdate(t, dt);

        // Si el enemigo está muerto, frenamos la ejecución del método
        if (this.isDead) return;

        // Si el jugador está muerto, le perseguimos
        if (this.player) {

            const target = this.player.hurtbox;
            const from = this.hurtbox;
            const dir = new Phaser.Math.Vector2(target.x - from.x, target.y - from.y);

            // Actualizamos la dirección de movimiento
            const isHurt = (this.anims.isPlaying 
                && this.anims.currentAnim.key.startsWith('corruptedTeacher_hurt_'));
    
            // Actualizamos la dirección de movimiento 
            if (dir.x > 0) this.lastDirection = 'right';
            else if (dir.x < 0) this.lastDirection = 'left';

            // Si ya está encima, se para (evita que tiemble al llegar)
            if (dir.length() >= this.range && !this.movementBlocked) {
                dir.normalize();
                this.body.setVelocity(dir.x * this.speed * this.speedModifier, dir.y * this.speed * this.speedModifier);
                if(!isHurt) this.play('corruptedTeacher_mov_' + this.lastDirection, true);
            }
            else {

                this.body.setVelocity(0, 0);

                // Reproducimos su animación de ataque
                if(!isHurt) this.play('corruptedTeacher_attack_' + this.lastDirection, true);
            }
        }

    }
}