const BRIDGE_TYPES = {
    H: {key : 'bridge_h', path: 'Assets/Tiles/Puente_H.json'},
    V: {key : 'bridge_v', path: 'Assets/Tiles/Puente_V.json'}
};

// [nombre en Tiled, key de la imagen]. Las imágenes las carga Room.preload
const TILESETS = [
    ['faculty_tileset', 'tiles_sala'],
    ['faculty_doors', 'tiles_doors'],
];

const WALLS_FRONT_DEPTH = 10;

export default class Bridge {

    // Carga los dos mapas de puente (H y V). Las imágenes ya las carga Room.preload
    static preload(scene){
        Object.values(BRIDGE_TYPES).forEach(({key, path}) =>
            scene.load.tilemapTiledJSON(key, path));
    }

    constructor(scene, type, x, y){
        this.scene  = scene;
        this.tileMap = scene.make.tilemap({key:  BRIDGE_TYPES[type].key});
        const tilesets = TILESETS.map(([name, key]) => this.tileMap.addTilesetImage(name, key));

        this.floor = this.tileMap.createLayer('Floor', tilesets, x, y).setDepth(0);
        this.walls = this.tileMap.createLayer('Walls', tilesets, x, y).setDepth(2);
        this.door = this.tileMap.createLayer('Door', tilesets, x, y).setDepth(2);
        this.wallsFront = this.tileMap.createLayer('WallsFront', tilesets, x, y).setDepth(WALLS_FRONT_DEPTH);

        this.walls.setCollisionByProperty({solid: true});
        this.door.setCollisionByProperty({solid: true});
        this.wallsFront.forEachTile(tile => {
            if(tile.properties?.name?.startsWith('wall_face')){
                tile.setCollision(true);
            }
        })

        // Se guardan los tiles de las puertas para cerrarlas 
        this.doorTiles = this.door.filterTiles(tile => tile.index !== -1)
            .map(tile => ({x: tile.x, y: tile.y, index: tile.index}));

        // Rectángulo que ocupa el puente en el mundo. Level lo usa para quitar el muro de las salas que queda debajo
        this.bounds = new Phaser.Geom.Rectangle(x, y, this.tileMap.widthInPixels, this.tileMap.heightInPixels);

        // Los puentes empiezan cerrados (las puertas vienen puestas en el JSON)
        this.isOpen = false;
    }

    // Abre las dos puertas: quita sus tiles
    open(){
        this.doorTiles.forEach(({x, y}) => this.door.removeTileAt(x, y));
        this.isOpen = true;
    }

    // Cierra las dos puertas: vuelve a poner sus tiles.
    // putTileAt no conserva la colisión de setCollisionByProperty, por eso se pone a mano
    close(){
        this.doorTiles.forEach(({x, y, index}) => this.door.putTileAt(index, x, y).setCollision(true));
        this.isOpen = false;
    }

    // Hace que una entidad choque con los muros y las puertas del puente
    addEntity(entity){
        this.scene.physics.add.collider(entity, this.walls);
        this.scene.physics.add.collider(entity, this.door);
        this.scene.physics.add.collider(entity, this.wallsFront);
    }
}