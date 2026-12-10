// Catálogo que consume la tienda: ID técnico, tipo, texto visible y precio base de mejoras.
const ITEMS = [
    { id: 'MechanicalKeyboard', kind: 'weapon', name: 'Teclado mecánico', description: 'Arma cuerpo a cuerpo equilibrada.' },
    { id: 'CPU', kind: 'weapon', name: 'CPU en llamas', description: 'Arma cuerpo a cuerpo lenta y potente.' },
    { id: 'HDMICable', kind: 'weapon', name: 'Cable HDMI', description: 'Látigo cuerpo a cuerpo de alcance medio.' },
    { id: 'CommandUSB', kind: 'weapon', name: 'USB de comandos', description: 'Dispara comandos rápidos.' },
    { id: 'PortablePrinter', kind: 'weapon', name: 'Impresora portátil', description: 'Dispara ráfagas de hojas.' },
    { id: 'Router', kind: 'weapon', name: 'Router Wi-Fi', description: 'Dispara una onda en cono.' },
    { id: 'Antivirus', kind: 'upgrade', name: 'Antivirus', description: 'Aumenta la vida máxima y la recupera.', price: 20 },
    { id: 'Overclock', kind: 'upgrade', name: 'Overclock', description: 'Aumenta el daño base.', price: 22 },
    { id: 'Turbo', kind: 'upgrade', name: 'Turbo', description: 'Aumenta la velocidad de ataque.', price: 20 },
    { id: 'CrackedLicense', kind: 'upgrade', name: 'Licencia crackeada', description: 'Reduce el precio de los objetos.', price: 25 },
    { id: 'Luck', kind: 'upgrade', name: 'Suerte', description: '80% de probabilidad de obtener 2 monedas por enemigo derrotado.', price: 20 }
];

// Devuelve el nombre visible de un arma o mejora a partir de su ID (o el propio ID si no está)
export function getItemName(id) {
    for (const item of ITEMS) {
        if (item.id === id) {
            return item.name;
        }
    }
    return id;
}

// Precio de compra o mejora de arma según su tier.
const WEAPON_TIER_PRICES = { 1: 15, 2: 25, 3: 35 };

// Barajado Fisher-Yates para elegir ofertas sin sesgar las posiciones del catálogo.
const shuffle = (items, random) => {
    const shuffled = [...items];
    for (let index = shuffled.length - 1; index > 0; index--) {
        const swapIndex = Math.floor(random() * (index + 1));
        [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }
    return shuffled;
};

// Busca las copias activas de un arma, tanto equipadas como disponibles en el suelo.
const findWeapons = (weapons, id) =>
    weapons.filter(weapon => weapon && weapon.active !== false && weapon.imgKey === id);

/**
 * Genera tres ofertas únicas para una tienda concreta.
 * Las armas equipadas se ofrecen como la mejora al tier siguiente; las que están
 * en el suelo se ofrecen al tier que ya tienen para poder recuperarlas.
 * @param player Jugador cuyo inventario y mejoras determinan las ofertas.
 * @param worldWeapons Armas libres que ya existen en el nivel.
 * @param random Fuente aleatoria sustituible para pruebas reproducibles.
 */
export function createShopOffers(player, worldWeapons = [], random = Math.random) {
    const equipped = player.weapons.filter(Boolean);
    // Prepara las ofertas válidas según el progreso del jugador y el estado de las armas del nivel.
    const availableItems = ITEMS.flatMap(item => {
        // Suerte es una mejora de una sola compra y desaparece del catálogo tras adquirirla.
        if (item.id === 'Luck' && player.lucky) return [];
        if (item.kind !== 'weapon') {
            return [{ ...item, tier: null }];
        }

        const equippedCopies = findWeapons(equipped, item.id);
        const floorCopies = findWeapons(worldWeapons, item.id).filter(weapon => !weapon.taken);

        // Si ya lleva el arma, ofrece el tier siguiente; no hay mejoras por encima del tier 3.
        if (equippedCopies.length > 0) {
            const currentTier = Math.max(...equippedCopies.map(weapon => weapon.tier));
            if (currentTier >= 3) return [];
            const tier = currentTier + 1;
            return [{ ...item, tier, price: WEAPON_TIER_PRICES[tier] }];
        }

        // Si el arma está en el suelo, permite comprarla por su tier actual.
        if (floorCopies.length > 0) {
            const currentTier = Math.max(...floorCopies.map(weapon => weapon.tier));
            return [{ ...item, tier: currentTier, price: WEAPON_TIER_PRICES[currentTier] }];
        }

        // Si no existe aún en la partida, se ofrece como arma nueva de tier 1.
        return [{ ...item, tier: 1, price: WEAPON_TIER_PRICES[1] }];
    });

    // La tienda muestra como máximo tres ofertas distintas en cada visita.
    return shuffle(availableItems, random).slice(0, 3);
}
