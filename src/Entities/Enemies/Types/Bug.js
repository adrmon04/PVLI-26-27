import Enemy from '../Enemy.js';

const MAX_HEALTH = 100,
    DAMAGE = 10,
    SPEED = 150,
    SPRITESHEET_KEY = 'bug',
    FRAME = 0,
    RANGE = 30,
    ATTACK_SPEED = 1.5;
const WALK_BLIP_VOLUME = 0.2;
const DEATH_BLIP_VOLUME = 0.4;
const BITE_SOUND_VOLUME = 0.4;

export default class Bug extends Enemy {
    /**
     * @param {Phaser.Scene} scene - Escena en la que aparece
     * @param {number} x - Coordenada x
     * @param {number} y - Coordenada y
     * @param {Player} player - Referencia al jugador
     */
    constructor(scene, x, y, player) {
        super(MAX_HEALTH, DAMAGE, scene, x, y, SPEED, ATTACK_SPEED, SPRITESHEET_KEY, FRAME, player);

        this.range = RANGE;

        // Reproducimos un blip al moverse y cuando muere
        const playBlip = (volume) => {
            this.scene.sound.play(
                `bugBlip${Phaser.Math.Between(1, 3)}`,
                { volume }
            );
        };
        this.on('animationstart', (anim) => {
            if (anim.key === 'bug_walk') playBlip(WALK_BLIP_VOLUME);
            else if (anim.key === 'bug_death') playBlip(DEATH_BLIP_VOLUME);
            // Mordisco en cada ataque
            else if (anim.key === 'bug_attack') {
                this.scene.sound.play('bugBite', { volume: BITE_SOUND_VOLUME });
            }
        });
        this.on('animationrepeat', (anim) => {
            if (anim.key === 'bug_walk') playBlip(WALK_BLIP_VOLUME);
        });
    }

    // Actualiza la entidad en cada frame.
    preUpdate(t, dt) {

        // Llamamos al preUpdate de la clase padre
        super.preUpdate(t, dt);

        // Comprobamos si está muerto el enemigo
        if (this.isDead) return;

        // Si el jugador está vivo
        if (this.player) {

            const target = this.player.hurtbox;
            const from = this.hurtbox;
            const dir = new Phaser.Math.Vector2(target.x - from.x, target.y - from.y);
    
            const isHurt = (this.anims.isPlaying 
                && this.anims.currentAnim.key === 'bug_hurt');

            // Si ya está encima, se para (evita que tiemble al llegar)
            if (dir.length() >= this.range && !this.movementBlocked) {
                dir.normalize();
                this.body.setVelocity(dir.x * this.speed * this.speedModifier, dir.y * this.speed * this.speedModifier);
                if(!isHurt) this.play('bug_walk', true);
            }
            else {

                this.body.setVelocity(0, 0);

                // Si está recibiendo daño no se corta su animación de daño
                if (!isHurt) this.play('bug_attack', true);
                
            }
        }

    }
}