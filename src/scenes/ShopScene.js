import Upgrade from '../Entities/Upgrades/Upgrade.js';
import { WEAPON_SCALE } from '../Entities/Weapons/Weapon.js';
import { createShopOffers } from './ShopCatalog.js';

const PLAYER_SCALE = 64 / 162;
const PLAYER_SPEED = 190;
const AVATAR_COLLISION_RADIUS = 14;
const INTERACTION_RADIUS = 62;
// Tamaño del panel emergente que describe la oferta u objeto más cercano.
const CARD_WIDTH = 220;
const CARD_HEIGHT = 260;
const CARD_CUT = 14;
// Fotograma inicial de cada arma dentro de la spritesheet compartida de armas del suelo.
const FLOOR_WEAPON_FRAMES = {
    MechanicalKeyboard: 0,
    CPU: 4,
    HDMICable: 8,
    CommandUSB: 12,
    PortablePrinter: 16,
    Router: 20
};

// Lee los colores de la paleta CSS para mantener la interfaz de Phaser con el mismo tema.
const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
// Convierte un color hexadecimal CSS al formato numérico que usan los gráficos de Phaser.
const toColor = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;

/**
 * Sala de tienda explorable. Conserva el estado del jugador en MainGame.
 * @extends Phaser.Scene
 */
export default class ShopScene extends Phaser.Scene {

    constructor() {
        super({ key: 'ShopScene' });
    }

    init(data) {
        // Guarda la escena anfitriona para reutilizar su jugador, armas, monedas y nivel.
        this.previousScene = data?.previousScene ?? null;
        this.offers = [];
    }

    preload() {
        // Carga el mapa Tiled de la sala y las spritesheets exclusivas de la tienda.
        this.load.tilemapTiledJSON('shop_map', 'assets/Tiles/Sala_Tienda.json');
        this.load.spritesheet('shop_fountain', 'assets/images/shop/fountain.png', {
            frameWidth: 96,
            frameHeight: 96
        });
        this.load.spritesheet('shop_entry_portal', 'assets/images/shop/portal_entry.png', {
            frameWidth: 80,
            frameHeight: 104
        });
        this.load.spritesheet('shop_exit_portal', 'assets/images/shop/portal_exit.png', {
            frameWidth: 80,
            frameHeight: 104
        });
        this.load.spritesheet('shop_vendor', 'assets/images/shop/vendor.png', {
            frameWidth: 96,
            frameHeight: 96
        });
    }

    create() {
        // La tienda necesita una partida viva para conservar el progreso del jugador.
        this.mainGame = this.previousScene ? this.scene.get(this.previousScene) : null;
        if (!this.mainGame?.player) {
            console.error('ShopScene requiere una partida activa para mostrar la tienda.');
            this.scene.start('MainMenu');
            return;
        }

        this.player = this.mainGame.player;
        // Las ofertas se generan una sola vez por visita y se adaptan al inventario actual.
        this.offers = createShopOffers(this.player, this.mainGame.weapons);
        this.fountainUsed = false;
        this.avatarDirection = this.player.lastDirection || 'right';
        this.solidAreas = [];

        this.palette = {
            panel: cssVar('--panel'),
            phosphor: cssVar('--phosphor'),
            cyan: cssVar('--cyan'),
            ice: cssVar('--ice'),
            muted: cssVar('--muted')
        };
        this.fontTerm = cssVar('--font-term');
        this.keys = this.input.keyboard.addKeys('W,A,S,D,E');

        this.createShopAnimations();
        this.createRoom();
        this.createVendorTable();
        this.createPortals();
        this.createOfferPads();
        this.createFountain();
        this.createAvatar();
        this.createInterface();

        // Escape superpone la pausa a la tienda y deja la partida anfitriona intacta.
        const closeOnEscape = (event) => {
            if (event.code !== 'Escape' || this.scene.isPaused('ShopScene')) return;
            event.preventDefault();
            this.sound.pauseAll();
            this.scene.launch('PauseMenu', { previousScene: 'ShopScene' });
            // La tienda está registrada después del menú en Game.js, así que se eleva la pausa.
            this.scene.bringToTop('PauseMenu');
            this.scene.pause();
        };
        window.addEventListener('keydown', closeOnEscape, true);
        this.events.once('shutdown', () => {
            window.removeEventListener('keydown', closeOnEscape, true);
        });
    }

