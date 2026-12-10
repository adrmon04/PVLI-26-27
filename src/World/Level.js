import Room from './Room.js';
import Bridge from './Bridge.js';
import LevelGenerator from './LevelGenerator.js';
import { TILE_SIZE } from '../Entities/Entity.js';

/**
 * Level: el nivel completo. Genera la matriz con LevelGenerator y, a partir de ella,
 * crea las salas (Room) y los puentes (Bridge) que las unen.
 * La cámara no se gestiona aquí: sigue al jugador desde MainGame (startFollow).
 *
 * ---------- static preload(scene) ----------
 * Carga todas las salas del catálogo y los puentes. Llamar desde el preload() de la escena.
 * @param {Phaser.Scene} scene - Escena que carga los archivos
 *
 * ---------- constructor(scene, seed, isBoss) ----------
 * Genera y monta el nivel. Llamar desde el create() de la escena, ANTES de crear al jugador.
 * @param {Phaser.Scene} scene - Escena donde se crea el nivel
 * @param {number|string} seed - Semilla: con la misma semilla sale el mismo nivel
 * @param {boolean} [isBoss=false] - Si es true, el nivel es solo la sala del jefe final (sin puentes)
 *
 * ---------- addEntity(entity) ----------
 * Hace que una entidad choque con los muros y puertas de todas las salas y puentes.
 * @param {Phaser.GameObjects.GameObject} entity - Jugador
 *
 * ---------- update(player, spawnEnemy) ----------
 * Actualiza todas las salas (oleadas y puertas). Llamar en cada frame.
 *
 * ---------- Datos que deja listos ----------
 * @property {Room[]} rooms - Salas del nivel
 * @property {Bridge[]} bridges - Puentes del nivel
 * @property {Room} start - Sala de inicio
 * @property {object} playerStart - { x, y } donde empieza el jugador
 * @property {object} entryPortal - { x, y } donde se abre el portal de entrada (solo en la sala del jefe)
 * @property {object[]} weaponSpawns - { tipo, x, y } de cada arma inicial
 * @property {Phaser.Geom.Rectangle} bounds - Rectángulo que ocupa todo el nivel
 */

const ROOM_GRID_SPACING = 2;
const BRIDGE_CELL = 2;
const ROOM_SLOT_SIZE = 992;   // Sala (800 px) + hueco hasta la siguiente (192 px)
const HORIZONTAL_BRIDGE_ROW_OFFSET = 8;
const VERTICAL_BRIDGE_COLUMN_OFFSET = 9;
const VERTICAL_BRIDGE_WALL_OFFSET = 2;
const PROJECTILE_BLOCK_CHECK_STEP = 4;
const MIN_PROJECTILE_BLOCK_CHECK_STEPS = 1;
const ROOM_START_INDEX = 0;

// Salas disponibles de cada tipo. Si un tipo está vacío se usa una de combate
const CATALOG = {
    start: ['Sala_Inicio_01_Aula', 'Sala_Inicio_02_Laboratorio', 'Sala_Inicio_03_SalaEstudio'],
    combat: ['Sala_01_Aula_Profesor', 'Sala_02_CampoMinado_PopUp', 'Sala_03_Espiral_Bugs', 'Sala_04_Racks_Spambot',
        'Sala_05_Almacen_Troyano', 'Sala_06_Pasillos_PopUp', 'Sala_07_Anillo_Profesor', 'Sala_08_Servidores',
        'Sala_09_Laboratorio_Troyano', 'Sala_10_Estudio'],
    puzzle: ['Sala_Puzle_01_Terminal'],
    // Sala del jefe final (50x50 tiles, el doble que una normal): solo sale después de la tercera tienda
    boss: ['Sala_Jefe_Final'],
};

// Dónde empieza el jugador en la sala del jefe si en Tiled no está el punto del portal de entrada
const BOSS_PLAYER_START = { x: 800, y: 1400 };
// Tipo del punto de Tiled (capa Enemies) donde se abre el portal por el que entra el jugador
const BOSS_ENTRY_TYPE = 'EntryPortal';

// Mismo identificador de casilla que en LevelGenerator
const id = (row, col) => row + ',' + col;

export default class Level {

    static preload(scene) {
        // Todas las salas de todos los tipos. La key de cada sala es su nombre
        for (const type in CATALOG) {
            for (const name of CATALOG[type]) {
                Room.preload(scene, name, 'Assets/Tiles/' + name + '.json');
            }
        }
        Bridge.preload(scene);
    }

