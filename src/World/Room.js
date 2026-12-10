import BlueScreen from '../Entities/LevelElements/Obstacles/BlueScreen.js';
import CorruptedFloor from '../Entities/LevelElements/Obstacles/CorruptedFloor.js';
import LagZone from '../Entities/LevelElements/Obstacles/LagZone.js';
import LooseCables from '../Entities/LevelElements/Obstacles/LooseCables.js';

/**
 * Room: una sala del juego construida a partir de un mapa exportado de Tiled (.json).
 * Puede colocarse en cualquier posición del mundo para formar un mapa con varias salas.
 *
 * ---------- static preload(scene, key, jsonPath) ----------
 * Carga el JSON de la sala y las imágenes de los tilesets. Llamar desde el preload() de la escena.
 * @param {Phaser.Scene} scene - Escena que carga los archivos
 * @param {string} key - Key con la que se guarda el mapa en la caché
 * @param {string} jsonPath - Ruta al .json exportado de Tiled
 *
 * ---------- constructor(scene, key, x, y) ----------
 * Construye la sala: capas, colisiones y trampas. Llamar desde el create() de la escena.
 * @param {Phaser.Scene} scene - Escena donde se crea la sala
 * @param {string} key - La misma key usada en preload
 * @param {number} [x=0] - Posición X de la sala en el mundo (esquina superior izquierda)
 * @param {number} [y=0] - Posición Y de la sala en el mundo (esquina superior izquierda)
 *
 * ---------- createTraps() ----------
 * Recorre la capa Traps y crea un objeto Trap por cada tile con la propiedad "hazard".
 * @returns {Trap[]} Lista de trampas creadas
 *
 * ---------- addEntity(entity) ----------
 * Hace que una entidad choque con los muros/puertas y active las trampas de esta sala.
 * @param {Phaser.GameObjects.GameObject} entity - Jugador o enemigo
 *
 * ---------- tileRemove(rect) ----------
 * Quita los tiles de la sala (menos el suelo) que quedan debajo de un puente.
 * @param {Phaser.Geom.Rectangle} rect - Rectángulo del puente en el mundo
 *
 * ---------- readObjects(layerName) ----------
 * Lee una capa de objetos de Tiled. Devuelve { name, type, x, y, width, height, ...propiedades } en coordenadas del mundo.
 *
 * ---------- update(player, spawnEnemy) ----------
 * Lanza las oleadas al entrar el jugador en sus zonas, cierra los puentes y los abre al limpiar la sala.
 * @param {Player} player - Jugador
 * @param {Function} spawnEnemy - (nombre, x, y) => enemigo creado
 *
 * ---------- Propiedades de Tiled que se leen ----------
 * Capas: Floor (suelo), Traps (trampas), Walls (muros de arriba y laterales, detrás del jugador),
 *        Door (puertas), WallsFront (opcional: muros de abajo, delante del jugador)
 * @property {boolean} solid - El tile bloquea el paso (Walls y Door). En WallsFront solo chocan los wall_face
 * @property {string} hazard - Tipo de trampa: 'slow' → LagZone, 'immobilize' → BlueScreen,
 *                             'damage' → CorruptedFloor, 'cables' → LooseCables
 */
const TILESETS = [
    // [nombre en Tiled, key de la imagen, ruta]
    ['faculty_tileset', 'tiles_sala', 'Assets/Tiles/tiledsets/faculty_tileset.png'],
    ['faculty_hazards', 'tiles_hazard', 'Assets/Tiles/tiledsets/faculty_hazards_tileset.png'],
    ['faculty_doors', 'tiles_doors', 'Assets/Tiles/tiledsets/faculty_doors.png'],
    ['faculty_trap_bsod', 'tiles_bsod', 'Assets/Tiles/tiledsets/faculty_trap_bsod.png'],
    ['faculty_trap_lag', 'tiles_lag', 'Assets/Tiles/tiledsets/faculty_trap_lag.png'],
    ['faculty_decor', 'tiles_decor', 'Assets/Tiles/tiledsets/faculty_decor.png'],
];

