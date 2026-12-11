import Entity from "../Entity.js";

const MAX_HEALTH = 100;
const DAMAGE = 0;
const SPEED = 300;
const ATTACK_SPEED = 1;
const IMG_KEY = "player_right";
const FRAME = 0;

const BODY_WIDTH = 60;
const BODY_HEIGHT = 30;
const FEET_Y = 182;
const HURTBOX_WIDTH = 32;
const HURTBOX_HEIGHT = 50;
const LOW_HEALTH_RATIO = 0.3;

const WEAPON_SLOT_COUNT = 2;
const ACTIVE_SLOT_INDEX = 0;
const LAST_WEAPON_SLOT_INDEX = WEAPON_SLOT_COUNT - 1;
const DAMAGE_SOUND_VOLUME = 0.4;
const DEATH_SOUND_VOLUME = 0.5;
const WEAPON_SWITCH_SOUND_VOLUME = 0.35;
const LOW_HEALTH_SOUND_VOLUME = 0.35;
const FOOTSTEP_SOUND_VOLUME = 0.12;
const HAND_OFFSET_X = 1;
const HAND_OFFSET_Y = 15;
const FOOTSTEP_INTERVAL_MS = 320;
// Tras recibir daño, el jugador no puede volver a recibirlo durante este tiempo (y parpadea)
const INVULNERABILITY_TIME = 800;
const BLINK_ALPHA = 0.3;
const BLINK_DURATION_MS = 100;
// Tier máximo de un arma
const MAX_WEAPON_TIER = 3;

/**
 * Clase que representa al jugador
 * Hereda de Entity
 * @extends Entity
 */
export default class Player extends Entity {

    /**
     * @param {Phaser.Scene} scene
     * @param {number} x
     * @param {number} y
     */
    constructor(scene, x, y) {

        // Llamamos al constructor de Entity
        super(MAX_HEALTH, DAMAGE, scene, x, y, SPEED, ATTACK_SPEED, IMG_KEY, FRAME);

        // Hitbox solo en los pies, para que en la vista 3/4 choque con la base de los muros
        // (medidas en píxeles del frame original de 192x192; el dibujo acaba en y = 182)
        this.body.setSize(BODY_WIDTH, BODY_HEIGHT);
        this.body.setOffset((this.width - BODY_WIDTH) / 2, FEET_Y - BODY_HEIGHT);

        // Caja de daño que cubre el dibujo (el dibujo mide unos 47x64 en pantalla)
        this.createHurtbox(HURTBOX_WIDTH, HURTBOX_HEIGHT);

        // Dos ranuras de arma, cada una puede tener cualquier arma. Solo ataca la activa
        this.weapons = Array(WEAPON_SLOT_COUNT).fill(null);
        this.activeSlot = ACTIVE_SLOT_INDEX;
        this.gold = 0;
        this.shopDiscount = 0;
        this.lucky = false;
        this.upgradeList = [];
        this.invulnerableUntil = 0;
        this.lastDirection = "right";
        this.footstepTimer = 0;
        this.lowHealthWarningPlayed = false;

        // Creamos el objeto keys para saber cuando se han pulsado las teclas W, A, S y D
        this.keys = scene.input.keyboard.addKeys('W,A,S,D');

        // Colocamos el arma en 'postupdate', cuando las físicas ya han movido al jugador,
        // Para que no vaya un frame por detrás
        scene.events.on('postupdate', this.followWeapon, this);
        this.once('destroy', () => scene.events.off('postupdate', this.followWeapon, this));

        // Con el clic derecho se cambia de arma (y se quita el menú contextual del navegador)
        scene.input.mouse.disableContextMenu();
        scene.input.on('pointerdown', this.onPointerDown, this);
        this.once('destroy', () => scene.input.off('pointerdown', this.onPointerDown, this));
    }

    takeDamage(amount) {

        if (this.isDead) return false;

        // Si acaba de recibir daño, sigue siendo invulnerable y el golpe no cuenta
        const now = this.scene.time.now;
        if (amount > 0 && now < this.invulnerableUntil) {
            return true;
        }

        const survives = super.takeDamage(amount);

        // Si el jugador sobrevive al daño recibido, reproduce un sonido de recibir daño
        // y se vuelve invulnerable un momento
        if (survives && amount > 0) {
            this.scene.sound.play(
                `damageHit${Phaser.Math.Between(1, 3)}`,
                { volume: DAMAGE_SOUND_VOLUME }
            );
            this.invulnerableUntil = now + INVULNERABILITY_TIME;
            this.blink();
        }

        return survives;
    }

    // Parpadea mientras dura la invulnerabilidad
    blink() {
        if (this.blinkTween) this.blinkTween.stop();
        const blinkCount = Math.floor(INVULNERABILITY_TIME / (BLINK_DURATION_MS * 2));

        this.blinkTween = this.scene.tweens.add({
            targets: this,
            alpha: BLINK_ALPHA,
            duration: BLINK_DURATION_MS,
            yoyo: true,
            repeat: blinkCount - 1,
            onComplete: () => this.setAlpha(1),
            onStop: () => this.setAlpha(1)
        });
    }

    die() {

        if (this.isDead) return;

        // Reproducimos el sonido de muerte antes de marcarle como muerto
        this.scene.sound.play(
            `humanDeath${Phaser.Math.Between(1, 3)}`,
            { volume: DEATH_SOUND_VOLUME }
        );
        super.die();
    }

    // Arma activa (la que se ve, se coloca en la mano y ataca)
    get weapon() {
        return this.weapons[this.activeSlot];
    }

    // Gestiona el clic realizado con el raton.
    onPointerDown(pointer) {
        if (pointer.rightButtonDown()) this.switchWeapon();
    }

