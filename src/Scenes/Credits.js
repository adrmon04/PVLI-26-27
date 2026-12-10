export default class Credits extends Phaser.Scene {

    // Inicializa los datos de la instancia.
	constructor() {
		super({ key: 'Credits' });
	}

	init(data = {}) {
		this.creditsMusic = data.music ?? null;
	}

    // Construye los elementos de la escena.
	create() {
		if (!this.creditsMusic) {
			this.creditsMusic = this.sound.add('mainMenuMusic', {
				loop: true,
				volume: 0.625
			});
			this.creditsMusic.play();
		}
		this.add.text(400, 100, 'CREDITOS', { fontSize: '36px', fontFamily: 'Fuente', fill: '#fff' }).setOrigin(0.5);
		this.add.text(400, 150, 'JUEGO DESARROLLADO POR: ADRIAN, NICOLAS, ARTURO y PABLO', { fontSize: '24px', fontFamily: 'Fuente', fill: '#fff' }).setOrigin(0.5);
		this.add.text(400, 200, 'PVLI 26/27', { fontSize: '24px', fontFamily: 'Fuente', fill: '#fff' }).setOrigin(0.5);
		this.add.text(400, 250, 'GRACIAS POR JUGAR!', { fontSize: '24px', fontFamily: 'Fuente', fill: '#fff' }).setOrigin(0.5);

		const menuButton = this.add.sprite(this.scale.width / 2, this.scale.height * 3 / 4,
			"menuButtons", 0).setInteractive();

		// Creamos las animaciones que se darán al pulsar cada botón
		if (!this.anims.exists("creditsMenuButtonAnimation")) {
			this.anims.create({
				key: "creditsMenuButtonAnimation",
				frames: this.anims.generateFrameNumbers("menuButtons", {
					start: 2, end: 5
				}),
				frameRate: 12,
				repeat: 0
			});
		}

		// Nos encargamos de que que cambie la apariencia del botón en función de
		// Si se pasa el ratón por encima o si se pulsa
		menuButton.on("pointerover", () => {
			menuButton.setFrame(1);
			this.sound.play('uiTick');
		});
		menuButton.on("pointerout", () => {
			menuButton.setFrame(0);
		});
		menuButton.on("pointerdown", () => {
			menuButton.disableInteractive(); // Para evitar doble clic
			this.sound.play('uiBack');
			menuButton.play("creditsMenuButtonAnimation");
			// Para que hasta que no termine la animación no se cambie de escena
			menuButton.once("animationcomplete-creditsMenuButtonAnimation", () => {
				this.scene.start("MainMenu", { music: this.creditsMusic });
			});
		});
	}
}
