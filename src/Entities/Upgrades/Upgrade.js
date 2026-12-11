const HEALTH_GAIN = 20;
const DAMAGE_GAIN = 2;
const ATTACK_SPEED_GAIN = 1.04;
const SHOP_DISCOUNT_GAIN = 0.05;
const UPGRADE_SCALE = 0.5;
const PICKUP_RADIUS = 30;
const PICKUP_SOUND_VOLUME = 0.4;
const PICKUP_EFFECT_Y_OFFSET = 30;

export default class Upgrade extends Phaser.GameObjects.Sprite {
    /**
     * Constructor de Upgrade
     * @param {Scene} scene - Escena en la que aparecerá el arma
     * @param {number} x - Coordenada X
     * @param {number} y - Coordenada Y
     * @param {string} imgKey - Nombre de la imagen que representa al arma
    */
    constructor(scene, x, y, imgKey) {
        super(scene, x, y, imgKey);

        this.imgKey = imgKey;
        this.scene.add.existing(this);
        this.setScale(UPGRADE_SCALE);
        this.keys = this.scene.input.keyboard.addKeys('E');
        this.interactionRadius = PICKUP_RADIUS;
    }

    // Actualiza la entidad en cada frame.
    preUpdate(t, dt) {
        super.preUpdate(t, dt);

        this.play(`${this.imgKey}_idle`, true);

        const player = this.scene.player;
        const isInRange = player &&
            Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y) <= this.interactionRadius;

        if (!isInRange) return;

        const bounds = this.getBounds();
        if (Phaser.Input.Keyboard.JustDown(this.keys.E)) {
            this.applyUpgrade();
            this.scene.sound.play(
                `itemPickup${Phaser.Math.Between(1, 3)}`,
                { volume: PICKUP_SOUND_VOLUME }
            );
            Upgrade.playCollectedEffect(
                this.scene,
                player.x,
                player.y - PICKUP_EFFECT_Y_OFFSET,
                this.imgKey,
                this.depth + 1
            );

            this.destroy();
        }
        else {
            // Emite un evento que recibe el hud
            this.scene.events.emit('pickup-feedback', {
                x: (bounds.left + bounds.right) / 2,
                y: bounds.top - 12,
                depth: this.depth + 1
            });            
        }
    }

    // Gestiona applyUpgrade.
    applyUpgrade() {
        // Las recogidas del suelo y las compras de la tienda aplican las mejoras con la misma lógica.
        Upgrade.applyToPlayer(this.scene.player, this.imgKey);
    }

    /**
     * Aplica una mejora al jugador indicado sin depender de una instancia de Upgrade.
     * Esto permite reutilizar las mejoras desde la tienda y desde los objetos del nivel.
     */
    static applyToPlayer(player, upgradeId) {
        if (!player.upgradeList) player.upgradeList = [];

        switch (upgradeId) {
            case 'Antivirus':
                player.maxHealth += HEALTH_GAIN;
                player.health = player.maxHealth;
                player.upgradeList.push(upgradeId);
                break;
            case 'Overclock':
                player.damage += DAMAGE_GAIN;
                player.upgradeList.push(upgradeId);
                break;
            case 'Turbo':
                player.attackSpeed *= ATTACK_SPEED_GAIN;
                player.upgradeList.push(upgradeId);
                break;
            case 'CrackedLicense':
                player.shopDiscount = Math.min(0.5, player.shopDiscount + SHOP_DISCOUNT_GAIN);
                player.upgradeList.push(upgradeId);
                break;
            case 'Luck':
                player.lucky = true;
                if (!player.upgradeList.includes(upgradeId)) {
                    player.upgradeList.push(upgradeId);
                }
                break;
        }

        player.showStats();
    }

    static playCollectedEffect(scene, x, y, upgradeId, depth = 0) {
        const animationKey = `${upgradeId}_collected`;
        const effect = scene.add.sprite(x, y, animationKey)
            .setScale(0.75)
            .setDepth(depth);
        effect.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => effect.destroy());
        effect.play(animationKey);
    }
}