const FLOOR_DEPTH = 0;
const TRAPS_DEPTH = 1;
const WALLS_DEPTH = 2;
const DECOR_DEPTH = WALLS_DEPTH;
const SPAWN_EFFECT_DEPTH = 5;
const FIRST_WAVE_NUMBER = 1;
const SECOND_WAVE_NUMBER = 2;
const WAVE_NUMBER_OFFSET = FIRST_WAVE_NUMBER;
const FIRST_WAVE_INDEX = 0;
const SECOND_WAVE_INDEX = SECOND_WAVE_NUMBER - WAVE_NUMBER_OFFSET;
const WAVE_COUNT = 2;
const SPAWN_EFFECT_FRAME = 5;
const SPAWN_EFFECT_ORIGIN_X = 0.5;
const SPAWN_EFFECT_ORIGIN_Y = 80 / 96;
const DOOR_SOUND_VOLUME = 0.4;

// Profundidad de los muros de abajo: por encima de las entidades y por debajo del HUD.
const WALLS_FRONT_DEPTH = 10;

export default class Room {

    static preload(scene, key, jsonPath) {
        scene.load.tilemapTiledJSON(key, jsonPath);
        for (const [, imgKey, path] of TILESETS) {
            scene.load.image(imgKey, path);
        }
    }

    // Inicializa los datos de la instancia.
    constructor(scene, key, x = 0, y = 0) {
        this.scene = scene;
        this.tileMap = scene.make.tilemap({ key });

        // Conectamos cada tileset del JSON con su imagen cargada
        const tilesets = TILESETS.map(([name, imgKey]) => this.tileMap.addTilesetImage(name, imgKey));

        // Creamos las capas (el nombre debe coincidir con el de Tiled)
        this.floor = this.tileMap.createLayer('Floor', tilesets, x, y).setDepth(FLOOR_DEPTH);
        this.traps = this.tileMap.createLayer('Traps', tilesets, x, y).setDepth(TRAPS_DEPTH);
        this.walls = this.tileMap.createLayer('Walls', tilesets, x, y).setDepth(WALLS_DEPTH);
        this.door = this.tileMap.createLayer('Door', tilesets, x, y).setDepth(WALLS_DEPTH);

        // Muros de abajo: se dibujan POR ENCIMA del jugador para que parezca que pasa por detrás.
        // Es opcional: si la sala no tiene esta capa en Tiled, se queda en null
        this.wallsFront = this.tileMap.getLayer('WallsFront')
            ? this.tileMap.createLayer('WallsFront', tilesets, x, y).setDepth(WALLS_FRONT_DEPTH)
            : null;

        // Clasificamos lo tiles solidos
        this.walls.setCollisionByProperty({ solid: true });
        this.door.setCollisionByProperty({ solid: true });

        // Creacion de la decoracion
        this.decor = this.tileMap.createLayer('Decor', tilesets, x, y).setDepth(DECOR_DEPTH);
        this.decor.setCollisionByProperty({ solid: true });
        // En los muros de abajo solo choca el frente (wall_face): el jugador puede meterse
        // En el techo del muro y queda medio tapado por él, como en una vista 3/4
        if (this.wallsFront) {
            this.wallsFront.forEachTile(tile => {
                if (tile.properties?.name?.startsWith('wall_face')) {
                    tile.setCollision(true);
                }
            });
        }

        // Se crean las trampas en base a la capa de trampas
        this.blueScreens = [];
        this.trapObjects = this.createTraps();
        this.startBlueScreens();

        // Rectangulo que va a ocupar la sala en el nivel, teneindo en cuenta que va a haber mas de una sala
        this.bounds = new Phaser.Geom.Rectangle(x, y, this.tileMap.widthInPixels, this.tileMap.heightInPixels);

            // Combate de la sala
        this.bridges = [];   // Puentes de la sala: los rellena Level
        this.readEnemies();  // Crea this.zones (entrada) y this.waves (oleadas 1 y 2)
        this.alive = 0;      // Enemigos vivos de la oleada actual
        this.sleeping = [];  // Enemigos de la oleada 1 esperando al jugador

        // Una sala sin enemigos (inicio, puzle) ya está limpia
        if (this.waves[FIRST_WAVE_INDEX].length === 0 && this.waves[SECOND_WAVE_INDEX].length === 0) {
            this.state = 'cleared';
        }
        else {
            this.state = 'waiting';
        }
    }

