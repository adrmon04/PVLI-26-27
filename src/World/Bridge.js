const BRIDGE_TYPES = {
    H: { key: 'bridge_h', path: 'assets/tiles/Puente_H.json' },
    V: { key: 'bridge_v', path: 'assets/tiles/Puente_V.json' }
};

// [nombre en Tiled, key de la imagen]. Las imágenes las carga Room.preload
const TILESETS = [
    ['faculty_tileset', 'tiles_sala'],
    ['faculty_doors', 'tiles_doors'],
];

const WALLS_FRONT_DEPTH = 10;
const FLOOR_DEPTH = 0;
const WALL_DEPTH = 2;
const DOOR_OPEN_FRAME_ORDER = [0, 1, 2, 3, 4];
const DOOR_CLOSE_FRAME_ORDER = [...DOOR_OPEN_FRAME_ORDER].reverse();

export default class Bridge {

    // Carga los dos mapas de puente (H y V). Las imágenes ya las carga Room.preload
    static preload(scene) {
        Object.values(BRIDGE_TYPES).forEach(({ key, path }) =>
            scene.load.tilemapTiledJSON(key, path));
    }

    constructor(scene, type, x, y) {
        this.scene = scene;
        this.tileMap = scene.make.tilemap({ key: BRIDGE_TYPES[type].key });
        const tilesets = TILESETS.map(([name, key]) => this.tileMap.addTilesetImage(name, key));

        this.floor = this.tileMap.createLayer('Floor', tilesets, x, y).setDepth(FLOOR_DEPTH);
        this.walls = this.tileMap.createLayer('Walls', tilesets, x, y).setDepth(WALL_DEPTH);
        this.door = this.tileMap.createLayer('Door', tilesets, x, y).setDepth(WALL_DEPTH);
        this.wallsFront = this.tileMap.createLayer('WallsFront', tilesets, x, y).setDepth(WALLS_FRONT_DEPTH);

        this.walls.setCollisionByProperty({ solid: true });
        this.door.setCollisionByProperty({ solid: true });
        // Igual que en las salas, en los muros de abajo solo choca el frente (wall_face).
        // El techo (wall_cap) no choca: el jugador puede pasar por debajo, medio tapado
        this.wallsFront.forEachTile(tile => {
            if (tile.properties?.name?.startsWith('wall_face')) {
                tile.setCollision(true);
            }
        })

        // Puertas: cada tile de la capa Door es un trozo de puerta CERRADA (fotograma 0).
        // Se guardan sus 5 fotogramas para animarlas al abrir y cerrar
        const doorTileset = this.tileMap.getTileset('faculty_doors');
        this.doorTiles = [];
        this.doorDurations = []; //Ms de cada fotograma

        const tiles = this.door.filterTiles(tile => tile.index !== -1);

        for (const tile of tiles) {
            // Propiedades que tiene este tile en el tileset
            const props = doorTileset.getTileProperties(tile.index);

            // "15,16,17,18,19" -> ['15', '16', '17', '18', '19']
            const ids = props.anim_frames.split(',');

            // Cada id del tileset se pasa a indice del mapa sumando firstgid
            const frames = [];
            for (const id of ids) {
                frames.push(doorTileset.firstgid + Number(id));
            }

            // La fila de arriba de cada puerta (slice_y = 0) no choca, igual que el borde de arriba
            // de los muros: el jugador puede meterse un poco debajo, como en una vista 3/4
            const solid = props.slice_y !== 0;
            if (!solid) {
                tile.setCollision(false);
            }

            this.doorTiles.push({ x: tile.x, y: tile.y, frames: frames, solid: solid })

            // Todas las puertas duran lo mismo: se guarda una sola vez
            if (this.doorDurations.length === 0) {
                for (const ms of props.anim_durations.split(',')) {
                    this.doorDurations.push(Number(ms));
                }
            }
        }

        // El tile que queda justo debajo de cada puerta es el techo del muro (wall_cap, en WallsFront),
        // que no choca. Como Level quita el muro de la sala que había debajo del puente, por ahí
        // quedaba un hueco y el jugador podía rodear la puerta por abajo. Se hace sólido ese tile
        for (const doorTile of this.doorTiles) {
            const doorBelow = this.door.getTileAt(doorTile.x, doorTile.y + 1);
            if (doorBelow !== null) {
                continue; // Sigue habiendo puerta debajo: no es el final de la puerta
            }

            const wallBelow = this.wallsFront.getTileAt(doorTile.x, doorTile.y + 1);
            if (wallBelow !== null) {
                wallBelow.setCollision(true);
            }
        }

        // Rectángulo que ocupa el puente en el mundo. Level lo usa para quitar el muro de las salas que queda debajo
        this.bounds = new Phaser.Geom.Rectangle(x, y, this.tileMap.widthInPixels, this.tileMap.heightInPixels);

        this.doorTimer = null; // Temporizador de la animación en curso
        this.isOpen = false;   // Los puentes empiezan cerrados
        this.type = type;      // 'H' o 'V'
    }