    // Cambia a la otra ranura, si tiene arma
    switchWeapon() {
        const other = LAST_WEAPON_SLOT_INDEX - this.activeSlot;
        if (!this.weapons[other]) return;

        this.scene.sound.play(
            `weaponSwitch${Phaser.Math.Between(1, 7)}`,
            { volume: WEAPON_SWITCH_SOUND_VOLUME }
        );
        this.holsterWeapon();
        this.activeSlot = other;
        this.weapon.setVisible(true);
    }

    // Guarda el arma activa: corta su ataque y la oculta
    holsterWeapon() {
        if (!this.weapon) return;
        // Cortamos el golpe a medias antes de parar la animación (si no, el impacto se queda flotando)
        this.weapon.cancelAttack();
        this.weapon.stop();
        this.weapon.setFrame(0);
        this.weapon.setVisible(false);
    }

    // Equipa un arma recogida del suelo y pasa a ser la activa:
    // - si hay una ranura libre, va ahí (el arma que se llevaba se guarda)
    // - si las dos están llenas, sustituye al arma activa, que se suelta en el sitio de la nueva
    equipWeapon(weapon) {
        const matchingSlot = this.weapons.findIndex((equippedWeapon) =>
            equippedWeapon && equippedWeapon.imgKey === weapon.imgKey
        );

        if (matchingSlot !== -1) {
            const matchingWeapon = this.weapons[matchingSlot];

            // Si la que lleva ya está al máximo, el arma del suelo no se gasta
            if (matchingWeapon.tier >= MAX_WEAPON_TIER) {
                return false;
            }
            this.tierUpWeapon(matchingWeapon);
            weapon.destroy();
            this.scene.player.showStats();
            return false;
        }

        const freeSlot = this.weapons.indexOf(null);

        if (freeSlot !== -1) {
            this.holsterWeapon();
            this.activeSlot = freeSlot;
        }
        else {
            const replacedWeapon = this.weapons[this.activeSlot];
            replacedWeapon.setPosition(weapon.x, weapon.y);
            replacedWeapon.drop();
        }

        this.weapons[this.activeSlot] = weapon;
        return true;
    }

    tierUpWeapon(weapon) {
        const slotIndex = this.weapons.indexOf(weapon);
        if (slotIndex === -1 || !weapon.tierUp()) return false;

        this.scene.events.emit('weapon-tier-up', {
            slotIndex,
            active: slotIndex === this.activeSlot
        });
        return true;
    }

    // Mantiene el arma junto al jugador.
    followWeapon() {
        if (this.weapon) {

            // Posición de la mano propia de cada arma (opcional, en píxeles de pantalla).
            // La X se refleja cuando se apunta a la izquierda
            const [handX, handY] = this.weapon.spriteData.hand ?? [0, 0];
            const side = this.weapon.getPointerWorld().x < this.x ? -1 : 1;

            // Redondeamos para que el pixel art no se deforme con posiciones decimales
            this.weapon.setPosition(
                Math.round(this.x + HAND_OFFSET_X + handX * side),
                Math.round(this.y + HAND_OFFSET_Y + handY)
            );

            // Una vez colocada, la giramos hacia el ratón
            this.weapon.aimAtPointer();
        }
    }

    // Actualiza la entidad en cada frame.
    preUpdate(t, dt) {

        super.preUpdate(t, dt);

        const isLowHealth = this.health <= this.maxHealth * LOW_HEALTH_RATIO;
        if (isLowHealth && !this.lowHealthWarningPlayed) {
            this.scene.sound.play('lowHealthWarning', { volume: LOW_HEALTH_SOUND_VOLUME });
            this.lowHealthWarningPlayed = true;
        }
        else if (!isLowHealth) {
            this.lowHealthWarningPlayed = false;
        }

        // En función de las teclas pulsadas, actualizamos la posición del jugador
        const x = Number(this.keys.D.isDown) - Number(this.keys.A.isDown);
        const y = Number(this.keys.S.isDown) - Number(this.keys.W.isDown);

        if ((x !== 0 || y !== 0) && !this.movementBlocked) {
            this.body.setVelocity(x * this.speed * this.speedModifier, y * this.speed * this.speedModifier);
            this.body.velocity.normalize().scale(this.speed * this.speedModifier);
        }
        else {
            this.body.setVelocity(0, 0);
        }

        const isMoving = this.body.velocity.x !== 0 || this.body.velocity.y !== 0;
        if (isMoving) {
            this.footstepTimer -= dt;
            if (this.footstepTimer <= 0) {
                const footstepKey = `footstep0${Phaser.Math.Between(0, 9)}`;
                this.scene.sound.play(footstepKey, { volume: FOOTSTEP_SOUND_VOLUME });
                this.footstepTimer = FOOTSTEP_INTERVAL_MS;
            }
        }
        else {
            this.footstepTimer = 0;
        }

        // Si el jugador está en movimiento, reproducimos la animación de movimiento
        if (isMoving) {
            if (this.body.velocity.x > 0) this.lastDirection = "right";
            else if (this.body.velocity.x < 0) this.lastDirection = "left";

            this.play("player_mov_" + this.lastDirection, true);
        }
        else {
            this.play("player_idle_" + this.lastDirection, true);
        }
    }

    // Muestra las estadisticas del jugador.
    showStats() {
        console.log('Health: ' + this.health + '/' + this.maxHealth);
        console.log('Damage: ' + this.damage);
        console.log('Attack Speed: ' + this.attackSpeed);
        console.log('Shop Discount: ' + this.shopDiscount);
        console.log('Lucky: ' + this.lucky);
        if (this.weapon) {
            console.log('Weapon Damage: ' + this.weapon.getDamage());
            console.log('Weapon Attack Speed: ' + this.weapon.getAttackSpeed());
        }
    }
}