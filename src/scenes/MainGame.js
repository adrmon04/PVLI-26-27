//-------------------------------------Entidades-----------------------------------------
import Player from '../Entities/Player/Player.js';
import Enemy from '../Entities/Enemies/Enemy.js';
import Upgrade from '../Entities/Upgrades/Upgrade.js';
import UpgradePreview from '../Entities/Upgrades/UpgradePreview.js';

// ------------------------------------Nivel-----------------------------------------
import Level from '../World/Level.js';

// ------------------------------------Armas-----------------------------------------
import ShortRangeWeapon from '../Entities/Weapons/ShortRange/ShortRangeWeapon.js';
import LongRangeWeapon from '../Entities/Weapons/LongRange/LongRangeWeapon.js';
import Weapon, { WEAPON_SCALE } from '../Entities/Weapons/Weapon.js';

// ------------------------------------UI-----------------------------------------
import HUD from '../UI/HUD.js';
import Popup from '../Entities/Enemies/Types/PopUP.js';
import Bug from '../Entities/Enemies/Types/Bug.js';
import Trojan from '../Entities/Enemies/Types/Trojan.js';
import Spambot from '../Entities/Enemies/Types/Spambot.js';
import CorruptedTeacher from '../Entities/Enemies/Types/CorruptedTeacher.js';
import Boss from '../Entities/Enemies/Types/Boss/Boss.js';
import BossBar from '../UI/BossBar.js';
import CommandUSB from '../Entities/Weapons/LongRange/CommandUSB.js';
import PortablePrinter from '../Entities/Weapons/LongRange/PortablePrinter.js';
import Router from '../Entities/Weapons/LongRange/Router.js';
import MechanicalKeyboard from '../Entities/Weapons/ShortRange/MechanicalKeyboard.js';
import CPU from '../Entities/Weapons/ShortRange/CPU.js';
import HDMICable from '../Entities/Weapons/ShortRange/HDMICable.js';
import Puzzle from '../World/Puzzle.js';
import Portal from '../World/Portal.js';

// Recompensa base por enemigo y probabilidad de duplicarla cuando Suerte está activa.
const COINS_PER_ENEMY = 1;
const LUCKY_DOUBLE_COIN_CHANCE = 0.5;
const LUCKY_COIN_MULTIPLIER = 2;

// Niveles normales antes del jefe. Recorrido: nivel 1 -> tienda -> nivel 2 -> tienda -> nivel 3 -> tienda -> jefe
const LEVEL_COUNT = 3;
const FIRST_LEVEL_NUMBER = 1;
const BOSS_LEVEL_NUMBER = LEVEL_COUNT + 1;
const MAIN_GAME_MUSIC_VOLUME = 0.55;
const COMBAT_MUSIC_VOLUME = 0.55;
const ENEMY_HEALTH_PER_LEVEL = 0.2;
const ENEMY_DAMAGE_PER_LEVEL = 0.1;
const ENEMY_SPEED_PER_LEVEL = 0.05;
const ENEMY_ATTACK_SPEED_PER_LEVEL = 0.1;
const PORTAL_SOUND_VOLUME = 0.35;
const GOLD_SOUND_VOLUME = 0.4;
const PROJECTILE_SOUND_VOLUME = 0.4;
const ENEMY_PROJECTILE_SOUND_VOLUME = 0.3;
const PORTAL_DEPTH = 2.5;
const PLAYER_DEPTH = 3;
const ENEMY_DEPTH = 3;
const WEAPON_DEPTH = 4;
const UPGRADE_DEPTH = 2.5;
const BOSS_START_WEAPON_OFFSET_X = 48;
const BOSS_START_WEAPON_OFFSET_Y = 40;
const PORTAL_POSITION_Y_OFFSET = 48;
const PORTAL_FEET_OFFSET_Y = 8;
const PORTAL_CENTER_OFFSET_Y = 48;
const PORTAL_FADE_DELAY_MS = 1200;
const PORTAL_FADE_DURATION_MS = 600;
const LEVEL_BANNER_Y = 70;
const UI_DEPTH = 1000;
const LEVEL_BANNER_DELAY_MS = 1800;
const LEVEL_BANNER_DURATION_MS = 700;
const RANDOM_WEAPON_TYPES = [CommandUSB, PortablePrinter, Router, MechanicalKeyboard, CPU, HDMICable];
const GLITCH_MIN_VISIBLE_BAND_SIZE = 1;
const GLITCH_MIN_TOTAL_STEPS = 1;
const GLITCH_MIN_BAND_WIDTH_RATIO = 0.25;
const GLITCH_OVERLAY_FLICKER_ALPHA = 0.3;
const DEFAULT_GLITCH_BAND_COUNT = 4;
const DEFAULT_GLITCH_DURATION_MS = 100;
const DEFAULT_GLITCH_INTERVAL_MS = 35;
const DEFAULT_GLITCH_OVERLAY_ALPHA = 0.1;
const DEFAULT_GLITCH_BAND_ALPHA = 0.35;
const DEFAULT_GLITCH_DEPTH = 900;

// Nombre del jefe final en su barra de vida
const BOSS_NAME = 'THE DAEMON PROCESS';

// Sonidos cortos que se dejan terminar aunque se cambie de escena (ver stopSoundsExcept)
const SOUNDS_THAT_FINISH = ['portalEnter', 'humanDeath'];

/**
 * Escena principal.
 * @extends Phaser.Scene
 */
export default class MainGame extends Phaser.Scene {

    // Inicializa los datos de la instancia.
    constructor() {
        super({ key: 'MainGame' });
    }

    // Recibe en qué nivel estamos y, si venimos de otro nivel, cómo estaba el jugador.
    // Partida nueva: scene.start('MainGame', { levelNumber: 1 })
    // Siguiente nivel: scene.restart({ levelNumber: 2, savedPlayer: {...} })
    init(data) {
        this.levelNumber = FIRST_LEVEL_NUMBER;
        this.savedPlayer = null;

        if (data && data.levelNumber) {
            this.levelNumber = data.levelNumber;
        }
        if (data && data.savedPlayer) {
            this.savedPlayer = data.savedPlayer;
        }

        // Atajo de pruebas: con ?debugBoss=1 en la URL la partida empieza en la sala del jefe
        const params = new URLSearchParams(window.location.search);
        if (params.get('debugBoss') === '1' && !this.savedPlayer) {
            this.levelNumber = BOSS_LEVEL_NUMBER;
        }

        // Después del último nivel normal viene la sala del jefe
        this.isBossLevel = this.levelNumber > LEVEL_COUNT;
        this.portal = null;
        this.bossBar = null;
        this.bossIntro = false;
        this.preserveCombatMusicForDefeat = false;
    }

