// Phaser 3 · Menú de inicio de «404: Faculty Not Found»
// Resolución base 640×360 en pixel art. Configuración del juego recomendada:
//   new Phaser.Game({ width: 640, height: 360, pixelArt: true, roundPixels: true,
//                     scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
//                     scene: [MainMenuScene, ...] });
//
// Secuencia: el fondo se dibuja (horizonte → verticales hacia el punto de fuga → horizontales que se alejan),
// luego la cuadrícula avanza en bucle y el título entra con el glitch cyberpunk y se queda en reposo con fallos ocasionales.

const BG_DURS = {
  intro: [90, 90, 90, 80, 80, 80, 80, 80, 80, 90, 100, 120],
  loop:  [80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80],
};
const BG_COLS = 12;
const TITLE_DURS = {
  intro: [70, 70, 70, 60, 60, 60, 60, 60, 70, 60, 80, 90, 100, 160],
  idle:  [140, 140, 140, 140, 140, 140, 140, 140, 140, 140, 140, 140, 140, 140, 140, 140],
};
const TITLE_COLS = 16;
const TITLE_FRAME = { w: 461, h: 149 };
const TITLE_POS = { x: 89, y: 26 };          // esquina superior izquierda del fotograma del título en pantalla

export default class MainMenuScene extends Phaser.Scene {
  constructor() { super('MainMenu'); }

  preload() {
    this.load.spritesheet('menu_bg', 'assets/main_menu/main_menu_background_spritesheet.png', { frameWidth: 640, frameHeight: 360 });
    this.load.spritesheet('menu_title', 'assets/main_menu/main_menu_title_spritesheet.png', { frameWidth: TITLE_FRAME.w, frameHeight: TITLE_FRAME.h });
  }

  create() {
    const mk = (key, tex, row, cols, durs, repeat) => this.anims.create({
      key, frameRate: 1000, repeat,
      frames: durs.map((d, i) => ({ key: tex, frame: row * cols + i, duration: d })),
    });
    mk('menu_bg_intro', 'menu_bg', 0, BG_COLS, BG_DURS.intro, 0);
    mk('menu_bg_loop', 'menu_bg', 1, BG_COLS, BG_DURS.loop, -1);
    mk('menu_title_intro', 'menu_title', 0, TITLE_COLS, TITLE_DURS.intro, 0);
    mk('menu_title_idle', 'menu_title', 1, TITLE_COLS, TITLE_DURS.idle, -1);

    this.bg = this.add.sprite(0, 0, 'menu_bg').setOrigin(0, 0);
    this.title = this.add.sprite(TITLE_POS.x, TITLE_POS.y, 'menu_title').setOrigin(0, 0).setVisible(false);

    this.bg.play('menu_bg_intro');
    this.bg.once('animationcomplete', () => {
      this.bg.play('menu_bg_loop');
      this.title.setVisible(true).play('menu_title_intro');
      this.title.once('animationcomplete', () => {
        this.title.play('menu_title_idle');
        this.ready = true;                    // aquí ya se puede aceptar entrada / mostrar opciones del menú
      });
    });

    // saltar la intro con cualquier tecla o clic
    const skip = () => {
      if (this.ready) return;
      this.bg.play('menu_bg_loop');
      this.title.setVisible(true).play('menu_title_idle');
      this.ready = true;
    };
    this.input.keyboard.once('keydown', skip);
    this.input.once('pointerdown', skip);
  }
}