    createShopAnimations() {
        // Registra los bucles ambientales y evita duplicarlos si la escena se vuelve a abrir.
        const animations = [
            {
                key: 'shop_fountain_idle',
                frames: this.anims.generateFrameNumbers('shop_fountain', { start: 0, end: 5 }),
                frameRate: 7,
                repeat: -1
            },
            {
                key: 'shop_entry_portal_idle',
                frames: this.anims.generateFrameNumbers('shop_entry_portal', { start: 0, end: 7 }),
                frameRate: 8,
                repeat: -1
            },
            {
                key: 'shop_exit_portal_idle',
                frames: this.anims.generateFrameNumbers('shop_exit_portal', { start: 0, end: 7 }),
                frameRate: 8,
                repeat: -1
            },
            {
                key: 'shop_vendor_idle',
                frames: this.anims.generateFrameNumbers('shop_vendor', { start: 0, end: 7 }),
                frameRate: 6,
                repeat: -1
            }
        ];

        animations.forEach(animation => {
            if (!this.anims.exists(animation.key)) this.anims.create(animation);
        });
    }

    /** Crea las capas del mapa Tiled y las asocia con los tilesets ya cargados por MainGame. */
    createRoom() {
        this.roomMap = this.make.tilemap({ key: 'shop_map' });
        const tilesets = [
            ['faculty_tileset', 'tiles_sala'],
            ['faculty_hazards', 'tiles_hazard'],
            ['faculty_doors', 'tiles_doors'],
            ['faculty_trap_bsod', 'tiles_bsod'],
            ['faculty_trap_lag', 'tiles_lag'],
            ['faculty_decor', 'tiles_decor']
        ].map(([name, texture]) => this.roomMap.addTilesetImage(name, texture));

        if (tilesets.some(tileset => !tileset)) {
            throw new Error('No se pudieron asociar todos los tilesets de Sala_Tienda.json.');
        }

        this.roomWidth = this.roomMap.widthInPixels;
        this.roomHeight = this.roomMap.heightInPixels;
        this.floorLayer = this.createTileLayer('Floor', tilesets, 0);
        this.trapsLayer = this.createTileLayer('Traps', tilesets, 1);
        this.wallLayer = this.createTileLayer('Walls', tilesets, 2);
        this.doorLayer = this.createTileLayer('Door', tilesets, 2);
        this.decorLayer = this.createTileLayer('Decor', tilesets, 3);
        this.frontWallLayer = this.createTileLayer('WallsFront', tilesets, 10);

        // La cámara recorre la sala cuadrada igual que en los niveles normales.
        this.cameras.main.setBounds(0, 0, this.roomWidth, this.roomHeight);
    }

    /** Crea una capa del mapa Tiled y falla explícitamente si no existe o no puede crearse. */
    createTileLayer(name, tilesets, depth) {
        if (!this.roomMap.getLayer(name)) {
            throw new Error(`No existe la capa ${name} en Sala_Tienda.json.`);
        }
        const layer = this.roomMap.createLayer(name, tilesets, 0, 0);
        if (!layer) {
            throw new Error(`No se pudo crear la capa ${name} de la tienda.`);
        }
        return layer.setDepth(depth);
    }

    createVendorTable() {
        // El mapa aporta el decorado y este sprite añade el vendedor con su puesto interactivo.
        this.vendorVisual = this.add.sprite(this.roomWidth / 2, 190, 'shop_vendor')
            .setScale(0.8)
            .setDepth(4)
            .play('shop_vendor_idle');
        this.solidAreas.push({
            type: 'rectangle',
            x: this.vendorVisual.x - 48,
            y: this.vendorVisual.y - 42,
            width: 96,
            height: 100
        });
    }

