// Sprite para la entidad del puzle 
const PUZZLE_ENTITY_IMAGEKEY = 'puzzleEntity'; 

// Constante para el rango 
const INTERACTION_RADIUS = 75;

// Array que contiene todos los puzles posibles
const PUZZLES = [
    {
        question: '¿Qué resultado produce `typeof []` en JavaScript?',
        answers: [
            { text: '"array"', correct: false },
            { text: '"object"', correct: true },
            { text: '"list"', correct: false }
        ]
    },
    {
        question: '¿Qué imprime `console.log(1 + "2" + 3)`?',
        answers: [
            { text: '6', correct: false },
            { text: '123', correct: false },
            { text: '123 como string', correct: true }
        ]
    },
    {
        question: '¿Qué diferencia fundamental existe entre `==` y `===`?',
        answers: [
            { text: '`==` realiza conversión de tipos y `===` no', correct: true },
            { text: '`===` compara solo referencias', correct: false },
            { text: 'No existe diferencia', correct: false }
        ]
    },
    {
        question: '¿Qué es un closure?',
        answers: [
            { text: 'Una función que conserva acceso a su entorno léxico', correct: true },
            { text: 'Un objeto que bloquea todas las variables', correct: false },
            { text: 'Una función que solo admite parámetros privados', correct: false }
        ]
    },
    {
        question: '¿Qué describe correctamente el hoisting en JavaScript?',
        answers: [
            { text: 'Las declaraciones se registran antes de ejecutar el código', correct: true },
            { text: 'Todas las variables se inicializan a undefined', correct: false },
            { text: 'Las funciones se ejecutan automáticamente al cargarse', correct: false }
        ]
    },
    {
        question: '¿Qué ocurre al declarar `let x` dentro de un bloque y usarla fuera?',
        answers: [
            { text: 'Produce ReferenceError por alcance de bloque', correct: true },
            { text: 'JavaScript la convierte en variable global', correct: false },
            { text: 'Siempre contiene el valor anterior', correct: false }
        ]
    },
    {
        question: '¿Qué devuelve `Promise.resolve(3).then(x => x * 2)`?',
        answers: [
            { text: 'El número 6 inmediatamente', correct: false },
            { text: 'Una promesa que se resuelve en 6', correct: true },
            { text: 'undefined', correct: false }
        ]
    },
    {
        question: '¿Qué hace `Array.prototype.map`?',
        answers: [
            { text: 'Transforma cada elemento y devuelve un nuevo array', correct: true },
            { text: 'Modifica el array original y devuelve el original', correct: false },
            { text: 'Concatena todos los elementos en una string', correct: false }
        ]
    },
    {
        question: '¿Cuál es la complejidad temporal de buscar un valor en un array desordenado?',
        answers: [
            { text: 'O(n)', correct: true },
            { text: 'O(1)', correct: false },
            { text: 'O(log n)', correct: false }
        ]
    },
    {
        question: '¿Cuál es la diferencia principal entre recursión y iteración?',
        answers: [
            { text: 'La recursión usa llamadas a sí misma y la iteración repite con bucles', correct: true },
            { text: 'La iteración solo puede recorrer arrays', correct: false },
            { text: 'La recursión no puede tener casos base', correct: false }
        ]
    },
    {
        question: '¿Qué ocurre si una Promise se rechaza sin gestionar su error?',
        answers: [
            { text: 'Puede producirse una excepción o advertencia no controlada', correct: true },
            { text: 'El programa continúa como si hubiera tenido éxito', correct: false },
            { text: 'La promesa se convierte automáticamente en resolved', correct: false }
        ]
    },
    {
        question: '¿Qué representa la fase de microtareas del event loop?',
        answers: [
            { text: 'Callbacks diferidos que se procesan antes del siguiente task', correct: true },
            { text: 'Nuevos hilos de ejecución paralelos', correct: false },
            { text: 'Tareas que solo se ejecutan al cerrar la página', correct: false }
        ]
    },
    {
        question: '¿Qué permite la desestructuración de objetos?',
        answers: [
            { text: 'Extraer propiedades directamente en variables locales', correct: true },
            { text: 'Eliminar propiedades del prototipo', correct: false },
            { text: 'Convertir el objeto en una clase', correct: false }
        ]
    },
    {
        question: '¿Cuál es una condición necesaria para evitar un bucle recursivo infinito?',
        answers: [
            { text: 'Debe existir al menos un caso base alcanzable', correct: true },
            { text: 'Debe declararse con `var` en vez de `let`', correct: false },
            { text: 'La función debe devolver una Promise', correct: false }
        ]
    },
    {
        question: '¿Qué garantiza `Object.freeze(obj)` por sí solo?',
        answers: [
            { text: 'Impide cambiar propiedades y extensiones del objeto', correct: true },
            { text: 'Realiza una copia profunda e inmuta todos los objetos internos', correct: false },
            { text: 'Impide cualquier lectura de sus propiedades', correct: false }
        ]
    }
];

