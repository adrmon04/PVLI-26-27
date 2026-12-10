import BatteryBar from "./BatteryBar.js";
// Clase auxiliar que crea y actualiza la interfaz dentro de la escena del juego.
const UI_DEPTH = 1000;
const GOLD_GLITCH_DURATION_MS = 250;
const GOLD_GLITCH_INTERVAL_MS = 35;
const GOLD_GLITCH_BAND_COUNT = 5;
const GOLD_GLITCH_OVERLAY_ALPHA = 0.22;
const GOLD_GLITCH_BAND_ALPHA = 0.85;
const PICKUP_FEEDBACK_DURATION_MS = 200;
const GOLD_REWARD_DURATION_MS = 850;

export default class HUD {

    // Inicializa los datos de la instancia.
    constructor(scene) {
        this.scene = scene;
        // Profundidad alta para dibujar la interfaz por encima de los elementos del juego.
        this.uiDepth = UI_DEPTH;

        // Mantiene los elementos fijos en pantalla, ajusta su profundidad y su opacidad.
        const fijarEnPantalla = (obj, alpha = 1) =>
            obj.setScrollFactor(0).setDepth(this.uiDepth).setAlpha(alpha);

        // Barra de vida en la esquina superior izquierda.
        this.BatteryBar = new BatteryBar(scene, 12, 12)

        // Casillas del arma equipada, en la esquina inferior izquierda.
        this.weaponSlot = fijarEnPantalla(
            scene.add.image(40, scene.scale.height - 60, 'hudWeaponSlot', 0)
                .setDisplaySize(64, 64),
            0.9
        );

        this.weaponSlot1 = fijarEnPantalla(
            scene.add.image(116, scene.scale.height - 60, 'hudWeaponSlot', 0)
                .setDisplaySize(64, 64),
            0.9
        );
        // Tupla del iconos y keys del arma
        this.weaponIcons = [null, null];
        this.weaponKeys = [null, null];

        if (!scene.anims.exists('InteractionFlicker')) {
            scene.anims.create({
                key: 'InteractionFlicker',
                frames: scene.anims.generateFrameNumbers('InteractionButton', { start: 0, end: 1 }),
                frameRate: 2,
                repeat: -1
            });
        }

        // Frame para cuando se coge algo
        this.pickupIcon = scene.add.image(0, 0, 'InteractionButton', 2)
            .setScrollFactor(1)
            .setVisible(false);

        this.pickupTimer = null;

        scene.events.on('pickup-feedback', this.showItemPickup, this);
        scene.events.on('weapon-tier-up', this.showWeaponTierUp, this);
        scene.events.once('shutdown', () => {
            scene.events.off('pickup-feedback', this.showItemPickup, this);
            scene.events.off('weapon-tier-up', this.showWeaponTierUp, this);
        });

        this.interactIcon = scene.add.sprite(0, 0, 'InteractionButton')
            .setScrollFactor(1)
            .setVisible(false);
        this.interactIcon.play('InteractionFlicker');

        // Crea la animación de la moneda solo una vez para evitar duplicar su clave.
        if (!scene.anims.exists('hudCoinSpin')) {
            scene.anims.create({
                key: 'hudCoinSpin',
                frames: scene.anims.generateFrameNumbers('hudCoin', { start: 0, end: 3 }),
                frameRate: 8,
                repeat: -1
            });
        }

        // Moneda animada y contador en la esquina inferior derecha.
        this.coinIcon = fijarEnPantalla(
            scene.add.sprite(scene.scale.width - 55, scene.scale.height - 60, 'hudCoin')
                .setDisplaySize(24, 24),
            0.9
        );
        this.coinIcon.play('hudCoinSpin');

        // Texto de cuantas monedas tiene el player
        this.coinText = fijarEnPantalla(
            scene.add.text(scene.scale.width - 41, scene.scale.height - 59, '0', {
                fontSize: '20px',
                color: '#ffffff'
            }).setOrigin(0, 0.5),
            0.9
        );

        // Panel gris oscuro ligeramente mayor que el texto del contador de monedas.
        this.coinTextPanel = fijarEnPantalla(
            scene.add.rectangle(scene.scale.width - 35, scene.scale.height - 60, 75, 32, 0x202020),
            1
        ).setOrigin(0.5).setDepth(this.uiDepth - 1);
        this.lastGold = null;
        this.upgradeIcons = new Map();
    }