    createPortals() {
        // Estas coordenadas sirven tanto para dibujar los portales como para detectar la interacción.
        const portalY = this.roomHeight - 140;
        this.entryPortal = { type: 'entry', x: 96, y: portalY };
        this.exitPortal = { type: 'exit', x: this.roomWidth - 96, y: portalY };

        this.entryPortalVisual = this.add.sprite(
            this.entryPortal.x, this.entryPortal.y, 'shop_entry_portal'
        ).setScale(0.75).setDepth(2).play('shop_entry_portal_idle');
        this.exitPortalVisual = this.add.sprite(
            this.exitPortal.x, this.exitPortal.y, 'shop_exit_portal'
        ).setScale(0.75).setDepth(2).play('shop_exit_portal_idle');

        [
            { portal: this.entryPortal, label: 'ENTRADA' },
            { portal: this.exitPortal, label: 'SALIDA' }
        ].forEach(({ portal, label }) => {
            this.add.text(portal.x, portal.y - 48, label, {
                fontFamily: this.fontTerm,
                fontSize: '9px',
                color: this.palette.ice,
                align: 'center'
            }).setOrigin(0.5).setDepth(3);
        });
    }

    createOfferPads() {
        const centerX = this.roomWidth / 2;
        // Distribuye las tres ofertas en la zona central de la sala Tiled.
        const positions = [
            { x: centerX - 190, y: 320 },
            { x: centerX, y: 300 },
            { x: centerX + 190, y: 320 }
        ];

        this.shopItems = this.offers.map((offer, index) => {
            const { x, y } = positions[index];
            // Las armas comparten spritesheet; las mejoras usan su propia animación e imagen.
            const visual = offer.kind === 'weapon'
                ? this.add.sprite(x, y, 'FloorWeapons', FLOOR_WEAPON_FRAMES[offer.id]).setScale(0.15)
                : this.add.sprite(x, y, offer.id, 0).setScale(0.05);
            visual.setDepth(4);
            if (this.anims.exists(`${offer.id}_idle`)) visual.play(`${offer.id}_idle`, true);

            return { offer, x, y, visual, purchased: false };
        });
    }

    createFountain() {
        this.fountain = { x: this.roomWidth / 2, y: 470 };
        this.solidAreas.push({
            type: 'circle',
            x: this.fountain.x,
            y: this.fountain.y,
            radius: 40
        });

        // La fuente empieza animada; al curar cambiará a su fotograma de fuente vacía.
        this.fountainVisual = this.add.sprite(this.fountain.x, this.fountain.y, 'shop_fountain')
            .setScale(0.8)
            .setDepth(2)
            .play('shop_fountain_idle');

        this.add.text(this.fountain.x, this.fountain.y - 54, 'FUENTE', {
            fontFamily: this.fontTerm,
            fontSize: '11px',
            color: this.palette.cyan
        }).setOrigin(0.5).setDepth(3).setLetterSpacing(2);
    }

    createAvatar() {
        // Este sprite es la representación visual de la tienda; el estado real sigue en MainGame.player.
        const startX = 160;
        const startY = this.roomHeight - 140;
        const texture = this.avatarDirection === 'left' ? 'player_left' : 'player_right';

        this.avatar = this.add.sprite(startX, startY, texture, 0)
            .setScale(PLAYER_SCALE)
            .setDepth(4);
        this.cameras.main.startFollow(this.avatar, true);
        this.playAvatarAnimation(`player_idle_${this.avatarDirection}`);
    }

