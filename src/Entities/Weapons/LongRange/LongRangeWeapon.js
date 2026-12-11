import Weapon, { WEAPON_SCALE } from "../Weapon.js";

const BURST_INTERVAL_BASE_MS = 500;
const USB_SOUND_VOLUME = 0.4;

/**
 * Clase base para armas de largo alcance
 * @extends Weapon
 */
export default class LongRangeWeapon extends Weapon {

    /**
     * Constructor de LongRangeWeapon
     * @param {Scene} scene - Escena en la que aparecerá el arma
     * @param {number} x - Coordenada X
     * @param {number} y - Coordenada Y
     * @param {string} imgKey - Nombre de la imagen que representa al arma
     * @param {number} attackSpeed - Velocidad de ataque del arma (ataques por segundo)
     * @param {number} damage - Daño que inflige el arma
     * @param {number} range - Rango del arma
     * @param {string} proyectileImgKey - Nombre de la imagen del proyectil
     * @param {number} proyectileSpeed - Velocidad del proyectil
     * @param {number} penetration - Nº enemigos que puede atravesar el proyectil
     * @param {number} burstSize - Nº de proyectiles que dispara en ráfaga
    */
    constructor(scene, x, y, imgKey, attackSpeed, damage, range, proyectileSpeed, penetration, burstSize) {
        // Llamamos al constructor de la clase weapon
        super(scene, x, y, imgKey, attackSpeed, damage, range);

        // Creamos un grupo de entidades físicas para almacenar los proyectiles generados por el arma
        // Las entidades creadas serán Sprites que podrán colisionar con los límites del mundo y que,
        // Al crearse, modificarán su escala de acuerdo a WEAPON_SCALE y reproducirán su animación
        this.proyectiles = scene.physics.add.group({
            classType: Phaser.Physics.Arcade.Sprite,
            defaultKey: this.imgKey + "Proyectile",
            collideWorldBounds: true,
            createCallback: (proyectile) => {
                proyectile.setScale(WEAPON_SCALE);
                proyectile.play(this.imgKey + "_proyectile", true);
            }
        });
        
        this.proyectileSpeed = proyectileSpeed;
        this.penetration = penetration;
        this.burstSize = burstSize;
    }

    // Actualiza la entidad en cada frame.
    preUpdate(t, dt) {

        // Llamamos al método preUpdate de Weapon
        super.preUpdate(t, dt);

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

    }

    // Posición de la boca del arma en el mundo. El arma gira sobre su pivote,
    // Así que la boca está a (muzzle - pivot) píxeles en la dirección a la que apunta
    getMuzzle() {
        const { tileWidth, pivot, muzzle } = this.spriteData;
        const distance = (muzzle[0] - pivot[0]) * this.displayWidth / tileWidth;

        return {
            x: this.x + Math.cos(this.rotation) * distance,
            y: this.y + Math.sin(this.rotation) * distance
        };
    }

    // true si entre los pies del jugador y la boca del arma hay un muro
    isMuzzleInsideWall(muzzle) {
        const level = this.scene.level;
        const player = this.scene.player;
        if (!level || !player || !player.body) {
            return false;
        }

        const feet = player.body.center;
        return level.isBlockedBetween(feet.x, feet.y, muzzle.x, muzzle.y);
    }

    // Dispara un proyectil hacia el objetivo
    Fire(targetX, targetY, remainingBullets = this.burstSize) {
        const fireInterval = BURST_INTERVAL_BASE_MS / this.attackSpeed;

        if (this.imgKey === 'CommandUSB') {
            // El USB emite una descarga al lanzar cada proyectil
            this.scene.sound.play(
                `usbFireZap${Phaser.Math.Between(1, 2)}`,
                { volume: USB_SOUND_VOLUME }
            );
        }

        // Si se dispara el arma, reproducimos la animacion de disparo
        this.play(this.imgKey + "_fire", true);

        // Se crea el proyectil dentro del grupo proyectiles, en la boca del arma
        const muzzle = this.getMuzzle();

        // Si la boca del arma está metida en un muro (jugador pegado a él), el proyectil
        // choca en el acto: no se crea, porque si naciera dentro del muro lo atravesaría
        if (this.isMuzzleInsideWall(muzzle)) {
            remainingBullets--;
            this.scheduleNextBullet(targetX, targetY, remainingBullets, fireInterval);
            return;
        }

        const proyectile = this.proyectiles.create(muzzle.x, muzzle.y);
        proyectile.enemiesPenetrated = this.penetration;
        proyectile.hitEnemies = new Set();

        // Guardamos la posición inicial en la que se crea el proyectil con él
        proyectile.setDataEnabled();
        proyectile.setData({
            initialX: muzzle.x,
            initialY: muzzle.y,
            damage: this.getDamage()
        });

        // Configuramos su rotación y su velocidad
        const dirX = targetX - muzzle.x;
        const dirY = targetY - muzzle.y;
        const length = Math.hypot(dirX, dirY);

        proyectile.setRotation(Phaser.Math.Angle.Between(muzzle.x, muzzle.y, targetX, targetY));

        if (length > 0) {
            proyectile.body.setVelocity((dirX / length) * this.proyectileSpeed, (dirY / length) * this.proyectileSpeed);
        }
        else {
            proyectile.body.setVelocity(this.proyectileSpeed, 0);
        }

        remainingBullets--;
        this.scheduleNextBullet(targetX, targetY, remainingBullets, fireInterval);
    }

    // Programa la siguiente bala de la ráfaga con el reloj de la escena.
    // Así se para con la pausa y no dispara si el arma ya no existe
    scheduleNextBullet(targetX, targetY, remainingBullets, fireInterval) {
        if (remainingBullets <= 0) return;

        this.scene.time.delayedCall(fireInterval, () => {
            if (this.active) {
                this.Fire(targetX, targetY, remainingBullets);
            }
        });
    }
}