import Upgrade from '../Entities/Upgrades/Upgrade.js';

const REWARD_CARD = 'rewardCard';
const UPGRADES = ['Antivirus', 'Overclock', 'Turbo', 'Luck', 'CrackedLicense']

/**
 * @extends Phaser.Scene 
 * Escena que representa la interfaz de recompensas que aparece al completar una sala de combate
 */
export default class RewardsMenu extends Phaser.Scene {
    constructor () {
        super({ key: 'RewardsMenu' });
    }

    create () {
        // Creamos el array candidates que copia al array de mejoras
        // Lo hacemos para evitar sobreescribir dicho array cada vez que se
        // crea la escena
        const candidates = [...UPGRADES];

        // Suerte solo se puede tener una vez: si ya la tiene, no se ofrece
        const player = this.scene.get('MainGame').player;
        if (player && player.lucky) {
            const luckIndex = candidates.indexOf('Luck');
            candidates.splice(luckIndex, 1);
        }

        const width = this.scale.width;
        const height = this.scale.height;
        this.xPositions = [width / 6, width / 2, width * (5 / 6)];

        this.card_images = [];

        for (let i = 0; i < 3; ++i) {

            // Sacamos una mejora al azar del array de mejoras
            let upgrade = Phaser.Utils.Array.RemoveRandomElement(candidates);

            // Dibujamos la carta y sus imagenes usando posiciones absolutas
            const card_image = this.add.sprite(this.xPositions[i], height / 2, REWARD_CARD, 0).setScale(2.08);
            this.add.sprite(this.xPositions[i], height / 2 - 110, upgrade, 0).setScale(1.5);
            this.add.sprite(this.xPositions[i], height / 2 + 85, upgrade + '_preview', 0).setScale(0.52);

            // Permitimos que la carta interactue con el ratón
            card_image.setInteractive();
            this.card_images.push(card_image);
            card_image.on('pointerover', () => {
                card_image.setFrame(1);
                this.sound.play('uiTick');
            });
            card_image.on('pointerout', () => card_image.setFrame(0));
            card_image.on('pointerdown', () => {
                this.sound.play('uiSelect');

                // Desactivamos la interacción con las cartas
                this.card_images.forEach(card_image => {
                    card_image.disableInteractive();
                });

                // Obtenemos la instancia de la escena principal
                const mainGame = this.scene.get('MainGame');

                // Llamamos al método applyReward para aplicar la mejora sobre el jugador
                mainGame.applyReward(upgrade);

                // Nos encargamos de que el juego se reanude
                this.scene.resume('MainGame');
                this.scene.stop();
            });
        }
    }
}