    // Crea las trampas de la sala.
    createTraps() {
        const traps = [];

        this.traps.forEachTile((tile) => {
            const p = tile.properties;

            // Cada trampa tiene su sombre/tipo hazard (peligro)
            if (p && p.hazard) {
                // Si es una trampa se crea el objeto
                const x = tile.getCenterX();
                const y = tile.getCenterY();

                const s = this.tileMap.tileWidth;

                switch (p.hazard) {
                    case 'slow':
                        traps.push(new LagZone(this.scene, x, y, s, s));
                        break;
                    case 'immobilize':
                        const blueScreen = new BlueScreen(this.scene, x, y, s, s);
                        traps.push(blueScreen);
                        this.blueScreens.push(blueScreen);
                        break;
                    case 'damage':
                        traps.push(new CorruptedFloor(this.scene, x, y, s, s));
                        break;
                    case 'cables':
                        traps.push(new LooseCables(this.scene, x, y, s, s));
                        break;
                }
            }
        });

        return traps;
    }

    // Anima los tiles del pantallazo azul y sincroniza su efecto con el fotograma visible.
    startBlueScreens() {
        const bsodTileset = this.tileMap.getTileset('faculty_trap_bsod');
        this.bsodTiles = [];
        this.bsodDurations = [];
        this.bsodStates = [];

        if (!bsodTileset) {
            return;
        }

        const tiles = this.traps.filterTiles(tile =>
            tile.properties && tile.properties.hazard === 'immobilize'
        );

        for (const tile of tiles) {
            const props = bsodTileset.getTileProperties(tile.index);
            if (!props?.anim_frames || !props?.anim_durations) {
                continue;
            }

            const frames = props.anim_frames.split(',').map(id =>
                bsodTileset.firstgid + Number(id)
            );
             this.bsodTiles.push({ x: tile.x, y: tile.y, frames });

            if (this.bsodDurations.length === 0) {
                this.bsodDurations = props.anim_durations.split(',').map(Number);

                for (const frame of frames) {
                    const frameProps = bsodTileset.getTileProperties(frame);
                    if (frameProps?.estado) {
                        this.bsodStates.push(frameProps.estado);
                    }
                    else if (frameProps?.activa !== undefined) {
                        this.bsodStates.push(frameProps.activa ? 'encendida' : 'apagada');
                    }
                    else {
                        this.bsodStates.push('apagada');
                    }
                }
            }
        }

        if (this.bsodTiles.length === 0 || this.bsodDurations.length === 0) {
            return;
        }

        let frame = 0;

        const showNextFrame = () => {
            for (const bsodTile of this.bsodTiles) {
                this.traps.putTileAt(bsodTile.frames[frame], bsodTile.x, bsodTile.y);
            }

            const isOn = this.bsodStates[frame] === 'encendida';
            for (const blueScreen of this.blueScreens) {
                blueScreen.isOn = isOn;
            }

            const ms = this.bsodDurations[frame];
            frame = (frame + 1) % this.bsodDurations.length;
            this.bsodTimer = this.scene.time.delayedCall(ms, showNextFrame);
        };

        this.scene.events.once('shutdown', () => {
            if (this.bsodTimer) {
                this.bsodTimer.remove(false);
                this.bsodTimer = null;
            }
        });

        showNextFrame();
    }

    // Conecta un enemigo con su sala y con los puentes de su sala.
    // Las puertas y los muros del pasillo están en los puentes, no en la sala:
    // sin esto los enemigos atraviesan las puertas cerradas
    addEnemy(enemy) {
        this.addEntity(enemy);

        for (const bridge of this.bridges) {
            bridge.addEntity(enemy);
        }
    }

    // Conecta una entidad con el nivel.
    addEntity(entity) {
        this.scene.physics.add.collider(entity, this.walls);
        this.scene.physics.add.collider(entity, this.door);
        this.scene.physics.add.collider(entity, this.decor);
        if (this.wallsFront) {
            this.scene.physics.add.collider(entity, this.wallsFront);
        }

        // Mientras el player o el enemigo esté encima de una trampa, se aplica su efecto (cada frame)
        this.scene.physics.add.overlap(entity, this.trapObjects, (e, trap) => {
            if (trap.onOverlap) {
                trap.onOverlap(e);
            }
            else trap.touched = false;
        });
    }

