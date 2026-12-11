import Enemy from '../../Enemy.js';

const MAX_HEALTH = 3500,
    DAMAGE = 15,              // Daño al tocarlo
    SPEED = 55,
    ATTACK_SPEED = 1,
    SPRITESHEET_KEY = 'boss_right',
    FRAME = 0;

// Tiempo entre un ataque y el siguiente (ms)
const ATTACK_COOLDOWN = 2200;

// Probabilidad (en %) de cada ataque: la embestida y las manos son los ataques principales
// y lo que queda es para las ondas del latido.
// Ningún ataque depende de la distancia al jugador
const CHARGE_CHANCE = 40;
const ARMS_CHANCE = 40;
// Si el jugador está muy cerca, la embestida sigue de largo hasta recorrer al menos esta distancia
const CHARGE_MIN_RUN = 200;
// A esta distancia (pantalla) deja de acercarse y espera en reposo
const STOP_RANGE = 100;

// Daño de cada ataque
const SLAM_DAMAGE = 25;
const CHARGE_DAMAGE = 30;
const RING_DAMAGE = 20;

// Embestida: velocidad y distancia entre las baldosas del rastro (en píxeles del dibujo)
const CHARGE_SPEED = 420;
const TRAIL_STEP = 80;

// Brazos del suelo: radio en el que golpean al jugador (píxeles del dibujo) y fotogramas en los que hacen daño
const ARMS_HIT_RADIUS = 84;
const ARMS_HIT_FRAMES = [5, 6];

// Anillo del latido: radio de cada fotograma (píxeles del dibujo), aplastamiento del suelo
// y grosor de la franja que hace daño
const RING_RADIUS = [40, 80, 120, 160, 200, 240, 280, 320, 360, 400];
const RING_Y_SCALE = 0.42;
const RING_HIT_WIDTH = 26;
// El anillo se dibuja este número de veces más grande que el jefe, para que llegue lejos
const RING_SIZE = 1.4;
// El corazón está 51 px (del dibujo) por detrás del pivote
const HEART_BACK = 51;

// Animaciones del jefe: primer fotograma en la hoja boss_right.png y duración de cada fotograma (ms)
const ANIMS = {
    idle: { start: 0, durations: [130, 130, 130, 130, 130, 130, 130, 130], loop: true },
    walk: { start: 8, durations: [90, 90, 90, 90, 90, 90, 90, 90, 90, 90, 90, 90], loop: true },
    attack: { start: 20, durations: [120, 120, 160, 80, 80, 90, 100, 90, 70, 140, 100, 100], loop: false },
    hurt: { start: 32, durations: [70, 70, 80, 90], loop: false },
    death: { start: 36, durations: [110, 110, 110, 110, 110, 110, 110, 110, 110, 110, 110, 110, 110, 110, 110, 110, 110, 500], loop: false },
    charge_start: { start: 54, durations: [120, 110, 90, 110, 140], loop: false },
    charge_run: { start: 59, durations: [70, 70, 70, 70, 70, 70, 70, 70], loop: true },
    charge_end: { start: 67, durations: [100, 100, 110, 120], loop: false },
    heartbeat: { start: 71, durations: [100, 90, 120, 90, 90, 90, 90, 120, 90, 90, 90, 100], loop: false },
};

// Efectos aparte: brazos del suelo, anillo de fuego (detrás y delante) y rastro de la embestida
const FX_ANIMS = {
    boss_arms: { key: 'boss_arms', start: 0, durations: [80, 80, 90, 100, 90, 70, 140, 100, 100, 80], loop: false },
    boss_ring_back: { key: 'boss_ring_back', start: 0, durations: [80, 80, 80, 80, 80, 80, 80, 80, 80, 80], loop: false },
    boss_ring_front: { key: 'boss_ring_front', start: 0, durations: [80, 80, 80, 80, 80, 80, 80, 80, 80, 80], loop: false },
    boss_trail_loop: { key: 'boss_trail', start: 0, durations: [90, 90, 90, 90], loop: true },
    boss_trail_fade: { key: 'boss_trail', start: 4, durations: [100, 100, 110, 120], loop: false },
};