    createInterface() {
        const { width, height } = this.scale;
        const cardX = width / 2;
        const cardY = height - CARD_HEIGHT / 2 - 8;

        // Oro y vida permanecen visibles aunque la partida anfitriona esté pausada.
        this.goldText = this.add.text(width - 64, 28, '', {
            fontFamily: this.fontTerm,
            fontSize: '14px',
            color: this.palette.phosphor
        }).setOrigin(1, 0).setDepth(1000).setScrollFactor(0);
        this.healthText = this.add.text(width - 64, 50, '', {
            fontFamily: this.fontTerm,
            fontSize: '14px',
            color: this.palette.cyan
        }).setOrigin(1, 0).setDepth(1000).setScrollFactor(0);

        // La carta y sus textos usan profundidad alta y scroll fijo para quedar sobre la sala.
        this.cardBackground = this.add.graphics()
            .setDepth(1000)
            .setScrollFactor(0)
            .setVisible(false);
        this.drawTargetCardFrame(cardX, cardY);

        this.cardCategory = this.add.text(cardX, cardY - 108, '', {
            fontFamily: this.fontTerm,
            fontSize: '9px',
            color: this.palette.cyan,
            align: 'center'
        }).setOrigin(0.5).setDepth(1002).setScrollFactor(0).setVisible(false);
        this.cardIcon = this.add.sprite(cardX, cardY - 52, 'FloorWeapons', 0)
            .setDepth(1002)
            .setScrollFactor(0)
            .setVisible(false);
        this.cardSymbol = this.add.text(cardX, cardY - 52, '', {
            fontFamily: this.fontTerm,
            fontSize: '24px',
            color: this.palette.phosphor,
            align: 'center'
        }).setOrigin(0.5).setDepth(1002).setScrollFactor(0).setVisible(false);
        this.cardTitle = this.add.text(cardX, cardY + 1, '', {
            fontFamily: this.fontTerm,
            fontSize: '12px',
            color: this.palette.ice,
            align: 'center',
            wordWrap: { width: CARD_WIDTH - 34 }
        }).setOrigin(0.5).setDepth(1002).setScrollFactor(0).setVisible(false);
        this.cardDescription = this.add.text(cardX, cardY + 43, '', {
            fontFamily: this.fontTerm,
            fontSize: '10px',
            color: this.palette.ice,
            align: 'center',
            wordWrap: { width: CARD_WIDTH - 34 }
        }).setOrigin(0.5).setDepth(1002).setScrollFactor(0).setVisible(false);
        this.cardFooter = this.add.text(cardX, cardY + 105, '', {
            fontFamily: this.fontTerm,
            fontSize: '10px',
            color: this.palette.phosphor,
            align: 'center',
            wordWrap: { width: CARD_WIDTH - 24 }
        }).setOrigin(0.5).setDepth(1002).setScrollFactor(0).setVisible(false);

        this.statusText = this.add.text(width / 2, 100, '', {
            fontFamily: this.fontTerm,
            fontSize: '13px',
            color: this.palette.phosphor,
            stroke: '#17121b',
            strokeThickness: 3
        }).setOrigin(0.5).setDepth(1002).setScrollFactor(0);

        this.updateGoldText();
    }

    drawTargetCardFrame(x, y) {
        const left = x - CARD_WIDTH / 2;
        const top = y - CARD_HEIGHT / 2;
        // Construye un polígono con esquinas recortadas; el inset crea el segundo borde interior.
        const clippedPoints = (inset) => [
            { x: left + CARD_CUT + inset, y: top + inset },
            { x: left + CARD_WIDTH - CARD_CUT - inset, y: top + inset },
            { x: left + CARD_WIDTH - inset, y: top + CARD_CUT + inset },
            { x: left + CARD_WIDTH - inset, y: top + CARD_HEIGHT - CARD_CUT - inset },
            { x: left + CARD_WIDTH - CARD_CUT - inset, y: top + CARD_HEIGHT - inset },
            { x: left + CARD_CUT + inset, y: top + CARD_HEIGHT - inset },
            { x: left + inset, y: top + CARD_HEIGHT - CARD_CUT - inset },
            { x: left + inset, y: top + CARD_CUT + inset }
        ];
        const outer = clippedPoints(0);

        this.cardBackground.fillStyle(toColor(this.palette.panel), 0.98);
        this.cardBackground.fillPoints(outer, true);
        // El trazo ancho y transparente simula el resplandor verde del marco.
        this.cardBackground.lineStyle(8, toColor(this.palette.phosphor), 0.12);
        this.cardBackground.strokePoints(outer, true, true);
        this.cardBackground.lineStyle(2, toColor(this.palette.phosphor), 0.95);
        this.cardBackground.strokePoints(outer, true, true);
        this.cardBackground.lineStyle(1, toColor(this.palette.cyan), 0.45);
        this.cardBackground.strokePoints(clippedPoints(5), true, true);

        this.cardBackground.fillStyle(toColor(this.palette.cyan), 0.9);
        this.cardBackground.fillRect(left + CARD_CUT + 8, top + 8, CARD_WIDTH * 0.42, 2);
    }

