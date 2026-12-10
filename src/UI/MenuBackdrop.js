// Oscuridad del velo que se pone encima del fondo para que se lea bien el panel
const VEIL_ALPHA = 0.55;

/**
 * Pone de fondo la animación del menú principal (en bucle) con un velo oscuro encima.
 * La usan las escenas de créditos y de final del juego, que dibujan su panel con un DOMElement.
 * @param {Phaser.Scene} scene - Escena donde se pone el fondo
 */
export function createMenuBackdrop(scene) {
    const { width, height } = scene.scale;

    const background = scene.add.sprite(0, 0, 'mainMenuBackground', 12)
        .setOrigin(0, 0)
        .setDisplaySize(width, height);

    // La animación la crea MainMenu, que siempre se abre antes que estas escenas
    if (scene.anims.exists('main_menu_background_loop')) {
        background.play('main_menu_background_loop');
    }

    scene.add.rectangle(0, 0, width, height, 0x0d0912, VEIL_ALPHA).setOrigin(0, 0);
}

/**
 * Pasa milisegundos a "mm:ss" (o "h:mm:ss" si dura más de una hora)
 * @param {number} ms - Tiempo en milisegundos
 * @returns {string}
 */
export function formatTime(ms) {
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

/**
 * Conecta un botón del panel DOM: sonido al pasar el ratón y acción al pulsarlo.
 * @param {Phaser.Scene} scene - Escena del botón (para los sonidos)
 * @param {HTMLElement} button - Botón del panel
 * @param {string} sound - Sonido al pulsarlo
 * @param {Function} onClick - Lo que pasa al pulsarlo
 */
export function connectButton(scene, button, sound, onClick) {
    button.addEventListener('mouseenter', () => scene.sound.play('uiTick'));
    button.addEventListener('click', () => {
        scene.sound.play(sound);
        onClick();
    });
}