    // Actualiza la escena en cada frame.
    update(player, target) {
        // Llama al update de battery para cambiar la vida
        this.BatteryBar.update(player);

        // Actualiza el contador y aplica el glitch solo cuando cambia la cantidad.
        const gold = player.gold || 0;
        this.coinText.setText(String(gold));

        if (this.lastGold !== null && gold !== this.lastGold) {
            this.scene.Glitch({
                x: this.coinTextPanel.x - this.coinTextPanel.width / 2,
                y: this.coinTextPanel.y - this.coinTextPanel.height / 2,
                width: this.coinTextPanel.width,
                height: this.coinTextPanel.height,
                duration: GOLD_GLITCH_DURATION_MS,
                interval: GOLD_GLITCH_INTERVAL_MS,
                bandCount: GOLD_GLITCH_BAND_COUNT,
                overlayAlpha: GOLD_GLITCH_OVERLAY_ALPHA,
                bandAlpha: GOLD_GLITCH_BAND_ALPHA,
                depth: this.uiDepth + 1
            });
        }

        this.updateUpgradeIcons(player);

        this.lastGold = gold;

        // Metodo auxiliar para que se updateen los iconos de arma
        this.updateWeaponIcons(player);

        // Metodo que muestra un icono de interactuar cuando se pueda
        this.showInteractIcon(target);

    }

    updateUpgradeIcons(player) {
        const mostrarIcono = (upgradeId, index, y) => {
            let icons = this.upgradeIcons.get(upgradeId);

            if (!icons) {
                icons = [];
                this.upgradeIcons.set(upgradeId, icons);
            }

            if (!icons[index]) {
                icons.push(
                    this.scene.add.image(0, y, `${upgradeId}_hud`)
                        .setDisplaySize(32, 32)
                        .setScrollFactor(0)
                        .setDepth(this.uiDepth)
                );
            }

            icons[index].setPosition(this.scene.scale.width - 30 - index * 30, y);
        };

        let posAntivirus = 0, posTurbo = 0, posOverclock = 0, posLuck = 0, posCrackedLicense = 0;
        for (const upgradeId of player.upgradeList || []) {
            switch (upgradeId) {
                case 'Antivirus':
                    mostrarIcono(upgradeId, posAntivirus / 30, 100);
                    posAntivirus += 30;
                    break;
                case 'Turbo':
                    mostrarIcono(upgradeId, posTurbo / 30, 150);
                    posTurbo += 30;
                    break;
                case 'Overclock':
                    mostrarIcono(upgradeId, posOverclock / 30, 200);
                    posOverclock += 30;
                    break;
                case 'Luck':
                    mostrarIcono(upgradeId, posLuck / 30, 250);
                    posLuck += 30;
                    break;
                case 'CrackedLicense':
                    mostrarIcono(upgradeId, posCrackedLicense / 30, 300);
                    posCrackedLicense += 30;
                    break;
            }
        }
    }

    // Metodo que le llegan dos armas y las pone visibles en el hud
    updateWeaponIcons(player) {
        const slots = [this.weaponSlot, this.weaponSlot1];

        // Bucle explícito para que siempre se vean las dos ranuras
        for (let slotIndex = 0; slotIndex < 2; slotIndex++) {
            const weapon = player.weapons[slotIndex];
            const key = weapon ? weapon.imgKey : null;
            const slot = slots[slotIndex];

            if (key !== this.weaponKeys[slotIndex]) {
                this.weaponIcons[slotIndex]?.destroy();
                this.weaponIcons[slotIndex] = null;
                this.weaponKeys[slotIndex] = key;

                if (key !== null) {
                    const frame = this.setWeapon(key);

                    if (frame !== null) {
                        // ${key} es una plantilla de texto, es como si tuvieras "hudWeapon_NombreDelArma"
                        const animationKey = `hudWeapon_${key}`;

                        // Crea la animacion del arma en el hud
                        if (!this.scene.anims.exists(animationKey)) {
                            this.scene.anims.create({
                                key: animationKey,
                                frames: this.scene.anims.generateFrameNumbers('FloorWeapons', {
                                    start: frame,
                                    end: frame + 3
                                }),
                                frameRate: 6,
                                repeat: -1
                            });
                        }

                        // Añade el sprite al hud
                        const icon = this.scene.add.sprite(
                            slot.x,
                            slot.y,
                            'FloorWeapons',
                            frame
                        );

                        // Le da una escala al icono y luego activa la animación
                        const iconScale = frame === 0 ? 52 : 64;
                        icon.setScale(iconScale / Math.max(icon.width, icon.height));
                        icon
                            .setScrollFactor(0)
                            .setDepth(this.uiDepth + 1);
                        icon.play(animationKey);

                        this.weaponIcons[slotIndex] = icon;
                    }
                }
            }

            // Cambia la opacidad del slot en uso para que se vea más y el otro menos
            const isSelected = slotIndex === player.activeSlot;
            this.setWeaponSlotFrame(slot, weapon, isSelected);
            slot.setAlpha(isSelected ? 1 : 0.7);
            this.weaponIcons[slotIndex]?.setVisible(key !== null);
            this.weaponIcons[slotIndex]?.setAlpha(isSelected ? 1 : 0.7);
        }
    }