    update(time, delta) {
        // Actualiza movimiento, datos visibles y la única interacción que queda dentro del radio.
        this.moveAvatar(delta);
        this.updateGoldText();
        this.updateHealthText();

        const target = this.getNearbyTarget();
        this.showTargetCard(target);

        if (target && Phaser.Input.Keyboard.JustDown(this.keys.E)) {
            this.interactWith(target);
        }
    }

    moveAvatar(delta) {
        const horizontal = Number(this.keys.D.isDown) - Number(this.keys.A.isDown);
        const vertical = Number(this.keys.S.isDown) - Number(this.keys.W.isDown);
        const magnitude = Math.hypot(horizontal, vertical);

        if (magnitude === 0) {
            this.playAvatarAnimation(`player_idle_${this.avatarDirection}`);
            return;
        }

        // Divide por la magnitud para que el movimiento diagonal no sea más rápido.
        const step = PLAYER_SPEED * Math.min(delta, 50) / 1000 / magnitude;
        // Resuelve cada eje por separado para permitir deslizarse junto a los obstáculos.
        const nextX = Phaser.Math.Clamp(
            this.avatar.x + horizontal * step, 64, this.roomWidth - 64
        );
        if (!this.isAvatarPositionBlocked(nextX, this.avatar.y)) {
            this.avatar.x = nextX;
        }

        const nextY = Phaser.Math.Clamp(
            this.avatar.y + vertical * step, 96, this.roomHeight - 96
        );
        if (!this.isAvatarPositionBlocked(this.avatar.x, nextY)) {
            this.avatar.y = nextY;
        }

        if (horizontal < 0) this.avatarDirection = 'left';
        else if (horizontal > 0) this.avatarDirection = 'right';
        this.playAvatarAnimation(`player_mov_${this.avatarDirection}`);
    }

    isAvatarPositionBlocked(x, y) {
        // Expande cada obstáculo por el radio del avatar para comprobar su centro sin un cuerpo físico.
        const radius = AVATAR_COLLISION_RADIUS;
        return this.solidAreas.some(area => {
            if (area.type === 'circle') {
                const combinedRadius = area.radius + radius;
                return Phaser.Math.Distance.Squared(x, y, area.x, area.y)
                    < combinedRadius * combinedRadius;
            }

            return x + radius > area.x &&
                x - radius < area.x + area.width &&
                y + radius > area.y &&
                y - radius < area.y + area.height;
        });
    }

    playAvatarAnimation(key) {
        // No reinicia la animación si ya está reproduciéndose.
        if (this.anims.exists(key) && this.avatar.anims.getName() !== key) {
            this.avatar.play(key, true);
        }
    }

    getNearbyTarget() {
        // Las ofertas compradas desaparecen; fuente y portales siguen siendo objetivos interactivos.
        const candidates = this.shopItems
            .filter(item => !item.purchased)
            .map(item => ({ ...item, shopItem: item, type: 'offer' }));
        candidates.push({ ...this.fountain, type: 'fountain' });
        candidates.push(this.entryPortal, this.exitPortal);

        let nearest = null;
        let nearestDistance = INTERACTION_RADIUS;
        // Devuelve solo el objetivo más cercano dentro del radio de interacción.
        for (const candidate of candidates) {
            const distance = Phaser.Math.Distance.Between(
                this.avatar.x, this.avatar.y,
                candidate.x, candidate.y
            );
            if (distance <= nearestDistance) {
                nearest = candidate;
                nearestDistance = distance;
            }
        }
        return nearest;
    }

