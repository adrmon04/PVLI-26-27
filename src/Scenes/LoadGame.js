import Level from '../World/Level.js';
import Portal from '../World/Portal.js';

/**
 * @extends Phaser.Scene
 * Escena usada para cargar todos los recursos del juego antes de utilizarlos
 */
export default class LoadGame extends Phaser.Scene {
    constructor() {
        super({ key: 'LoadGame' });
    }

    preload() {

        const width = this.scale.width;
        const height = this.scale.height;

        // Creamos un rectángulo para el relleno de la barra de carga
        const fill = this.add.rectangle(width / 2, height * 0.7,
            width * 0.35, height / 48, 0x58ff72).setScale(0, 1);
            
        // Añadimos el texto para mostrar la carga
        const label = this.add.text(width / 2, height * 0.64, 'CARGANDO... 0%', {
            color: '#45f2e7', fontFamily: 'monospace', fontSize: '13px'}).setOrigin(0.5);

        // Al captar el evento progress, que se dispara al cargar los recursos,
        // escalamos el rectangulo de carga en base a dicho progreso y actualizamos
        // el texto de carga
        this.load.on('progress', (progress) => {
            fill.setScale(progress, 1);
            fill.setX(width * (0.325 + 0.175 * progress));
            label.setText(`CARGANDO... ${Math.floor(progress * 100)}%`);
        });

        // Cargamos el fondo de la escena de carga cuando se haya cargado 
        this.load.image('loadGameBackground', 'Assets/images/load_game/loadGame.png');
        this.load.once('filecomplete-image-loadGameBackground', () => {
            this.add.image(width / 2, height / 2, 'loadGameBackground').setDepth(-1);
        });

        // Cargarmos todos los recursos del juego
        Level.preload(this);
        Portal.preload(this);

        this.load.spritesheet('player_right', 'assets/images/entities/player/player_right.png', {
            frameWidth: 192,
            frameHeight: 192
        });
        this.load.spritesheet('player_left', 'assets/images/entities/player/player_left.png', {
            frameWidth: 192,
            frameHeight: 192
        });

        this.load.spritesheet('MechanicalKeyboard', 'assets/images/weapons/combat/mechanicalKeyboard.png', {
            frameWidth: 640,
            frameHeight: 640
        });
        this.load.spritesheet('CPU', 'assets/images/weapons/combat/cPU.png', {
            frameWidth: 640,
            frameHeight: 640
        });
        this.load.spritesheet('HDMICable', 'assets/images/weapons/combat/hDMICable.png', {
            frameWidth: 640,
            frameHeight: 256
        });
        this.load.spritesheet('CommandUSB', 'assets/images/weapons/combat/commandUSB.png', {
            frameWidth: 384,
            frameHeight: 384
        });
        this.load.spritesheet('PortablePrinter', 'assets/images/weapons/combat/portablePrinter.png', {
            frameWidth: 384,
            frameHeight: 384
        });
        this.load.spritesheet('Router', 'assets/images/weapons/combat/router.png', {
            frameWidth: 384,
            frameHeight: 384
        });
        this.load.spritesheet('FloorWeapons', 'assets/images/weapons/objects/floorWeapons.png', {
            frameWidth: 384,
            frameHeight: 256
        });

        this.load.spritesheet('CommandUSBProyectile', 'assets/images/weapons/proyectiles/commandUSB_proyectile.png', {
            frameWidth: 128,
            frameHeight: 128
        });
        this.load.spritesheet('PortablePrinterProyectile', 'assets/images/weapons/proyectiles/portablePrinter_proyectile.png', {
            frameWidth: 128,
            frameHeight: 128
        });
        this.load.spritesheet('RouterProyectile', 'assets/images/weapons/proyectiles/router_proyectile.png', {
            frameWidth: 128,
            frameHeight: 128
        });

        this.load.image('hudPila', 'assets/images/hud/iconoPila.png');
        this.load.spritesheet('hudPilaBarra', 'assets/images/hud/iconoPilaBarra.png', {
            frameWidth: 7,
            frameHeight: 20
        });
        this.load.spritesheet('hudCoin', 'assets/images/hud/iconoMoneda.png', {
            frameWidth: 16,
            frameHeight: 16
        });
        this.load.spritesheet('hudWeaponSlot', 'assets/images/hud/iconoArma.png', {
            frameWidth: 64,
            frameHeight: 64
        });
        this.load.spritesheet('InteractionButton', 'assets/images/hud/botonInteractuarSheet.png', {
            frameWidth: 24,
            frameHeight: 28
        });

        this.load.spritesheet('pop-up', 'assets/images/entities/enemies/pop_up/pop-upSpritesheet.png', {
            frameWidth: 1448,
            frameHeight: 788
        });
        this.load.spritesheet('bug', 'assets/images/entities/enemies/bug_b_tpose/bug_b_tpose_spritesheet.png', {
            frameWidth: 193,
            frameHeight: 167
        });
        this.load.spritesheet('trojan', 'assets/images/entities/enemies/trojan_a/trojan_a_spritesheet.png', {
            frameWidth: 186,
            frameHeight: 172
        });
        this.load.spritesheet('spambot_right', 'assets/images/entities/enemies/spambot_a/spambot_a_right_spritesheet.png', {
            frameWidth: 144,
            frameHeight: 130
        });
        this.load.spritesheet('spambot_left', 'assets/images/entities/enemies/spambot_a/spambot_a_left_spritesheet.png', {
            frameWidth: 144,
            frameHeight: 130
        });
        this.load.spritesheet('corruptedTeacher_right', 'assets/images/entities/enemies/profesor_a/professor_a_right_spritesheet.png', {
            frameWidth: 285,
            frameHeight: 324
        });
        this.load.spritesheet('corruptedTeacher_left', 'assets/images/entities/enemies/profesor_a/professor_a_left_spritesheet.png', {
            frameWidth: 285,
            frameHeight: 324
        });

        ['Antivirus', 'Overclock', 'Turbo', 'Luck', 'CrackedLicense'].forEach(key => {
            this.load.spritesheet(key, `assets/images/upgrades/${key}.png`, {
                frameWidth: 80,
                frameHeight: 100
            });
            this.load.image(`${key}_preview`, `Assets/images/upgrades/${key}_preview.png`);
            this.load.image(`${key}_hud`, `Assets/images/upgrades/${key}_hud.png`);
        });

        ['Antivirus_collected', 'Overclock_collected', 'Turbo_collected', 'Luck_collected', 'CrackedLicense_collected']
            .forEach(key => {
                this.load.spritesheet(key, `Assets/images/HUD/${key}.png`, {
                    frameWidth: 48,
                    frameHeight: 48
                });
            });

        this.load.spritesheet('spawn_effect', 'Assets/images/effects/spawn_effect.png', {
            frameWidth: 96,
            frameHeight: 96
        });
        this.load.spritesheet('puzzleEntity', 'assets/images/HUD/puzzleEntity.png', {
            frameWidth: 64,
            frameHeight: 64
        });
        this.load.image('puzzlePanel', 'Assets/images/puzzle/puzzlePanel.png');
        this.load.spritesheet('puzzleButtons', 'Assets/images/puzzle/puzzleButtons.png', {
            frameWidth: 32,
            frameHeight: 32
        });
        this.load.spritesheet('tier_up_inactive', 'assets/images/HUD/tierup_inactiva_spritesheet.png', {
            frameWidth: 64,
            frameHeight: 64
        });
        this.load.spritesheet('tier_up_active', 'assets/images/HUD/tierup_activa_spritesheet.png', {
            frameWidth: 64,
            frameHeight: 64
        });
        this.load.spritesheet('rewardCard', 'assets/images/rewards_menu/rewardCard.png', {
            frameWidth: 136,
            frameHeight: 224
        });

        this.load.spritesheet(
            'mainMenuBackground',
            'Assets/images/main_menu/spritesheets/main_menu_background_spritesheet.png',
            { frameWidth: 640, frameHeight: 360 }
        );
        this.load.spritesheet(
            'mainMenuTitle',
            'Assets/images/main_menu/spritesheets/main_menu_title_spritesheet.png',
            { frameWidth: 461, frameHeight: 149 }
        );
        this.load.spritesheet('mainMenuButtons', 'Assets/images/HUD/buttonsSpritesheet.png', {
            frameWidth: 144,
            frameHeight: 32
        });
        this.load.spritesheet('menuButtons', 'Assets/images/HUD/buttonsSpritesheet2.png', {
            frameWidth: 144,
            frameHeight: 32
        });
        this.load.spritesheet('defeatMenuButtons', 'Assets/images/HUD/buttonsSpritesheet2.png', {
            frameWidth: 144,
            frameHeight: 32
        });

        this.load.tilemapTiledJSON('shop_map', 'assets/Tiles/Sala_Tienda.json');
        this.load.spritesheet('shop_fountain', 'assets/images/shop/fountain.png', {
            frameWidth: 96,
            frameHeight: 96
        });
        this.load.spritesheet('shop_entry_portal', 'assets/images/shop/portal_entry.png', {
            frameWidth: 80,
            frameHeight: 104
        });
        this.load.spritesheet('shop_vendor_px', 'Assets/images/shop/vendor_pixel.png', {
            frameWidth: 168,
            frameHeight: 224
        });
        this.load.image('tiles_mesa', 'assets/Tiles/tiledsets/shop_mesa.png');
        this.load.font('Fuente', 'Assets/fonts/fuente.ttf');
    }

    create() {
        this.scene.start('MainMenu');
    }
}