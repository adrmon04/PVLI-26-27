import MainGame from "./scenes/MainGame.js";
import MainMenu from "./scenes/MainMenu.js";
import Credits from "./scenes/Credits.js";
import DefeatMenu from "./scenes/DefeatMenu.js";
import PauseMenu from "./scenes/PauseMenu.js";
import PuzzleMenu from "./scenes/PuzzleMenu.js";
import ShopScene from "./scenes/ShopScene.js";
import RewardsMenu from "./scenes/RewardsMenu.js";
import LoadGame from "./scenes/LoadGame.js"
import Victory from "./scenes/Victory.js";

const GAME_WIDTH = 854;
const GAME_HEIGHT = 480;

/**
 * Inicio del juego en Phaser. Creamos el archivo de configuración del juego y creamos
 * La clase Game de Phaser, encargada de crear e iniciar el juego.
 */
let config = {
	type: Phaser.AUTO,
	// Resolución interna (16:9): 480 px de alto = 15 tiles visibles, como en los juegos de referencia
	width: GAME_WIDTH,
	height: GAME_HEIGHT,
	// Div interior del marco CRT: Phaser ajusta el canvas a su tamaño
	parent: 'gameCanvas',
	// Contenedor para los DOMElement de Phaser (HTML encima del canvas, por ejemplo la carta de la tienda).
	// Phaser lo coloca y lo escala igual que el canvas
	dom: {
		createContainer: true
	},
	pixelArt: true,
	scale: {
		mode: Phaser.Scale.FIT
	},
	// Registra la tienda para el atajo de pruebas y su futura conexión al flujo de niveles.
	scene: [ LoadGame, MainMenu, MainGame, Victory, Credits, DefeatMenu, PauseMenu, PuzzleMenu, ShopScene, RewardsMenu],	// Decimos a Phaser cual es nuestra escena, en este caso la escena es un
	//Objeto formado por el método preload y create definidos más abajo en
	//Este mismo archivo
	physics: {
		default: 'arcade',
		arcade: {
			debug: false
		}
	}
};

new Phaser.Game(config);
