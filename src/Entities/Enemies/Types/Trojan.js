import Enemy from '../Enemy.js';

const MAX_HEALTH = 100,
    DAMAGE = 11.25,
    SPEED = 100,
    SPRITESHEET_KEY = 'trojan',
    FRAME = 0,
    RANGE = 30,
    DETECTION_RANGE = 150,
    ATTACK_SPEED = 1.25;
const EXPLOSION_SOUND_VOLUME = 0.45;
const APPEAR_SOUND_VOLUME = 0.4;

export default class Trojan extends Enemy {
    /**
     * @param {Phaser.Scene} scene - Escena en la que aparece
     * @param {number} x - Coordenada x
     * @param {number} y - Coordenada y
     * @param {Player} player - Referencia al jugador
     */
    constructor(scene, x, y, player) {
        super(MAX_HEALTH, DAMAGE, scene, x, y, SPEED, ATTACK_SPEED, SPRITESHEET_KEY, FRAME, player);

        this.hidden = true;
        this.appearing = false;
        this.range = RANGE;
        this.detectionRange = DETECTION_RANGE;

        // Reproducimos una explosión cuando el Troyano inicia su ataque
        this.on('animationstart', (anim) => {
            if (anim.key === 'trojan_attack') {
                this.scene.sound.play(
                    `trojanExplosion${Phaser.Math.Between(0, 2)}`,
                    { volume: EXPLOSION_SOUND_VOLUME }
                );
            }
            // Barrido digital al salir de su escondite
            else if (anim.key === 'trojan_appear') {
                this.scene.sound.play('trojanAppear', { volume: APPEAR_SOUND_VOLUME });
            }
        });

        this.on('animationcomplete', (anim) => {
            if (anim.key === 'trojan_appear') {
                this.appearing = false;
                this.hidden = false;
            }
            else if (anim.key === 'trojan_hurt' && this.appearing) {
                this.appearing = false;
            }
        });
    }

    // Actualiza la entidad en cada frame.
    preUpdate(t, dt) {

        // Llamamos al método preUpdate de la clase padre
        super.preUpdate(t, dt);

        if (this.isDead) return;

        if (this.player) {

            const target = this.player.hurtbox;
            const from = this.hurtbox;
            const dir = new Phaser.Math.Vector2(target.x - from.x, target.y - from.y);

            const isHurt = (this.anims.isPlaying
                && this.anims.currentAnim.key === 'trojan_hurt');
    
            if (this.hidden) {
                this.body.setVelocity(0, 0);

                if (Phaser.Math.Distance.Between(this.x, this.y, this.player.x, this.player.y) <= this.detectionRange) {
                    if (!this.appearing && !isHurt) {
                        this.appearing = true;
                        this.play('trojan_appear', true);
                    }
                }
                else if (!this.appearing && !isHurt) {
                    this.play('trojan_hidden', true);
                }
            }
            else {
                // Si ya está encima, se para (evita que tiemble al llegar)
                // Mira hacia el jugador (el dibujo original mira a la derecha)
                if (dir.x !== 0) {
                    this.setFacingLeft(dir.x < 0);
                }

                if (dir.length() >= this.range && !this.movementBlocked) {
                    dir.normalize();
                    this.body.setVelocity(dir.x * this.speed * this.speedModifier, dir.y * this.speed * this.speedModifier);
                    if (!isHurt) this.play('trojan_walk', true);
                }
                else {
                    this.body.setVelocity(0, 0);

                    // Si está recibiendo daño no se corta su animación de daño
                    if (!isHurt) this.play('trojan_attack', true);
                }
            }
        }

    }
}