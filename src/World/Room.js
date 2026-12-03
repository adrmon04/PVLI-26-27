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
 * Lee una capa de objetos de Tiled. Devuelve { type, x, y, width, height, ...propiedades } en coordenadas del mundo.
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

// Profundidad de los muros de abajo: por encima de las entidades (3-4) y por debajo del HUD (1000)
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
        this.floor = this.tileMap.createLayer('Floor', tilesets, x, y).setDepth(0);
        this.traps = this.tileMap.createLayer('Traps', tilesets, x, y).setDepth(1);
        this.walls = this.tileMap.createLayer('Walls', tilesets, x, y).setDepth(2);
        this.door = this.tileMap.createLayer('Door', tilesets, x, y).setDepth(2);

        // Muros de abajo: se dibujan POR ENCIMA del jugador para que parezca que pasa por detrás.
        // Es opcional: si la sala no tiene esta capa en Tiled, se queda en null
        this.wallsFront = this.tileMap.getLayer('WallsFront')
            ? this.tileMap.createLayer('WallsFront', tilesets, x, y).setDepth(WALLS_FRONT_DEPTH)
            : null;

        // Clasificamos lo tiles solidos
        this.walls.setCollisionByProperty({ solid: true });
        this.door.setCollisionByProperty({ solid: true });

        // Creacion de la decoracion
        this.decor = this.tileMap.createLayer('Decor', tilesets, x, y).setDepth(2);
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
        this.trapObjects = this.createTraps();

        // Rectangulo que va a ocupar la sala en el nivel, teneindo en cuenta que va a haber mas de una sala
        this.bounds = new Phaser.Geom.Rectangle(x, y, this.tileMap.widthInPixels, this.tileMap.heightInPixels);

        // Combate de la sala
        this.bridges = [];                      // Puentes de la sala: los rellena Level
        this.waves = this.readWaves();          // Oleadas de la capa Enemies
        this.alive = 0;                         // Enemigos vivos
        this.cleared = this.waves.length == 0; //Verificar si hay oleadas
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
                        traps.push(new BlueScreen(this.scene, x, y, s, s));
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

    // Agrupa los objetos de la capa Enemies por oleada (propiedad trigger).
    // Cada oleada tiene sus zonas de activación, los enemigos que salen y si ya ha empezado
    readWaves(){
        const waves = new Map();   // número de oleada -> oleada

        for(const object of this.readObjects('Enemies')){
            // La primera vez que aparece un número de oleada, se crea
            if(!waves.has(object.trigger)){
                waves.set(object.trigger, { zones: [], spawns: [], started: false });
            }
            const wave = waves.get(object.trigger);

            if(object.type === 'Trigger'){
                // Zona rectangular: al entrar el jugador sale la oleada
                const zone = new Phaser.Geom.Rectangle(object.x, object.y, object.width, object.height);
                wave.zones.push(zone);
            }
            else{
                // EnemySpawn: punto donde aparece un enemigo
                wave.spawns.push(object);
            }
        }

        return [...waves.values()];
    }

    // Ciclo de la sala, se llama en cada frame desde Level.
    // spawnEnemy(nombre, x, y) es una función de MainGame que crea el enemigo y lo devuelve
    update(player, spawnEnemy){
        // Una sala limpia ya no hace nada
        if(this.cleared){
            return;
        }

        // 1) Se lanzan las oleadas cuyas zonas pisa el jugador
        for(const wave of this.waves){
            if(wave.started){
                continue;
            }

            // ¿Está el jugador dentro de alguna zona de esta oleada?
            let playerInside = false;
            for(const zone of wave.zones){
                if(zone.contains(player.x, player.y)){
                    playerInside = true;
                }
            }
            if(!playerInside){
                continue;
            }

            wave.started = true;

            // Se cierran los puentes para que el jugador no pueda salir
            for(const bridge of this.bridges){
                bridge.close();
            }

            // Se crean los enemigos de la oleada y se cuentan
            for(const spawn of wave.spawns){
                const enemy = spawnEnemy(spawn.enemy, spawn.x, spawn.y);
                this.addEntity(enemy);
                this.alive++;

                // Cuando el enemigo muere (se destruye), se descuenta
                enemy.once('destroy', () => {
                    this.alive--;
                });
            }
        }

        // 2) ¿Han salido todas las oleadas?
        let allStarted = true;
        for(const wave of this.waves){
            if(!wave.started){
                allStarted = false;
            }
        }

        // 3) Si han salido todas y no queda ningún enemigo vivo, la sala está limpia
        if(allStarted && this.alive === 0){
            this.cleared = true;

            for(const bridge of this.bridges){
                bridge.open();
            }

            // Aviso para quien lo necesite (HUD, mejoras...)
            this.scene.events.emit('roomCleared', this);
        }
    }
}