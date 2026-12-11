import Enemy from '../Enemy.js';

// Escala de dibujo de los proyectiles
export const PROYECTILE_SCALE = 0.8;

const MAX_HEALTH = 100,
    DAMAGE = 10,
    SPEED = 75,
    SPRITESHEET_KEY = 'spambot_right',
    FRAME = 0,
    RANGE = 200,
    PROYECTILE_SPEED = 150,
    ATTACK_SPEED = 1.5;
const ATTACK_PROJECTILE_FRAME = 4;
const PROJECTILE_BODY_SIZE = 40;
const PROJECTILE_BODY_OFFSET_X = 72;
const PROJECTILE_BODY_OFFSET_Y = 65;
const SHOT_SOUND_VOLUME = 0.35;
const MILLISECONDS_PER_SECOND = 1000;

/**
 * Clase que representa al enemigo Spambot
 * Extiende la funcionalidad de la clase Enemy
 * @extends Entity
 */
export default class Spambot extends Enemy {
    /**
     * @param {Phaser.Scene} scene - Escena de aparición del Spambot
     * @param {number} x - Coordenada x de la posición del Spambot
     * @param {number} y - Coordenada y de la posición del Spambot
     * @param {Player} player - Referencia al jugador
     */
    constructor(scene, x, y, player) {

        // Llamada al constructor de la clase Enemy
        super(MAX_HEALTH, DAMAGE, scene, x, y, SPEED, ATTACK_SPEED, SPRITESHEET_KEY, FRAME, player);

        // Variable para gestionar los dos aspectos distintos del proyectil
        this.proyectileAspect = 0;

        // Establecemos la velocidad de su proyectil y su alcance/rango
        this.proyectileSpeed = PROYECTILE_SPEED;
        this.range = RANGE;

        // Creamos una variable para almacenar la última dirección de movimiento y la inicializamos a right
        this.lastDirection = 'right';

        // Momento a partir del cual puede volver a disparar (la animación de ataque se repite
        // más rápido que su velocidad de ataque, así que no dispara en cada vuelta)
        this.nextShotTime = 0;

        // Creamos un grupo de entidades físicas para almacenar los proyectiles generados por el spambot
        // Las entidades creadas serán Sprites que podrán colisionar con los límites del mundo y que,
        // Al crearse, modificarán su escala de acuerdo a PROYECTILE_SCALE y reproducirán su animación
        this.proyectiles = scene.physics.add.group({
            classType: Phaser.Physics.Arcade.Sprite,
            defaultKey: 'spambotProyectile_' + this.lastDirection,
            collideWorldBounds: true,
            createCallback: (proyectile) => {
                proyectile.setScale(PROYECTILE_SCALE);
                proyectile.play('spambot_proyectile_' + this.proyectileAspect + '_'+ this.lastDirection, true);
            }
        });

        // Establecemos un listeners de eventos para gestionar el disparo de proyectiles
        this.on('animationupdate', (anim, frame) => {
            if (anim.key == ('spambot_attack_' + this.lastDirection)
                && frame.index == ATTACK_PROJECTILE_FRAME) {

                    // Si todavía no ha pasado el tiempo entre disparos, no dispara
                    const now = this.scene.time.now;
                    if (now < this.nextShotTime) {
                        return;
                    }
                    this.nextShotTime = now + MILLISECONDS_PER_SECOND / this.attackSpeed;

                    this.scene.sound.play(
                        `spambotShot${Phaser.Math.Between(1, 4)}`,
                        { volume: SHOT_SOUND_VOLUME }
                    );

                    // Si el punto donde nace el proyectil está dentro de un muro (Spambot pegado a él),
                    // el disparo choca en el acto: si se creara ahí, atravesaría el muro
                    const level = this.scene.level;
                    const feet = this.body.center;
                    if (level && level.isBlockedBetween(feet.x, feet.y, this.hurtbox.x, this.hurtbox.y)) {
                        return;
                    }

                    // Se crea el proyectil dentro del grupo proyectiles
                    const proyectile = this.proyectiles.create(this.hurtbox.x, this.hurtbox.y);
                    if (this.proyectileAspect == 1) this.proyectileAspect = 0;
                    else ++this.proyectileAspect;

                    // Hacemos que la caja del proyectil coincida con este
                    const size = PROJECTILE_BODY_SIZE;
                    proyectile.body.setSize(size, size, false);
                    proyectile.body.setOffset(
                        PROJECTILE_BODY_OFFSET_X - size / 2,
                        PROJECTILE_BODY_OFFSET_Y - size / 2
                    );

                    // Guardamos la posición inicial en la que se crea el proyectil
                    proyectile.setDataEnabled();
                    proyectile.setData({ initialX: this.hurtbox.x, initialY: this.hurtbox.y });

                    // Configuramos su rotación
                    proyectile.setRotation(Phaser.Math.Angle.Between(this.hurtbox.x, this.hurtbox.y, this.player.hurtbox.x, this.player.hurtbox.y));

                    // Normalizamos el vector para quedarnos solo con la dirección y lo multiplicamos por la velocidad
                    // Para que así se mueva el proyectil
                    const dir = new Phaser.Math.Vector2(this.player.hurtbox.x - this.hurtbox.x, this.player.hurtbox.y - this.hurtbox.y);
                    dir.normalize();
                    proyectile.body.setVelocity(dir.x * this.proyectileSpeed, dir.y * this.proyectileSpeed);
                }
        });
    }

