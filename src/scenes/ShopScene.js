import Upgrade from '../Entities/Upgrades/Upgrade.js';
import { WEAPON_SCALE } from '../Entities/Weapons/Weapon.js';
import Portal from '../World/Portal.js';
import { createShopOffers, getItemName } from './ShopCatalog.js';
import HUD from '../UI/HUD.js';

const MILLISECONDS_PER_SECOND = 1000;
const PLAYER_SCALE = 64 / 162;
const PLAYER_SPEED = 190;
const AVATAR_COLLISION_RADIUS = 14;
const AVATAR_TABLE_MARGIN = 24;
const AVATAR_X_BOUNDARY = 64;
const AVATAR_Y_BOUNDARY = 96;
const MAX_AVATAR_DELTA_MS = 50;
const FOOTSTEP_INTERVAL_MS = 320;
const FOOTSTEP_SOUND_VOLUME = 0.12;
const PORTAL_SOUND_VOLUME = 0.35;
const PURCHASE_SOUND_VOLUME = 0.45;
const HEALING_SOUND_VOLUME = 0.45;
const PICKUP_SOUND_VOLUME = 0.4;
const SHOP_MUSIC_VOLUME = 0.4;
// Vendedor: el dibujo mide 210 px de alto (como los enemigos, en alta resolución)
// y en la tienda se escala a 80 px, un poco más que el jugador
const VENDOR_ART_HEIGHT = 210;
const VENDOR_HEIGHT = 80;
// Profundidades de las mesas y del jugador: el jugador se dibuja delante de una mesa
// si está más abajo que ella, y detrás si está más arriba
const TABLE_DEPTH = 5;
const AVATAR_DEPTH_FRONT = 6;
const AVATAR_DEPTH_BEHIND = 3;
const SHOP_OBJECT_DEPTH = 2;
const LABEL_DEPTH = 3;
const VENDOR_DEPTH = 4;
const FRONT_WALL_DEPTH = 10;
const CARD_STATUS_GAP = 8;
const VENDOR_TABLE_Y_OFFSET = 12;
const ENTRY_PORTAL_SCALE = 0.75;
const OFFER_WEAPON_SCALE = 0.15;
const OFFER_UPGRADE_SCALE = 0.5;
const OFFER_VISUAL_DEPTH_OFFSET = 1;
const PORTAL_LABEL_Y_OFFSET = 48;
const PORTAL_LABEL_FONT_SIZE = '9px';
// Máquina de café (cura toda la vida una vez por visita). El dibujo mide 64x96 y se apoya por la base
const COFFEE_SCALE = 0.9;
const COFFEE_FRAME_RATE = 6;
const COFFEE_LOOP_LAST_FRAME = 5;
const COFFEE_EMPTY_FRAME = 6;
// Parte de la máquina que no se puede atravesar (alrededor de su base)
const COFFEE_SOLID_WIDTH = 48;
const COFFEE_SOLID_HEIGHT = 24;
const COFFEE_LABEL_GAP = 6;
const COFFEE_LABEL_LETTER_SPACING = 2;
const COFFEE_LABEL_FONT_SIZE = '11px';
// Armas que el jugador suelta en la tienda al cambiarlas por otra
const FLOOR_WEAPON_ZONE_SIZE = 48;
const FLOOR_WEAPON_DROP_OFFSET_Y = 16;
// Carta que describe la oferta o el portal en el que está el jugador.
// Va arriba en el centro, en el mismo sitio y con un tamaño parecido a la vista previa
// de las mejoras del nivel (UpgradePreview: 260x90 a 12 px del borde de arriba).
// No lleva imagen: el producto ya se ve encima de su mesa; solo enseña la información y el precio
// El tamaño de la carta está en css/game.css (.shop-card); aquí solo hace falta dónde va y lo que mide de alto
const CARD_HEIGHT = 78;
const CARD_TOP_MARGIN = 12;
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

    create() {
        // La tienda necesita una partida viva para conservar el progreso del jugador.
        this.mainGame = this.previousScene ? this.scene.get(this.previousScene) : null;
        if (!this.mainGame?.player) {
            console.error('ShopScene requiere una partida activa para mostrar la tienda.');
            this.scene.start('MainMenu', { music: null });
            return;
        }

        this.shopMusic = this.sound.add('mainGameMusic', {
            loop: true,
            volume: SHOP_MUSIC_VOLUME
        });
        this.shopMusic.play();
        this.events.once('shutdown', () => {
            this.shopMusic.destroy();
        });

        this.player = this.mainGame.player;
        // Las ofertas se generan una sola vez por visita y se adaptan al inventario actual.
        this.offers = createShopOffers(this.player, this.mainGame.weapons);
        this.coffeeUsed = false;
        this.floorWeapons = [];
        this.avatarDirection = this.player.lastDirection || 'right';
        this.avatarFootstepTimer = 0;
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
        this.addWallsToSolidAreas();
        this.createVendorTable();
        this.createPortals();
        this.createOfferPads();
        this.createCoffeeMachine();
        this.createAvatar();
        this.createInterface();

        // Con el clic derecho se cambia de arma, igual que en la partida
        this.input.mouse.disableContextMenu();
        this.input.on('pointerdown', (pointer) => {
            if (pointer.rightButtonDown()) {
                this.player.switchWeapon();
            }
        });

        // Tab superpone la pausa a la tienda y deja la partida anfitriona intacta.
        const pauseOnTab = (event) => {
            if (event.code !== 'Tab' || this.scene.isPaused('ShopScene')) return;
            event.preventDefault();
            this.sound.getAllPlaying()
                .filter(sound => sound !== this.shopMusic)
                .forEach(sound => sound.stop());
            this.scene.launch('PauseMenu', {
                previousScene: 'ShopScene',
                music: this.shopMusic
            });
            // La tienda está registrada después del menú en Game.js, así que se eleva la pausa.
            this.scene.bringToTop('PauseMenu');
            this.scene.pause();
        };
        window.addEventListener('keydown', pauseOnTab, true);
        this.events.once('shutdown', () => {
            window.removeEventListener('keydown', pauseOnTab, true);
        });
    }

    createShopAnimations() {
        // Registra los bucles ambientales y evita duplicarlos si la escena se vuelve a abrir.
        const animations = [
            {
                key: 'shop_coffee_idle',
                frames: this.anims.generateFrameNumbers('shop_coffee', { start: 0, end: COFFEE_LOOP_LAST_FRAME }),
                frameRate: COFFEE_FRAME_RATE,
                repeat: -1
            },
            {
                key: 'shop_entry_portal_idle',
                frames: this.anims.generateFrameNumbers('shop_entry_portal', { start: 0, end: 7 }),
                frameRate: 8,
                repeat: -1
            },
            {
                key: 'shop_vendor_px_idle',
                frames: this.anims.generateFrameNumbers('shop_vendor_px', { start: 0, end: 7 }),
                frameRate: 6,
                repeat: -1
            }
        ];

        animations.forEach(animation => {
            if (!this.anims.exists(animation.key)) this.anims.create(animation);
        });

        // Animaciones de la grieta (abrirse y bucle)
        Portal.createAnimations(this);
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
            ['faculty_decor', 'tiles_decor'],
            ['shop_mesa', 'tiles_mesa']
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
        this.tableLayer = this.createTileLayer('Mesa', tilesets, TABLE_DEPTH);
        this.frontWallLayer = this.createTileLayer('WallsFront', tilesets, FRONT_WALL_DEPTH);

        // Fondo negro: así no se ve la partida pausada que hay debajo de la tienda
        this.cameras.main.setBackgroundColor('#000000');

        // Dónde va cada cosa: lo dice la capa de objetos "Tienda" del mapa
        this.readShopObjects();
    }

    // Los tiles de pared con la propiedad solid (por ejemplo las columnas) no se pueden atravesar.
    // Se añaden a solidAreas como rectángulos, igual que la mesa
    addWallsToSolidAreas() {
        const tileSize = this.roomMap.tileWidth;
        for (let row = 0; row < this.roomMap.height; row++) {
            for (let col = 0; col < this.roomMap.width; col++) {
                const tile = this.wallLayer.getTileAt(col, row);
                if (!tile || !tile.properties || !tile.properties.solid) {
                    continue;
                }
                this.solidAreas.push({
                    type: 'rectangle',
                    x: col * tileSize,
                    y: row * tileSize,
                    width: tileSize,
                    height: tileSize
                });
            }
        }
    }

    // Lee la capa de objetos "Tienda" de Sala_Tienda.json. Cada objeto es un rectángulo (trigger):
    // Mesa, Oferta (3), PortalEntrada, PortalSalida y Cafetera (la máquina de café que cura).
    // Llegada es un punto (donde aparece el jugador) y Vendedor otro (dónde se pone el vendedor)
    readShopObjects() {
        const layer = this.roomMap.getObjectLayer('Tienda');
        if (!layer) {
            throw new Error('No existe la capa de objetos Tienda en Sala_Tienda.json.');
        }

        this.zones = { offers: [], tables: [] };

        // Propiedad itemY de la capa: altura a la que se ponen los objetos (encima de las mesas)
        this.zones.itemY = null;
        for (const property of layer.properties || []) {
            if (property.name === 'itemY') {
                this.zones.itemY = property.value;
            }
        }

        for (const object of layer.objects) {
            const rect = new Phaser.Geom.Rectangle(object.x, object.y, object.width, object.height);

            if (object.type === 'Mesa') {
                this.zones.tables.push(rect);
            }
            else if (object.type === 'Oferta') {
                this.zones.offers.push(rect);
            }
            else if (object.type === 'Cafetera') {
                this.zones.coffee = rect;
            }
            else if (object.type === 'PortalEntrada') {
                this.zones.entry = rect;
            }
            else if (object.type === 'PortalSalida') {
                this.zones.exit = rect;
            }
            else if (object.type === 'Llegada') {
                this.zones.arrival = { x: object.x, y: object.y };
            }
            else if (object.type === 'Vendedor') {
                this.zones.vendor = { x: object.x, y: object.y };
            }
        }

        // Las ofertas se ordenan de izquierda a derecha
        this.zones.offers.sort((a, b) => a.x - b.x);

        const missing = ['entry', 'exit', 'arrival'].filter(name => !this.zones[name]);
        if (this.zones.tables.length === 0) {
            missing.push('Mesa');
        }
        if (this.zones.offers.length === 0) {
            missing.push('Oferta');
        }
        if (missing.length > 0) {
            throw new Error('Faltan objetos en la capa Tienda: ' + missing.join(', '));
        }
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
        // Las mesas se dibujan con la capa de tiles "Mesa"; aquí se pone el vendedor y su colisión.
        // El vendedor está detrás de la mesa del medio (profundidad menor), así que el tablero le tapa los pies.
        // El punto Vendedor del mapa marca dónde van sus pies; si no hay punto, detrás de la mesa del medio
        const tables = this.zones.tables;
        const middleTable = tables[Math.floor(tables.length / 2)];
        let vendorX = middleTable.centerX;
        let vendorY = middleTable.y + VENDOR_TABLE_Y_OFFSET;
        if (this.zones.vendor) {
            vendorX = this.zones.vendor.x;
            vendorY = this.zones.vendor.y;
        }
        this.vendorVisual = this.add.sprite(vendorX, vendorY, 'shop_vendor_px', 0)
            .setOrigin(0.5, 217 / 224)
            .setScale(VENDOR_HEIGHT / VENDOR_ART_HEIGHT)
            .setDepth(VENDOR_DEPTH)
            .play('shop_vendor_px_idle');

        // Las mesas no se pueden atravesar
        for (const table of tables) {
            this.solidAreas.push({
                type: 'rectangle',
                x: table.x,
                y: table.y,
                width: table.width,
                height: table.height
            });
        }
    }

    createPortals() {
        // Cada portal es un trigger del mapa: se dibuja en su centro y se usa estando dentro.
        // Entrada: abajo a la izquierda, por donde llega el jugador. Salida: la grieta, abajo a la derecha
        const entry = this.zones.entry;
        const exit = this.zones.exit;
        this.entryPortal = { type: 'entry', x: entry.centerX, y: entry.centerY, zone: entry };
        this.exitPortal = { type: 'exit', x: exit.centerX, y: exit.centerY, zone: exit };

        this.entryPortalVisual = this.add.sprite(
            this.entryPortal.x, this.entryPortal.y, 'shop_entry_portal'
        ).setScale(ENTRY_PORTAL_SCALE).setDepth(SHOP_OBJECT_DEPTH).play('shop_entry_portal_idle');

        // La grieta se abre al entrar en la tienda y después se queda en bucle
        this.exitPortalVisual = this.add.sprite(
            this.exitPortal.x, this.exitPortal.y, 'portal_grieta', 0
        ).setDepth(SHOP_OBJECT_DEPTH).play('portal_open');
        this.exitPortalVisual.once('animationcomplete-portal_open', () => {
            this.exitPortalVisual.play('portal_idle');
        });

        [
            { portal: this.entryPortal, label: 'ENTRADA' },
            { portal: this.exitPortal, label: 'SALIDA' }
        ].forEach(({ portal, label }) => {
            this.add.text(portal.x, portal.y - PORTAL_LABEL_Y_OFFSET, label, {
                fontFamily: this.fontTerm,
                fontSize: PORTAL_LABEL_FONT_SIZE,
                color: this.palette.ice,
                align: 'center'
            }).setOrigin(0.5).setDepth(LABEL_DEPTH);
        });
    }

    createOfferPads() {
        // Cada oferta va en el centro de uno de los recuadros "Oferta" del mapa (su trigger).
        // Si hubiera más ofertas que recuadros, las que sobran no se ponen
        const offers = this.offers.slice(0, this.zones.offers.length);

        this.shopItems = offers.map((offer, index) => {
            const zone = this.zones.offers[index];
            const x = zone.centerX;
            // Si el mapa dice a qué altura van los objetos (encima de su mesa), se usa esa
            let y = zone.centerY;
            if (this.zones.itemY !== null) {
                y = this.zones.itemY;
            }
            // Las armas comparten spritesheet; las mejoras usan su propia animación e imagen.
            const visual = offer.kind === 'weapon'
                ? this.add.sprite(x, y, 'FloorWeapons', FLOOR_WEAPON_FRAMES[offer.id])
                    .setScale(OFFER_WEAPON_SCALE)
                : this.add.sprite(x, y, offer.id, 0).setScale(OFFER_UPGRADE_SCALE);
            visual.setDepth(TABLE_DEPTH + OFFER_VISUAL_DEPTH_OFFSET);
            if (this.anims.exists(`${offer.id}_idle`)) visual.play(`${offer.id}_idle`, true);

            return { offer, x, y, visual, purchased: false, zone };
        });
    }

    createCoffeeMachine() {
        // La máquina se apoya en el borde de abajo de su trigger, centrada en horizontal.
        // Es opcional: solo existe si el mapa tiene un objeto Cafetera
        const zone = this.zones.coffee;
        if (!zone) {
            this.coffeeMachine = null;
            return;
        }
        this.coffeeMachine = { x: zone.centerX, y: zone.centerY, zone: zone };

        const baseX = zone.centerX;
        const baseY = zone.y + zone.height / 2;

        // Su base no se puede atravesar
        this.solidAreas.push({
            type: 'rectangle',
            x: baseX - COFFEE_SOLID_WIDTH / 2,
            y: baseY - COFFEE_SOLID_HEIGHT,
            width: COFFEE_SOLID_WIDTH,
            height: COFFEE_SOLID_HEIGHT
        });

        // Empieza animada (vapor y luces); al curar cambia a su fotograma de máquina vacía
        this.coffeeVisual = this.add.sprite(baseX, baseY, 'shop_coffee', 0)
            .setOrigin(0.5, 1)
            .setScale(COFFEE_SCALE)
            .setDepth(SHOP_OBJECT_DEPTH)
            .play('shop_coffee_idle');

        const labelY = baseY - this.coffeeVisual.displayHeight - COFFEE_LABEL_GAP;
        this.add.text(baseX, labelY, 'CAFÉ', {
            fontFamily: this.fontTerm,
            fontSize: COFFEE_LABEL_FONT_SIZE,
            color: this.palette.cyan
        }).setOrigin(0.5).setDepth(LABEL_DEPTH).setLetterSpacing(COFFEE_LABEL_LETTER_SPACING);
    }

    createAvatar() {
        // Este sprite es la representación visual de la tienda; el estado real sigue en MainGame.player.
        // Aparece en el punto Llegada del mapa, al lado del portal de entrada
        const startX = this.zones.arrival.x;
        const startY = this.zones.arrival.y;
        const texture = this.avatarDirection === 'left' ? 'player_left' : 'player_right';

        this.avatar = this.add.sprite(startX, startY, texture, 0)
            .setScale(PLAYER_SCALE)
            .setDepth(AVATAR_DEPTH_FRONT);

        // Si la sala cabe entera en la pantalla, la cámara se queda quieta con la sala en el centro.
        // Si no cabe, la cámara sigue al jugador sin salirse de la sala
        const camera = this.cameras.main;
        if (this.roomWidth <= this.scale.width && this.roomHeight <= this.scale.height) {
            camera.centerOn(this.roomWidth / 2, this.roomHeight / 2);
        }
        else {
            camera.setBounds(0, 0, this.roomWidth, this.roomHeight);
            camera.startFollow(this.avatar, true);
        }
        this.playAvatarAnimation(`player_idle_${this.avatarDirection}`);
    }

    createInterface() {
        // El mismo HUD que en la partida (vida, armas, mejoras y oro).
        // La tienda se dibuja encima de la partida pausada y la tapa, así que crea su propio HUD
        this.hud = new HUD(this);

        // La carta y los mensajes son HTML encima del canvas (ver createCardOverlay)
        this.createCardOverlay();

        this.hud.update(this.player, null);
    }

    // La carta y los mensajes de la tienda son DOMElement de Phaser (HTML encima del canvas), no textos de Phaser.
    // El juego se dibuja a 854x480 y luego se agranda con pixelArt, así que un texto de Phaser de 8-9 px
    // se ve muy pixelado. El HTML lo dibuja el navegador a la resolución real de la pantalla y se lee nítido.
    // Phaser los coloca y los escala con el canvas (hace falta dom.createContainer en Game.js).
    // Los estilos están en css/game.css (.shop-card y .shop-status)
    createCardOverlay() {
        const cardHtml =
            '<div class="shop-card">' +
                '<div class="shop-card__top">' +
                    '<span class="shop-card__category"></span>' +
                    '<span class="shop-card__price"></span>' +
                '</div>' +
                '<div class="shop-card__title"></div>' +
                '<div class="shop-card__description"></div>' +
                '<div class="shop-card__footer"></div>' +
            '</div>';

        // Arriba en el centro de la pantalla; el origen (0.5, 0) es el centro de su borde de arriba
        this.cardDom = this.add.dom(this.scale.width / 2, CARD_TOP_MARGIN).createFromHTML(cardHtml)
            .setOrigin(0.5, 0)
            .setScrollFactor(0)
            .setVisible(false);
        const card = this.cardDom.node;
        this.cardCategory = card.querySelector('.shop-card__category');
        this.cardPrice = card.querySelector('.shop-card__price');
        this.cardTitle = card.querySelector('.shop-card__title');
        this.cardDescription = card.querySelector('.shop-card__description');
        this.cardFooter = card.querySelector('.shop-card__footer');

        // Mensajes de compra, oro insuficiente...: salen justo debajo de la carta
        this.statusDom = this.add.dom(
            this.scale.width / 2,
            CARD_TOP_MARGIN + CARD_HEIGHT + CARD_STATUS_GAP
        )
            .createFromHTML('<div class="shop-status"></div>')
            .setOrigin(0.5, 0)
            .setScrollFactor(0);
        this.statusElement = this.statusDom.node;

        // Con el menú de pausa abierto no se ven (el HTML queda por encima de todo el canvas)
        this.events.on('pause', this.hideOverlay, this);
        this.events.once('shutdown', () => {
            this.events.off('pause', this.hideOverlay, this);
        });
    }

    hideOverlay() {
        this.cardDom.setVisible(false);
        this.statusElement.classList.remove('shop-status--show');
    }

    // El HUD llama a scene.Glitch() cuando cambia el oro. Se usa el mismo efecto que en MainGame
    Glitch(options) {
        return this.mainGame.Glitch.call(this, options);
    }

    update(time, delta) {
        // Actualiza movimiento, datos visibles y la única interacción que queda dentro del radio.
        this.moveAvatar(delta);
        this.updateAvatarDepth();
        this.hud.update(this.player, null);

        const target = this.getNearbyTarget();
        this.showTargetCard(target);

        if (target && Phaser.Input.Keyboard.JustDown(this.keys.E)) {
            this.interactWith(target);
        }
    }

    // El jugador va detrás de una mesa si está a su altura o más arriba y pegado a ella en horizontal.
    // En cualquier otro caso va delante
    updateAvatarDepth() {
        let behind = false;
        for (const table of this.zones.tables) {
            const nearX = this.avatar.x > table.x - AVATAR_TABLE_MARGIN &&
                this.avatar.x < table.right + AVATAR_TABLE_MARGIN;
            if (nearX && this.avatar.y < table.bottom) {
                behind = true;
            }
        }
        if (behind) {
            this.avatar.setDepth(AVATAR_DEPTH_BEHIND);
        }
        else {
            this.avatar.setDepth(AVATAR_DEPTH_FRONT);
        }
    }

    moveAvatar(delta) {
        const horizontal = Number(this.keys.D.isDown) - Number(this.keys.A.isDown);
        const vertical = Number(this.keys.S.isDown) - Number(this.keys.W.isDown);
        const magnitude = Math.hypot(horizontal, vertical);

        if (magnitude === 0) {
            this.avatarFootstepTimer = 0;
            this.playAvatarAnimation(`player_idle_${this.avatarDirection}`);
            return;
        }

        this.avatarFootstepTimer -= delta;
        if (this.avatarFootstepTimer <= 0) {
            const footstepKey = `footstep0${Phaser.Math.Between(0, 9)}`;
            this.sound.play(footstepKey, { volume: FOOTSTEP_SOUND_VOLUME });
            this.avatarFootstepTimer = FOOTSTEP_INTERVAL_MS;
        }

        // Divide por la magnitud para que el movimiento diagonal no sea más rápido.
        const step = PLAYER_SPEED * Math.min(delta, MAX_AVATAR_DELTA_MS) /
            MILLISECONDS_PER_SECOND / magnitude;
        // Resuelve cada eje por separado para permitir deslizarse junto a los obstáculos.
        const nextX = Phaser.Math.Clamp(
            this.avatar.x + horizontal * step,
            AVATAR_X_BOUNDARY,
            this.roomWidth - AVATAR_X_BOUNDARY
        );
        if (!this.isAvatarPositionBlocked(nextX, this.avatar.y)) {
            this.avatar.x = nextX;
        }

        const nextY = Phaser.Math.Clamp(
            this.avatar.y + vertical * step,
            AVATAR_Y_BOUNDARY,
            this.roomHeight - AVATAR_Y_BOUNDARY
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
        // Las ofertas compradas desaparecen; la máquina de café y los portales siguen siendo objetivos interactivos.
        const candidates = this.shopItems
            .filter(item => !item.purchased)
            .map(item => ({ ...item, shopItem: item, type: 'offer' }));
        if (this.coffeeMachine) {
            candidates.push({ ...this.coffeeMachine, type: 'coffee' });
        }
        // Armas que el jugador ha soltado en la tienda
        for (const floorWeapon of this.floorWeapons) {
            candidates.push({ ...floorWeapon, floorWeapon: floorWeapon, type: 'floorWeapon' });
        }
        candidates.push(this.entryPortal, this.exitPortal);

        let nearest = null;
        let nearestDistance = Infinity;
        // Solo cuentan los objetivos en cuyo trigger está el jugador. Si está en varios, el más cercano
        for (const candidate of candidates) {
            if (!candidate.zone.contains(this.avatar.x, this.avatar.y)) {
                continue;
            }
            const distance = Phaser.Math.Distance.Between(
                this.avatar.x, this.avatar.y,
                candidate.x, candidate.y
            );
            if (distance < nearestDistance) {
                nearest = candidate;
                nearestDistance = distance;
            }
        }
        return nearest;
    }

    // Cambia el contenido de la carta según el trigger en el que está el jugador; la oculta si no hay ninguno.
    // La carta está siempre arriba en el centro, como la vista previa de las mejoras del nivel
    showTargetCard(target) {
        if (!target) {
            this.cardDom.setVisible(false);
            return;
        }

        let category = '';
        let price = '';
        let title = '';
        let description = '';
        let footer = '';

        if (target.type === 'coffee') {
            // La carta dice si la máquina puede curar, ya se usó o el jugador está a tope
            category = 'SERVICIO // RECUPERACIÓN';
            title = 'MÁQUINA DE CAFÉ';
            description = 'Un café bien cargado: recupera toda la vida una vez por visita.';
            if (this.coffeeUsed) {
                footer = 'SIN CAFÉ HASTA LA PRÓXIMA VISITA';
            }
            else if (this.player.health >= this.player.maxHealth) {
                footer = 'VIDA AL MÁXIMO';
            }
            else {
                footer = 'PULSA E PARA RECUPERAR TODA LA VIDA';
            }
        }
        else if (target.type === 'floorWeapon') {
            // Arma que el jugador soltó al cambiarla por otra
            const weapon = target.floorWeapon.weapon;
            category = `ARMA // TIER ${weapon.tier}`;
            title = getItemName(weapon.imgKey);
            description = 'La has dejado aquí al cambiarla por otra.';
            footer = 'PULSA E PARA COGERLA';
        }
        else if (target.type === 'entry') {
            // El portal de entrada es solo por donde se llega: no lleva a ningún sitio
            category = 'PORTAL // ENTRADA';
            title = 'PORTAL DE ENTRADA';
            description = 'Por aquí has llegado desde el nivel.';
            footer = 'LA SALIDA ES LA GRIETA DE LA DERECHA';
        }
        else if (target.type === 'exit') {
            // La grieta lleva al siguiente nivel o, después de la última tienda, al jefe final
            category = 'PORTAL // SALIDA';
            title = 'GRIETA DE SALIDA';
            description = this.mainGame.getNextLevelText();
            footer = 'PULSA E PARA ENTRAR';
        }
        else {
            // La oferta muestra su información y el precio final (con el descuento del jugador)
            const offer = target.offer;
            if (offer.kind === 'weapon') {
                category = `ARMA // TIER ${offer.tier}`;
            }
            else {
                category = 'MEJORA // PERMANENTE';
            }
            price = `${this.getFinalPrice(offer)} ORO`;
            title = offer.name;
            description = offer.description;
            footer = 'PULSA E PARA COMPRAR';
        }

        this.cardCategory.textContent = category;
        this.cardPrice.textContent = price;
        this.cardTitle.textContent = title;
        this.cardDescription.textContent = description;
        this.cardFooter.textContent = footer;
        this.cardDom.setVisible(true);
    }

    // Redondea el precio con el descuento activo y evita que una oferta cueste menos de cero.
    getFinalPrice(offer) {
        return Math.max(0, Math.round(offer.price * (1 - this.player.shopDiscount)));
    }

    // Centraliza la tecla E para la máquina de café, armas del suelo, portales y compras;
    // cada caso termina aquí sin mezclar sus efectos.
    interactWith(target) {
        if (target.type === 'coffee') {
            this.useCoffeeMachine();
            return;
        }
        if (target.type === 'floorWeapon') {
            this.pickUpFloorWeapon(target.floorWeapon);
            return;
        }
        if (target.type === 'entry') {
            this.sound.play('uiError');
            this.showStatus('LA SALIDA ES LA GRIETA DE LA DERECHA');
            return;
        }
        if (target.type === 'exit') {
            this.sound.play(
                `portalEnter${Phaser.Math.Between(1, 3)}`,
                { volume: PORTAL_SOUND_VOLUME }
            );
            // MainGame escucha este evento: cierra la tienda y carga el siguiente nivel
            this.mainGame.events.emit('shop-portal-interaction', {
                portal: target.type,
                x: target.x,
                y: target.y
            });
            return;
        }

        const offer = target.offer;
        const price = this.getFinalPrice(offer);
        // Valida el oro antes de aplicar la compra; solo se cobra si la operación termina bien.
        if (this.player.gold < price) {
            this.sound.play('uiError');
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
        this.sound.play(
            `shopPurchase${Phaser.Math.Between(1, 2)}`,
            { volume: PURCHASE_SOUND_VOLUME }
        );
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
            while (equipped.tier < offer.tier) this.player.tierUpWeapon(equipped);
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

        // Si las dos ranuras están llenas, el arma activa se cambia por la nueva y se queda en el suelo
        const replacedWeapon = this.getWeaponToReplace();

        // Marca el arma como adquirida y aplica la apariencia y escala de arma equipada.
        this.player.equipWeapon(weapon);
        this.setHeldLook(weapon);

        if (replacedWeapon) {
            this.addFloorWeapon(replacedWeapon);
        }
        return true;
    }

    // Arma que se soltará al equipar otra: la activa, solo si no queda ninguna ranura libre
    getWeaponToReplace() {
        if (this.player.weapons.includes(null)) {
            return null;
        }
        return this.player.weapon;
    }

    // Deja un arma recién equipada con la apariencia y escala de arma en la mano
    setHeldLook(weapon) {
        weapon.taken = true;
        weapon.stop();
        weapon.setTexture(weapon.imgKey, 0);
        weapon.setGripOrigin();
        weapon.setScale(weapon.spriteData.heldScale ?? WEAPON_SCALE);
        weapon.setVisible(true);
    }

    // Deja en el suelo de la tienda, a los pies del jugador, un arma que ha soltado.
    // El arma sigue existiendo en MainGame; aquí solo se dibuja y se puede volver a coger
    addFloorWeapon(weapon) {
        const x = this.avatar.x;
        const y = this.avatar.y + FLOOR_WEAPON_DROP_OFFSET_Y;

        const visual = this.add.sprite(x, y, 'FloorWeapons', FLOOR_WEAPON_FRAMES[weapon.imgKey])
            .setScale(OFFER_WEAPON_SCALE)
            .setDepth(SHOP_OBJECT_DEPTH);
        if (this.anims.exists(`${weapon.imgKey}_idle`)) {
            visual.play(`${weapon.imgKey}_idle`, true);
        }

        const zone = new Phaser.Geom.Rectangle(
            x - FLOOR_WEAPON_ZONE_SIZE / 2,
            y - FLOOR_WEAPON_ZONE_SIZE / 2,
            FLOOR_WEAPON_ZONE_SIZE,
            FLOOR_WEAPON_ZONE_SIZE
        );
        this.floorWeapons.push({ weapon, x, y, visual, zone });
    }

    // Quita un arma del suelo de la tienda (porque se ha cogido o se ha usado para subir de tier)
    removeFloorWeapon(floorWeapon) {
        floorWeapon.visual.destroy();
        const index = this.floorWeapons.indexOf(floorWeapon);
        if (index !== -1) {
            this.floorWeapons.splice(index, 1);
        }
    }

    // Coge un arma del suelo de la tienda. Funciona igual que en la partida:
    // si ya lleva una igual le sube el tier y, si no, se equipa y suelta la activa si no hay hueco
    pickUpFloorWeapon(floorWeapon) {
        const weapon = floorWeapon.weapon;
        const name = getItemName(weapon.imgKey).toUpperCase();
        const replacedWeapon = this.getWeaponToReplace();

        const equipped = this.player.equipWeapon(weapon);
        if (!equipped) {
            // Si el arma sigue existiendo es que la que lleva ya está al máximo y no se ha gastado
            if (weapon.active) {
                this.sound.play('uiError');
                this.showStatus('ESA ARMA YA ESTÁ AL MÁXIMO');
                return;
            }
            // Se ha gastado para subir de tier la que lleva
            this.removeFloorWeapon(floorWeapon);
            this.sound.play(`itemPickup${Phaser.Math.Between(1, 3)}`, { volume: PICKUP_SOUND_VOLUME });
            this.showStatus(`${name} SUBE DE TIER`);
            return;
        }

        this.setHeldLook(weapon);
        this.removeFloorWeapon(floorWeapon);
        if (replacedWeapon) {
            this.addFloorWeapon(replacedWeapon);
        }
        this.sound.play(`itemPickup${Phaser.Math.Between(1, 3)}`, { volume: PICKUP_SOUND_VOLUME });
        this.showStatus(`AHORA LLEVAS: ${name}`);
    }

    useCoffeeMachine() {
        // La máquina no gasta su uso si ya se agotó antes o si no hay vida que recuperar.
        if (this.coffeeUsed) {
            this.sound.play('uiError');
            this.showStatus('SIN CAFÉ HASTA LA PRÓXIMA VISITA');
            return;
        }

        if (this.player.health >= this.player.maxHealth) {
            this.sound.play('uiError');
            this.showStatus('YA TIENES LA VIDA COMPLETA');
            return;
        }

        const restored = this.player.maxHealth - this.player.health;
        // Cura al jugador persistente, apaga la máquina y actualiza la lectura visible de vida.
        this.player.health = this.player.maxHealth;
        this.coffeeUsed = true;
        this.coffeeVisual.stop().setFrame(COFFEE_EMPTY_FRAME);
        this.sound.play(
            `healing${Phaser.Math.Between(1, 3)}`,
            { volume: HEALING_SOUND_VOLUME }
        );
        this.showStatus(`+${restored} VIDA`);
    }

    showStatus(message) {
        // Se vuelve a lanzar la animación de CSS (aparece y se desvanece) para que el mensaje
        // más reciente siempre se lea entero
        this.statusElement.textContent = message;
        this.statusElement.classList.remove('shop-status--show');
        void this.statusElement.offsetWidth;
        this.statusElement.classList.add('shop-status--show');
    }

}
