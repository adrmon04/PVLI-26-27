// Imagen del portal: una grieta en la realidad (14 fotogramas de 64x96)
const PORTAL_IMAGEKEY = 'portal_grieta';

// Distancia a la que el jugador puede usar el portal con la tecla E
const INTERACTION_RADIUS = 60;
const PORTAL_SOUND_VOLUME = 0.35;

/**
 * Portal: grieta que aparece al limpiar el nivel. Al pulsar E cerca de ella se llama a onEnter
 * (ir a la tienda, al siguiente nivel o a los créditos: lo decide quien crea el portal).
 *
 * Fotogramas 0-5: la grieta se abre. Fotogramas 6-13: la grieta abierta, en bucle.
 * @extends Phaser.GameObjects.Sprite
 */
export default class Portal extends Phaser.GameObjects.Sprite {

    // Carga la hoja del portal. Llamar desde el preload() de la escena
    static preload(scene) {
        scene.load.spritesheet(PORTAL_IMAGEKEY, 'Assets/images/portal/portal_grieta.png', {
            frameWidth: 64,
            frameHeight: 96
        });
    }

    // Crea las dos animaciones del portal (solo la primera vez: las animaciones son globales)
    static createAnimations(scene) {
        if (!scene.anims.exists('portal_open')) {
            scene.anims.create({
                key: 'portal_open',
                frames: scene.anims.generateFrameNumbers(PORTAL_IMAGEKEY, { start: 0, end: 5 }),
                frameRate: 10,
                repeat: 0
            });
        }
        if (!scene.anims.exists('portal_idle')) {
            scene.anims.create({
                key: 'portal_idle',
                frames: scene.anims.generateFrameNumbers(PORTAL_IMAGEKEY, { start: 6, end: 13 }),
                frameRate: 9,
                repeat: -1
            });
        }
    }

    /**
     * @param {Phaser.Scene} scene - Escena donde aparece el portal
     * @param {number} x - Centro del portal
     * @param {number} y - Pies del portal (el sprite se apoya en el suelo)
     * @param {Function} onEnter - Lo que pasa al usar el portal
     */
    constructor(scene, x, y, onEnter) {
        super(scene, x, y, PORTAL_IMAGEKEY, 0);
        scene.add.existing(this);

        // El origen va abajo para que la grieta quede apoyada en el suelo
        this.setOrigin(0.5, 1);

        this.onEnter = onEnter;
        this.interactionRadius = INTERACTION_RADIUS;
        this.used = false;    // Solo se puede usar una vez
        this.isOpen = false;  // No se puede usar mientras se está abriendo

        this.keys = scene.input.keyboard.addKeys('E');

        // Primero se abre y después se queda en bucle
        Portal.createAnimations(scene);
        this.play('portal_open');
        this.once('animationcomplete-portal_open', () => {
            this.isOpen = true;
            this.play('portal_idle');
        });
    }

    // Actualiza el portal en cada frame
    preUpdate(t, dt) {
        super.preUpdate(t, dt);

        if (this.used || !this.isOpen) {
            return;
        }

        // Misma medida que usa MainGame para mostrar el icono de interactuar
        const player = this.scene.player;
        if (!player || !player.active) {
            return;
        }
        const distance = Phaser.Math.Distance.Between(player.x, player.y, this.x, this.y);

        if (distance <= this.interactionRadius && Phaser.Input.Keyboard.JustDown(this.keys.E)) {
            this.used = true;
            this.scene.sound.play(
                `portalEnter${Phaser.Math.Between(1, 3)}`,
                { volume: PORTAL_SOUND_VOLUME }
            );
            this.onEnter();
        }
    }
}