    setWeaponSlotFrame(slot, weapon, isSelected) {
        if (!weapon) {
            slot.setFrame(0);
        }
        else {
            slot.setFrame(isSelected ? 1 : 0);
        }
    }

    // SetWeapon pone el frame de inicio de cada arma en el frame correspondiente de la imagen usada
    setWeapon(string) {
        switch (string) {
            case 'MechanicalKeyboard': return 0;
            case 'CPU': return 4;
            case 'HDMICable': return 8;
            case 'CommandUSB': return 12;
            case 'PortablePrinter': return 16;
            case 'Router': return 20;
            default: return null;
        }
    }

    // Muestra el icono de interactuar
    showInteractIcon(target) {
        if (!target) {
            this.interactIcon.setVisible(false);
            return;
        }

        // Obtiene los límites del objetivo en coordenadas del mundo.
        const bounds = target.getBounds();

        // Coloca el aviso centrado encima del objetivo y por delante de él.
        this.interactIcon
            .setPosition((bounds.left + bounds.right) / 2, bounds.top - 12)
            .setDepth(target.depth + 1)
            .setVisible(true);
    }

    // Muestra el frame de recogida del icono
    showItemPickup(position) {
        this.pickupIcon
            .setPosition(position.x, position.y)
            .setDepth(position.depth)
            .setVisible(true);

        // Reinicia el temporizador si se recoge otro objeto antes de que desaparezca el aviso.
        if (this.pickupTimer) this.pickupTimer.remove(false);

        // Oculta el frame de recogida tras medio segundo.
        this.pickupTimer = this.scene.time.delayedCall(PICKUP_FEEDBACK_DURATION_MS, () => {
            this.pickupIcon.setVisible(false);
            this.pickupTimer = null;
        });
    }

    // Reproduce el efecto de mejora sobre la ranura del arma.
    showWeaponTierUp({ slotIndex, active }) {
        const slot = slotIndex === 0 ? this.weaponSlot : this.weaponSlot1;
        const animationKey = active ? 'tier_up_active' : 'tier_up_inactive';
        const effect = this.scene.add.sprite(slot.x, slot.y, animationKey)
            .setDisplaySize(64, 64)
            .setScrollFactor(0)
            .setDepth(this.uiDepth + 2);

        effect.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => effect.destroy());
        effect.play(animationKey);
    }

    // Muestra la moneda obtenida y la desvanece sin modificar el contador.
    showGoldReward(amount) {
        const x = this.scene.scale.width - 58;
        const y = this.scene.scale.height - 96;
        const rewardText = this.scene.add.text(x, y, `+${amount}`, {
            fontSize: '16px',
            color: '#ffe95a',
            stroke: '#17121b',
            strokeThickness: 3
        }).setOrigin(0.5).setScrollFactor(0).setDepth(this.uiDepth + 2);

        this.scene.tweens.add({
            targets: rewardText,
            y: y - 32,
            alpha: 0,
            duration: GOLD_REWARD_DURATION_MS,
            ease: 'Cubic.easeOut',
            onComplete: () => rewardText.destroy()
        });
    }
}