    // Create - método de las escenas que se llama una vez la escena está instanciada
    create() {
        // Creamos el nivel a partir de una semilla. Con ?seed=1234 en la URL se repite siempre el mismo nivel
        const params = new URLSearchParams(window.location.search);
        let seed = params.get('seed');
        if (seed === null) {
            seed = Date.now();
        }
        else {
            // Con semilla fija, cada nivel sale distinto pero siempre igual
            seed = seed + '_' + this.levelNumber;
        }
        console.log('Nivel', this.levelNumber, '- semilla:', seed);
        this.level = new Level(this, seed, this.isBossLevel);
        this.mainGameMusic = this.sound.add('mainGameMusic', {
            loop: true,
            volume: MAIN_GAME_MUSIC_VOLUME
        });
        this.combatMusic = this.sound.add('combatMusic', {
            loop: true,
            volume: COMBAT_MUSIC_VOLUME
        });
        this.mainGameMusic.play();

        // Eventos de la escena. Los eventos NO se borran al reiniciar la escena (cambio de nivel),
        // así que se quitan en 'shutdown' para que no se dupliquen
        this.events.on('roomCleared', this.onRoomCleared, this);
        this.events.on('shop-portal-interaction', this.onShopPortal, this);
        this.events.on('resume', this.resumeCombatMusic, this);
        this.events.on('bossSpawned', this.onBossSpawned, this);
        this.events.once('shutdown', () => {
            const preservedMusic = this.preserveCombatMusicForDefeat
                ? this.combatMusic
                : null;
            this.stopSoundsExcept(preservedMusic);
            this.mainGameMusic.destroy();
            if (!preservedMusic) {
                this.combatMusic.destroy();
            }
            this.events.off('roomCleared', this.onRoomCleared, this);
            this.events.off('shop-portal-interaction', this.onShopPortal, this);
            this.events.off('resume', this.resumeCombatMusic, this);
            this.events.off('bossSpawned', this.onBossSpawned, this);
        });

        const pauseOnTab = (event) => {
            if (event.code !== 'Tab' || this.scene.isPaused('MainGame')) return;

            event.preventDefault();
            const pauseMusic = this.combatMusic.isPlaying
                ? this.combatMusic
                : this.mainGameMusic;
            this.sound.getAllPlaying()
                .filter(sound => sound !== pauseMusic)
                .forEach(sound => sound.stop());
            this.scene.launch('PauseMenu', { music: pauseMusic });
            this.scene.pause();
        };
        window.addEventListener('keydown', pauseOnTab, true);
        this.events.once('shutdown', () => {
            window.removeEventListener('keydown', pauseOnTab, true);
        });

        // Creamos el jugador en el PlayerSpawn de la sala de inicio y lo conectamos con todo el nivel
        this.player = new Player(this, this.level.playerStart.x, this.level.playerStart.y);

        // Agregacion de entidades(esto se hara en el futuro con una funcion en level)
        this.level.addEntity(this.player);

        // Creamos enemigos
        this.enemies = [];

        this.puzzles = this.level.rooms
            .filter(room => room.type === 'puzzle')
            .flatMap(room => room.readObjects('Puzzle')
                .filter(object => object.type === 'PuzzleTrigger')
                .map(object => new Puzzle(
                    this,
                    object.x + object.width / 2,
                    object.y + object.height / 2,
                    room
                ))
            );

        this.puzzles.forEach(puzzle => {
            this.physics.add.collider(this.player, puzzle);
        });

        // RoundPixels = true para que la cámara no dibuje en posiciones decimales
        this.cameras.main.startFollow(this.player, true);

        // La cámara no se sale del nivel
        const levelBounds = this.level.bounds;
        this.cameras.main.setBounds(levelBounds.x, levelBounds.y, levelBounds.width, levelBounds.height);

        //Creamos el HUD
        this.hud = new HUD(this);
        this.upgradePreview = new UpgradePreview(this);

        this.weapons = [];
        this.upgrades = [];

        // Datos de la partida para la pantalla final: cuándo empezó y cuántos enemigos ha derrotado
        this.runStats = { startTime: Date.now(), kills: 0 };

        if (this.savedPlayer) {
            // Venimos de la tienda: el jugador sigue con su vida, oro, mejoras y armas
            this.restorePlayerState(this.savedPlayer);
            if (this.savedPlayer.runStats) {
                this.runStats = { ...this.savedPlayer.runStats };
            }
        }
        else {
            // Partida nueva. Armas iniciales: una de cada tipo, en los WeaponSpawn de la sala de inicio
            // (con el atajo ?debugBoss=1 no hay sala de inicio: se dejan junto al portal de entrada)
            if (this.isBossLevel && this.level.weaponSpawns.length === 0) {
                const start = this.level.playerStart;
                this.level.weaponSpawns.push({
                    tipo: 'distancia',
                    x: start.x - BOSS_START_WEAPON_OFFSET_X,
                    y: start.y - BOSS_START_WEAPON_OFFSET_Y
                });
                this.level.weaponSpawns.push({
                    tipo: 'cuerpo',
                    x: start.x + BOSS_START_WEAPON_OFFSET_X,
                    y: start.y - BOSS_START_WEAPON_OFFSET_Y
                });
            }
            for (const spawn of this.level.weaponSpawns) {
                if (spawn.tipo === 'distancia') {
                    // El arma de distancia inicial es el USB de comandos
                    this.weapons.push(new CommandUSB(this, spawn.x, spawn.y));
                }
                else {
                    this.weapons.push(new MechanicalKeyboard(this, spawn.x, spawn.y));
                }
            }

            // Las balas de las armas de distancia se destruyen al chocar con muros y puertas
            for (const weapon of this.weapons) {
                if (weapon instanceof LongRangeWeapon) {
                    this.level.addProjectiles(weapon.proyectiles);
                }
            }

        }

        // Las mejoras quedan sobre la sala, pero por debajo del jugador.
        this.player.setDepth(PLAYER_DEPTH);
        this.weapons.forEach(weapon => weapon.setDepth(WEAPON_DEPTH));
        this.upgrades.forEach(upgrade => upgrade.setDepth(UPGRADE_DEPTH));

        // El daño entre enemigos, jugador y armas se conecta en spawnEnemy, al crear cada enemigo

        // ------------------------------------ANIMACIONES JUGADOR-----------------------------------------
        if (!this.anims.exists("player_idle_right")) {
        // Creamos la animación de idle del jugador
        this.anims.create({
            key: "player_idle_right",
            frames: this.anims.generateFrameNumbers("player_right", { start: 0, end: 7 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: "player_idle_left",
            frames: this.anims.generateFrameNumbers("player_left", { start: 0, end: 7 }),
            frameRate: 6,
            repeat: -1
        });

        // Creamos la animación de movimiento del jugador
        this.anims.create({
            key: "player_mov_right",
            frames: this.anims.generateFrameNumbers("player_right", { start: 8, end: 13 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: "player_mov_left",
            frames: this.anims.generateFrameNumbers("player_left", { start: 8, end: 13 }),
            frameRate: 6,
            repeat: -1
        });

        // ------------------------------------ANIMACIONES ENEMIGOS-----------------------------------------
        this.anims.create({
            key: 'pop-up_hidden',
            frames: this.anims.generateFrameNumbers('pop-up', { start: 0, end: 3 }),
            frameRate: 5,
            repeat: -1
        });

        this.anims.create({
            key: 'pop-up_appear',
            frames: this.anims.generateFrameNumbers('pop-up', { start: 10, end: 17 }),
            frameRate: 13,
            repeat: 0
        });

        this.anims.create({
            key: 'pop-up_idle',
            frames: this.anims.generateFrameNumbers('pop-up', { start: 20, end: 27 }),
            frameRate: 8,
            repeat: -1
        });

        this.anims.create({
            key: 'pop-up_mov',
            frames: this.anims.generateFrameNumbers('pop-up', { start: 30, end: 37 }),
            frameRate: 11,
            repeat: -1
        });

        this.anims.create({
            key: 'pop-up_attack',
            frames: this.anims.generateFrameNumbers('pop-up', { start: 40, end: 47 }),
            frameRate: 13,
            repeat: 0
        });

        this.anims.create({
            key: 'pop-up_explode',
            frames: this.anims.generateFrameNumbers('pop-up', { start: 50, end: 59 }),
            frameRate: 12,
            repeat: 0
        });

        this.anims.create({
            key: 'pop-up_death',
            frames: this.anims.generateFrameNumbers('pop-up', { start: 60, end: 67 }),
            frameRate: 13,
            repeat: 0
        });

        this.anims.create({
            key: 'bug_idle',
            frames: this.anims.generateFrameNumbers('bug', { start: 0, end: 7 }),
            frameRate: 13,
            repeat: -1
        });

        this.anims.create({
            key: 'bug_walk',
            frames: this.anims.generateFrameNumbers('bug', { start: 14, end: 21 }),
            frameRate: 13,
            repeat: -1
        });

        this.anims.create({
            key: 'bug_attack',
            frames: this.anims.generateFrameNumbers('bug', { start: 28, end: 35 }),
            frameRate: 13,
            repeat: 0
        });

        this.anims.create({
            key: 'bug_hurt',
            frames: this.anims.generateFrameNumbers('bug', { start: 42, end: 44 }),
            frameRate: 13,
            repeat: 0
        });

        this.anims.create({
            key: 'bug_death',
            frames: this.anims.generateFrameNumbers('bug', { start: 56, end: 69 }),
            frameRate: 13,
            repeat: 0
        });

        this.anims.create({
            key: 'trojan_hidden',
            frames: this.anims.generateFrameNumbers('trojan', { start: 0, end: 3 }),
            frameRate: 13,
            repeat: -1
        });

        this.anims.create({
            key: 'trojan_appear',
            frames: this.anims.generateFrameNumbers('trojan', { start: 8, end: 14 }),
            frameRate: 13,
            repeat: 0
        });

        this.anims.create({
            key: 'trojan_idle',
            frames: this.anims.generateFrameNumbers('trojan', { start: 16, end: 19 }),
            frameRate: 13,
            repeat: -1
        });

        this.anims.create({
            key: 'trojan_walk',
            frames: this.anims.generateFrameNumbers('trojan', { start: 24, end: 31 }),
            frameRate: 13,
            repeat: -1
        });

        this.anims.create({
            key: 'trojan_attack',
            frames: this.anims.generateFrameNumbers('trojan', { start: 32, end: 38 }),
            frameRate: 13,
            repeat: 0
        });

        this.anims.create({
            key: 'trojan_hurt',
            frames: this.anims.generateFrameNumbers('trojan', { start: 40, end: 42 }),
            frameRate: 13,
            repeat: 0
        });

        this.anims.create({
            key: 'trojan_death',
            frames: this.anims.generateFrameNumbers('trojan', { start: 48, end: 55 }),
            frameRate: 13,
            repeat: 0
        });

        this.anims.create({
            key: 'spambot_idle_left',
            frames: this.anims.generateFrameNumbers('spambot_left', { start: 0, end: 5 }),
            frameRate: 9,
            repeat: -1
        });

        this.anims.create({
            key: 'spambot_idle_right',
            frames: this.anims.generateFrameNumbers('spambot_right', { start: 0, end: 5 }),
            frameRate: 9,
            repeat: -1
        });

        this.anims.create({
            key: 'spambot_mov_left',
            frames: this.anims.generateFrameNumbers('spambot_left', { start: 8, end: 13 }),
            frameRate: 11,
            repeat: -1
        });

        this.anims.create({
            key: 'spambot_mov_right',
            frames: this.anims.generateFrameNumbers('spambot_right', { start: 8, end: 13 }),
            frameRate: 11,
            repeat: -1
        });

        this.anims.create({
            key: 'spambot_attack_left',
            frames: this.anims.generateFrameNumbers('spambot_left', { start: 16, end: 23 }),
            frameRate: 10,
            repeat: 0
        });

        this.anims.create({
            key: 'spambot_attack_right',
            frames: this.anims.generateFrameNumbers('spambot_right', { start: 16, end: 23 }),
            frameRate: 10,
            repeat: 0
        });

        this.anims.create({
            key: 'spambot_hurt_left',
            frames: this.anims.generateFrameNumbers('spambot_left', { start: 24, end: 26 }),
            frameRate: 10,
            repeat: 0
        });

        this.anims.create({
            key: 'spambot_hurt_right',
            frames: this.anims.generateFrameNumbers('spambot_right', { start: 24, end: 26 }),
            frameRate: 10,
            repeat: 0
        });

        this.anims.create({
            key: 'spambot_death_left',
            frames: this.anims.generateFrameNumbers('spambot_left', { start: 32, end: 39 }),
            frameRate: 8.5,
            repeat: 0
        });

        this.anims.create({
            key: 'spambot_death_right',
            frames: this.anims.generateFrameNumbers('spambot_right', { start: 32, end: 39 }),
            frameRate: 8.5,
            repeat: 0
        });

        this.anims.create({
            key: 'spambot_proyectile_0_left',
            frames: this.anims.generateFrameNumbers('spambot_left', { start: 40, end: 42 }),
            frameRate: 14,
            repeat: -1
        });

        this.anims.create({
            key: 'spambot_proyectile_0_right',
            frames: this.anims.generateFrameNumbers('spambot_right', { start: 40, end: 42 }),
            frameRate: 14,
            repeat: -1
        });

        this.anims.create({
            key: 'spambot_proyectile_1_left',
            frames: this.anims.generateFrameNumbers('spambot_left', { start: 48, end: 50 }),
            frameRate: 14,
            repeat: -1
        });

        this.anims.create({
            key: 'spambot_proyectile_1_right',
            frames: this.anims.generateFrameNumbers('spambot_right', { start: 48, end: 50 }),
            frameRate: 14,
            repeat: -1
        });

        this.anims.create({
            key: 'corruptedTeacher_mov_left',
            frames: this.anims.generateFrameNumbers('corruptedTeacher_left', { start: 8, end: 15 }),
            frameRate: 7,
            repeat: -1
        });

        this.anims.create({
            key: 'corruptedTeacher_mov_right',
            frames: this.anims.generateFrameNumbers('corruptedTeacher_right', { start: 8, end: 15 }),
            frameRate: 7,
            repeat: -1
        });

        this.anims.create({
            key: 'corruptedTeacher_attack_left',
            frames: this.anims.generateFrameNumbers('corruptedTeacher_left', { start: 16, end: 23 }),
            frameRate: 7,
            repeat: 0
        });

        this.anims.create({
            key: 'corruptedTeacher_attack_right',
            frames: this.anims.generateFrameNumbers('corruptedTeacher_right', { start: 16, end: 23 }),
            frameRate: 7,
            repeat: 0
        });

        this.anims.create({
            key: 'corruptedTeacher_hurt_left',
            frames: this.anims.generateFrameNumbers('corruptedTeacher_left', { start: 24, end: 26 }),
            frameRate: 9,
            repeat: 0
        });

        this.anims.create({
            key: 'corruptedTeacher_hurt_right',
            frames: this.anims.generateFrameNumbers('corruptedTeacher_right', { start: 24, end: 26 }),
            frameRate: 9,
            repeat: 0
        });

        this.anims.create({
            key: 'corruptedTeacher_death_left',
            frames: this.anims.generateFrameNumbers('corruptedTeacher_left', { start: 32, end: 39 }),
            frameRate: 7,
            repeat: 0
        });

        this.anims.create({
            key: 'corruptedTeacher_death_right',
            frames: this.anims.generateFrameNumbers('corruptedTeacher_right', { start: 32, end: 39 }),
            frameRate: 7,
            repeat: 0
        });

        // ------------------------------------ANIMACIONES ARMAS-----------------------------------------
        // Creamos las animaciones de ataque de las armas (frames y duraciones de sus .tsx)
        Weapon.createFireAnimations(this);

        //Creamos animaciones de idle de las armas que aparecen en el suelo
        this.anims.create({
            key: "MechanicalKeyboard_idle",
            frames: this.anims.generateFrameNames("FloorWeapons", { start: 0, end: 3 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: 'MechanicalKeyboard_impact',
            frames: this.anims.generateFrameNames('MechanicalKeyboard', { start: 12, end: 17 }),
            frameRate: 12,
            repeat: 0
        });

        this.anims.create({
            key: "CPU_idle",
            frames: this.anims.generateFrameNames("FloorWeapons", { start: 4, end: 7 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: 'CPU_impact',
            frames: this.anims.generateFrameNames('CPU', { start: 12, end: 17 }),
            frameRate: 12,
            repeat: 0
        });

        this.anims.create({
            key: "HDMICable_idle",
            frames: this.anims.generateFrameNames("FloorWeapons", { start: 8, end: 11 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: 'HDMICable_impact',
            frames: this.anims.generateFrameNames('HDMICable', { start: 12, end: 17 }),
            frameRate: 12,
            repeat: 0
        });

        this.anims.create({
            key: "CommandUSB_idle",
            frames: this.anims.generateFrameNames("FloorWeapons", { start: 12, end: 15 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: "PortablePrinter_idle",
            frames: this.anims.generateFrameNames("FloorWeapons", { start: 16, end: 19 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: "Router_idle",
            frames: this.anims.generateFrameNames("FloorWeapons", { start: 20, end: 23 }),
            frameRate: 6,
            repeat: -1
        });

        // Creamos animaciones de los proyectiles de las armas
        this.anims.create({
            key: "CommandUSB_proyectile",
            frames: this.anims.generateFrameNames("CommandUSBProyectile", { start: 0, end: 3 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: "PortablePrinter_proyectile",
            frames: this.anims.generateFrameNames("PortablePrinterProyectile", { start: 0, end: 3 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: "Router_proyectile",
            frames: this.anims.generateFrameNames("RouterProyectile", { start: 0, end: 3 }),
            frameRate: 6,
            repeat: -1
        });

        // ------------------------------------ANIMACIONES PUZZLES-----------------------------------------
        this.anims.create({
            key: "puzzle_entity_on",
            frames: this.anims.generateFrameNumbers("puzzleEntity", { start: 0, end: 3 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: "puzzle_entity_off",
            frames: this.anims.generateFrameNumbers("puzzleEntity", { start: 4, end: 11 }),
            frameRate: 12,
            repeat: 0
        });

        // ------------------------------------ANIMACIONES TIER-UPS-----------------------------------------
        this.anims.create({
            key: "tier_up_active",
            frames: this.anims.generateFrameNumbers("tier_up_active", { start: 0, end: 11 }),
            frameRate: 7,
            repeat: 0
        });

        this.anims.create({
            key: "tier_up_inactive",
            frames: this.anims.generateFrameNumbers("tier_up_inactive", { start: 0, end: 11 }),
            frameRate: 7,
            repeat: 0
        });

        // ------------------------------------ANIMACIONES MEJORAS-----------------------------------------
        this.anims.create({
            key: "Antivirus_idle",
            frames: this.anims.generateFrameNames("Antivirus", { start: 0, end: 7 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: "Overclock_idle",
            frames: this.anims.generateFrameNames("Overclock", { start: 0, end: 7 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: "Luck_idle",
            frames: this.anims.generateFrameNames("Luck", { start: 0, end: 7 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: "CrackedLicense_idle",
            frames: this.anims.generateFrameNames("CrackedLicense", { start: 0, end: 7 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: "Turbo_idle",
            frames: this.anims.generateFrameNames("Turbo", { start: 0, end: 7 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: "Antivirus_collected",
            frames: this.anims.generateFrameNumbers("Antivirus_collected", { start: 0, end: 15 }),
            frameRate: 10,
            repeat: 0
        });

        this.anims.create({
            key: "Overclock_collected",
            frames: this.anims.generateFrameNumbers("Overclock_collected", { start: 0, end: 15 }),
            frameRate: 10,
            repeat: 0
        });

        this.anims.create({
            key: "Luck_collected",
            frames: this.anims.generateFrameNumbers("Luck_collected", { start: 0, end: 15 }),
            frameRate: 10,
            repeat: 0
        });

        this.anims.create({
            key: "CrackedLicense_collected",
            frames: this.anims.generateFrameNumbers("CrackedLicense_collected", { start: 0, end: 15 }),
            frameRate: 10,
            repeat: 0
        });

        this.anims.create({
            key: "Turbo_collected",
            frames: this.anims.generateFrameNumbers("Turbo_collected", { start: 0, end: 15 }),
            frameRate: 10,
            repeat: 0
        });

        // ------------------------------------ANIMACIÓN APARICIÓN ENEMIGOS-----------------------------------------
        this.anims.create({
            key: 'spawn_effect',
            frames: this.anims.generateFrameNumbers('spawn_effect', { start: 0, end: 11 }),
            frameRate: 14,      // 12 fotogramas a 14 por segundo: algo menos de 1 segundo
            repeat: 0           // Una sola vez
        });
        }

        // Animaciones del jefe final y de sus ataques
        Boss.createAnimations(this);

        // Primera oleada de cada sala, congelada hasta que entre el jugador.
        // Va al final porque los enemigos usan las animaciones creadas justo arriba
        this.level.spawnFirstWaves((name, x, y) => this.spawnEnemy(name, x, y));

        // Cartel con el nivel en el que estamos
        this.showLevelBanner();

        // En la sala del jefe el jugador llega por un portal
        if (this.isBossLevel) {
            this.playBossEntrance();
        }

    }


    // Actualiza la escena en cada frame.
    update() {
        // Si el jugador ha muerto ya está destruido (sin body): se cambia de escena
        // y no se actualiza nada más, porque las salas usarían su body
        if (this.player && this.player.isDead) {
            this.preserveCombatMusicForDefeat = true;
            this.scene.start('DefeatMenu', {
                combatMusic: this.combatMusic,
                stats: this.getRunSummary()
            });
            return;
        }

        if (this.hud && this.player) {
            const target = this.getInteractuableTarget();
            if (target instanceof Upgrade) this.upgradePreview.show(target.imgKey);
            else this.upgradePreview.hide();
            this.hud.update(this.player, target);
        }

        // Barra de vida del jefe
        if (this.bossBar) {
            this.bossBar.update();
        }

        // Las salas lanzan sus oleadas y abren o cierran sus puentes.
        // Mientras el jugador sale del portal de entrada la pelea todavía no empieza
        if (!this.bossIntro) {
            this.level.update(this.player, (name, x, y) => this.spawnEnemy(name, x, y));
        }
    }

    // Crea un enemigo a partir del nombre que tiene en Tiled (propiedad enemy de los EnemySpawn).
    // Cada enemigo tiene sus valores (vida, daño, velocidad...) como constantes en su propia clase
    createEnemy(name, x, y) {
        switch (name) {
            case 'Popup':
                return new Popup(this, x, y, this.player);
            case 'Bug':
                return new Bug(this, x, y, this.player);
            case 'Trojan':
                return new Trojan(this, x, y, this.player);
            case 'Spambot':
                return new Spambot(this, x, y, this.player);
            case 'CorruptedTeacher':
                return new CorruptedTeacher(this, x, y, this.player);
            case 'Boss':
                return new Boss(this, x, y, this.player);
        }
        console.error('Enemigo desconocido en Tiled:', name);
        return null;
    }

    /**
     * Construye un arma a partir del ID del catálogo de tienda.
     * Los proyectiles de armas a distancia se registran con el nivel para que respeten sus muros.
     */
    createWeapon(name, x, y) {
        let weapon;
        switch (name) {
            case 'MechanicalKeyboard':
                weapon = new MechanicalKeyboard(this, x, y);
                break;
            case 'CPU':
                weapon = new CPU(this, x, y);
                break;
            case 'HDMICable':
                weapon = new HDMICable(this, x, y);
                break;
            case 'CommandUSB':
                weapon = new CommandUSB(this, x, y);
                break;
            case 'PortablePrinter':
                weapon = new PortablePrinter(this, x, y);
                break;
            case 'Router':
                weapon = new Router(this, x, y);
                break;
            default:
                console.error('Arma desconocida en la tienda:', name);
                return null;
        }

        if (weapon instanceof LongRangeWeapon) {
            this.level.addProjectiles(weapon.proyectiles);
        }

        // Si ya hay enemigos en el nivel, el arma nueva también les hace daño
        this.connectWeapon(weapon);
        return weapon;
    }

    handleWeaponProjectileHit(enemyBox, proyectile) {
        if (!proyectile.active || proyectile.hitEnemies.has(enemyBox.owner)) return;

        proyectile.hitEnemies.add(enemyBox.owner);
        this.sound.play(
            `projectileImpact${Phaser.Math.Between(1, 8)}`,
            { volume: PROJECTILE_SOUND_VOLUME }
        );
        enemyBox.owner.takeDamage(proyectile.getData('damage'));

        if (proyectile.enemiesPenetrated <= 0) proyectile.destroy();
        else proyectile.enemiesPenetrated--;
    }

    // Método que ajusta las estadísticas del enemigo en base al nivel
    applyEnemyLevelScaling(enemy) {
        
        if (this.isBossLevel || this.levelNumber <= 1) return;
        const levelStep = this.levelNumber - 1;

        const healthMultiplier = 1 + ENEMY_HEALTH_PER_LEVEL * levelStep;
        const damageMultiplier = 1 + ENEMY_DAMAGE_PER_LEVEL * levelStep;
        const speedMultiplier = 1 + ENEMY_SPEED_PER_LEVEL * levelStep;
        const attackSpeedMultiplier = 1 + ENEMY_ATTACK_SPEED_PER_LEVEL * levelStep;

        enemy.maxHealth = Math.ceil(enemy.maxHealth * healthMultiplier);
        enemy.health = enemy.maxHealth;
        enemy.damage *= damageMultiplier;
        enemy.speed *= speedMultiplier;
        enemy.attackSpeed *= attackSpeedMultiplier;

        if (Number.isFinite(enemy.proyectileSpeed)) {
            enemy.proyectileSpeed *= speedMultiplier;
        }
    }

    // Crea un enemigo y lo conecta con el jugador y las armas. La llama Room al lanzar una oleada.
    // Devuelve el enemigo para que la sala lo cuente y lo haga chocar con sus muros
    spawnEnemy(name, x, y) {
        const enemy = this.createEnemy(name, x, y);
        this.applyEnemyLevelScaling(enemy);
        enemy.setDepth(ENEMY_DEPTH);
        this.enemies.push(enemy);

        // Guardamos los overlaps del enemigo para borrarlos cuando se destruya
        // (si no, se quedan en el mundo de físicas comprobando un enemigo que ya no existe)
        enemy.overlaps = [];
        enemy.once('destroy', () => {
            for (const overlap of enemy.overlaps) {
                overlap.destroy();
            }
            enemy.overlaps = [];

            const index = this.enemies.indexOf(enemy);
            if (index !== -1) {
                this.enemies.splice(index, 1);
            }
        });
        // La recompensa se concede solo cuando el enemigo anuncia su primera muerte.
        // También se cuenta para la pantalla final
        enemy.once('death', () => {
            this.rewardEnemy();
            this.runStats.kills++;
        });

        // El daño se comprueba con las hurtboxes (cubren el dibujo), no con los body (que van en los pies).
        // Owner es la entidad a la que pertenece cada hurtbox

        // 1) Daño del enemigo al jugador al tocarlo
        const playerOverlap = this.physics.add.overlap(enemy.hurtbox, this.player.hurtbox, (enemyBox, playerBox) => {
            if (enemyBox.owner.active && enemyBox.owner.canAttack()) {
                playerBox.owner.takeDamage(enemyBox.owner.damage);
            }
        });
        enemy.overlaps.push(playerOverlap);

        // 2) Proyectiles del enemigo, si dispara
        if (enemy.proyectiles) {
            const projectileOverlap = this.physics.add.overlap(this.player.hurtbox, enemy.proyectiles, (playerBox, proyectile) => {
                if (enemy.active && enemy.canAttack()) {
                    if (enemy instanceof Spambot) {
                        this.sound.play(
                            `usbFireZap${Phaser.Math.Between(1, 2)}`,
                            { volume: ENEMY_PROJECTILE_SOUND_VOLUME }
                        );
                    }
                    playerBox.owner.takeDamage(enemy.damage);
                }
                proyectile.destroy();
            });
            enemy.overlaps.push(projectileOverlap);
        }

        // 3) Daño de cada arma al enemigo
        for (const weapon of this.weapons) {
            this.connectWeaponWithEnemy(weapon, enemy);
        }

        return enemy;
    }

    // Hace que un arma pueda dañar a un enemigo
    connectWeaponWithEnemy(weapon, enemy) {
        let overlap;
        if (weapon instanceof ShortRangeWeapon) {
            // Corto alcance: el arma golpea una vez a cada enemigo por ataque
            overlap = this.physics.add.overlap(enemy.hurtbox, weapon, (enemyBox, hitWeapon) => {
                if (!hitWeapon.enemiesAffectedByHit.has(enemyBox.owner)) {
                    hitWeapon.enemiesAffectedByHit.add(enemyBox.owner);
                    enemyBox.owner.takeDamage(hitWeapon.getDamage());
                    hitWeapon.playImpactSound();
                }
            });
        }
        else {
            // Distancia: overlap (y no collider) para que el proyectil no empuje a la hurtbox
            overlap = this.physics.add.overlap(enemy.hurtbox, weapon.proyectiles, (enemyBox, proyectile) => {
                this.handleWeaponProjectileHit(enemyBox, proyectile);
            });
        }
        enemy.overlaps.push(overlap);
    }

    // Hace que un arma nueva pueda dañar a todos los enemigos que ya están en el nivel
    // (también a los que esperan congelados a que entre el jugador; los destruidos ya no están en la lista)
    connectWeapon(weapon) {
        for (const enemy of this.enemies) {
            this.connectWeaponWithEnemy(weapon, enemy);
        }
    }

    // Da una moneda base; Suerte tiene una probabilidad del 50 % de duplicar esa recompensa.
    rewardEnemy() {
        const coinsEarned = this.player.lucky && Math.random() < LUCKY_DOUBLE_COIN_CHANCE
            ? COINS_PER_ENEMY * LUCKY_COIN_MULTIPLIER
            : COINS_PER_ENEMY;
        this.player.gold += coinsEarned;
        this.sound.play(
            `goldPickup${Phaser.Math.Between(1, 3)}`,
            { volume: GOLD_SOUND_VOLUME }
        );
        this.hud.showGoldReward(coinsEarned);
    }

    getInteractuableTarget() {
        if (!this.player) return null;

        const candidates = [
            ...this.weapons.filter(weapon => weapon.active && !weapon.taken),
            ...this.upgrades.filter(upgrade => upgrade.active),
            ...this.puzzles.filter(puzzle => puzzle.active && !puzzle.puzzleState.used)
        ];

        // El portal solo se puede usar cuando ya se ha abierto
        if (this.portal && this.portal.isOpen && !this.portal.used) {
            candidates.push(this.portal);
        }

        let closest = null;
        let closestDistance = Infinity;

        for (const item of candidates) {
            const distance = Phaser.Math.Distance.Between(
                this.player.x, this.player.y,
                item.x, item.y
            );

            if (distance <= item.interactionRadius && distance < closestDistance) {
                closest = item;
                closestDistance = distance;
            }
        }
        return closest;
    }

    /**
     * Crea un arma al azar en el punto especficado
     * Se usa para crear un arma al completar un puzzle con exito
     * @param {number} x - Coordenada x para la creación del arma
     * @param {number} y - Coordenada y para la creación del arma
     */
    createRandomWeapon(x, y) {
        const weaponIndex = Phaser.Math.Between(0, RANDOM_WEAPON_TYPES.length - 1);
        const RandomWeapon = RANDOM_WEAPON_TYPES[weaponIndex];
        const weapon = new RandomWeapon(this, x, y);
        this.weapons.push(weapon);
        weapon.setDepth(WEAPON_DEPTH);
        
        // Las balas chocan con los muros (una sola vez por arma, no una por enemigo)
        if (weapon instanceof LongRangeWeapon) {
            this.level.addProjectiles(weapon.proyectiles);
        }

        // Activamos las colisiones con los enemigos que ya están en el nivel
        this.connectWeapon(weapon);
    }

    /**
     * Método que aplica la mejora seleccionada por el jugador sobre este
     * @param {string} upgrade - Mejora que se va a aplicar 
     */
    applyReward(upgrade) {
        Upgrade.applyToPlayer(this.player, upgrade);
        Upgrade.playCollectedEffect(this, this.player.x, this.player.y, upgrade, this.player.depth + 1);
    }

    // ------------------------------------CAMBIO DE NIVEL-----------------------------------------

    // Se llama cada vez que se limpia una sala (evento 'roomCleared' que lanza Room)
    onRoomCleared(room) {
        if (!this.isBossLevel) {
            this.sound.getAllPlaying()
                .filter(sound => sound !== this.mainGameMusic && sound !== this.combatMusic)
                .forEach(sound => sound.stop());
            this.scene.launch('RewardsMenu');
            this.scene.pause();
        }

        // Si ya no queda ninguna sala con enemigos, se abre la grieta en la sala recién limpiada
        if (this.level.isCleared() && !this.portal) {
            this.spawnPortal(room);
        }
    }

    // Para los sonidos al salir de la partida o al abrir la tienda.
    // La música indicada se conserva, y los sonidos cortos de SOUNDS_THAT_FINISH se dejan terminar
    // (si no, el grito de muerte o el sonido del portal se cortarían en el mismo frame en que empiezan)
    stopSoundsExcept(musicToKeep) {
        for (const sound of this.sound.getAll()) {
            if (sound === musicToKeep) {
                continue;
            }

            let letFinish = false;
            for (const prefix of SOUNDS_THAT_FINISH) {
                if (sound.key.startsWith(prefix)) {
                    letFinish = true;
                }
            }

            if (!letFinish) {
                sound.stop();
            }
        }
    }

    startCombatMusic() {
        this.mainGameMusic.stop();
        if (!this.combatMusic.isPlaying) {
            this.combatMusic.play();
        }
    }

    stopCombatMusic() {
        this.combatMusic.stop();
        this.mainGameMusic.play();
    }

    resumeCombatMusic() {
        const combatIsActive = this.level.rooms.some(
            room => room.state === 'wave1' || room.state === 'wave2'
        );
        if (combatIsActive) {
            this.startCombatMusic();
        } else if (!this.mainGameMusic.isPlaying) {
            this.mainGameMusic.play();
        }
    }

    // Llegada a la sala del jefe: se abre una grieta en el punto "Portal de entrada" de Tiled (tipo EntryPortal)
    // y el jugador sale de ella cuando ya está abierta. Después la grieta se desvanece
    playBossEntrance() {
        const spot = this.level.entryPortal;
        this.bossIntro = true;

        // El jugador (y su arma) no se ve ni se mueve hasta que la grieta se abre
        this.player.setVisible(false);
        this.player.blockMovement();
        if (this.player.weapon) {
            this.player.weapon.setVisible(false);
        }

        // Es una grieta de entrada: no se puede usar para salir
        const entrance = new Portal(this, spot.x, spot.y, () => {});
        entrance.used = true;
        entrance.setDepth(PORTAL_DEPTH);

        entrance.once('animationcomplete-portal_open', () => {
            this.sound.play(
                `portalEnter${Phaser.Math.Between(1, 3)}`,
                { volume: PORTAL_SOUND_VOLUME }
            );
            this.player.setVisible(true);
            this.player.unblockMovement();
            if (this.player.weapon) {
                this.player.weapon.setVisible(true);
            }
            this.bossIntro = false;

            this.tweens.add({
                targets: entrance,
                alpha: 0,
                delay: PORTAL_FADE_DELAY_MS,
                duration: PORTAL_FADE_DURATION_MS,
                onComplete: () => entrance.destroy()
            });
        });
    }

    // Aparece el jefe (lo avisa Room): se muestra su barra de vida arriba
    onBossSpawned(boss) {
        this.bossBar = new BossBar(this, boss, BOSS_NAME);
        boss.once('destroy', () => {
            this.bossBar = null;
        });
    }

    // Crea el portal. En un nivel normal lleva a la tienda; en la sala del jefe, al final del juego
    spawnPortal(room) {
        const position = this.findPortalPosition(room);

        let onEnter;
        if (this.isBossLevel) {
            onEnter = () => this.finishGame();
        }
        else {
            onEnter = () => this.goToShop();
        }

        this.portal = new Portal(this, position.x, position.y, onEnter);
        // Encima del suelo y de la sala, pero por debajo del jugador
        this.portal.setDepth(PORTAL_DEPTH);
    }

    // Busca dónde poner el portal: el centro de la sala si está libre; si no, donde está el jugador
    findPortalPosition(room) {
        const x = room.bounds.centerX;
        const y = room.bounds.centerY + PORTAL_POSITION_Y_OFFSET; // y son los pies: así la grieta queda centrada en la sala

        // Se comprueba el centro de la grieta y sus pies en las capas que chocan
        const layers = [room.walls, room.decor];
        let blocked = false;
        for (const layer of layers) {
            const feetTile = layer.getTileAtWorldXY(x, y - PORTAL_FEET_OFFSET_Y);
            const centerTile = layer.getTileAtWorldXY(x, y - PORTAL_CENTER_OFFSET_Y);
            if ((feetTile && feetTile.collides) || (centerTile && centerTile.collides)) {
                blocked = true;
            }
        }

        if (blocked) {
            return { x: this.player.x, y: this.player.y };
        }
        return { x: x, y: y };
    }

    // Portal de un nivel normal: se abre la tienda encima del nivel, que queda en pausa.
    // La tienda usa el mismo jugador (vida, oro, armas)
    goToShop() {
        this.stopSoundsExcept(null);
        this.scene.launch('ShopScene', { previousScene: 'MainGame' });
        this.scene.pause();
    }

    // La tienda avisa con 'shop-portal-interaction' cuando se usa uno de sus portales
    onShopPortal(data) {
        if (data.portal === 'exit') {
            this.goToNextLevel();
        }
    }

    // Guarda el jugador y vuelve a crear la escena con el siguiente nivel (o la sala del jefe)
    goToNextLevel() {
        const savedPlayer = this.savePlayerState();
        this.scene.stop('ShopScene');
        this.scene.restart({ levelNumber: this.levelNumber + 1, savedPlayer: savedPlayer });
    }

    // Texto de la grieta de la tienda: a dónde lleva
    getNextLevelText() {
        const next = this.levelNumber + 1;
        if (next > LEVEL_COUNT) {
            return 'Lleva a la sala del jefe final.';
        }
        return 'Lleva al nivel ' + next + ' de ' + LEVEL_COUNT + '.';
    }

    // Portal de la sala del jefe: fin del juego
    finishGame() {
        this.stopSoundsExcept(null);
        this.scene.start('Victory', this.getRunSummary());
    }

    // Resumen de la partida para las pantallas de victoria y de derrota
    getRunSummary() {
        const weapons = [];
        for (const weapon of this.player.weapons) {
            if (weapon) {
                weapons.push({ name: weapon.imgKey, tier: weapon.tier });
            }
        }

        // Dónde ha llegado el jugador: "2 / 3" o "Jefe" en la sala del jefe final
        let level = this.levelNumber + ' / ' + LEVEL_COUNT;
        if (this.isBossLevel) {
            level = 'Jefe';
        }

        return {
            time: Date.now() - this.runStats.startTime,
            kills: this.runStats.kills,
            gold: this.player.gold,
            upgrades: this.player.upgradeList.length,
            weapons: weapons,
            level: level
        };
    }

    // Copia lo que el jugador debe conservar entre niveles. Las armas se guardan como
    // nombre + tier, porque los objetos de la escena se borran al reiniciarla
    savePlayerState() {
        const player = this.player;

        const weapons = [];
        for (const weapon of player.weapons) {
            if (weapon) {
                weapons.push({ name: weapon.imgKey, tier: weapon.tier });
            }
            else {
                weapons.push(null);
            }
        }

        return {
            health: player.health,
            maxHealth: player.maxHealth,
            damage: player.damage,
            attackSpeed: player.attackSpeed,
            gold: player.gold,
            shopDiscount: player.shopDiscount,
            lucky: player.lucky,
            upgradeList: [...player.upgradeList],
            weapons: weapons,
            activeSlot: player.activeSlot,
            runStats: { ...this.runStats }
        };
    }

    // Deja al jugador nuevo igual que estaba al final del nivel anterior
    restorePlayerState(saved) {
        const player = this.player;

        player.maxHealth = saved.maxHealth;
        player.health = saved.health;
        player.damage = saved.damage;
        player.attackSpeed = saved.attackSpeed;
        player.gold = saved.gold;
        player.shopDiscount = saved.shopDiscount;
        player.lucky = saved.lucky;
        player.upgradeList = [...saved.upgradeList];

        // Se vuelve a crear cada arma, se sube a su tier y se pone en su ranura, ya en la mano
        for (let slot = 0; slot < saved.weapons.length; slot++) {
            const data = saved.weapons[slot];
            if (!data) {
                continue;
            }

            const weapon = this.createWeapon(data.name, player.x, player.y);
            if (!weapon) {
                continue;
            }
            while (weapon.tier < data.tier) {
                weapon.tierUp();
            }

            // Igual que al recoger un arma del suelo
            weapon.taken = true;
            weapon.stop();
            weapon.setTexture(weapon.imgKey, 0);
            weapon.setGripOrigin();
            weapon.setScale(weapon.spriteData.heldScale ?? WEAPON_SCALE);

            // Solo se ve el arma de la ranura activa
            weapon.setVisible(slot === saved.activeSlot);

            player.weapons[slot] = weapon;
            this.weapons.push(weapon);
        }

        player.activeSlot = saved.activeSlot;
    }

    // Muestra unos segundos en qué nivel estamos
    showLevelBanner() {
        let text = 'NIVEL ' + this.levelNumber + ' / ' + LEVEL_COUNT;
        if (this.isBossLevel) {
            text = 'JEFE FINAL';
        }

        const font = getComputedStyle(document.documentElement).getPropertyValue('--font-term').trim();
        const banner = this.add.text(this.scale.width / 2, LEVEL_BANNER_Y, text, {
            fontFamily: font || 'monospace',
            fontSize: '20px',
            color: '#5dff3a',
            stroke: '#17121b',
            strokeThickness: 4
        }).setOrigin(0.5).setScrollFactor(0).setDepth(UI_DEPTH);

        // Se queda un momento y desaparece poco a poco
        this.tweens.add({
            targets: banner,
            alpha: 0,
            delay: LEVEL_BANNER_DELAY_MS,
            duration: LEVEL_BANNER_DURATION_MS,
            onComplete: () => banner.destroy()
        });
    }

    Glitch(options = {}) {
        const {
            x = 0,
            y = 0,
            colors = [0xff2d95, 0x00e5ff, 0x5dff3a],
            bandCount = DEFAULT_GLITCH_BAND_COUNT,
            duration = DEFAULT_GLITCH_DURATION_MS,
            interval = DEFAULT_GLITCH_INTERVAL_MS,
            overlayAlpha = DEFAULT_GLITCH_OVERLAY_ALPHA,
            bandAlpha = DEFAULT_GLITCH_BAND_ALPHA,
            depth = DEFAULT_GLITCH_DEPTH
        } = options;

        const width = options.width === undefined ? this.scale.width : options.width;
        const height = options.height === undefined ? this.scale.height : options.height;

        if (this.glitchEvent) {
            this.glitchEvent.remove(false);
            this.glitchEvent = null;
        }

        if (this.glitchObjects) {
            this.glitchObjects.forEach((object) => object.destroy());
        }

        const overlay = this.add.rectangle(x, y, width, height, colors[0], overlayAlpha)
            .setOrigin(0)
            .setScrollFactor(0)
            .setDepth(depth);

        const bands = Array.from({ length: bandCount }, (_, index) =>
            this.add.rectangle(x, y, 1, 1, colors[index % colors.length], bandAlpha)
                .setOrigin(0)
                .setScrollFactor(0)
                .setDepth(depth + 1)
        );

        this.glitchObjects = [overlay, ...bands];

        const totalSteps = Math.max(GLITCH_MIN_TOTAL_STEPS, Math.ceil(duration / interval));
        let step = 0;

        this.glitchEvent = this.time.addEvent({
            delay: interval,
            repeat: totalSteps - 1,
            callback: () => {
                step++;
                overlay.setAlpha(step % 2 === 0 ? overlayAlpha * GLITCH_OVERLAY_FLICKER_ALPHA : overlayAlpha);

                bands.forEach((band) => {
                    const bandWidth = Phaser.Math.Between(
                        Math.max(
                            GLITCH_MIN_VISIBLE_BAND_SIZE,
                            Math.ceil(width * GLITCH_MIN_BAND_WIDTH_RATIO)
                        ),
                        Math.max(GLITCH_MIN_VISIBLE_BAND_SIZE, Math.floor(width))
                    );
                    const bandHeight = Math.min(
                        height,
                        Phaser.Math.Between(2, 12)
                    );
                    const color = colors[Phaser.Math.Between(0, colors.length - 1)];

                    band
                        .setFillStyle(color, bandAlpha)
                        .setPosition(
                            x + Phaser.Math.Between(
                                0,
                                Math.max(0, width - bandWidth)
                            ),
                            y + Phaser.Math.Between(
                                0,
                                Math.max(0, height - bandHeight)
                            )
                        )
                        .setSize(bandWidth, bandHeight);
                });

                if (step >= totalSteps) {
                    this.glitchEvent = null;
                    this.glitchObjects.forEach((object) => object.destroy());
                    this.glitchObjects = [];
                }
            }
        });
    }
}
