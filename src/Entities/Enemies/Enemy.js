import Entity from "../Entity.js";

const MILLISECONDS_PER_SECOND = 1000;
const DEFAULT_ENEMY_LAYOUT = {
    originX: 0.54,
    originY: 0.73,
    bodyWidth: 200,
    bodyHeight: 80,
    pivotY: 588,
    hurtboxWidth: 32,
    hurtboxHeight: 50,
    hurtboxOffsetY: -8,
    hurtboxOffsetX: 0
};
const ENTITY_BODY_WIDTH = 32;
const ENTITY_BODY_HEIGHT = 16;
const ENEMY_HURT_SOUND_VOLUME = 0.3;
const EXPLOSION_SOUND_VOLUME = 0.4;

const ENEMY_LAYOUTS = {
    bug: {
        pivotX: 111,
        pivotY: 148,
        frameWidth: 193,
        frameHeight: 167,
        hurtboxWidth: 68,
        hurtboxHeight: 64,
        hurtboxOffsetX: 6,
        hurtboxOffsetY: 9,
    },
    trojan: {
        pivotX: 104,
        pivotY: 131,
        frameWidth: 186,
        frameHeight: 172,
        hurtboxWidth: 56,
        hurtboxHeight: 64,
        hurtboxOffsetX: 5,
        hurtboxOffsetY: 4,
    },
    spambot: {
        pivotX: 88,
        pivotY: 100,
        frameWidth: 144,
        frameHeight: 130,
        hurtboxWidth: 36,
        hurtboxHeight: 60,
        hurtboxOffsetX: 8,
        hurtboxOffsetY: -7,
    },
    corruptedTeacher: {
        pivotX: 156,
        pivotY: 292,
        frameWidth: 285,
        frameHeight: 324,
        hurtboxWidth: 44,
        hurtboxHeight: 64,
        hurtboxOffsetX: 0,
        hurtboxOffsetY: 8,
    },
    // Jefe final: el pivote está en el suelo bajo el cuerpo; la hurtbox cubre el cuerpo y las patas
    boss: {
        pivotX: 273,
        pivotY: 364,
        frameWidth: 546,
        frameHeight: 427,
        hurtboxWidth: 220,
        hurtboxHeight: 180,
        hurtboxOffsetX: 0,
        hurtboxOffsetY: 15,
    },
};

/**
 * Clase base para los enemigos.
 * Las clases concretas implementarán sus propios movimientos y ataques.
 * @extends Entity
 */
export default class Enemy extends Entity {
    /**
     * @param {number} health
     * @param {number} damage
     * @param {Phaser.Scene} scene
     * @param {number} x
     * @param {number} y
     * @param {number} speed
     * @param {number} attackSpeed
     * @param {string} imgKey
     * @param {Player} player - Referencia al jugador para poder perseguirle
     */
    constructor(health, damage, scene, x, y, speed, attackSpeed, imgKey, frame, player) {
        super(health, damage, scene, x, y, speed, attackSpeed, imgKey, frame);
        this.nextAttackTime = 0;
        this.player = player;

        const layoutKey = imgKey.startsWith('spambot_') ? 'spambot'
            : imgKey.startsWith('corruptedTeacher_') ? 'corruptedTeacher'
            : imgKey.startsWith('boss_') ? 'boss'
            : imgKey;
        const layout = ENEMY_LAYOUTS[layoutKey];
        this.setOrigin(
            layout ? layout.pivotX / layout.frameWidth : DEFAULT_ENEMY_LAYOUT.originX,
            layout ? layout.pivotY / layout.frameHeight : DEFAULT_ENEMY_LAYOUT.originY
        );

        const bodyW = layout ? ENTITY_BODY_WIDTH / Math.abs(this.scaleX) : DEFAULT_ENEMY_LAYOUT.bodyWidth;
        const bodyH = layout ? ENTITY_BODY_HEIGHT / Math.abs(this.scaleY) : DEFAULT_ENEMY_LAYOUT.bodyHeight;
        this.body.setSize(bodyW, bodyH);
        this.body.setOffset(
            (layout ? layout.pivotX : this.width * DEFAULT_ENEMY_LAYOUT.originX) - bodyW / 2,
            (layout ? layout.pivotY : DEFAULT_ENEMY_LAYOUT.pivotY) - bodyH
        );

        this.createHurtbox(
            layout ? layout.hurtboxWidth : DEFAULT_ENEMY_LAYOUT.hurtboxWidth,
            layout ? layout.hurtboxHeight : DEFAULT_ENEMY_LAYOUT.hurtboxHeight,
            layout ? layout.hurtboxOffsetY : DEFAULT_ENEMY_LAYOUT.hurtboxOffsetY,
            layout ? layout.hurtboxOffsetX : DEFAULT_ENEMY_LAYOUT.hurtboxOffsetX
        );
    }

    /**
     * Gira el dibujo hacia la izquierda o la derecha sin mover los pies ni la hurtbox.
     * El pivote (los pies) no está en el centro del frame, así que al voltear también
     * se reflejan el origen, el body y el desplazamiento de la hurtbox
     * @param {boolean} left - true para mirar a la izquierda
     */
    setFacingLeft(left) {
        if (this.flipX === left) return;

        this.setFlipX(left);
        this.setOrigin(1 - this.originX, this.originY);

        // sourceWidth es el ancho del body sin escalar (en píxeles del frame, como el offset)
        const bodyWidth = this.body.sourceWidth;
        this.body.setOffset(this.width - this.body.offset.x - bodyWidth, this.body.offset.y);

        this.hurtboxOffsetX = -this.hurtboxOffsetX;
    }

    /**
     * Comprueba y consume el intervalo común entre ataques.
     * Llamar cuando el ataque específico del enemigo pueda ejecutarse.
     * @param {number} [now=this.scene.time.now] Tiempo actual en milisegundos.
     * @returns {boolean}
     */
    canAttack(now = this.scene.time.now) {
        if (!Number.isFinite(now)) {
            throw new RangeError("El tiempo del ataque debe ser un número finito.");
        }

        if (this.isDead || this.attackSpeed <= 0 || now < this.nextAttackTime) {
            return false;
        }

        this.nextAttackTime = now + MILLISECONDS_PER_SECOND / this.attackSpeed;
        return true;
    }

    // Recibe daño. Si sobrevive al golpe suena un "crunch" digital
    takeDamage(amount) {
        const wasAlive = !this.isDead;
        const survives = super.takeDamage(amount);

        if (wasAlive && survives && amount > 0) {
            this.scene.sound.play(
                `enemyHurt${Phaser.Math.Between(1, 3)}`,
                { volume: ENEMY_HURT_SOUND_VOLUME }
            );
        }

        return survives;
    }

    die() {
        // Avisa al juego antes de que la entidad base marque la muerte y reproduzca su animación.
        // La guardia evita emitir el evento más de una vez si die() se invoca repetidamente.
        if (this.isDead) return;

        // El profesor conserva su sonido propio y el resto usa la explosión común
        if (!this.imgKey.startsWith('corruptedTeacher_')) {
            this.scene.sound.play(
                `trojanExplosion${Phaser.Math.Between(0, 2)}`,
                { volume: EXPLOSION_SOUND_VOLUME }
            );
        }
        this.emit('death');
        super.die();
    }
}
