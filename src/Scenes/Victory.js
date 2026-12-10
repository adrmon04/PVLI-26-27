import { createMenuBackdrop, connectButton } from '../UI/MenuBackdrop.js';
import { getItemName } from './ShopCatalog.js';

/**
 * Pantalla final: aparece al cruzar el portal después de derrotar al jefe.
 * El panel es un DOMElement (HTML + css/game.css, clases .end-panel) con la estética de la página web:
 * ventana de terminal, título con glitch y un resumen de la partida.
 * Desde aquí se va a los créditos o al menú principal.
 * @extends Phaser.Scene
 */
export default class Victory extends Phaser.Scene {

    constructor() {
        super({ key: 'Victory' });
    }

    /**
     * @param {object} data - Resumen de la partida que manda MainGame.finishGame
     * { time (ms), kills, gold, upgrades, weapons: [{ name, tier }] }
     */
    init(data = {}) {
        this.stats = data;
    }

    create() {
        createMenuBackdrop(this);

        this.music = this.sound.add('mainMenuMusic', { loop: true, volume: 0.625 });
        this.music.play();
        // Si se va a los créditos la música sigue sonando; si no, se borra al salir
        this.keepMusic = false;
        this.events.once('shutdown', () => {
            if (!this.keepMusic) {
                this.music.destroy();
            }
        });

        const panel = this.add.dom(this.scale.width / 2, this.scale.height / 2)
            .createFromHTML(this.createHtml());

        // Botones del panel
        this.leaving = false;
        const creditsButton = panel.node.querySelector('[data-action="credits"]');
        const menuButton = panel.node.querySelector('[data-action="menu"]');
        connectButton(this, creditsButton, 'uiConfirm', () => this.goToCredits());
        connectButton(this, menuButton, 'uiBack', () => this.goToMenu());

        // Atajos de teclado: Enter para los créditos y Esc para el menú
        this.input.keyboard.on('keydown-ENTER', () => {
            this.sound.play('uiConfirm');
            this.goToCredits();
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
            <div class="end-panel end-panel--victory">
                <div class="end-panel__bar">cec@faculty:~$ ./kill daemon_process</div>
                <div class="end-panel__body">
                    <p class="end-line end-reveal" style="--i:0">&gt; proceso terminado con código <b>0</b></p>
                    <h1 class="end-title end-reveal" style="--i:1" data-text="SISTEMA RESTAURADO">SISTEMA RESTAURADO</h1>
                    <p class="end-text end-reveal" style="--i:2">
                        <strong>The Daemon Process</strong> ha caído y la facultad vuelve a compilar.
                        E cruza el portal de vuelta a casa... justo a tiempo para la entrega.
                    </p>

                    <div class="end-stats end-reveal" style="--i:3">
                        <div class="end-stat"><span>Tiempo</span><b>${this.formatTime(stats.time || 0)}</b></div>
                        <div class="end-stat"><span>Enemigos</span><b>${stats.kills || 0}</b></div>
                        <div class="end-stat"><span>Oro</span><b>${stats.gold || 0}</b></div>
                        <div class="end-stat"><span>Mejoras</span><b>${stats.upgrades || 0}</b></div>
                    </div>

                    <ul class="end-list end-reveal" style="--i:4">${weaponsHtml}</ul>

                    <div class="end-buttons end-reveal" style="--i:5">
                        <button class="end-button end-button--main" data-action="credits">Ver créditos <kbd>Enter</kbd></button>
                        <button class="end-button" data-action="menu">Menú principal <kbd>Esc</kbd></button>
                    </div>
                </div>
            </div>`;
    }

    // Pasa milisegundos a "mm:ss" (o "h:mm:ss" si dura más de una hora)
    formatTime(ms) {
        const totalSeconds = Math.floor(ms / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        const mm = String(minutes).padStart(2, '0');
        const ss = String(seconds).padStart(2, '0');
        if (hours > 0) {
            return `${hours}:${mm}:${ss}`;
        }
        return `${mm}:${ss}`;
    }

    // Los créditos se abren con la misma música
    goToCredits() {
        if (this.leaving) return;
        this.leaving = true;
        this.keepMusic = true;
        this.scene.start('Credits', { music: this.music, fromVictory: true });
    }

    goToMenu() {
        if (this.leaving) return;
        this.leaving = true;
        this.scene.start('MainMenu', { music: null });
    }
}