    // Hace que los proyectiles de un grupo se destruyan al chocar con los muros de la sala.
    // Devuelve los colliders creados
    addProjectiles(group) {
        const colliders = [];

        const layers = [this.walls, this.door];
        if (this.wallsFront) {
            layers.push(this.wallsFront);
        }

        for (const layer of layers) {
            const collider = this.scene.physics.add.collider(group, layer, (proyectile) => {
                proyectile.destroy();
            });
            colliders.push(collider);
        }

        return colliders;
    }

    // Si el enemigo dispara, sus proyectiles chocan con los muros de esta sala y con los
    // muros y puertas de sus puentes (las puertas están en los puentes, no en la sala).
    // Al morir se borran los colliders, porque su grupo de proyectiles ya no existe
    addEnemyProjectiles(enemy) {
        if (!enemy.proyectiles) {
            return;
        }

        const colliders = this.addProjectiles(enemy.proyectiles);

        for (const bridge of this.bridges) {
            for (const collider of bridge.addProjectiles(enemy.proyectiles)) {
                colliders.push(collider);
            }
        }

        enemy.once('destroy', () => {
            for (const collider of colliders) {
                collider.destroy();
            }
        });
    }

    // Quita los tiles de la sala que quedan debajo del puente, exepcto el suelo
    tileRemove(rect){
        for(const layer of [this.walls, this.wallsFront, this.door, this.decor, this.traps]){
            layer?.getTilesWithinWorldXY(rect.x, rect.y, rect.width, rect.height, {isNotEmpty: true})
                .forEach(tile => layer.removeTileAt(tile.x, tile.y));
        }
    }

    // Lee los objetos de una capa de objetos de Tiled (Enemies, Spawns...).
    // Devuelve una lista de objetos con su tipo, su posición en el mundo y sus propiedades
    readObjects(layerName){
        const layer = this.tileMap.getObjectLayer(layerName);

        // Si la sala no tiene esa capa, no hay objetos
        if(!layer){
            return [];
        }

        const result = [];
        for(const object of layer.objects){
            // En Tiled la posición es dentro de la sala: se suma la posición de la sala en el mundo
            const data = {
                name: object.name,
                type: object.type,
                x: this.bounds.x + object.x,
                y: this.bounds.y + object.y,
                width: object.width,
                height: object.height
            };

            // Propiedades que se pusieron en Tiled (enemy, trigger, tipo...): se copian con su nombre
            if(object.properties){
                for(const property of object.properties){
                    data[property.name] = property.value;
                }
            }

            result.push(data);
        }
        return result;
    }

    // Lee la capa Enemies: los Trigger son la entrada de la sala
    // y los EnemySpawn se reparten por su propiedad wave (1 o 2)
    readEnemies(){
        this.zones = [];
        this.waves = Array.from({ length: WAVE_COUNT }, () => []);

        for (const object of this.readObjects('Enemies')){
            if(object.type === 'Trigger'){
                const zone  = new Phaser.Geom.Rectangle(object.x, object.y, object.width, object.height);
                this.zones.push(zone);
            }else if(object.type === 'EnemySpawn') {
                // wave vale 1 o 2, pero los arrays empiezan en 0 por eso se le resta 1
                this.waves[object.wave - WAVE_NUMBER_OFFSET].push(object);
            }
        }
    }

    spawnWave(number, spawnEnemy){
        const created = [];

        for(const spawn of this.waves[number - WAVE_NUMBER_OFFSET]){
            const enemy = spawnEnemy(spawn.enemy, spawn.x, spawn.y);
            this.addEnemy(enemy);
            this.addEnemyProjectiles(enemy);
            this.alive++;

            // Cuando el enemigo muere, se desceunta
            enemy.once('destroy', () => {
                this.alive--;
            })

            created.push(enemy);
        }

        return created;
    }

    // Crea la oleada 1 que estara congelada antes de entrar a la sala
    // Esta la llama Level al empezar el nivel
    spawnFirstWave(spawnEnemy){
        this.sleeping = this.spawnWave(FIRST_WAVE_NUMBER, spawnEnemy);
        
        for(const enemy of this.sleeping){
            enemy.setActive(false);
        }
    }