/**
 * Jefe final «The Daemon Process»: esqueleto de carnero con fuego verde.
 * Persigue al jugador y cada cierto tiempo elige un ataque al azar:
 * - Embestida (charge, 40%): corre en línea recta hacia donde estaba el jugador y frena ahí
 *   (si estaba muy cerca, sigue de largo un poco más).
 * - Golpe (attack, 40%): se encabrita, golpea el suelo y salen brazos bajo el jugador.
 * - Latido (heartbeat, 20%): dos anillos de fuego que se expanden desde el corazón.
 * La hoja solo mira a la derecha: para mirar a la izquierda se voltea (es un espejo exacto).
 * @extends Enemy
 */
export default class Boss extends Enemy {

    // Carga las hojas del jefe y de sus efectos. Llamar desde el preload() de la escena de carga
    static preload(scene) {
        const path = 'assets/images/entities/enemies/boss/';
        scene.load.spritesheet('boss_right', path + 'boss_right.png', { frameWidth: 546, frameHeight: 427 });
        scene.load.spritesheet('boss_arms', path + 'boss_arms.png', { frameWidth: 152, frameHeight: 260 });
        scene.load.spritesheet('boss_ring_back', path + 'boss_ring_back.png', { frameWidth: 824, frameHeight: 382 });
        scene.load.spritesheet('boss_ring_front', path + 'boss_ring_front.png', { frameWidth: 824, frameHeight: 382 });
        scene.load.spritesheet('boss_trail', path + 'boss_trail.png', { frameWidth: 80, frameHeight: 40 });
    }

    // Crea las animaciones del jefe y de sus efectos (solo la primera vez: son globales).
    // Cada fotograma lleva su duración: con frameRate 1000 la duración base de cada fotograma es 1 ms
    static createAnimations(scene) {
        for (const name in ANIMS) {
            Boss.createAnimation(scene, 'boss_' + name, SPRITESHEET_KEY, ANIMS[name]);
        }
        for (const name in FX_ANIMS) {
            Boss.createAnimation(scene, name, FX_ANIMS[name].key, FX_ANIMS[name]);
        }
    }

    static createAnimation(scene, key, texture, data) {
        if (scene.anims.exists(key)) {
            return;
        }
        const frames = [];
        for (let i = 0; i < data.durations.length; i++) {
            frames.push({ key: texture, frame: data.start + i, duration: data.durations[i] });
        }
        scene.anims.create({
            key: key,
            frames: frames,
            frameRate: 1000,
            repeat: data.loop ? -1 : 0
        });
    }

    /**
     * @param {Phaser.Scene} scene - Escena en la que aparece
     * @param {number} x - Coordenada x (pies)
     * @param {number} y - Coordenada y (pies)
     * @param {Player} player - Referencia al jugador
     */
    constructor(scene, x, y, player) {
        super(MAX_HEALTH, DAMAGE, scene, x, y, SPEED, ATTACK_SPEED, SPRITESHEET_KEY, FRAME, player);

        // Los pies del jefe son mucho más anchos que los de un enemigo normal (medidas del dibujo)
        this.body.setSize(200, 40);
        this.body.setOffset(273 - 100, 364 - 40);

        // 'walk' (persigue), 'slam', 'heartbeat', 'chargeStart', 'charging', 'chargeEnd'
        this.state = 'walk';
        this.nextSpecialTime = scene.time.now + ATTACK_COOLDOWN;
        this.trail = [];

        // Los efectos de cada ataque van en los fotogramas concretos de su animación
        this.on('animationupdate', this.onAnimationFrame, this);
        this.on('animationcomplete', this.onAnimationDone, this);

        // Si muere a mitad de una embestida, el rastro se borra
        this.once('destroy', () => {
            for (const tile of this.trail) {
                tile.destroy();
            }
        });

        this.play('boss_idle');
    }

    // Mientras ataca no se interrumpe con la animación de daño (solo el destello rojo)
    getStateAnimation(state) {
        if (state === 'hurt' && this.state !== 'walk') {
            return 'boss_none';
        }
        return 'boss_' + state;
    }

    // 1 si mira a la derecha, -1 si mira a la izquierda
    get facing() {
        return this.flipX ? -1 : 1;
    }

    // Mira hacia un punto
    faceTo(x) {
        this.setFlipX(x < this.x);
    }

    // Pies del jugador (donde golpean los brazos y por donde pasa el anillo)
    playerFeet() {
        return { x: this.player.body.center.x, y: this.player.body.bottom };
    }

    // Actualiza el jefe en cada frame
    preUpdate(t, dt) {
        super.preUpdate(t, dt);

        if (this.isDead || !this.player || !this.player.active) {
            return;
        }

        if (this.state === 'walk') {
            this.updateWalk(t);
        }
        else if (this.state === 'charging') {
            this.updateCharge(t);
        }
    }