    // Inicializa los datos de la instancia.
    constructor(scene, seed, isBoss = false) {
        this.scene = scene;

        // Nivel del jefe: una sola sala, sin puentes ni armas iniciales
        if (isBoss) {
            this.createBossLevel(scene);
            return;
        }

        // 1) Se genera la matriz y la lista de salas { row, col, type }
        const generator = new LevelGenerator(seed);
        const { matriz, rooms } = generator.generate();

        // 2) Se barajan las salas de cada tipo, para no repetir sala dentro del nivel.
        // Se baraja una copia para no desordenar CATALOG
        const pools = {};
        for (const type in CATALOG) {
            const copy = [...CATALOG[type]];
            pools[type] = generator.rnd.shuffle(copy);
        }

        // 3) Fila y columna mínimas con sala: se restan para que el nivel empiece en (0, 0)
        let minRow = Infinity;
        let minCol = Infinity;
        for (const data of rooms) {
            if (data.row < minRow) minRow = data.row;
            if (data.col < minCol) minCol = data.col;
        }

        // 4) Salas: una por cada 1 de la matriz
        this.rooms = [];
        const roomAt = new Map();   // casilla de la matriz -> sala, para encontrar las dos salas de cada puente

        for (const data of rooms) {
            // Se coge una sala de su tipo. Si no quedan (por ejemplo, no hay de puzle), una de combate
            let name = pools[data.type].pop();
            if (name === undefined) {
                name = pools.combat.pop();
            }

            // Cada sala ocupa una ranura (SLOT). Las salas están en las casillas pares, por eso se divide entre 2
            const x = (data.col - minCol) / ROOM_GRID_SPACING * ROOM_SLOT_SIZE;
            const y = (data.row - minRow) / ROOM_GRID_SPACING * ROOM_SLOT_SIZE;

            const room = new Room(scene, name, x, y);
            room.type = data.type;

            this.rooms.push(room);
            roomAt.set(id(data.row, data.col), room);
        }

        // 5) Puentes: uno por cada 2 de la matriz. Se crean DESPUÉS de las salas para que se dibujen encima
        this.bridges = [];

        for (let row = 0; row < matriz.length; row++) {
            for (let col = 0; col < matriz[row].length; col++) {
                if (matriz[row][col] !== BRIDGE_CELL) {
                    continue;
                }

                let a;        // Sala de la izquierda o de arriba
                let b;        // Sala de la derecha o de abajo
                let bridge;

                if (row % 2 === 0) {
                    // Fila par: puente horizontal entre la sala de la izquierda y la de la derecha
                    a = roomAt.get(id(row, col - 1));
                    b = roomAt.get(id(row, col + 1));
                    // Empieza encima del muro derecho de a, a la altura de las filas 8-16
                    bridge = new Bridge(
                        scene,
                        'H',
                        a.bounds.right - TILE_SIZE,
                        a.bounds.y + HORIZONTAL_BRIDGE_ROW_OFFSET * TILE_SIZE
                    );
                }
                else {
                    // Fila impar: puente vertical entre la sala de arriba y la de abajo
                    a = roomAt.get(id(row - 1, col));
                    b = roomAt.get(id(row + 1, col));
                    // Empieza encima del muro de abajo de a, en las columnas 9-15
                    bridge = new Bridge(
                        scene,
                        'V',
                        a.bounds.x + VERTICAL_BRIDGE_COLUMN_OFFSET * TILE_SIZE,
                        a.bounds.bottom - VERTICAL_BRIDGE_WALL_OFFSET * TILE_SIZE
                    );
                }

                // Se quita el muro de las dos salas que queda debajo del puente
                a.tileRemove(bridge.bounds);
                b.tileRemove(bridge.bounds);

                // Las dos salas conocen el puente, para cerrarlo y abrirlo
                a.bridges.push(bridge);
                b.bridges.push(bridge);

                this.bridges.push(bridge);
            }
        }

        // 6) La sala de inicio empieza abierta
        this.start = null;
        for (const room of this.rooms) {
            if (room.type === 'start') {
                this.start = room;
            }
        }
        for (const bridge of this.start.bridges) {
            bridge.open();
        }

        // 7) Dónde empieza el jugador y dónde están sus armas (capa Spawns de la sala de inicio)
        this.playerStart = null;
        this.weaponSpawns = [];
        for (const spawn of this.start.readObjects('Spawns')) {
            if (spawn.type === 'PlayerSpawn') {
                this.playerStart = spawn;
            }
            else if (spawn.type === 'WeaponSpawn') {
                this.weaponSpawns.push(spawn);
            }
        }

        // 8) Límites del nivel: el rectángulo que contiene todas las salas y puentes
        this.bounds = Phaser.Geom.Rectangle.Clone(this.rooms[ROOM_START_INDEX].bounds);
        for (const part of [...this.rooms, ...this.bridges]) {
            this.bounds = Phaser.Geom.Rectangle.Union(this.bounds, part.bounds);
        }
        scene.physics.world.setBounds(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
    }

    // Monta el nivel del jefe final: solo su sala, en (0, 0)
    createBossLevel(scene) {
        const room = new Room(scene, CATALOG.boss[ROOM_START_INDEX], 0, 0);
        room.type = 'boss';

        this.rooms = [room];
        this.bridges = [];
        this.start = room;
        this.weaponSpawns = [];

        // El jugador llega por un portal que se abre en el punto de tipo EntryPortal de Tiled
        this.entryPortal = BOSS_PLAYER_START;
        for (const object of room.readObjects('Enemies')) {
            if (object.type === BOSS_ENTRY_TYPE) {
                this.entryPortal = { x: object.x, y: object.y };
            }
        }
        this.playerStart = this.entryPortal;

        this.bounds = Phaser.Geom.Rectangle.Clone(room.bounds);
        scene.physics.world.setBounds(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
    }

    // true si entre dos puntos del mundo hay algún muro o puerta que choca.
    // Sirve para los proyectiles: se crean en la boca del arma, que puede quedar DENTRO de un muro
    // cuando quien dispara está pegado a él. Arcade no detecta el choque con un tile si el cuerpo
    // ya está metido más de 16 px (tileBias), así que el proyectil lo atravesaría.
    // Se comprueba la línea desde los pies de quien dispara (que nunca están dentro de un muro)
    // hasta donde nace el proyectil, mirando un punto cada pocos píxeles
    isBlockedBetween(fromX, fromY, toX, toY) {
        const STEP = PROJECTILE_BLOCK_CHECK_STEP;
        const distance = Phaser.Math.Distance.Between(fromX, fromY, toX, toY);
        const steps = Math.max(MIN_PROJECTILE_BLOCK_CHECK_STEPS, Math.ceil(distance / STEP));

        // Capas que paran los proyectiles: las mismas que usan Room.addProjectiles y Bridge.addProjectiles
        const layers = [];
        for (const part of [...this.rooms, ...this.bridges]) {
            for (const layer of [part.walls, part.door, part.wallsFront]) {
                if (layer) {
                    layers.push(layer);
                }
            }
        }

        for (let i = 0; i <= steps; i++) {
            const x = fromX + (toX - fromX) * i / steps;
            const y = fromY + (toY - fromY) * i / steps;

            for (const layer of layers) {
                const tile = layer.getTileAtWorldXY(x, y);
                if (tile && tile.collides) {
                    return true;
                }
            }
        }
        return false;
    }

    // true cuando todas las salas del nivel están limpias (entonces aparece el portal)
    isCleared() {
        for (const room of this.rooms) {
            if (room.state !== 'cleared') {
                return false;
            }
        }
        return true;
    }

    spawnFirstWaves(spawnEnemy){
        for(const room of this.rooms){
            room.spawnFirstWave(spawnEnemy);
        }
    }

    // Conecta una entidad con todo el nivel (para el jugador).
    // Los enemigos solo se conectan con su sala, desde Room.update
    addEntity(entity) {
        for (const room of this.rooms) {
            room.addEntity(entity);
        }
        for (const bridge of this.bridges) {
            bridge.addEntity(entity);
        }
    }

    // Hace que los proyectiles de un grupo choquen con los muros y puertas de todo el nivel
    // (para las armas del jugador, que disparan en cualquier sala)
    addProjectiles(group) {
        for (const room of this.rooms) {
            room.addProjectiles(group);
        }
        for (const bridge of this.bridges) {
            bridge.addProjectiles(group);
        }
    }

    // Actualiza todas las salas y puentes en cada frame
    update(player, spawnEnemy) {
        for (const room of this.rooms) {
            room.update(player, spawnEnemy);
        }
        for (const bridge of this.bridges) {
            bridge.update(player);
        }
    }
}
