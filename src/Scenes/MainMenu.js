const DESIGN_WIDTH = 640;
const DESIGN_HEIGHT = 360;
const BACKGROUND_COLUMNS = 12;
const TITLE_COLUMNS = 16;
const TITLE_FRAME_WIDTH = 461;
const TITLE_FRAME_HEIGHT = 149;
const TITLE_POSITION = { x: 89, y: 26 };

const BACKGROUND_INTRO_DURATIONS = [90, 90, 90, 80, 80, 80, 80, 80, 80, 90, 100, 120];
const BACKGROUND_LOOP_DURATIONS = [80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80];
const TITLE_INTRO_DURATIONS = [70, 70, 70, 60, 60, 60, 60, 60, 70, 60, 80, 90, 100, 160];
const TITLE_IDLE_DURATIONS = [140, 140, 140, 140, 140, 140, 140, 140, 140, 140, 140, 140, 140, 140, 140, 140];

export default class MainMenu extends Phaser.Scene {
    constructor() {
        super({ key: 'MainMenu' });
        this.menuReady = false;
    }

    init(data = {}) {
        this.menuBackgroundMusic = data.music ?? null;
    }

    create() {

        const { width, height } = this.scale;
        const layoutScale = Math.min(width / DESIGN_WIDTH, height / DESIGN_HEIGHT);
        this.menuReady = false;
        this.preserveMenuMusicForCredits = false;

        this.createAnimations();

        this.background = this.add.sprite(0, 0, 'mainMenuBackground')
            .setOrigin(0, 0)
            .setDisplaySize(width, height)
            .setDepth(-2);

        this.title = this.add.sprite(
            TITLE_POSITION.x * layoutScale,
            TITLE_POSITION.y * layoutScale,
            'mainMenuTitle'
        )
            .setOrigin(0, 0)
            .setScale(layoutScale)
            .setVisible(false)
            .setDepth(1);

        this.createMenuButtons(layoutScale);
        this.playIntro();

        if (!this.menuBackgroundMusic) {
            this.menuBackgroundMusic = this.sound.add('mainMenuMusic', {
                loop: true,
                volume: 0.625
            });
            this.menuBackgroundMusic.play();
        }
        this.events.once('shutdown', () => {
            if (!this.preserveMenuMusicForCredits) {
                this.menuBackgroundMusic.destroy();
            }
        });
    }

    createAnimations() {
        this.createTimedAnimation(
            'main_menu_background_intro',
            'mainMenuBackground',
            0,
            BACKGROUND_COLUMNS,
            BACKGROUND_INTRO_DURATIONS,
            0
        );
        this.createTimedAnimation(
            'main_menu_background_loop',
            'mainMenuBackground',
            1,
            BACKGROUND_COLUMNS,
            BACKGROUND_LOOP_DURATIONS,
            -1
        );
        this.createTimedAnimation(
            'main_menu_title_intro',
            'mainMenuTitle',
            0,
            TITLE_COLUMNS,
            TITLE_INTRO_DURATIONS,
            0
        );
        this.createTimedAnimation(
            'main_menu_title_idle',
            'mainMenuTitle',
            1,
            TITLE_COLUMNS,
            TITLE_IDLE_DURATIONS,
            -1
        );

        if (!this.anims.exists('startButtonAnimation')) {
            this.anims.create({
                key: 'startButtonAnimation',
                frames: this.anims.generateFrameNumbers('mainMenuButtons', { start: 2, end: 5 }),
                frameRate: 12,
                repeat: 0
            });
        }
        if (!this.anims.exists('creditsButtonAnimation')) {
            this.anims.create({
                key: 'creditsButtonAnimation',
                frames: this.anims.generateFrameNumbers('mainMenuButtons', { start: 8, end: 11 }),
                frameRate: 12,
                repeat: 0
            });
        }
    }

    createTimedAnimation(key, texture, row, columns, durations, repeat) {
        if (this.anims.exists(key)) return;

        this.anims.create({
            key,
            frameRate: 1000,
            repeat,
            frames: durations.map((duration, index) => ({
                key: texture,
                frame: row * columns + index,
                duration
            }))
        });
    }

    createMenuButtons(layoutScale) {
        const { width, height } = this.scale;
        this.startButton = this.add.sprite(width / 2, height * 0.72, 'mainMenuButtons', 0)
            .setScale(layoutScale)
            .setDepth(10)
            .setVisible(false);
        this.creditsButton = this.add.sprite(width / 2, height * 0.86, 'mainMenuButtons', 6)
            .setScale(layoutScale)
            .setDepth(10)
            .setVisible(false);

        this.startButton.on('pointerover', () => {
            this.startButton.setFrame(1);
            this.sound.play('uiTick');
        });
        this.startButton.on('pointerout', () => this.startButton.setFrame(0));
        this.startButton.on('pointerdown', () => {
            this.startButton.disableInteractive();
            this.sound.play('uiClick');
            this.startButton.play('startButtonAnimation');
            this.startButton.once('animationcomplete-startButtonAnimation', () => {
                this.scene.start('MainGame', { levelNumber: 1 }); // Partida nueva: nivel 1
            });
        });

        this.creditsButton.on('pointerover', () => {
            this.creditsButton.setFrame(7);
            this.sound.play('uiTick');
        });
        this.creditsButton.on('pointerout', () => this.creditsButton.setFrame(6));
        this.creditsButton.on('pointerdown', () => {
            this.creditsButton.disableInteractive();
            this.sound.play('uiOpen');
            this.creditsButton.play('creditsButtonAnimation');
            this.creditsButton.once('animationcomplete-creditsButtonAnimation', () => {
                this.preserveMenuMusicForCredits = true;
                this.scene.start('Credits', { music: this.menuBackgroundMusic });
            });
        });
    }

    playIntro() {
        this.background.play('main_menu_background_intro');
        this.background.once('animationcomplete', () => {
            if (this.menuReady) return;
            this.background.play('main_menu_background_loop');
            this.playTitleIntro();
        });

        const skipIntro = () => {
            if (this.menuReady) return;
            this.background.play('main_menu_background_loop');
            this.title.setVisible(true).play('main_menu_title_idle');
            this.showMenuButtons();
        };
        this.input.keyboard.once('keydown', skipIntro);
        this.input.once('pointerdown', skipIntro);
    }

    playTitleIntro() {
        this.title.setVisible(true).play('main_menu_title_intro');
        this.title.once('animationcomplete', () => {
            if (this.menuReady) return;
            this.title.play('main_menu_title_idle');
            this.showMenuButtons();
        });
    }

    showMenuButtons() {
        if (this.menuReady) return;
        this.menuReady = true;
        this.startButton.setVisible(true).setInteractive();
        this.creditsButton.setVisible(true).setInteractive();
    }
}