    // Cambia el contenido de la misma carta según el objeto cercano; la oculta si no hay objetivo.
    showTargetCard(target) {
        if (!target) {
            // Oculta todas las piezas de la carta al salir del radio de cualquier objetivo.
            this.cardBackground.setVisible(false);
            this.cardCategory.setVisible(false);
            this.cardIcon.setVisible(false);
            this.cardSymbol.setVisible(false);
            this.cardTitle.setVisible(false);
            this.cardDescription.setVisible(false);
            this.cardFooter.setVisible(false);
            return;
        }

        if (target.type === 'fountain') {
            // La tarjeta informa si la fuente puede curar, ya se usó o el jugador está a tope.
            const message = this.fountainUsed
                ? 'FUENTE AGOTADA EN ESTA VISITA'
                : this.player.health >= this.player.maxHealth
                    ? 'VIDA AL MÁXIMO'
                    : 'PULSA E PARA RECUPERAR TODA LA VIDA';
            this.cardCategory.setText('SERVICIO // RECUPERACIÓN').setVisible(true);
            this.cardIcon.setVisible(false);
            this.cardSymbol.setText('+HP').setVisible(true);
            this.cardTitle.setText('FUENTE DE RECUPERACIÓN').setVisible(true);
            this.cardDescription.setText('Recupera toda la vida una vez por visita.').setVisible(true);
            this.cardFooter.setText(message).setVisible(true);
        }
        else if (target.type === 'entry' || target.type === 'exit') {
            // Los portales solo publican el evento acordado; el flujo de niveles lo conectará después.
            this.cardCategory.setText('PORTAL // TRANSICIÓN').setVisible(true);
            this.cardIcon.setVisible(false);
            this.cardSymbol.setText('>>').setVisible(true);
            const label = target.type === 'entry' ? 'ENTRADA' : 'SALIDA';
            this.cardTitle.setText(`PORTAL DE ${label}`).setVisible(true);
            this.cardDescription.setText('Interacción pendiente de conectar al flujo de niveles.').setVisible(true);
            this.cardFooter.setText('PULSA E PARA INTERACTUAR').setVisible(true);
        }
        else {
            // La oferta muestra el tier y el precio final, aplicando el descuento del jugador.
            const offer = target.offer;
            const tier = offer.kind === 'weapon' ? ` · TIER ${offer.tier}` : '';
            const price = this.getFinalPrice(offer);
            this.cardCategory.setText(
                offer.kind === 'weapon' ? `ARMAMENTO // TIER ${offer.tier}` : 'MEJORA // PERMANENTE'
            ).setVisible(true);
            this.cardIcon.setTexture(
                offer.kind === 'weapon' ? 'FloorWeapons' : offer.id,
                offer.kind === 'weapon' ? FLOOR_WEAPON_FRAMES[offer.id] : 0
            );
            this.cardIcon.setScale(offer.kind === 'weapon' ? 0.19 : 0.075);
            const animation = `${offer.id}_idle`;
            if (this.anims.exists(animation)) this.cardIcon.play(animation, true);
            this.cardIcon.setVisible(true);
            this.cardSymbol.setVisible(false);
            this.cardTitle.setText(`${offer.name}${tier}`).setVisible(true);
            this.cardDescription.setText(offer.description).setVisible(true);
            this.cardFooter.setText(`${price} ORO\nPULSA E PARA COMPRAR`).setVisible(true);
        }

        this.cardBackground.setVisible(true);
    }

    // Redondea el precio con el descuento activo y evita que una oferta cueste menos de cero.
    getFinalPrice(offer) {
        return Math.max(0, Math.round(offer.price * (1 - this.player.shopDiscount)));
    }