    // Actualiza la entidad en cada frame.
    preUpdate(t, dt) {

        // Llamada al preUpdate de la clase Enemy
        super.preUpdate(t, dt);

        // Comprobamos que este vivo
        if (this.isDead) return;

        const isHurt = (this.anims.isPlaying
            && this.anims.currentAnim.key.startsWith('spambot_hurt_'));
        
        // Hacemos una copia para la comprobación para evitar que se deje proyectiles sin comprobar
        [...this.proyectiles.getChildren()].forEach(proyectile => {

            // Recuperamos la información enviada con el proyectil sobre su posición inicial
            const initialX = proyectile.getData('initialX');
            const initialY = proyectile.getData('initialY');

            // Comprobamos que la distancia entre su posición inicial y la actual no supere el rango y
            // Que el proyectil no haya colisionado con nada
            if (Phaser.Math.Distance.Between(initialX, initialY, proyectile.x, proyectile.y) >= this.range ||
            !proyectile.body.blocked.none) {
                proyectile.destroy();
            }
        });

        // Si el jugador no ha muerto
        if (this.player) {

            const target = this.player.hurtbox;
            const from = this.hurtbox;
            const distanceToPlayer = Phaser.Math.Distance.Between(from.x, from.y, target.x, target.y);
            const isInRange = distanceToPlayer <= this.range;

            // Actualizamos la dirección en la que debe apuntar o moverse el Spambot
            if ((target.x - from.x) > 0) this.lastDirection = 'right';
            else if ((target.x - from.x) < 0) this.lastDirection = 'left';

            // Si el jugador se encuentra fuera de su alcance, el Spambot se acerca a él
            // En el caso contrario, se queda quieto
            if (!isInRange && !this.movementBlocked) {

                // Perseguimos al jugador de centro a centro de las hurtboxes (la parte media del dibujo)
                const dir = new Phaser.Math.Vector2(target.x - from.x, target.y - from.y);

                // Normalizamos el vector para quedarnos solo con la dirección y lo multiplicamos por la velocidad
                // Para que así se mueva el Spambot
                dir.normalize();
                this.body.setVelocity(dir.x * this.speed * this.speedModifier, dir.y * this.speed * this.speedModifier);
            }
            else {
                this.body.setVelocity(0, 0);
            }

            // Reproducimos su animación de movimiento
            if (Math.abs(this.body.velocity.x) > 0 || Math.abs(this.body.velocity.y) > 0) {
                if (!isHurt) this.play('spambot_mov_' + this.lastDirection, true);
            }
            else {

                if (!isHurt) {
                    const animation = isInRange
                        ? 'spambot_attack_' + this.lastDirection
                        : 'spambot_idle_' + this.lastDirection;
                    this.play(animation, true);
                }
            }
        }

        else {

            // Si el jugador ha muerto, reproducimos su animación de idle
            if (!isHurt) this.play('spambot_idle_' + this.lastDirection, true);
        }
    }
}