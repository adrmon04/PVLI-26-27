//-------------------------------------Entidades-----------------------------------------
import Player from '../Entities/Player/Player.js';
import Enemy from '../Entities/Enemies/Enemy.js';
import Upgrade from '../Entities/Upgrades/Upgrade.js';

// ------------------------------------Nivel-----------------------------------------
import Level from '../World/Level.js';

// ------------------------------------Armas-----------------------------------------
import ShortRangeWeapon from '../Entities/Weapons/ShortRange/ShortRangeWeapon.js';
import LongRangeWeapon from '../Entities/Weapons/LongRange/LongRangeWeapon.js';
import Weapon from '../Entities/Weapons/Weapon.js';

// ------------------------------------UI-----------------------------------------
import HUD from '../UI/HUD.js';
import Popup from '../Entities/Enemies/Types/PopUP.js';
import Bug from '../Entities/Enemies/Types/Bug.js';
import Trojan from '../Entities/Enemies/Types/Trojan.js';
import Spambot from '../Entities/Enemies/Types/Spambot.js';
import CorruptedTeacher from '../Entities/Enemies/Types/CorruptedTeacher.js';
import CommandUSB from '../Entities/Weapons/LongRange/CommandUSB.js';
import PortablePrinter from '../Entities/Weapons/LongRange/PortablePrinter.js';
import Router from '../Entities/Weapons/LongRange/Router.js';
import MechanicalKeyboard from '../Entities/Weapons/ShortRange/MechanicalKeyboard.js';
import CPU from '../Entities/Weapons/ShortRange/CPU.js';
import HDMICable from '../Entities/Weapons/ShortRange/HDMICable.js';
import Puzzle from '../World/Puzzle.js';

/**
 * Escena principal.
 * @extends Phaser.Scene
 */
export default class MainGame extends Phaser.Scene {

    // Inicializa los datos de la instancia.
    constructor() {
        super({ key: 'MainGame' });
    }

    // Preload - método de las escenas donde se pueden cargar los recursos que necesitaremos
    preload() {
        // Cargamos el nivel y todas sus salas
        Level.preload(this);

        // Cargamos la hoja de sprites del jugador
        this.load.spritesheet("player_right", "assets/images/entities/player/player_right.png", {
            frameWidth: 192,
            frameHeight: 192
        });

        this.load.spritesheet("player_left", "assets/images/entities/player/player_left.png", {
            frameWidth: 192,
            frameHeight: 192
        });

        // Hojas de sprites de las armas equipadas (imágenes escaladas x4)
        this.load.spritesheet("MechanicalKeyboard", "assets/images/weapons/combat/mechanicalKeyboard.png", {
            frameWidth: 640,
            frameHeight: 640
        });

        this.load.spritesheet("CPU", "assets/images/weapons/combat/cPU.png", {
            frameWidth: 640,
            frameHeight: 640
        });

        this.load.spritesheet("HDMICable", "assets/images/weapons/combat/hDMICable.png", {
            frameWidth: 640,
            frameHeight: 256
        });

        this.load.spritesheet("CommandUSB", "assets/images/weapons/combat/commandUSB.png", {
            frameWidth: 384,
            frameHeight: 384
        });

        this.load.spritesheet("PortablePrinter", "assets/images/weapons/combat/portablePrinter.png", {
            frameWidth: 384,
            frameHeight: 384
        });

        this.load.spritesheet("Router", "assets/images/weapons/combat/router.png", {
            frameWidth: 384,
            frameHeight: 384
        });

        // Armas que aparecen en el suelo (4 columnas x 6 filas, una fila por arma)
        this.load.spritesheet("FloorWeapons", "assets/images/weapons/objects/floorWeapons.png", {
            frameWidth: 384,
            frameHeight: 256
        });

        // Hojas de sprites de los proyectiles (frames 0-3: proyectil en vuelo, 5-9: impacto)
        this.load.spritesheet("CommandUSBProyectile", "assets/images/weapons/proyectiles/commandUSB_proyectile.png", {
            frameWidth: 128,
            frameHeight: 128
        });
        this.load.spritesheet("PortablePrinterProyectile", "assets/images/weapons/proyectiles/portablePrinter_proyectile.png", {
            frameWidth: 128,
            frameHeight: 128
        });
        this.load.spritesheet("RouterProyectile", "assets/images/weapons/proyectiles/router_proyectile.png", {
            frameWidth: 128,
            frameHeight: 128
        });

        // assets del HUD
        // Cargarmos la barra de vida
        this.load.image('hudPila', 'assets/images/hud/iconoPila.png');
        this.load.spritesheet('hudPilaBarra', 'assets/images/hud/iconoPilaBarra.png', {
            frameWidth: 7,
            frameHeight: 20
        });

        // Cargarmos la moneda
        this.load.spritesheet('hudCoin', 'assets/images/hud/iconoMoneda.png', {
            frameWidth: 16,
            frameHeight: 16
        });

        // Cargarmos los slots de armas
        this.load.spritesheet('hudWeaponSlot', 'assets/images/hud/iconoArma.png', {
            frameWidth: 48,
            frameHeight: 48
        });

        // Cargamos el boton de interacción
        this.load.spritesheet('InteractionButton', 'assets/images/hud/botonInteractuarSheet.png',{
            frameWidth: 24,
            frameHeight: 28
        });

        // Cargamos la hoja de sprites del enemigo Pop-up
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

        // Hojas de sprites del enemigo Spambot
        this.load.spritesheet('spambot_right', 'assets/images/entities/enemies/spambot_a/spambot_a_right_spritesheet.png', {
            frameWidth: 144,
            frameHeight: 130
        });
        this.load.spritesheet('spambot_left', 'assets/images/entities/enemies/spambot_a/spambot_a_left_spritesheet.png', {
            frameWidth: 144,
            frameHeight: 130
        });

        // Hoja de sprites del profesor corrupto
        this.load.spritesheet('corruptedTeacher_right', 'assets/images/entities/enemies/profesor_a/professor_a_right_spritesheet.png', {
            frameWidth: 285,
            frameHeight: 324
        });
        this.load.spritesheet('corruptedTeacher_left', 'assets/images/entities/enemies/profesor_a/professor_a_left_spritesheet.png', {
            frameWidth: 285,
            frameHeight: 324
        });

        // Hojas de sprites de las mejoras (8 frames de 800x1000)
        ['Antivirus', 'Overclock', 'Turbo', 'Luck', 'CrackedLicense'].forEach(key => {
            this.load.spritesheet(key, `assets/images/upgrades/${key}.png`, {
                frameWidth: 800,
                frameHeight: 1000
            });
        });

        // Sprites para el puzle
        this.load.spritesheet('puzzleEntity', 'assets/images/hUD/puzzleEntity.png', {
            frameWidth: 64, 
            frameHeight: 64
        });
        this.load.image('puzzlePanel', 'assets/images/hUD/puzzlePanel.png');
        this.load.spritesheet('puzzleButtons', 'assets/images/hUD/puzzleButtons.png', {
            frameWidth: 32,
            frameHeight: 32
        });
    }