    // Persigue al jugador y, cuando toca, elige un ataque
    updateWalk(now) {
        const feet = this.playerFeet();
        const distance = Phaser.Math.Distance.Between(this.x, this.y, feet.x, feet.y);
        this.faceTo(feet.x);

        if (now >= this.nextSpecialTime) {
            // Tiramos un número del 0 al 99 y elegimos el ataque según su probabilidad
            const roll = Phaser.Math.Between(0, 99);

            if (roll < CHARGE_CHANCE) {
                this.startCharge();
            }
            else if (roll < CHARGE_CHANCE + ARMS_CHANCE) {
                this.startSlam();
            }
            else {
                this.startHeartbeat();
            }
            return;
        }

        // La animación de daño se deja terminar antes de volver a andar
        const isHurt = this.anims.isPlaying && this.anims.currentAnim.key === 'boss_hurt';

        if (distance > STOP_RANGE && !this.movementBlocked) {
            const dir = new Phaser.Math.Vector2(feet.x - this.x, feet.y - this.y).normalize();
            this.body.setVelocity(dir.x * this.speed * this.speedModifier, dir.y * this.speed * this.speedModifier);
            if (!isHurt) this.play('boss_walk', true);
        }
        else {
            this.body.setVelocity(0, 0);
            if (!isHurt) this.play('boss_idle', true);
        }
    }

    // ------------------------------------ATAQUES-----------------------------------------

    // Golpe: se encabrita y golpea el suelo (en el fotograma 3 salen los brazos bajo el jugador)
    startSlam() {
        this.state = 'slam';
        this.body.setVelocity(0, 0);
        this.play('boss_attack');
    }

    // Latido: en los fotogramas 2 y 7 sale un anillo de fuego desde el corazón
    startHeartbeat() {
        this.state = 'heartbeat';
        this.body.setVelocity(0, 0);
        this.play('boss_heartbeat');
    }

    // Embestida: se prepara y, al acabar charge_start, sale hacia donde estaba el jugador
    startCharge() {
        this.state = 'chargeStart';
        this.body.setVelocity(0, 0);
        this.play('boss_charge_start');
    }

    // Efectos que van en un fotograma concreto de cada animación
    onAnimationFrame(animation, frame) {
        // frame.index empieza en 1
        const index = frame.index - 1;

        if (animation.key === 'boss_attack' && index === 3) {
            this.spawnArms();
        }
        else if (animation.key === 'boss_heartbeat' && (index === 2 || index === 7)) {
            this.spawnRing();
        }
    }

    // Lo que pasa al terminar cada animación de ataque
    onAnimationDone(animation) {
        if (this.isDead) {
            return;
        }

        if (animation.key === 'boss_charge_start') {
            this.beginRun();
        }
        else if (animation.key === 'boss_attack' || animation.key === 'boss_heartbeat' || animation.key === 'boss_charge_end') {
            this.state = 'walk';
            this.nextSpecialTime = this.scene.time.now + ATTACK_COOLDOWN;
        }
    }

    // Brazos del suelo en los pies del jugador. Hacen daño una vez si el jugador sigue ahí al golpear
    spawnArms() {
        const feet = this.playerFeet();
        const arms = this.scene.add.sprite(feet.x, feet.y, 'boss_arms', 0);
        arms.setOrigin(76 / 152, 238 / 260);
        arms.setScale(this.scaleX, this.scaleY);
        arms.setFlipX(this.flipX);
        arms.setDepth(3);
        arms.hit = false;

        arms.on('animationupdate', (animation, frame) => {
            const index = frame.index - 1;
            if (arms.hit || !ARMS_HIT_FRAMES.includes(index) || !this.player.active) {
                return;
            }
            const now = this.playerFeet();
            if (Phaser.Math.Distance.Between(arms.x, arms.y, now.x, now.y) < ARMS_HIT_RADIUS * this.scaleX) {
                arms.hit = true;
                this.player.takeDamage(SLAM_DAMAGE);
            }
        });
        arms.once('animationcomplete', () => arms.destroy());
        arms.play('boss_arms');
    }

