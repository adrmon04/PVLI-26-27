import Level from '../World/Level.js';
import Portal from '../World/Portal.js';
import Boss from '../Entities/Enemies/Types/Boss/Boss.js';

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
        this.load.image('loadGameBackground', 'assets/images/load_game/loadGame.png');
        this.load.once('filecomplete-image-loadGameBackground', () => {
            this.add.image(width / 2, height / 2, 'loadGameBackground').setDepth(-1);
        });

        // Cargarmos todos los recursos del juego
        Level.preload(this);
        Portal.preload(this);
        Boss.preload(this);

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
            this.load.image(`${key}_preview`, `assets/images/upgrades/${key}_preview.png`);
            this.load.image(`${key}_hud`, `assets/images/upgrades/${key}_hud.png`);
        });

        ['Antivirus_collected', 'Overclock_collected', 'Turbo_collected', 'Luck_collected', 'CrackedLicense_collected']
            .forEach(key => {
                this.load.spritesheet(key, `assets/images/hud/${key}.png`, {
                    frameWidth: 48,
                    frameHeight: 48
                });
            });

        this.load.spritesheet('spawn_effect', 'assets/images/effects/spawn_effect.png', {
            frameWidth: 96,
            frameHeight: 96
        });
        this.load.spritesheet('puzzleEntity', 'assets/images/hud/puzzleEntity.png', {
            frameWidth: 64,
            frameHeight: 64
        });
        this.load.image('puzzlePanel', 'assets/images/puzzle/puzzlePanel.png');
        this.load.spritesheet('puzzleButtons', 'assets/images/puzzle/puzzleButtons.png', {
            frameWidth: 32,
            frameHeight: 32
        });
        this.load.spritesheet('tier_up_inactive', 'assets/images/hud/tierup_inactiva_spritesheet.png', {
            frameWidth: 64,
            frameHeight: 64
        });
        this.load.spritesheet('tier_up_active', 'assets/images/hud/tierup_activa_spritesheet.png', {
            frameWidth: 64,
            frameHeight: 64
        });
        this.load.spritesheet('rewardCard', 'assets/images/rewards_menu/rewardCard.png', {
            frameWidth: 136,
            frameHeight: 224
        });

        this.load.spritesheet(
            'mainMenuBackground',
            'assets/images/main_menu/spritesheets/main_menu_background_spritesheet.png',
            { frameWidth: 640, frameHeight: 360 }
        );
        this.load.spritesheet(
            'mainMenuTitle',
            'assets/images/main_menu/spritesheets/main_menu_title_spritesheet.png',
            { frameWidth: 461, frameHeight: 149 }
        );
        this.load.spritesheet('mainMenuButtons', 'assets/images/hud/buttonsSpritesheet.png', {
            frameWidth: 144,
            frameHeight: 32
        });
        this.load.spritesheet('menuButtons', 'assets/images/hud/buttonsSpritesheet2.png', {
            frameWidth: 144,
            frameHeight: 32
        });
        this.load.spritesheet('defeatMenuButtons', 'assets/images/hud/buttonsSpritesheet2.png', {
            frameWidth: 144,
            frameHeight: 32
        });

        this.load.tilemapTiledJSON('shop_map', 'assets/tiles/Sala_Tienda.json');
        // Máquina de café de la tienda: 6 fotogramas en bucle y el 7º es la máquina vacía
        this.load.spritesheet('shop_coffee', 'assets/images/shop/coffee_machine.png', {
            frameWidth: 64,
            frameHeight: 96
        });
        this.load.spritesheet('shop_entry_portal', 'assets/images/shop/portal_entry.png', {
            frameWidth: 80,
            frameHeight: 104
        });
        this.load.spritesheet('shop_vendor_px', 'assets/images/shop/vendor_pixel.png', {
            frameWidth: 168,
            frameHeight: 224
        });
        this.load.image('tiles_mesa', 'assets/tiles/tiledsets/shop_mesa.png');
        this.load.font('Fuente', 'assets/fonts/fuente.ttf');

        // Música y efectos de sonido de la interfaz
        this.load.audio('mainMenuMusic', 'assets/audio/music/mainMenuMusic.mp3');
        this.load.audio('mainGameMusic', 'assets/audio/music/mainGameMusic.mp3');
        this.load.audio('puzzleMusic', 'assets/audio/music/puzzleMusic.mp3');
        this.load.audio('uiTick', 'assets/audio/interface/tick_001.ogg');
        this.load.audio('uiClick', 'assets/audio/interface/click_001.ogg');
        this.load.audio('uiSelect', 'assets/audio/interface/select_001.ogg');
        this.load.audio('uiConfirm', 'assets/audio/interface/confirmation_001.ogg');
        this.load.audio('uiBack', 'assets/audio/interface/back_001.ogg');
        this.load.audio('uiOpen', 'assets/audio/interface/open_001.ogg');
        this.load.audio('uiClose', 'assets/audio/interface/close_001.ogg');
        this.load.audio('uiError', 'assets/audio/interface/error_001.ogg');
        for (let index = 0; index < 10; index++) {
            const key = `footstep0${index}`;
            this.load.audio(key, `assets/audio/player/footsteps/${key}.ogg`);
        }
        for (let index = 1; index <= 3; index++) {
            this.load.audio(`damageHit${index}`, `assets/audio/player/damage/sfx_damage_hit${index}.wav`);
            this.load.audio(`humanDeath${index}`, `assets/audio/player/death/sfx_deathscream_human${index}.wav`);
        }
        this.load.audio('lowHealthWarning', 'assets/audio/player/health/lowThreeTone.ogg');
        for (let index = 1; index <= 3; index++) {
            this.load.audio(`healing${index}`, `assets/audio/player/health/powerUp${index}.ogg`);
        }
        for (let index = 1; index <= 3; index++) {
            this.load.audio(
                `goldPickup${index}`,
                `assets/audio/objects/coins/sfx_coin_single${index}.wav`
            );
            this.load.audio(
                `itemPickup${index}`,
                `assets/audio/objects/pickups/powerUp${index + 3}.ogg`
            );
        }
        this.load.audio('shopPurchase1', 'assets/audio/objects/shop/handleCoins.ogg');
        this.load.audio('shopPurchase2', 'assets/audio/objects/shop/handleCoins2.ogg');

        ['doorOpen_000', 'doorOpen_001', 'doorClose_000', 'doorClose_001'].forEach(file => {
            const key = file.replace('_000', '1').replace('_001', '2');
            this.load.audio(key, `assets/audio/world/doors/${file}.ogg`);
        });
        for (let index = 0; index < 3; index++) {
            this.load.audio(
                `portalEnter${index + 1}`,
                `assets/audio/world/portal/forceField_00${index}.ogg`
            );
        }
        for (let index = 1; index <= 4; index++) {
            this.load.audio(
                `puzzleClick${index}`,
                `assets/audio/interface/click_00${index + 1}.ogg`
            );
        }
        this.load.audio('puzzleSuccess', 'assets/audio/puzzle/zapThreeToneUp.ogg');
        this.load.audio('puzzleFail', 'assets/audio/puzzle/zapThreeToneDown.ogg');

        this.load.audio('weaponKeyClick', 'assets/audio/weapons/mechanicalKeyboard/weaponKeyClick.ogg');

        // Sonidos sintetizados: ráfaga del teclado, golpe de la CPU y sonidos de los enemigos
        for (let index = 1; index <= 3; index++) {
            this.load.audio(`keyboardClack${index}`, `assets/audio/weapons/mechanicalKeyboard/keyboardClack${index}.wav`);
            this.load.audio(`enemyHurt${index}`, `assets/audio/enemies/common/enemyHurt${index}.wav`);
        }
        for (let index = 1; index <= 2; index++) {
            this.load.audio(`cpuSwing${index}`, `assets/audio/weapons/cpu/cpuSwing${index}.wav`);
        }
        this.load.audio('bugBite', 'assets/audio/enemies/bug/bugBite.wav');
        this.load.audio('popupAttack', 'assets/audio/enemies/popup/popupAttack.wav');
        this.load.audio('popupExplode', 'assets/audio/enemies/popup/popupExplode.wav');
        this.load.audio('trojanAppear', 'assets/audio/enemies/trojan/trojanAppear.wav');
        this.load.audio('weaponCableSlice1', 'assets/audio/weapons/hdmiCable/weaponCableSlice1.ogg');
        this.load.audio('weaponCableSlice2', 'assets/audio/weapons/hdmiCable/weaponCableSlice2.ogg');

        // Carga las variantes de sonido para alternar armas
        for (let index = 1; index <= 7; index++) {
            this.load.audio(`weaponSwitch${index}`, `assets/audio/interface/switch_00${index}.ogg`);
        }

        // Carga variaciones para que los impactos no suenen siempre iguales
        for (let index = 0; index < 5; index++) {
            this.load.audio(`weaponImpactWood${index}`, `assets/audio/weapons/mechanicalKeyboard/impactWood_light_00${index}.ogg`);
            this.load.audio(`weaponImpactMetal${index}`, `assets/audio/weapons/cpu/impactMetal_heavy_00${index}.ogg`);
            this.load.audio(`weaponImpactGeneric${index}`, `assets/audio/weapons/hdmiCable/impactGeneric_light_00${index}.ogg`);
        }
        // Carga impactos cortos para los proyectiles y efectos eléctricos para el USB
        for (let index = 1; index <= 8; index++) {
            this.load.audio(
                `projectileImpact${index}`,
                `assets/audio/weapons/projectiles/impacts/sfx_sounds_impact${index}.wav`
            );
        }
        for (let index = 1; index <= 2; index++) {
            this.load.audio(
                `usbFireZap${index}`,
                `assets/audio/weapons/projectiles/commandUSB/zap${index}.ogg`
            );
        }
        // Carga las variantes de disparo de impresora y router
        for (let index = 0; index < 5; index++) {
            this.load.audio(
                `printerLaser${index}`,
                `assets/audio/weapons/projectiles/portablePrinter/laserSmall_00${index}.ogg`
            );
            this.load.audio(
                `routerLaser${index}`,
                `assets/audio/weapons/projectiles/router/laserLarge_00${index}.ogg`
            );
        }

        // Sonidos para los ataques y movimientos de los enemigos
        ['zap1', 'zap2', 'phaserDown1', 'phaserDown2'].forEach((file, index) => {
            this.load.audio(`spambotShot${index + 1}`, `assets/audio/enemies/spambot/${file}.ogg`);
        });
        for (let index = 0; index < 3; index++) {
            this.load.audio(
                `trojanExplosion${index}`,
                `assets/audio/enemies/trojan/explosionCrunch_00${index}.ogg`
            );
        }
        for (let index = 1; index <= 3; index++) {
            this.load.audio(
                `bugBlip${index}`,
                `assets/audio/enemies/bug/sfx_sounds_Blip${index}.wav`
            );
        }

        // Sonidos Sci-Fi para los ataques y la muerte del profesor corrupto
        for (let index = 0; index < 5; index++) {
            this.load.audio(
                `corruptedTeacherImpact${index}`,
                `assets/audio/enemies/corruptedTeacher/impactMetal_00${index}.ogg`
            );
        }
        this.load.audio(
            'corruptedTeacherShutdown',
            'assets/audio/enemies/corruptedTeacher/computerNoise_000.ogg'
        );
        this.load.audio('combatMusic', 'assets/audio/music/combatMusic.mp3');
    }

    create() {
        this.sound.volume = 1;
        this.scene.start('MainMenu');
    }
}