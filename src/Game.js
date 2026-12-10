import MainGame from "./Scenes/MainGame.js";
import MainMenu from "./Scenes/MainMenu.js";
import Credits from "./Scenes/Credits.js";
import DefeatMenu from "./Scenes/DefeatMenu.js";
import PauseMenu from "./Scenes/PauseMenu.js";
import PuzzleMenu from "./Scenes/PuzzleMenu.js";
import ShopScene from "./Scenes/ShopScene.js";
import RewardsMenu from "./Scenes/RewardsMenu.js";
import LoadGame from "./Scenes/LoadGame.js"
import Victory from "./Scenes/Victory.js";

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
			debug: true
		}
	}
};

new Phaser.Game(config);