/**
 * Hereda de Sprite 
 * @extends Phaser.GameObjects.Sprite
 * Esta clase representa a la entidad que plantea los puzles al jugador
 */
export default class Puzzle extends Phaser.GameObjects.Sprite {

    /**
     * @param {Phaser.Scene} scene - Escena de aparición  
     * @param {number} x - Coordenada x de creación
     * @param {number} y - Coordenada y de creación
     */
    constructor(scene, x, y) {

        super(scene, x, y, PUZZLE_ENTITY_IMAGEKEY, 0);

        this.scene.add.existing(this);
        this.scene.physics.add.existing(this);
        this.body.setImmovable(true); // Evitamos que las colisiones desplazen a la entidad
        
        this.interactionRadius = INTERACTION_RADIUS; // Fijamos el rango de interacción
        this.keys = this.scene.input.keyboard.addKeys('E'); // Usamos this.keys para gestionar la pulsación de la tecla E

        // Usamos un objeto para guardar el estado de uso del puzzle
        this.puzzleState = { 
            used: false,
            correctlyAnswered: false
        }; 

        this.offAnimationStarted = false;

        this.once('animationcomplete-puzzle_entity_off', () => {
            if (this.puzzleState.correctlyAnswered) {
                // this.scene.createRandomWeapon(this.x, this.y);
                this.destroy();
            }
        });
    }

    preUpdate(t, dt) {

        super.preUpdate(t, dt); 
        if (!this.active) return;

        if (!this.puzzleState.used) {
            
            // Obtenemos la referencia al jugador y comprobamos si este se encuentra dentro del rango de interacción y si está pulsando
            // la tecla E
            const player = this.scene.player;
            if (player &&
                Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y) <= this.interactionRadius &&
                Phaser.Input.Keyboard.JustDown(this.keys.E)) {
                    
                    this.launchPuzzle();
            }

            this.play('puzzle_entity_on', true);
        }
        else if (!this.offAnimationStarted) {
            this.offAnimationStarted = true;
            this.play('puzzle_entity_off');
        }
    }

    /**
     * Función que muestra un puzzle al azar dentro de todos los posibles
     * Cada puzle contiene una pregunta y tres respuestas con su validez
     * Si abandona el puzle de esta forma, el jugador podrá volver a 
     * interactuar con el
     * Al seleccionar una respuesta, está se pondra de color rojo si falla
     * y de color verde si acierta
     * Tras esto, independientemente de si falla o acierta, el jugador no
     * podrá acceder al puzle nuevamente
     * Si acierta, el puzle soltará un arma al azar
     */
    launchPuzzle() {

        const sceneManager = this.scene.scene;

        // Mostramos el puzzle
        sceneManager.launch('PuzzleMenu', {
            puzzle: Phaser.Utils.Array.GetRandom(PUZZLES),
            puzzleState: this.puzzleState 
        });
        sceneManager.pause('MainGame'); // Pausamos el juego
    }
}