    // Reproduce el efecto de aparición en (x, y) y llama a onAppear en el fotograma 5,
    // cuando el haz ya tapa el sitio donde va a estar el enemigo
    playSpawnEffect(x, y, onAppear) {
        const effect = this.scene.add.sprite(x, y, 'spawn_effect');

        effect.setOrigin(SPAWN_EFFECT_ORIGIN_X, SPAWN_EFFECT_ORIGIN_Y);

        // Por encima de los enemigos (3) y por debajo de los muros de abajo (10)
        effect.setDepth(SPAWN_EFFECT_DEPTH);

        let appeared = false;

        effect.on('animationupdate', (animation, frame) => {
            if(!appeared && frame.textureFrame === SPAWN_EFFECT_FRAME){
                appeared = true;
                onAppear();
            }
        })

        effect.once('animationcomplete', () => {
            effect.destroy();
        });

        effect.play('spawn_effect');
    }

    //Creador de la oleada 2 donde los enemigos salen con el efecto de aparicion
    spawnSecondWave(spawnEnemy){
        for(const spawn of this.waves[SECOND_WAVE_INDEX]){
            // Se cuenta YA, antes de que exista. Si no, mientras dura el efecto alive valdría 0
            // y update() daría la sala por limpia sin haber luchado
            this.alive++;

            this.playSpawnEffect(spawn.x, spawn.y, () => {
                const enemy = spawnEnemy(spawn.enemy, spawn.x, spawn.y);

                // En Tiled, el EnemySpawn del jefe final tiene la propiedad boss = true:
                // se avisa a la escena para que muestre su barra de vida
                if (spawn.boss) {
                    this.scene.events.emit('bossSpawned', enemy);
                }
                this.addEnemy(enemy);
                this.addEnemyProjectiles(enemy);

                enemy.once('destroy', () => {
                    this.alive--;
                });
            });
        }
    }

    // Detectar a travez del trigger si el jugador esta en la sala
    isPlayerInside(player){
        const body = player.body;
        const feet = new Phaser.Geom.Rectangle(body.x, body.y, body.width, body.height);

        for(const zone of this.zones){
            if(Phaser.Geom.Rectangle.ContainsRect(zone, feet)){
                return true;
            }
        }

        return false;
    }

     // Ciclo de la sala. Se llama en cada frame desde Level.
    // spawnEnemy(nombre, x, y) es la función de MainGame que crea un enemigo y lo devuelve
    update(player, spawnEnemy) {
        if (this.state === 'waiting') {
            // El jugador entra: se cierran las puertas y se despierta la oleada 1
            if (this.isPlayerInside(player)) {
                this.scene.startCombatMusic();

                if (this.bridges.some(bridge => bridge.isOpen)) {
                    this.scene.sound.play(
                        `doorClose${Phaser.Math.Between(1, 2)}`,
                        { volume: DOOR_SOUND_VOLUME }
                    );
                }
                for (const bridge of this.bridges) {
                    bridge.close();
                }
                for (const enemy of this.sleeping) {
                    enemy.setActive(true);
                }
                this.sleeping = [];
                this.state = 'wave1';
            }
        }
        else if (this.state === 'wave1') {
            // Sin enemigos de la oleada 1: sale la oleada 2, con su efecto (apartado 3.5)
            if (this.alive === 0) {
                this.spawnSecondWave(spawnEnemy);
                this.state = 'wave2';
            }
        }
        else if (this.state === 'wave2') {
            // Sin enemigos de la oleada 2: la sala queda limpia
            if (this.alive === 0) {
                if (this.bridges.some(bridge => !bridge.isOpen)) {
                    this.scene.sound.play(
                        `doorOpen${Phaser.Math.Between(1, 2)}`,
                        { volume: DOOR_SOUND_VOLUME }
                    );
                }
                for (const bridge of this.bridges) {
                    bridge.open();
                }
                this.state = 'cleared';
                this.scene.stopCombatMusic();

                // Aviso para quien lo necesite (HUD, mejoras, fin del nivel...)
                this.scene.events.emit('roomCleared', this);
            }
        }
        // 'cleared': no hay nada que hacer
    }
}