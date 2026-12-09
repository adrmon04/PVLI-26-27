// Permite leer una variable del .css
// Lo usaremos para la fuente del texto
const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

const PUZZLE_PANEL_IMAGEKEY = 'puzzlePanel';
const PUZZLE_BUTTONS_IMAGEKEY = 'puzzleButtons';

/**
 * @extends Phaser.Scene
 * Escena que representa el menú de puzle
 */
export default class PuzzleMenu extends Phaser.Scene {
    constructor() {
        super({ key: 'PuzzleMenu' });
    }

    // Recibe el puzle elegido y el estado de uso del puzle
    init(data) {
        this.question = data.puzzle.question;
        this.answers = data.puzzle.answers;
        this.puzzleState = data.puzzleState;
    }

    // Creamos el panel del puzle y colocamos la pregunta dentro de su área superior
    create() {
        this.sound.play('uiOpen');
        this.puzzleMusic = this.sound.add('puzzleMusic', {
            loop: true,
            volume: 0.43
        });
        this.puzzleMusic.play();
        this.buttons = []; // Array que contendrá todos los botones
        this.events.once('shutdown', () => {
            this.puzzleMusic.destroy();
        });

        const width = this.scale.width;
        const height = this.scale.height;

        const puzzlePanel = this.add.sprite(width / 2, height / 2, PUZZLE_PANEL_IMAGEKEY);
        const panelLeft = puzzlePanel.x - puzzlePanel.displayWidth / 2;
        const panelTop = puzzlePanel.y - puzzlePanel.displayHeight / 2;

        // Guardamos el estilo que queremos para el texto con la fuente del proyecto
        const puzzleTextStyle = {
            fontFamily: cssVar('--font-term'),
            fontSize: '16px',
            color: '#ffffff',
            align: 'left'
        };

        // Modificamos dicho estilo para ajustarlo a la pregunta y las respuestas
        const questionTextStyle = {
            ...puzzleTextStyle,
            wordWrap: { width: puzzlePanel.displayWidth - 40 }
        };
        const answerTextStyle = {
            ...puzzleTextStyle,
            fontSize: '12px',
            wordWrap: { width: puzzlePanel.displayWidth - 80 }
        };

        // Añadimos el texto de la pregunta
        this.add.text(panelLeft + 20, panelTop + 40, this.question, questionTextStyle).setOrigin(0, 0);

        for (let i = 0; i < this.answers.length; i++) {
            const rowY = panelTop + 119 + i * 42;
            
            // Creamos el boton con sus respectivas interacciones
            const button = this.add.sprite(panelLeft + 34, panelTop + 126 + i * 42, PUZZLE_BUTTONS_IMAGEKEY, i * 4).setInteractive();
            this.buttons.push(button);
            button.on('pointerover', () => {
                button.setFrame(i * 4 + 1);
                this.sound.play('uiTick');
            });
            button.on('pointerout', () => button.setFrame(i * 4));
            button.on('pointerdown', () => {

                // Desactivamos la interacción con todos los botones
                this.buttons.forEach(answerButton => {
                    answerButton.disableInteractive();
                });
                this.sound.play(`puzzleClick${Phaser.Math.Between(1, 4)}`, { volume: 0.35 });
                this.puzzleState.used = true; // Actualizamos el estado del puzzle para que no se pueda usar nuevamente
                if (!this.answers[i].correct) {
                    this.sound.play('puzzleFail', { volume: 0.4 });
                    button.setFrame(i * 4 + 3);
                }
                else {
                    this.sound.play('puzzleSuccess', { volume: 0.4 });
                    button.setFrame(i * 4 + 2);
                    this.puzzleState.correctlyAnswered = true;
                }
                this.time.delayedCall(2000, () => {
                    this.puzzleMusic.stop();
                    this.scene.resume('MainGame');
                    this.scene.stop();
                });
            });

            this.add.text(panelLeft + 60, rowY, this.answers[i].text, answerTextStyle).setOrigin(0, 0);
        }
    }
}