import { createMenuBackdrop, connectButton } from '../UI/MenuBackdrop.js';

// Contenido de los créditos: cada bloque tiene un título y sus líneas.
// Para añadir algo (por ejemplo, de dónde sale el audio) basta con añadir un bloque aquí
const CREDITS = [
    {
        title: 'Un juego de',
        lines: ['CEC — Compile Error Collective']
    },
    {
        title: 'Equipo',
        lines: ['Arturo Ramos Romero', 'Nicolás Florez Pacheco', 'Adrián Montiel Martínez', 'Pablo Polegre Martín']
    },
    {
        title: 'Asignatura',
        lines: ['Programación de Videojuegos en Lenguajes Interpretados', 'PVLI · Curso 2026/27']
    },
    {
        title: 'Hecho con',
        lines: ['Phaser 4', 'Tiled']
    },
    {
        title: 'Inspirado en',
        lines: ['The Binding of Isaac', 'Hades', 'Enter the Gungeon', 'Dead Cells', 'Undertale', 'Soul Knight']
    }
];

// Velocidad de los créditos (píxeles del juego por segundo) y cuánto acelera al mantener pulsado
const SCROLL_SPEED = 34;
const FAST_SCALE = 5;

/**
 * Escena de créditos. Se abre desde el menú principal y desde la pantalla final.
 * El panel es un DOMElement (HTML + css/game.css, clases .end-panel y .credits-roll):
 * los créditos suben solos dentro de una ventana de terminal y acaban en "Gracias por jugar".
 * Manteniendo pulsada la barra espaciadora van más rápido.
 * @extends Phaser.Scene
 */
export default class Credits extends Phaser.Scene {

    constructor() {
        super({ key: 'Credits' });
    }

    /**
     * @param {object} data - { music: música que ya está sonando (o null), fromVictory: si viene del final }
     */
    init(data = {}) {
        this.creditsMusic = data.music ?? null;
        this.fromVictory = data.fromVictory ?? false;
    }

    create() {
        createMenuBackdrop(this);

        if (!this.creditsMusic) {
            this.creditsMusic = this.sound.add('mainMenuMusic', { loop: true, volume: 0.625 });
            this.creditsMusic.play();
        }

        const panel = this.add.dom(this.scale.width / 2, this.scale.height / 2)
            .createFromHTML(this.createHtml());

        // Botón para volver al menú (la música sigue sonando en el menú)
        this.leaving = false;
        const backButton = panel.node.querySelector('[data-action="menu"]');
        connectButton(this, backButton, 'uiBack', () => this.goToMenu());
        this.input.keyboard.on('keydown-ESC', () => {
            this.sound.play('uiBack');
            this.goToMenu();
        });

        this.startScroll(panel.node);
        this.cameras.main.fadeIn(400, 13, 9, 18);
    }

    // HTML del panel: los bloques de CREDITS dentro de la ventana que se desplaza
    createHtml() {
        let blocksHtml = '';
        for (const block of CREDITS) {
            let linesHtml = '';
            for (const line of block.lines) {
                linesHtml += `<li>${line}</li>`;
            }
            blocksHtml += `
                <section class="credits-block">
                    <h2>${block.title}</h2>
                    <ul>${linesHtml}</ul>
                </section>`;
        }

        // Si se viene de ganar la partida, se dice al final
        let endLine = 'Gracias por jugar';
        if (this.fromVictory) {
            endLine = 'Has escapado de la facultad. Gracias por jugar';
        }

        return `
            <div class="end-panel end-panel--credits">
                <div class="end-panel__bar">cec@faculty:~$ cat creditos.txt</div>
                <div class="credits-roll">
                    <div class="credits-roll__track">
                        <h1 class="end-title" data-text="404: FACULTY NOT FOUND">404: FACULTY NOT FOUND</h1>
                        ${blocksHtml}
                        <p class="credits-end">${endLine}<span class="credits-cursor">_</span></p>
                    </div>
                </div>
                <div class="end-buttons end-buttons--credits">
                    <span class="end-hint">Mantén <kbd>Espacio</kbd> para acelerar</span>
                    <button class="end-button" data-action="menu">Volver al menú <kbd>Esc</kbd></button>
                </div>
            </div>`;
    }

    // Los créditos suben desde la parte de abajo de la ventana hasta que la última línea queda centrada
    startScroll(root) {
        const roll = root.querySelector('.credits-roll');
        const track = root.querySelector('.credits-roll__track');
        const endLine = root.querySelector('.credits-end');

        const start = roll.offsetHeight * 0.7;
        const end = roll.offsetHeight / 2 - endLine.offsetTop - endLine.offsetHeight / 2;
        const duration = (start - end) / SCROLL_SPEED * 1000;

        track.style.transform = `translateY(${start}px)`;
        this.scrollTween = this.tweens.addCounter({
            from: start,
            to: end,
            duration: duration,
            onUpdate: (tween) => {
                track.style.transform = `translateY(${Math.round(tween.getValue())}px)`;
            }
        });

        // Mantener pulsado el espacio acelera los créditos
        const space = this.input.keyboard.addKey('SPACE');
        space.on('down', () => this.setFast(true));
        space.on('up', () => this.setFast(false));
    }

    setFast(fast) {
        if (fast) {
            this.scrollTween.timeScale = FAST_SCALE;
        }
        else {
            this.scrollTween.timeScale = 1;
        }
    }

    goToMenu() {
        if (this.leaving) return;
        this.leaving = true;
        this.scene.start('MainMenu', { music: this.creditsMusic });
    }
}
