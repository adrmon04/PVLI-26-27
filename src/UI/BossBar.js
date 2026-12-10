// Medidas de la barra de vida del jefe (en píxeles de pantalla)
const PANEL_WIDTH = 360;
const PANEL_HEIGHT = 36;
const PANEL_Y = 26;            // Centro del panel, arriba de la pantalla
const BAR_WIDTH = 320;
const BAR_HEIGHT = 8;
const CORNER = 14;             // Largo de las esquinas cian

// Colores de la pantalla de carga
const PANEL_COLOR = 0x0b1020;
const BORDER_COLOR = 0x2c3a52;
const CYAN = 0x45f2e7;
const GREEN = 0x58ff72;
const TRACK_COLOR = 0x1b2436;

// Profundidad de la interfaz (igual que el HUD)
const UI_DEPTH = 1000;

/**
 * Barra de vida del jefe final, arriba en el centro de la pantalla.
 * Copia la barra de la pantalla de carga: panel oscuro con borde fino, esquinas cian,
 * relleno verde que se encoge y el porcentaje en texto ("THE DAEMON PROCESS... 75%").
 * Se borra sola cuando el jefe desaparece.
 */
export default class BossBar {

    /**
     * @param {Phaser.Scene} scene - Escena del juego
     * @param {Enemy} boss - Jefe del que se muestra la vida
     * @param {string} name - Nombre que aparece en la barra
     */
    constructor(scene, boss, name) {
        this.scene = scene;
        this.boss = boss;
        this.name = name;

        const x = scene.scale.width / 2;
        const left = x - PANEL_WIDTH / 2;
        const top = PANEL_Y - PANEL_HEIGHT / 2;

        // Panel oscuro con borde fino
        this.panel = scene.add.rectangle(x, PANEL_Y, PANEL_WIDTH, PANEL_HEIGHT, PANEL_COLOR, 0.85)
            .setStrokeStyle(1, BORDER_COLOR);

        // Esquinas cian arriba a la izquierda y abajo a la derecha
        this.corners = scene.add.graphics();
        this.corners.lineStyle(2, CYAN, 1);
        this.corners.lineBetween(left, top, left + CORNER, top);
        this.corners.lineBetween(left, top, left, top + CORNER / 2);
        this.corners.lineBetween(left + PANEL_WIDTH, top + PANEL_HEIGHT, left + PANEL_WIDTH - CORNER, top + PANEL_HEIGHT);
        this.corners.lineBetween(left + PANEL_WIDTH, top + PANEL_HEIGHT, left + PANEL_WIDTH, top + PANEL_HEIGHT - CORNER / 2);

        // Texto con el nombre y el porcentaje
        const font = getComputedStyle(document.documentElement).getPropertyValue('--font-term').trim();
        this.label = scene.add.text(x, PANEL_Y - 7, '', {
            color: '#45f2e7',
            fontFamily: font || 'monospace',
            fontSize: '13px'
        }).setOrigin(0.5);

        // Fondo de la barra y relleno verde. El relleno crece desde la izquierda
        this.track = scene.add.rectangle(x, PANEL_Y + 9, BAR_WIDTH, BAR_HEIGHT, TRACK_COLOR);
        this.fill = scene.add.rectangle(x - BAR_WIDTH / 2, PANEL_Y + 9, BAR_WIDTH, BAR_HEIGHT, GREEN)
            .setOrigin(0, 0.5);

        // Todo fijo en pantalla y por encima del juego
        this.parts = [this.panel, this.corners, this.label, this.track, this.fill];
        for (const part of this.parts) {
            part.setScrollFactor(0);
            part.setDepth(UI_DEPTH);
        }

        this.update();

        // Cuando el jefe desaparece (al acabar su animación de muerte) se borra la barra
        boss.once('destroy', () => this.destroy());
    }

    // Actualiza el relleno y el porcentaje. Llamar en cada frame
    update() {
        if (!this.boss || !this.fill) {
            return;
        }

        let progress = this.boss.health / this.boss.maxHealth;
        if (progress < 0) {
            progress = 0;
        }

        this.fill.setScale(progress, 1);
        this.label.setText(`${this.name}... ${Math.ceil(progress * 100)}%`);
    }

    // Borra la barra
    destroy() {
        for (const part of this.parts) {
            part.destroy();
        }
        this.fill = null;
        this.boss = null;
    }
}
