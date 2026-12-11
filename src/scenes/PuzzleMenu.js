// Permite leer una variable del .css
// Lo usaremos para la fuente del texto
const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

const PUZZLE_PANEL_IMAGEKEY = 'puzzlePanel';
const PUZZLE_BUTTONS_IMAGEKEY = 'puzzleButtons';
const PUZZLE_MUSIC_VOLUME = 0.43;
const PUZZLE_ERROR_SOUND_VOLUME = 0.4;
const PUZZLE_SUCCESS_SOUND_VOLUME = 0.4;
const PUZZLE_CLICK_SOUND_VOLUME = 0.35;
const PUZZLE_ANSWER_DELAY_MS = 2000;
const QUESTION_TEXT_WIDTH_INSET = 40;
const ANSWER_TEXT_WIDTH_INSET = 80;
const QUESTION_TEXT_X_OFFSET = 20;
const QUESTION_TEXT_Y_OFFSET = 40;
const ANSWER_TEXT_X_OFFSET = 60;
const ANSWER_ROW_START_Y = 119;
const ANSWER_BUTTON_X_OFFSET = 34;
const ANSWER_BUTTON_START_Y = 126;
const ANSWER_ROW_HEIGHT = 42;
const ANSWER_BUTTON_FRAME_COUNT = 4;
const ANSWER_HOVER_FRAME_OFFSET = 1;
const ANSWER_SUCCESS_FRAME_OFFSET = 2;
const ANSWER_FAILURE_FRAME_OFFSET = 3;
const ANSWER_TEXT_FONT_SIZE = '12px';

/**
 * @extends Phaser.Scene
 * Escena que representa el menú de puzle
 */
export default class PuzzleMenu extends Phaser.Scene {
    constructor() {
        super({ key: 'PuzzleMenu' });
    }

    // Recibe el puzle elegido y el estado de uso del puzle
    init(data = {}) {
        this.question = data.puzzle?.question ?? '';
        this.answers = data.puzzle?.answers ?? [];
        this.puzzleState = data.puzzleState ?? null;
    }

    // Creamos el panel del puzle y colocamos la pregunta dentro de su área superior
    create() {
        this.sound.play('uiOpen');
        this.puzzleMusic = this.sound.add('puzzleMusic', {
            loop: true,
            volume: PUZZLE_MUSIC_VOLUME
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
            wordWrap: { width: puzzlePanel.displayWidth - QUESTION_TEXT_WIDTH_INSET }
        };
        const answerTextStyle = {
            ...puzzleTextStyle,
            fontSize: ANSWER_TEXT_FONT_SIZE,
            wordWrap: { width: puzzlePanel.displayWidth - ANSWER_TEXT_WIDTH_INSET }
        };

        // Añadimos el texto de la pregunta
        this.add.text(
            panelLeft + QUESTION_TEXT_X_OFFSET,
            panelTop + QUESTION_TEXT_Y_OFFSET,
            this.question,
            questionTextStyle
        ).setOrigin(0, 0);

        for (let i = 0; i < this.answers.length; i++) {
            const rowY = panelTop + ANSWER_ROW_START_Y + i * ANSWER_ROW_HEIGHT;
            
            // Creamos el boton con sus respectivas interacciones
            const button = this.add.sprite(
                panelLeft + ANSWER_BUTTON_X_OFFSET,
                panelTop + ANSWER_BUTTON_START_Y + i * ANSWER_ROW_HEIGHT,
                PUZZLE_BUTTONS_IMAGEKEY,
                i * ANSWER_BUTTON_FRAME_COUNT
            ).setInteractive();
            this.buttons.push(button);
            button.on('pointerover', () => {
                button.setFrame(i * ANSWER_BUTTON_FRAME_COUNT + ANSWER_HOVER_FRAME_OFFSET);
                this.sound.play('uiTick');
            });
            button.on('pointerout', () => button.setFrame(i * ANSWER_BUTTON_FRAME_COUNT));
            button.on('pointerdown', () => {

                // Desactivamos la interacción con todos los botones
                this.buttons.forEach(answerButton => {
                    answerButton.disableInteractive();
                });
                this.sound.play(
                    `puzzleClick${Phaser.Math.Between(1, 4)}`,
                    { volume: PUZZLE_CLICK_SOUND_VOLUME }
                );
                this.puzzleState.used = true; // Actualizamos el estado del puzzle para que no se pueda usar nuevamente
                if (!this.answers[i].correct) {
                    this.sound.play('puzzleFail', { volume: PUZZLE_ERROR_SOUND_VOLUME });
                    button.setFrame(i * ANSWER_BUTTON_FRAME_COUNT + ANSWER_FAILURE_FRAME_OFFSET);
                }
                else {
                    this.sound.play('puzzleSuccess', { volume: PUZZLE_SUCCESS_SOUND_VOLUME });
                    button.setFrame(i * ANSWER_BUTTON_FRAME_COUNT + ANSWER_SUCCESS_FRAME_OFFSET);
                    this.puzzleState.correctlyAnswered = true;
                }
                this.time.delayedCall(PUZZLE_ANSWER_DELAY_MS, () => {
                    this.puzzleMusic.stop();
                    this.scene.resume('MainGame');
                    this.scene.stop();
                });
            });

            this.add.text(
                panelLeft + ANSWER_TEXT_X_OFFSET,
                rowY,
                this.answers[i].text,
                answerTextStyle
            ).setOrigin(0, 0);
        }
    }
}