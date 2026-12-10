const GRID = 9;
const GRID_SPACING = 2;
const EMPTY_CELL = 0;
const ROOM_CELL = 1;
const BRIDGE_CELL = 2;
const SIZE = GRID_SPACING * GRID - 1; //Matriz de 17x17 siempre impar
const CENTER = GRID - 1;
const MIN_ROOMS = 5, MAX_ROOMS = 7; //maximo y minimo de los niveles

const DIRECTIONS = [
    [0, GRID_SPACING],
    [0, -GRID_SPACING],
    [GRID_SPACING, 0],
    [-GRID_SPACING, 0]
];
const BRIDGE_DIRECTIONS = [[0, GRID_SPACING], [GRID_SPACING, 0]];
const START_ROOM_INDEX = 0;
const FIRST_NON_START_ROOM_INDEX = START_ROOM_INDEX + 1;
const id = (row, col) => row + ',' + col;

export default class LevelGenerator {

    // Con la misma semilla sale siempr ele mismo nivel, se utiliza el RandomDataGenerator para generarla
    constructor(seed){
        this.rnd = new Phaser.Math.RandomDataGenerator([seed]); 
    }

    generate(){
        // Fase 1: Creacion de la base de la matriz en ceros
        this.matriz = Array.from({length: SIZE}, () => new Array(SIZE).fill(EMPTY_CELL)); //Array.from crea el array incial de donde se van a ir añadiendo cada array en cada fila para crear la matriz
        this.cells = [];

        this.placeRooms(); //Fase 2: Se dibujan las salas
        this.placeBridges(); //Fase 3: Se dibujan los puentes encima de las salas para crear los paasillos 

        return { matriz: this.matriz, rooms: this.assignTypes() };
    }

    addRoom(row, col){
        this.matriz[row][col] = ROOM_CELL;
        this.cells.push([row, col]);
    }

    // Fase 2: Crear desde el centro, siempre al lado de una sala ya colacada
    placeRooms(){
        this.addRoom(CENTER, CENTER);
        const total = this.rnd.between(MIN_ROOMS, MAX_ROOMS);

        // La sala del centro ya cuenta, así que se añaden total - 1 salas más
        for(let i = 0; i < total - 1; i++){
            const freeMap = new Map(); //Casilla libres junto a alguna sala, se recrea en base a las nuevas salas

            for(const [row, col] of this.cells){
                for(const [dr, dc] of DIRECTIONS){
                    // No se leen las casillas con 0 y tambien las casillas fuera de la matris: ? es una condicional de si hay elemento continua la seleccion
                    if(this.matriz[row + dr]?.[col + dc] == EMPTY_CELL){
                        freeMap.set(id(row + dr, col + dc), [row + dr, col + dc]);
                    }
                }
            }
            
            //Los ... son una sintaxis de JS para sacar los elementos de clases iterables. Esto srive para convertir los elemtos del map en un array para aplicar pick
            const casillasLibres = [...freeMap.values()]; 
            const tmp = this.rnd.pick(casillasLibres); 
            this.addRoom(tmp[0], tmp[1]);
        }
    }

    // Fase 3: Se crean los puentes a unir las salas 
    placeBridges(){
        for(const[row, col] of this.cells){
            for(const[dr, dc] of BRIDGE_DIRECTIONS){ //Se tiene en cuenta la derecha y abajo para evitar que se este rescribiendo una celda dos veces
                if(this.matriz[row + dr]?.[col + dc] == ROOM_CELL){
                    this.matriz[row + dr / GRID_SPACING][col + dc / GRID_SPACING] = BRIDGE_CELL; //Se divide entre 2 para determinar en ambas cordenadas la posicion entre medias de las salas para poner el peunte
                }
            }
        }
    }

    // Fase 4: Se determina la primera sala como la de incio, una de puzzle y el resto de combate
    assignTypes(){
        const rooms = this.cells.map(([row, col]) => ({row, col, type: 'combat' }));
        rooms[START_ROOM_INDEX].type = 'start';
        this.rnd.pick(rooms.slice(FIRST_NON_START_ROOM_INDEX)).type = 'puzzle';
        return rooms;
    }
}