    // Anillo de fuego: la mitad de atrás va por debajo del jugador y la de delante por encima.
    // En cada fotograma se mira si el borde del anillo pasa por los pies del jugador
    spawnRing() {
        const x = this.x - HEART_BACK * this.scaleX * this.facing;
        const y = this.y;

        const back = this.scene.add.sprite(x, y, 'boss_ring_back', 0);
        const front = this.scene.add.sprite(x, y, 'boss_ring_front', 0);
        for (const ring of [back, front]) {
            ring.setOrigin(412 / 824, 198 / 382);
            ring.setScale(this.scaleX * RING_SIZE, this.scaleY * RING_SIZE);
        }
        back.setDepth(2.6);
        front.setDepth(5);

        let hit = false;
        back.on('animationupdate', (animation, frame) => {
            if (hit || !this.player.active) {
                return;
            }
            const feet = this.playerFeet();
            const dx = feet.x - x;
            const dy = (feet.y - y) / RING_Y_SCALE;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const ringScale = this.scaleX * RING_SIZE;
            const radius = RING_RADIUS[frame.index - 1] * ringScale;

            if (Math.abs(distance - radius) < RING_HIT_WIDTH * ringScale) {
                hit = true;
                this.player.takeDamage(RING_DAMAGE);
            }
        });
        back.once('animationcomplete', () => back.destroy());
        front.once('animationcomplete', () => front.destroy());
        back.play('boss_ring_back');
        front.play('boss_ring_front');
    }

    // Sale corriendo en línea recta hacia donde estaba el jugador (no le persigue)
    beginRun() {
        const feet = this.playerFeet();
        this.faceTo(feet.x);

        let distance = Phaser.Math.Distance.Between(this.x, this.y, feet.x, feet.y);
        const dir = new Phaser.Math.Vector2(feet.x - this.x, feet.y - this.y);
        if (dir.length() === 0) {
            // Si el jugador está justo encima, embiste hacia donde mira
            dir.set(this.flipX ? -1 : 1, 0);
        }
        dir.normalize();

        // Si el jugador está muy cerca, la embestida sigue de largo hasta recorrer CHARGE_MIN_RUN
        if (distance < CHARGE_MIN_RUN) {
            distance = CHARGE_MIN_RUN;
        }
        this.chargeTarget = { x: this.x + dir.x * distance, y: this.y + dir.y * distance };

        this.body.setVelocity(dir.x * CHARGE_SPEED, dir.y * CHARGE_SPEED);

        // Si choca con un muro antes de llegar, se para cuando se acabe este tiempo
        this.chargeEndTime = this.scene.time.now + distance / CHARGE_SPEED * 1000 + 300;
        this.chargeHit = false;
        this.lastTrail = { x: this.x, y: this.y };
        this.state = 'charging';
        this.play('boss_charge_run');
    }

    // Mientras corre: deja el rastro, golpea al jugador si lo atropella y frena al llegar
    updateCharge(now) {
        const step = TRAIL_STEP * this.scaleX;
        if (Phaser.Math.Distance.Between(this.lastTrail.x, this.lastTrail.y, this.x, this.y) >= step) {
            const tile = this.scene.add.sprite(this.x, this.y, 'boss_trail', 0);
            tile.setScale(this.scaleX, this.scaleY);
            tile.setDepth(1.5);
            tile.play('boss_trail_loop');
            this.trail.push(tile);
            this.lastTrail = { x: this.x, y: this.y };
        }

        if (!this.chargeHit) {
            const mine = this.hurtbox.getBounds();
            const theirs = this.player.hurtbox.getBounds();
            if (Phaser.Geom.Intersects.RectangleToRectangle(mine, theirs)) {
                this.chargeHit = true;
                this.player.takeDamage(CHARGE_DAMAGE);
            }
        }

        const left = Phaser.Math.Distance.Between(this.x, this.y, this.chargeTarget.x, this.chargeTarget.y);
        if (left < 16 || now >= this.chargeEndTime) {
            this.stopCharge();
        }
    }

    // Frena donde ha llegado y el rastro se desvanece poco a poco
    stopCharge() {
        this.body.setVelocity(0, 0);
        this.state = 'chargeEnd';
        this.play('boss_charge_end');

        const tiles = this.trail;
        this.trail = [];
        for (let i = 0; i < tiles.length; i++) {
            const tile = tiles[i];
            this.scene.time.delayedCall(400 + i * 60, () => {
                if (!tile.active) return;
                tile.play('boss_trail_fade');
                tile.once('animationcomplete', () => tile.destroy());
            });
        }
    }
}
