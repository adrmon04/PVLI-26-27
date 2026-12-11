/**
 * Vida como pila de 10 barras
 * Cada barra = 1/bars de la vida máxima.
 * Al recibir daño se lanza una animación de glitch.
 */
const DEFAULT_BAR_COUNT = 10;
const DEFAULT_UI_DEPTH = 1000;
const DEFAULT_ALPHA = 0.9;
const DEFAULT_LOW_BAR_THRESHOLD = 3;
const BAR_X_INSET = 6;
const BAR_X_SPACING = 9;
const BAR_Y_OFFSET = 6;
const SLICE_WIDTH = 104;
const SLICE_HEIGHT = 2;
const MIN_HEALTH_RATIO = 0;
const MAX_HEALTH_RATIO = 1;
const FULL_BAR_ALPHA = 1;
const PARTIAL_BAR_ALPHA = 0.45;
const BAR_ROUNDING_EPSILON = 1e-6;
const GLITCH_STEP_COUNT = 9;
const GLITCH_STEP_DELAY_MS = 40;
const GLITCH_SLICE_VISIBLE_CHANCE = 0.7;
const GLITCH_BAR_FLICKER_CHANCE = 0.3;
const GLITCH_GHOST_OFFSET = 2;
const RED_HEALTH_FRAME = 1;
const NORMAL_HEALTH_FRAME = 0;
const GLITCH_FRAME_ALTERNATION = 2;
const GLITCH_RED_TINT = 0xff6a4d;
const GLITCH_WHITE_TINT = 0xffffff;

export default class BatteryBar {

    // Inicializa los datos de la instancia.
    constructor(scene, x, y, {
        bars = DEFAULT_BAR_COUNT,
        depth = DEFAULT_UI_DEPTH,
        alpha = DEFAULT_ALPHA,
        lowBars = DEFAULT_LOW_BAR_THRESHOLD
    } = {}) {
        this.scene = scene;
        this.x = x;                  // posición de la pila en pantalla
        this.y = y;
        this.bars = bars;            // nº de barras
        this.lowBars = lowBars;      // con este nº o menos, barras rojas
        this.pct = 1;                // vida actual, de 0 a 1
        this.lastHealth = null;      // vida del frame anterior (detecta el golpe)
        this.glitching = false;      // true mientras dura el glitch
        this.glitchEvent = null;     // temporizador del glitch

        // Fija el objeto a la pantalla (no sigue a la cámara) y lo dibuja por encima del juego
        const fix = (o) => o.setOrigin(0).setScrollFactor(0).setDepth(depth);

        // Copias cian y magenta de la carcasa para el efecto glitch (ocultas al inicio)
        this.ghostCyan = fix(scene.add.image(x, y, 'hudPila')).setTint(0x00e5ff).setAlpha(0.6).setVisible(false);
        this.ghostMagenta = fix(scene.add.image(x, y, 'hudPila')).setTint(0xff2d95).setAlpha(0.6).setVisible(false);

        // Carcasa de la pila
        this.shell = fix(scene.add.image(x, y, 'hudPila')).setAlpha(alpha);

        // Las barras, una junto a otra, dentro de la carcasa
        this.barSprites = Array.from({ length: bars }, (_, i) =>
            fix(scene.add.image(this.barX(i), y + BAR_Y_OFFSET, 'hudPilaBarra', NORMAL_HEALTH_FRAME))
                .setAlpha(alpha).setDepth(depth + 1));

        // Franja clara que salta de sitio durante el glitch
        this.slice = fix(scene.add.rectangle(x, y, SLICE_WIDTH, SLICE_HEIGHT, 0xd6dbe6))
            .setDepth(depth + 2).setVisible(false);

        this.alpha = alpha;
        this.applyBars();            // dibuja el estado inicial
    }

    // Posición X de la barra i (6 px de margen, 9 px por barra)
    barX(i) { return this.x + BAR_X_INSET + i * BAR_X_SPACING; }

    /** Llamar cada frame (desde HUD.update) */

