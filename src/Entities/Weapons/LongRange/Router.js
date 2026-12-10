import LongRangeWeapon from './LongRangeWeapon.js';
/**
 * Clase que extiende la clase arma de largo alcance
 * @extends LongRangeWeapon
*/
const ATTACK_SPEED = 0.5, // Ataques por segundo
      DAMAGE = 20, // Daño de cada proyectil (dispara 5 en abanico)
      RANGE = 175, // Rango del arma
      PROJECTILE_SPEED = 200, // Velocidad del proyectil
      PENETRATION = 1, // nº enemigos que puede atravesar el proyectil
      BURST_SIZE = 1, // nº de proyectiles que dispara en ráfaga
      BULLET_COUNT = 5, // nº de proyectiles del abanico
      SPREAD_ANGLE = 0.12; // Ángulo (en radianes) entre un proyectil y el siguiente

export default class Router extends LongRangeWeapon {

    // Inicializa los datos de la instancia.
    constructor(scene, x, y) {
        super(scene, x, y, 'Router', ATTACK_SPEED, DAMAGE, RANGE, PROJECTILE_SPEED, PENETRATION, BURST_SIZE);
    }

    // Dispara un abanico de proyectiles hacia el objetivo
    Fire(targetX, targetY) {

        // Reproduce un sonido grave una vez por disparo
        this.scene.sound.play(`routerLaser${Phaser.Math.Between(0, 4)}`, { volume: 0.45 });

        // Ángulo y distancia desde el arma hasta el objetivo
        const centerAngle = Phaser.Math.Angle.Between(this.x, this.y, targetX, targetY);
        const distance = Math.max(Phaser.Math.Distance.Between(this.x, this.y, targetX, targetY), 1);

        // Cada proyectil se gira un poco respecto al del centro: -2, -1, 0, 1, 2 veces SPREAD_ANGLE
        const middle = (BULLET_COUNT - 1) / 2;
        for (let i = 0; i < BULLET_COUNT; i++) {
            const angle = centerAngle + (i - middle) * SPREAD_ANGLE;
            const bulletTargetX = this.x + Math.cos(angle) * distance;
            const bulletTargetY = this.y + Math.sin(angle) * distance;
            super.Fire(bulletTargetX, bulletTargetY, 1);
        }
    }
}
