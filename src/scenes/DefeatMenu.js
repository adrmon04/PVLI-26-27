import { createMenuBackdrop, connectButton, formatTime } from '../UI/MenuBackdrop.js';
import { getItemName } from './ShopCatalog.js';

/**
 * Pantalla de derrota: aparece cuando la vida del jugador llega a 0.
 * Usa el mismo panel que la pantalla de victoria (DOMElement con las clases .end-panel de css/game.css),
 * pero en rojo de error, con el resumen de la partida.
 * Desde aquí se empieza una partida nueva o se vuelve al menú principal.
 * @extends Phaser.Scene
 */
export default class DefeatMenu extends Phaser.Scene {

    constructor() {
        super({ key: 'DefeatMenu' });
    }

    /**
     * @param {object} data - { combatMusic, stats }
     * stats es el resumen que manda MainGame: { time (ms), kills, gold, upgrades, weapons, level }
     */
    init(data = {}) {
        this.combatMusic = data.combatMusic ?? null;
        this.stats = data.stats ?? {};
    }

    create() {
        // La música de combate sigue sonando en la derrota y se borra al salir
        this.events.once('shutdown', () => {
            if (this.combatMusic) this.combatMusic.destroy();
        });

        createMenuBackdrop(this);

        const panel = this.add.dom(this.scale.width / 2, this.scale.height / 2)
            .createFromHTML(this.createHtml());

        // Botones del panel
        this.leaving = false;
        const newGameButton = panel.node.querySelector('[data-action="new-game"]');
        const menuButton = panel.node.querySelector('[data-action="menu"]');
        connectButton(this, newGameButton, 'uiConfirm', () => this.startNewGame());
        connectButton(this, menuButton, 'uiBack', () => this.goToMenu());

        // Atajos de teclado: Enter para jugar otra vez y Esc para el menú
        this.input.keyboard.on('keydown-ENTER', () => {
            this.sound.play('uiConfirm');
            this.startNewGame();
        });
        this.input.keyboard.on('keydown-ESC', () => {
            this.sound.play('uiBack');
            this.goToMenu();
        });

        this.cameras.main.fadeIn(600, 13, 9, 18);
    }

    // HTML del panel. Las líneas aparecen una detrás de otra (--i es el orden, ver .end-reveal en el CSS)
    createHtml() {
        const stats = this.stats;

        // Lista de armas con su tier: "Teclado mecánico T2"
        let weaponsHtml = '';
        const weapons = stats.weapons || [];
        for (const weapon of weapons) {
            weaponsHtml += `<li>${getItemName(weapon.name)} <span>T${weapon.tier}</span></li>`;
        }
        if (weaponsHtml === '') {
            weaponsHtml = '<li>Sin armas</li>';
        }

        return `
            <div class="end-panel end-panel--defeat">
                <div class="end-panel__bar">cec@faculty:~$ ./sobrevivir_a_las_practicas</div>
                <div class="end-panel__body">
                    <p class="end-line end-reveal" style="--i:0">&gt; segmentation fault <b>(core dumped)</b></p>
                    <h1 class="end-title end-reveal" style="--i:1" data-text="GAME OVER">GAME OVER</h1>
                    <p class="end-text end-reveal" style="--i:2">
                        E no ha sobrevivido a las prácticas y la <strong>facultad corrupta</strong> se queda con otro alumno...
                        Por suerte, todo programa se puede volver a compilar.
                    </p>

                    <div class="end-stats end-reveal" style="--i:3">
                        <div class="end-stat"><span>Nivel</span><b>${stats.level || '1 / 3'}</b></div>
                        <div class="end-stat"><span>Tiempo</span><b>${formatTime(stats.time || 0)}</b></div>
                        <div class="end-stat"><span>Enemigos</span><b>${stats.kills || 0}</b></div>
                        <div class="end-stat"><span>Oro</span><b>${stats.gold || 0}</b></div>
                    </div>

                    <ul class="end-list end-reveal" style="--i:4">${weaponsHtml}</ul>

                    <div class="end-buttons end-reveal" style="--i:5">
                        <button class="end-button end-button--main" data-action="new-game">Nueva partida <kbd>Enter</kbd></button>
                        <button class="end-button" data-action="menu">Menú principal <kbd>Esc</kbd></button>
                    </div>
                </div>
            </div>`;
    }

    // La partida nueva siempre empieza desde el nivel 1
    startNewGame() {
        if (this.leaving) return;
        this.leaving = true;
        this.scene.start('MainGame', { levelNumber: 1 });
    }

    // music: null para que MainMenu cree su música. Sin datos, Phaser reutilizaría
    // los de la última vez (la música que venía de Credits, ya destruida)
    goToMenu() {
        if (this.leaving) return;
        this.leaving = true;
        this.scene.start('MainMenu', { music: null });
    }
}