    // Actualiza la escena en cada frame.
    update(player) {
        // Porcentaje de vida entre 0 y 1
        this.pct = Phaser.Math.Clamp(player.health / player.maxHealth, MIN_HEALTH_RATIO, MAX_HEALTH_RATIO);

        // Si la vida ha bajado respecto al frame anterior: golpe -> glitch
        if (this.lastHealth !== null && player.health < this.lastHealth) this.glitch();
        this.lastHealth = player.health;

        // Durante el glitch las barras las controla el propio glitch
        if (!this.glitching) this.applyBars();
    }

    /** Enciende las barras según la vida; flicker = probabilidad de apagar una al azar */

    // Gestiona applyBars.
    applyBars(flicker = 0) {
        const exact = this.pct * this.bars;            // barras exactas (p. ej. 5,5)
        const lit = Math.ceil(exact - BAR_ROUNDING_EPSILON); // barras encendidas (redondeo arriba)
        const frame = lit <= this.lowBars ? RED_HEALTH_FRAME : NORMAL_HEALTH_FRAME;
        this.barSprites.forEach((b, i) => {
            const on = i < lit && Math.random() >= flicker;           // visible o no
            const partial = i === lit - 1 ? exact - i : MAX_HEALTH_RATIO;
            b.setVisible(on).setFrame(frame)
                .setAlpha(this.alpha * Phaser.Math.Linear(PARTIAL_BAR_ALPHA, FULL_BAR_ALPHA, partial));
        });
    }

    /** Animación de glitch al recibir daño (~0,35 s: 9 pasos de 40 ms) */

    // Gestiona glitch.
    glitch() {
        if (this.glitchEvent) this.glitchEvent.remove(false);   // reinicia si ya había uno
        this.glitching = true;
        const steps = GLITCH_STEP_COUNT;
        let n = 0;
        this.glitchEvent = this.scene.time.addEvent({
            delay: GLITCH_STEP_DELAY_MS,
            repeat: steps - 1,
            callback: () => {
                n++;
                if (n >= steps) return this.endGlitch();        // último paso: limpiar
                const j = () => Phaser.Math.Between(-3, 3);
                const { x, y } = this;
                // Carcasa: tiembla y alterna rojo / blanco
                this.shell.setPosition(
                    x + j(),
                    y + Phaser.Math.Between(-1, 1)
                ).setTint(n % GLITCH_FRAME_ALTERNATION ? GLITCH_RED_TINT : GLITCH_WHITE_TINT);
                // Fantasmas cian (izquierda) y magenta (derecha): separación RGB
                this.ghostCyan.setVisible(true).setPosition(
                    x - GLITCH_GHOST_OFFSET + j(),
                    y + Phaser.Math.Between(-1, 1)
                );
                this.ghostMagenta.setVisible(true).setPosition(
                    x + GLITCH_GHOST_OFFSET + j(),
                    y + Phaser.Math.Between(-1, 1)
                );
                // Franja en una altura aleatoria (a veces oculta)
                this.slice.setVisible(Math.random() < GLITCH_SLICE_VISIBLE_CHANCE).setPosition(
                    x + j(),
                    y + Phaser.Math.Between(2, 28)
                );
                // Barras: algunas se apagan al azar y se mueven 1 px arriba o abajo
                this.applyBars(GLITCH_BAR_FLICKER_CHANCE);
                this.barSprites.forEach((b) => b.setPosition(
                    b.x,
                    this.y + BAR_Y_OFFSET +
                        Phaser.Math.Between(-1, 1)
                ));
            }
        });
    }

    /** Termina el glitch y deja todo en su sitio */

    // Gestiona endGlitch.
    endGlitch() {
        this.glitching = false;
        this.shell.setPosition(this.x, this.y).clearTint();     // carcasa a su posición, sin tinte
        this.ghostCyan.setVisible(false);
        this.ghostMagenta.setVisible(false);
        this.slice.setVisible(false);
        this.barSprites.forEach((b, i) => b.setPosition(this.barX(i), this.y + BAR_Y_OFFSET));
        this.applyBars();                                       // barras según la vida real
    }

    /** Elimina el temporizador y todos los objetos de la pila */

    // Gestiona destroy.
    destroy() {
        if (this.glitchEvent) this.glitchEvent.remove(false);
        [this.shell, this.ghostCyan, this.ghostMagenta, this.slice, ...this.barSprites].forEach((o) => o.destroy());
    }
}