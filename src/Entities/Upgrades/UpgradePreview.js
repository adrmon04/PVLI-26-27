const PREVIEW_WIDTH = 260;
const PREVIEW_HEIGHT = 90;
const TOP_MARGIN = 12;
const PREVIEW_DEPTH = 1100;

export default class UpgradePreview extends Phaser.GameObjects.Sprite {
    constructor(scene) {
        super(scene, scene.scale.width / 2, TOP_MARGIN + PREVIEW_HEIGHT / 2, 'Antivirus_preview');

        scene.add.existing(this);
        this.setDisplaySize(PREVIEW_WIDTH, PREVIEW_HEIGHT)
            .setScrollFactor(0)
            .setDepth(PREVIEW_DEPTH)
            .setVisible(false);
    }

    show(upgradeKey) {
        const textureKey = `${upgradeKey}_preview`;
        if (this.texture.key !== textureKey) this.setTexture(textureKey);
        this.setVisible(true);
    }

    hide() {
        this.setVisible(false);
    }
}
