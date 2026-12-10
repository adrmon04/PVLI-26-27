// Sprite para la entidad del puzle 
const PUZZLE_ENTITY_IMAGEKEY = 'puzzleEntity'; 

// Constante para el rango 
const INTERACTION_RADIUS = 75;
const DOOR_SOUND_VOLUME = 0.4;

// Preguntas basadas en los apuntes de C++, POO, SDL y arquitectura de videojuegos
const PUZZLES = [
    {
        question: 'En C++, ¿qué permite hacer una referencia pasada como parámetro?',
        answers: [
            { text: 'Crear siempre una copia independiente', correct: false },
            { text: 'Reservar memoria dinámica automáticamente', correct: false },
            { text: 'Trabajar con la variable original sin copiarla', correct: true }
        ]
    },
    {
        question: '¿Para qué se utiliza un constructor en una clase de C++?',
        answers: [
            { text: 'Convertir un objeto en una clase', correct: false },
            { text: 'Inicializar un objeto cuando se crea', correct: true },
            { text: 'Liberar los recursos al destruir el objeto', correct: false }
        ]
    },
    {
        question: '¿Qué operador se utiliza para acceder a un miembro mediante un puntero?',
        answers: [
            { text: '`::`', correct: false },
            { text: '`->`', correct: true },
            { text: '`&`', correct: false }
        ]
    },
    {
        question: '¿Qué principio de POO consiste en ocultar los detalles internos de una clase?',
        answers: [
            { text: 'Compilación', correct: false },
            { text: 'Encapsulación', correct: true },
            { text: 'Recursión', correct: false }
        ]
    },
    {
        question: '¿Qué permite una función o clase plantilla (template) en C++?',
        answers: [
            { text: 'Evitar que una clase tenga miembros', correct: false },
            { text: 'Ejecutar una función en paralelo automáticamente', correct: false },
            { text: 'Definir código reutilizable para distintos tipos', correct: true }
        ]
    },
    {
        question: '¿Qué relación establece la herencia entre una clase derivada y una base?',
        answers: [
            { text: 'La derivada puede especializar y extender la clase base', correct: true },
            { text: 'Ambas clases dejan de poder tener métodos', correct: false },
            { text: 'La clase base se convierte en una instancia de la derivada', correct: false }
        ]
    },
    {
        question: '¿Qué hace que una llamada a un método virtual sea polimórfica?',
        answers: [
            { text: 'Convierte el método en una variable global', correct: false },
            { text: 'Impide que las clases derivadas redefinan el método', correct: false },
            { text: 'Permite ejecutar la implementación correspondiente al tipo real del objeto', correct: true }
        ]
    },
    {
        question: '¿Por qué suele declararse virtual el destructor de una clase base?',
        answers: [
            { text: 'Para llamar al destructor varias veces', correct: false },
            { text: 'Para destruir correctamente objetos derivados a través de un puntero base', correct: true },
            { text: 'Para impedir que se creen objetos de la clase base', correct: false }
        ]
    },
    {
        question: '¿Qué estructura se utiliza habitualmente en SDL para recibir eventos de entrada?',
        answers: [
            { text: 'Una cola de eventos que el programa consulta', correct: true },
            { text: 'Una variable global que SDL modifica directamente', correct: false },
            { text: 'Un temporizador que sustituye el bucle principal', correct: false }
        ]
    },
    {
        question: 'En SDL, ¿qué representa una textura usada para dibujar?',
        answers: [
            { text: 'Una lista de eventos de teclado', correct: false },
            { text: 'Un recurso gráfico que puede copiarse al renderizador', correct: true },
            { text: 'Un objeto que controla la lógica de colisiones', correct: false }
        ]
    },
    {
        question: '¿Para qué se mide el tiempo entre fotogramas (delta time) en un juego?',
        answers: [
            { text: 'Determinar qué tecla debe pulsarse', correct: false },
            { text: 'Aumentar automáticamente la resolución de las texturas', correct: false },
            { text: 'Actualizar el movimiento de forma consistente aunque varíen los FPS', correct: true }
        ]
    },
    {
        question: '¿Qué describe una máquina de estados en un videojuego?',
        answers: [
            { text: 'Un conjunto de estados y reglas para cambiar entre ellos', correct: true },
            { text: 'Un sistema que compila cada nivel por separado', correct: false },
            { text: 'Una lista ordenada de texturas cargadas', correct: false }
        ]
    },
    {
        question: '¿Qué ventaja aporta separar lógica, presentación y gestión de estados?',
        answers: [
            { text: 'Obliga a duplicar el código de cada pantalla', correct: false },
            { text: 'Reduce el acoplamiento y facilita mantener cada parte', correct: true },
            { text: 'Hace innecesario gestionar los recursos', correct: false }
        ]
    },
    {
        question: '¿Qué es un callback en la programación de videojuegos?',
        answers: [
            { text: 'Una textura que se dibuja al final de cada fotograma', correct: false },
            { text: 'Una clase que solo puede contener datos', correct: false },
            { text: 'Una función que se proporciona para ejecutarse en respuesta a un evento o llamada', correct: true }
        ]
    },
    {
        question: '¿Qué expresa una lambda que captura una variable por referencia en C++?',
        answers: [
            { text: 'La lambda puede acceder a la variable original', correct: true },
            { text: 'La lambda crea siempre una copia profunda de la variable', correct: false },
            { text: 'La variable se convierte automáticamente en global', correct: false }
        ]
    },
    {
        question: '¿Qué garantiza `std::unique_ptr` respecto al objeto que administra?',
        answers: [
            { text: 'Permite siempre varios propietarios independientes', correct: false },
            { text: 'Nunca libera la memoria del objeto', correct: false },
            { text: 'Tiene un único propietario y lo libera al destruirse', correct: true }
        ]
    },
    {
        question: '¿Cuándo se libera el objeto administrado por `std::shared_ptr`?',
        answers: [
            { text: 'Únicamente al cerrar el sistema operativo', correct: false },
            { text: 'Cuando desaparece el último propietario compartido', correct: true },
            { text: 'Cada vez que se copia el puntero', correct: false }
        ]
    },
    {
        question: '¿Qué responsabilidad tiene el bucle principal de un juego?',
        answers: [
            { text: 'Procesar eventos, actualizar la lógica y dibujar los fotogramas', correct: true },
            { text: 'Gestionar exclusivamente la carga de archivos de audio', correct: false },
            { text: 'Ejecutar una única vez al iniciar y terminar el juego', correct: false }
        ]
    },
    {
        question: '¿Qué significa que un estado del juego realice una transición?',
        answers: [
            { text: 'Que todos los objetos del juego cambian de tipo', correct: false },
            { text: 'Que se reinicia obligatoriamente el ordenador', correct: false },
            { text: 'Que el control pasa a otro estado, como de menú a partida', correct: true }
        ]
    },
    {
        question: '¿Qué se busca al usar RAII para gestionar recursos en C++?',
        answers: [
            { text: 'Mantener los recursos reservados durante toda la ejecución', correct: false },
            { text: 'Vincular la adquisición y liberación del recurso al ciclo de vida de un objeto', correct: true },
            { text: 'Sustituir todas las clases por funciones globales', correct: false }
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
    constructor(scene, x, y, room) {

        super(scene, x, y, PUZZLE_ENTITY_IMAGEKEY, 0);

        this.scene.add.existing(this);
        this.scene.physics.add.existing(this);
        this.body.setImmovable(true); // Evitamos que las colisiones desplazen a la entidad
        this.room = room;
        
        this.interactionRadius = INTERACTION_RADIUS; // Fijamos el rango de interacción
        this.keys = this.scene.input.keyboard.addKeys('E'); // Usamos this.keys para gestionar la pulsación de la tecla E

        // Usamos un objeto para guardar el estado de uso del puzzle
        this.puzzleState = { 
            used: false,
            correctlyAnswered: false
        }; 

        this.offAnimationStarted = false;

        this.once('animationcomplete-puzzle_entity_off', () => {
            if (this.room.bridges.some(bridge => !bridge.isOpen)) {
                this.scene.sound.play(
                    `doorOpen${Phaser.Math.Between(1, 2)}`,
                    { volume: DOOR_SOUND_VOLUME }
                );
            }
            for (const bridge of this.room.bridges) {
                bridge.open();
            }

            if (this.puzzleState.correctlyAnswered) {
                this.scene.createRandomWeapon(this.x, this.y);
            }
            this.destroy();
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
        this.scene.sound.stopAll();
        sceneManager.launch('PuzzleMenu', {
            puzzle: Phaser.Utils.Array.GetRandom(PUZZLES),
            puzzleState: this.puzzleState 
        });
        sceneManager.pause('MainGame'); // Pausamos el juego
    }
}