    // Centraliza la tecla E para fuente, portales y compras; cada caso termina aquí sin mezclar sus efectos.
    interactWith(target) {
        if (target.type === 'fountain') {
            this.useFountain();
            return;
        }
        if (target.type === 'entry' || target.type === 'exit') {
            // Contrato para conectar el flujo de niveles sin implementarlo aquí.
            this.mainGame.events.emit('shop-portal-interaction', {
                portal: target.type,
                x: target.x,
                y: target.y
            });
            this.showStatus(`PORTAL DE ${target.type === 'entry' ? 'ENTRADA' : 'SALIDA'}`);
            return;
        }

        const offer = target.offer;
        const price = this.getFinalPrice(offer);
        // Valida el oro antes de aplicar la compra; solo se cobra si la operación termina bien.
        if (this.player.gold < price) {
            this.showStatus('ORO INSUFICIENTE');
            return;
        }

        const applied = offer.kind === 'upgrade'
            ? this.purchaseUpgrade(offer)
            : this.purchaseWeapon(offer);
        if (!applied) return;

        this.player.gold -= price;
        target.shopItem.purchased = true;
        target.shopItem.visual.destroy();
        this.showStatus(`${offer.name.toUpperCase()} ADQUIRIDO`);
    }

    // Reutiliza el mismo aplicador que las mejoras recogidas durante el nivel.
    purchaseUpgrade(offer) {
        Upgrade.applyToPlayer(this.player, offer.id);
        return true;
    }

    purchaseWeapon(offer) {
        // Si el jugador ya lleva esa arma, la oferta sube su tier sin crear otra instancia.
        const equipped = this.player.weapons.find(weapon => weapon?.imgKey === offer.id);
        if (equipped) {
            while (equipped.tier < offer.tier) equipped.tierUp();
            return true;
        }

        // Primero intenta recuperar del suelo una copia libre del mismo tier.
        let weapon = this.mainGame.weapons.find(candidate =>
            candidate.active &&
            !candidate.taken &&
            candidate.imgKey === offer.id &&
            candidate.tier === offer.tier
        );

        if (!weapon) {
            // Si no hay copia en el suelo, crea una nueva y la sube al tier ofertado.
            weapon = this.mainGame.createWeapon(offer.id, this.player.x, this.player.y);
            if (!weapon) return false;
            while (weapon.tier < offer.tier) weapon.tierUp();
            this.mainGame.weapons.push(weapon);
        }

        // Marca el arma como adquirida y aplica la apariencia y escala de arma equipada.
        this.player.equipWeapon(weapon);
        weapon.taken = true;
        weapon.stop();
        weapon.setTexture(weapon.imgKey, 0);
        weapon.setGripOrigin();
        weapon.setScale(weapon.spriteData.heldScale ?? WEAPON_SCALE);
        weapon.setVisible(true);
        return true;
    }

    useFountain() {
        // La fuente no gasta su uso si ya se agotó antes o si no hay vida que recuperar.
        if (this.fountainUsed) {
            this.showStatus('FUENTE AGOTADA EN ESTA VISITA');
            return;
        }

        if (this.player.health >= this.player.maxHealth) {
            this.showStatus('YA TIENES LA VIDA COMPLETA');
            return;
        }

        const restored = this.player.maxHealth - this.player.health;
        // Cura al jugador persistente, apaga la fuente y actualiza la lectura visible de vida.
        this.player.health = this.player.maxHealth;
        this.fountainUsed = true;
        this.fountainVisual.stop().setFrame(6);
        this.updateHealthText();
        this.showStatus(`+${restored} VIDA`);
    }

    updateGoldText() {
        // Lee el oro del jugador real en cada frame para reflejar cualquier compra.
        if (this.goldText) this.goldText.setText(`ORO  ${this.player.gold}`);
    }

    updateHealthText() {
        // Muestra la vida del jugador persistente, no la del avatar visual de la tienda.
        if (this.healthText) {
            this.healthText.setText(`VIDA  ${this.player.health}/${this.player.maxHealth}`);
        }
    }

    showStatus(message) {
        // Cancela el desvanecimiento anterior para que el mensaje más reciente permanezca legible.
        this.tweens.killTweensOf(this.statusText);
        this.statusText.setText(message).setAlpha(1);
        this.tweens.add({
            targets: this.statusText,
            alpha: 0,
            delay: 900,
            duration: 500
        });
    }

}