    // Solo para puentes verticales. La puerta de arriba está en el muro de abajo de una sala,
    // que se dibuja ENCIMA del jugador (WallsFront). La de abajo está en el muro de arriba de otra sala,
    // que se dibuja DEBAJO. Como las dos puertas están en la misma capa, se cambia la profundidad
    // de la capa según en qué mitad del puente están los pies del jugador
    update(player) {
        if (this.type !== 'V' || !player.body) {
            return;
        }

        const middle = this.bounds.y + this.bounds.height / 2;

        if (player.body.bottom < middle) {
            // Jugador en la sala de arriba: la puerta de arriba le tapa
            this.door.setDepth(WALLS_FRONT_DEPTH);
        }
        else {
            // Jugador en la sala de abajo: la puerta de abajo queda detrás de él
            this.door.setDepth(WALL_DEPTH);
        }
    }

    playDoorAnimation(order, onFinish){
        if(this.doorTimer){
            this.doorTimer.remove();
            this.doorTimer = null;
        }

        let step = 0;

        const showNextFrame = () => {
            // Ya se han mostrado todos
            if(step === order.length){
                this.doorTimer = null;
                onFinish();
                return;
            }

            const frame = order[step];

            //Se pone ese fotograma en todos los trozos de puerta
            // putTileAt no copia la colision, por eso se pone a mano mientras se anima.
            // Solo chocan los trozos sólidos (la fila de arriba no)
            for(const doorTile of this.doorTiles){
                const tile = this.door.putTileAt(doorTile.frames[frame], doorTile.x, doorTile.y);
                tile.setCollision(doorTile.solid);
            }

            step++;

            this.doorTimer = this.scene.time.delayedCall(this.doorDurations[frame], showNextFrame);
        }

        showNextFrame();
    }

    // Abre las dos puertas: quita sus tiles
    open() {
        if(this.isOpen){
            return;
        }

        this.isOpen = true;

        this.playDoorAnimation(DOOR_OPEN_FRAME_ORDER, () => {
            for(const doorTile of this.doorTiles){
                this.door.removeTileAt(doorTile.x, doorTile.y);
            }
        });
    }

    // Cierra las puertas: de abierta a cerrada. Se quedan en el fotograma 0
    close() {
        if (!this.isOpen) {
            return;
        }
        this.isOpen = false;

        this.playDoorAnimation(DOOR_CLOSE_FRAME_ORDER, () => {});
    }

    // Hace que una entidad choque con los muros y las puertas del puente
    addEntity(entity) {
        this.scene.physics.add.collider(entity, this.walls);
        this.scene.physics.add.collider(entity, this.door);
        this.scene.physics.add.collider(entity, this.wallsFront);
    }

    // Hace que los proyectiles de un grupo se destruyan al chocar con los muros y las puertas del puente.
    // Devuelve los colliders creados, para poder borrarlos si el grupo desaparece
    addProjectiles(group) {
        const colliders = [];

        for (const layer of [this.walls, this.door, this.wallsFront]) {
            const collider = this.scene.physics.add.collider(group, layer, (proyectile) => {
                proyectile.destroy();
            });
            colliders.push(collider);
        }

        return colliders;
    }
}