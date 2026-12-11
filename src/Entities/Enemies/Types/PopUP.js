import Enemy from "../Enemy.js";

const MAX_HEALTH = 100,
    DAMAGE = 12.5,
    SPEED = 150,
    SPRITESHEET_KEY = 'pop-up',
    FRAME = 0,
    ATTACK_SPEED = 1,
    DETECTION_RANGE = 300,
    EXPLOSION_RANGE = 100;
const APPEAR_SOUND_VOLUME = 0.35;
const ATTACK_SOUND_VOLUME = 0.35;
const EXPLOSION_SOUND_VOLUME = 0.5;

/**
 * Clase que representa al enemigo Pop-up y que hereda de Enemy
 * @extends Enemy
 */
export default class Popup extends Enemy {
    /**
     * Constructor del enemigo Pop-up con sus parametros
     * @param {Phaser.Scene} scene - Escena en la que aparece
     * @param {number} x - Coordenada x
     * @param {number} y - Coordenada y
     * @param {Player} player - Referencia al jugador
     */
    constructor(scene, x, y, player) {

        // Enemy requiere attackSpeed, aunque Pop-up no lo usa directamente.
        super(MAX_HEALTH, DAMAGE, scene, x, y, SPEED, ATTACK_SPEED, SPRITESHEET_KEY, FRAME, player);

        // Fijamos la distancia de detección del jugador y la distancia de explosión
        this.detectionRange = DETECTION_RANGE;
        this.explosionRange = EXPLOSION_RANGE;

        // Variables booleanas para controlar el estado del Pop-up
        this.hidden = true;
        this.attack = false;
        this.explode = false;
        this.explosion = false;

        // Reproducimos el sonido de ventana al aparecer
        this.on('animationstart', (anim) => {
            if (anim.key === 'pop-up_appear') {
                this.scene.sound.play('uiOpen', { volume: APPEAR_SOUND_VOLUME });
            }
            // Pitido de error al prepararse para explotar
            else if (anim.key === 'pop-up_attack') {
                this.scene.sound.play('popupAttack', { volume: ATTACK_SOUND_VOLUME });
            }
            // Estallido al explotar
            else if (anim.key === 'pop-up_explode') {
                this.scene.sound.play('popupExplode', { volume: EXPLOSION_SOUND_VOLUME });
            }
        });

        // Añadimos estos listeners de las animaciones para gestionarlas y evitar que se interrumpan unas
        // A otras
        this.on('animationcomplete', (anim) => {
            switch (anim.key) {
                case 'pop-up_appear':
                    this.hidden = false;
                    break;
                case 'pop-up_attack':
                    this.explode = true;
                    break;
                case 'pop-up_explode':
                    this.explosion = true;
                    break;
            }
        });
        this.on('animationupdate', (anim, frame) => {
            if (anim.key !== 'pop-up_explode') return;

            // Cuando se haya reproducido la mitad de la animación de la explosión, escalamos la hurtbox
            if (frame.index === 2) {
                this.hurtbox.setScale(6, 3);
            }
        });
    }

    // Actualiza la entidad en cada frame.
    preUpdate(t, dt) {

        // Llamamos al preUpdate de la clase padre
        super.preUpdate(t, dt);

        if (this.isDead) return;

        // Si el jugador se encuentra fuera del rango del Pop-up se mantiene quieto y reproduce su
        // Animación de 'hidden'
        if (this.hidden && Phaser.Math.Distance.Between(this.x, this.y, this.player.x, this.player.y) > this.detectionRange) {
            this.play('pop-up_hidden', true);
        }
        else {

            // Usamos esta condición para que la primera vez que el jugador entre en el rango de detección
            // Del Pop-up este reproduzca su animación de 'appear'
            if (this.hidden) {
                this.play('pop-up_appear', true);
            }
            else {

                // Si el Pop-up aún no ha iniciado su secuencia de ataque, reproducimos su movimiento
                // Básico
                if (!this.attack && Phaser.Math.Distance.Between(this.x, this.y, this.player.x, this.player.y) > this.explosionRange) {
                    this.play('pop-up_mov', true);

                    // Perseguimos al jugador de centro a centro de las hurtboxes (la parte media del dibujo)
                    const target = this.player.hurtbox;
                    const from = this.hurtbox;
                    const dir = new Phaser.Math.Vector2(target.x - from.x, target.y - from.y);

                    // Si ya está encima, se para (evita que tiemble al llegar)
                    if (dir.length() >= 2 && !this.movementBlocked) {
                        dir.normalize();
                        this.body.setVelocity(dir.x * this.speed * this.speedModifier, dir.y * this.speed * this.speedModifier);
                    }
                    else {
                        this.body.setVelocity(0, 0);
                    }

                    // Si el Pop-up se queda quieto, reproducimos su animación de idle
                    if (Math.abs(this.body.velocity.x) > 0 || Math.abs(this.body.velocity.y) > 0) {

                        // En función del sentido en el que se desplace (derecha o izquierda), setFlipX es false o
                        // True, respectivamente
                        if (this.body.velocity.x > 0) {
                            this.setFlipX(false);
                        }
                        else {
                            this.setFlipX(true);
                        }
                    }
                    else {
                        this.play('pop-up_idle', true);
                    }
                }
                else {

                    // Si el jugador entra en el rango de explosión del Pop-up, lo paralizamos e
                    // Iniciamos su ataque
                    this.body.setVelocity(0, 0);
                    if (!this.explosion) {
                        if (!this.explode) {
                            this.play('pop-up_attack', true);
                            this.attack = true;
                        }
                        else {
                            this.play('pop-up_explode', true);
                        }
                    }
                    else {
                        this.destroy();
                    }
                }
            }
        }
    }
}