    // Create - método de las escenas que se llama una vez la escena está instanciada
    create() {
        // Creamos el nivel y añadimos las entidades a todas las salas
        this.level = new Level(this);

        const pauseOnEscape = (event) => {
            if (event.code !== 'Escape' || this.scene.isPaused('MainGame')) return;

            event.preventDefault();
            this.sound.pauseAll();
            this.scene.launch('PauseMenu');
            this.scene.pause();
        };
        window.addEventListener('keydown', pauseOnEscape, true);
        this.events.once('shutdown', () => {
            window.removeEventListener('keydown', pauseOnEscape, true);
        });

        // Creamos el jugador en el centro del suelo de Sala1 y lo añadimos a la escena
        this.player = new Player(this, 976, 880);

        // Creamos enemigos
        this.enemies = [
            // new Spambot(this, this.player.x + 200, this.player.y, this.player),
        ];

        this.puzzles = [
            new Puzzle(this, this.player.x + 400, this.player.y),
        ]
        this.puzzles.forEach(puzzle => {
            this.physics.add.collider(this.player, puzzle);
        });

        // Agregacion de entidades(esto se hara en el futuro con una funcion en level)
        this.level.addEntity(this.player);
        this.enemies.forEach(enemy => this.level.addEntity(enemy));

        // RoundPixels = true para que la cámara no dibuje en posiciones decimales
        this.cameras.main.startFollow(this.player, true);

        //Creamos el HUD
        this.hud = new HUD(this);

        this.weapons = [
            new CommandUSB(this, this.player.x + 50, this.player.y),
            new PortablePrinter(this, this.player.x + 100, this.player.y),
            new Router(this, this.player.x + 150, this.player.y),
            new MechanicalKeyboard(this, this.player.x - 50, this.player.y),
            new CPU(this, this.player.x - 100, this.player.y),
            new HDMICable(this, this.player.x - 150, this.player.y)
        ];

        this.upgrades = [
            new Upgrade(this, this.player.x, this.player.y - 50, 'Antivirus'),
            new Upgrade(this, this.player.x + 50, this.player.y - 50, 'Overclock'),
            new Upgrade(this, this.player.x + 100, this.player.y - 50, 'Turbo'),
            new Upgrade(this, this.player.x - 50, this.player.y - 50, 'Luck'),
            new Upgrade(this, this.player.x - 100, this.player.y - 50, 'CrackedLicense')
        ];

        // Profundidad: las capas de la sala usan 0-2, así que las entidades van por encima
        this.player.setDepth(3);
        this.enemies.forEach(enemy => enemy.setDepth(3));
        this.weapons.forEach(weapon => weapon.setDepth(4));
        this.upgrades.forEach(upgrade => upgrade.setDepth(4));

        // El daño se comprueba con las hurtboxes (cubren el dibujo), no con los body (que van en los pies).
        // Owner es la entidad a la que pertenece cada hurtbox
        this.enemies.forEach(enemy => {
            this.physics.add.overlap(enemy.hurtbox, this.player.hurtbox, (enemyBox, playerBox) => {
                if (enemyBox.owner.canAttack()) {
                    playerBox.owner.takeDamage(enemyBox.owner.damage);
                }
            });

            // Comprobamos si el enemigo dispara proyectiles
            if (enemy.proyectiles) {

                const projectileOverlap = this.physics.add.overlap(this.player.hurtbox, enemy.proyectiles, (playerBox, proyectile) => {
                    playerBox.owner.takeDamage(enemy.damage);
                    proyectile.destroy();
                });
                enemy.once('destroy', () => projectileOverlap.destroy());
            }
        });

        this.weapons.forEach(weapon => {
            
            if (weapon instanceof ShortRangeWeapon) {

                // Añadimos la interacción física entre las armas de corto alcance y los enemigosW
                this.enemies.forEach(enemy => {
                    this.physics.add.overlap(enemy.hurtbox, weapon, (enemyBox, weapon) => {
                        if (!weapon.enemiesAffectedByHit.has(enemyBox.owner)) {
                            weapon.enemiesAffectedByHit.add(enemyBox.owner);
                            enemyBox.owner.takeDamage(weapon.damage);
                        }
                    });
                });
            }
            else {

                // overlap (y no collider) para que el proyectil no empuje a la hurtbox
                this.enemies.forEach(enemy => {
                    this.physics.add.overlap(enemy.hurtbox, weapon.proyectiles, (enemyBox, proyectile) => {
                        enemyBox.owner.takeDamage(proyectile.getData('damage'));
                        if (proyectile.enemiesPenetrated <= 0) proyectile.destroy();
                        else proyectile.enemiesPenetrated--;
                    });
                });
            }
        });
        
        // ------------------------------------ANIMACIONES JUGADOR-----------------------------------------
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
            frames: this.anims.generateFrameNumbers('spambot_left', { start: 40, end: 42}),
            frameRate: 14,
            repeat: -1
        });

        this.anims.create({
            key: 'spambot_proyectile_0_right',
            frames: this.anims.generateFrameNumbers('spambot_right', { start: 40, end: 42}),
            frameRate: 14,
            repeat: -1
        });

        this.anims.create({
            key: 'spambot_proyectile_1_left',
            frames: this.anims.generateFrameNumbers('spambot_left', { start: 48, end: 50}),
            frameRate: 14,
            repeat: -1
        });

        this.anims.create({
            key: 'spambot_proyectile_1_right',
            frames: this.anims.generateFrameNumbers('spambot_right', { start: 48, end: 50}),
            frameRate: 14,
            repeat: -1
        });

        this.anims.create({
            key: 'corruptedTeacher_mov_left',
            frames: this.anims.generateFrameNumbers('corruptedTeacher_left', { start: 8, end: 15}),
            frameRate: 7,
            repeat: -1
        });

        this.anims.create({
            key: 'corruptedTeacher_mov_right',
            frames: this.anims.generateFrameNumbers('corruptedTeacher_right', { start: 8, end: 15}),
            frameRate: 7,
            repeat: -1
        });

        this.anims.create({
            key: 'corruptedTeacher_attack_left',
            frames: this.anims.generateFrameNumbers('corruptedTeacher_left', { start: 16, end: 23}),
            frameRate: 7,
            repeat: 0
        });

        this.anims.create({
            key: 'corruptedTeacher_attack_right',
            frames: this.anims.generateFrameNumbers('corruptedTeacher_right', { start: 16, end: 23}),
            frameRate: 7,
            repeat: 0
        });

        this.anims.create({
            key: 'corruptedTeacher_hurt_left',
            frames: this.anims.generateFrameNumbers('corruptedTeacher_left', { start: 24, end: 26}),
            frameRate: 9,
            repeat: 0
        });

        this.anims.create({
            key: 'corruptedTeacher_hurt_right',
            frames: this.anims.generateFrameNumbers('corruptedTeacher_right', { start: 24, end: 26}),
            frameRate: 9,
            repeat: 0
        });

        this.anims.create({
            key: 'corruptedTeacher_death_left',
            frames: this.anims.generateFrameNumbers('corruptedTeacher_left', { start: 32, end: 39}),
            frameRate: 7,
            repeat: 0
        });

        this.anims.create({
            key: 'corruptedTeacher_death_right',
            frames: this.anims.generateFrameNumbers('corruptedTeacher_right', { start: 32, end: 39}),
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

        // ------------------------------------ANIMACIONES PUZZL-----------------------------------------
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
    }

    // Actualiza la escena en cada frame.
    update() {
        if (this.hud && this.player) {
            const target = this.getInteractuableTarget();
            this.hud.update(this.player, target);
        }

        if (this.player && this.player.isDead) this.scene.start('DefeatMenu');
    }

    getInteractuableTarget(){
        if (!this.player) return null;

        const candidates = [
            ...this.weapons.filter(weapon => weapon.active && !weapon.taken),
            ...this.upgrades.filter(upgrade => upgrade.active),
            ...this.puzzles.filter(puzzle => puzzle.active && !puzzle.puzzleState.used)
        ];

        let closest = null;
        let closestDistance = Infinity;

        for(const item of candidates) {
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
}