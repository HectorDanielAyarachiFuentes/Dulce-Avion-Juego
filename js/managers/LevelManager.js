/**
 * AI SUMMARY: Manages level progression, environment colors, and the victory sequence.
 */
import { GameState } from '../core/GameState.js';
import { HUD } from '../ui/hud.js';
import { playSalsaSong, stopSalsaSong, playRadioTuningSound, stopEpicSong, stopPropellerSound, stopRainSound } from '../utils/audio.js';

export const LevelManager = {
	context: null,
	radioTimeoutId: null,
	bossTimeoutId: null,

	init: function(context) {
		// context contains references to scene, camera, airplane, mothership, victoryScene, etc.
		this.context = context;
	},

	checkLevelUp: function() {
		let newLevel = 1;
		if (GameState.score >= 13000) newLevel = 5;
		else if (GameState.score >= 8000) newLevel = 4;
		else if (GameState.score >= 4000) newLevel = 3;
		else if (GameState.score >= 1500) newLevel = 2;
		
		if (newLevel > GameState.currentLevel) {
			GameState.currentLevel = newLevel;
			this.showLevelUpMessage();
			this.updateEnvironmentColor();
			
			if (GameState.currentLevel === 5) {
				this.startLevel5Sequence();
			}
		}
	},

	showLevelUpMessage: function() {
		const msgBox = document.getElementById('level-up-message');
		const levelText = document.getElementById('level-text');
		const levelSubtext = document.getElementById('level-subtext');
		
		levelText.innerText = "NIVEL " + GameState.currentLevel;
		if (GameState.currentLevel === 2) levelSubtext.innerText = "ATARDECER ROJO";
		if (GameState.currentLevel === 3) levelSubtext.innerText = "NOCHE OSCURA";
		if (GameState.currentLevel === 4) levelSubtext.innerText = "TORMENTA FINAL";
		if (GameState.currentLevel === 5) levelSubtext.innerText = "LA NODRIZA ALIENÍGENA";
		
		msgBox.classList.remove('hidden');
		setTimeout(() => {
			msgBox.classList.add('hidden');
		}, 3000);
	},

	updateEnvironmentColor: function() {
		const aviator = document.querySelector('.aviator');
		const { scene, ambientLight, hemisphereLight, shadowLight, rimLight, sky, rain } = this.context;
		
		if (GameState.currentLevel === 1) { // Día Claro
			aviator.style.background = 'linear-gradient(#3279a8, #7bc5ed)';
			scene.fog.color.setHex(0x7bc5ed);
			ambientLight.color.setHex(0xfff4e6);
			ambientLight.intensity = 1.2;
			hemisphereLight.color.setHex(0x9ed8ff);
			hemisphereLight.intensity = 2.0;
			if (shadowLight) { shadowLight.color.setHex(0xffeedd); shadowLight.intensity = 4.2; }
			if (rimLight) { rimLight.color.setHex(0xaad4ff); rimLight.intensity = 1.3; }
			if (sky && sky.stars) sky.stars.visible = false;
			if (HUD.updateMiniPlaneBgColor) HUD.updateMiniPlaneBgColor(0x3279a8);
		} 
		else if (GameState.currentLevel === 2) { // Atardecer
			aviator.style.background = 'linear-gradient(#c93b2b, #f2a878)';
			scene.fog.color.setHex(0xf2a878);
			ambientLight.color.setHex(0xdc8874);
			ambientLight.intensity = 1.0;
			hemisphereLight.color.setHex(0xff9966);
			hemisphereLight.intensity = 1.5;
			if (shadowLight) { shadowLight.color.setHex(0xffaa66); shadowLight.intensity = 4.5; }
			if (rimLight) { rimLight.color.setHex(0xff7744); rimLight.intensity = 1.6; }
			if (sky && sky.stars) sky.stars.visible = false;
		} 
		else if (GameState.currentLevel === 3) { // Noche Oscura
			aviator.style.background = 'linear-gradient(#05182e, #143759)'; // Azul más profundo y notorio
			scene.fog.color.setHex(0x143759);
			ambientLight.color.setHex(0x556699);
			ambientLight.intensity = 0.65;
			hemisphereLight.color.setHex(0x335588);
			hemisphereLight.intensity = 0.85;
			if (shadowLight) { shadowLight.color.setHex(0x99bbff); shadowLight.intensity = 2.5; }
			if (rimLight) { rimLight.color.setHex(0x6699ff); rimLight.intensity = 1.5; }
			if (sky && sky.stars) sky.stars.visible = true;
			if (HUD.updateMiniPlaneBgColor) HUD.updateMiniPlaneBgColor(0x05182e);
		} 
		else if (GameState.currentLevel === 4) { // Tormenta
			aviator.style.background = 'linear-gradient(#0d1117, #2c3540)';
			scene.fog.color.setHex(0x222a33);
			ambientLight.color.setHex(0x445566);
			ambientLight.intensity = 0.55;
			hemisphereLight.color.setHex(0x445566);
			hemisphereLight.intensity = 0.7;
			if (shadowLight) { shadowLight.color.setHex(0xbbccdd); shadowLight.intensity = 2.2; }
			if (rimLight) { rimLight.color.setHex(0x88aacc); rimLight.intensity = 1.2; }
			if (sky && sky.stars) sky.stars.visible = false;
		}
		else if (GameState.currentLevel === 5) { // Boss Noche Sangrienta
			aviator.style.background = 'linear-gradient(#330000, #110000)';
			scene.fog.color.setHex(0x330000);
			ambientLight.color.setHex(0xff3333);
			ambientLight.intensity = 0.85;
			hemisphereLight.color.setHex(0x991111);
			hemisphereLight.intensity = 0.75;
			if (shadowLight) { shadowLight.color.setHex(0xff6655); shadowLight.intensity = 3.2; }
			if (rimLight) { rimLight.color.setHex(0xff2222); rimLight.intensity = 1.8; }
			if (sky && sky.stars) sky.stars.visible = true;
			if (HUD.updateMiniPlaneBgColor) HUD.updateMiniPlaneBgColor(0x110000);
		}

		if (sky && sky.sun && sky.moon) {
			// Sol y Luna ahora orbitan para entrar y salir de escena, no se ocultan de golpe.
		}
		
		import('../utils/audio.js').then(({ startRainSound, stopRainSound }) => {
			if (GameState.currentLevel === 4) {
				if (rain) rain.mesh.visible = true;
				startRainSound();
			} else {
				if (rain) rain.mesh.visible = false;
				stopRainSound();
			}
		});
	},

	clearLevel5Timeouts: function() {
		if (this.radioTimeoutId) clearTimeout(this.radioTimeoutId);
		if (this.bossTimeoutId) clearTimeout(this.bossTimeoutId);
		this.radioTimeoutId = null;
		this.bossTimeoutId = null;
	},

	startLevel5Sequence: function(skipAscent = false) {
		this.clearLevel5Timeouts();
		GameState.targetWorldY = -8000; // El mundo se hunde para simular vuelo a gran altitud
		
		const { airplane, mothership } = this.context;
		
		if (skipAscent) {
			airplane.isSearchingRadio = false;
			airplane.showMotivationAura = true;
			playSalsaSong();
			if (mothership) mothership.startBossFight(true);
			HUD.showBossUI();
			return;
		}
		
		airplane.isSearchingRadio = true;
		playRadioTuningSound();
		
		this.radioTimeoutId = setTimeout(() => {
			if (GameState.gameState !== 'welcome' && GameState.currentLevel === 5) {
				airplane.isSearchingRadio = false;
				airplane.showMotivationAura = true;
				playSalsaSong();
				
				this.bossTimeoutId = setTimeout(() => {
					if (GameState.gameState !== 'welcome' && GameState.currentLevel === 5) {
						if (mothership) mothership.startBossFight();
						HUD.showBossUI();
					}
				}, 20000);
			}
		}, 2000);
	},

	triggerVictory: function() {
		GameState.gameState = 'victory'; // Halt main game loop immediately!
		
		try {
			stopEpicSong();
			stopPropellerSound();
			stopRainSound();
			playSalsaSong();
		} catch(e) {
			console.warn('Audio error during victory:', e);
		}
		
		const { victoryScene, airplane, mothership, enemyManager, weaponManager, camera, scene, bgBattle } = this.context;
		
		if (victoryScene) {
			document.body.classList.remove('playing');
			
			GameState.gameSpeed = 0;
			GameState.targetGameSpeed = 0;
			
			if (airplane) airplane.mesh.visible = false;
			if (mothership) mothership.mesh.visible = false;
			if (bgBattle) bgBattle.mesh.visible = false;
			HUD.hide();
			
			if (enemyManager) enemyManager.reset();
			if (weaponManager) weaponManager.projectiles = [];
			
			GameState.currentLevel = 1;
			GameState.targetWorldY = -3000;
			GameState.currentWorldY = -3000;
			this.updateEnvironmentColor();
			
			camera.fov = 55;
			camera.updateProjectionMatrix();
			victoryScene.activate(camera);
		}
		
		document.getElementById('credits-screen').classList.remove('hidden');
		GameState.gameState = 'gameover'; // Final state
	},
	
	resetGame: function(startLevel = 1) {
		const { airplane, sea, enemyManager, weaponManager, rain, mothership, victoryScene, camera, lakes, forest, eagle, grass, rocks, sky, bgBattle, mountains } = this.context;
		
		stopSalsaSong(); // Detener la salsa cuando se reinicia el juego o se vuelve al menú
		GameState.reset(startLevel);
		airplane.reset();
		sea.reset();
		if (enemyManager) enemyManager.reset();
		if (weaponManager) weaponManager.projectiles = [];
		if (mothership) mothership.reset();
		
		this.clearLevel5Timeouts();
		this.updateEnvironmentColor();
		
		HUD.updateScore(GameState.score);
		HUD.updateEnergy(GameState.energy);
		HUD.updateAmmo(airplane.ammo);
		HUD.updateHeat(0, false);
		HUD.hideBossUI();
		
		document.getElementById('level-up-message').classList.add('hidden');
		
		// Restaurar visibilidad por si venimos de la pantalla de créditos
		if (victoryScene) victoryScene.deactivate();
		camera.fov = 60;
		camera.updateProjectionMatrix();
		camera.position.set(0, 100, 280);
		camera.lookAt(0, 100, 0);
		airplane.mesh.visible = true;
		sea.mesh.visible = true;
		if (mountains) mountains.mesh.visible = true;
		if (sky) sky.mesh.visible = true;
		if (lakes) lakes.mesh.visible = true;
		if (forest) forest.mesh.visible = true;
		if (eagle) eagle.mesh.visible = true;
		if (grass) grass.mesh.visible = true;
		if (rocks) rocks.mesh.visible = true;
		if (rain) rain.mesh.visible = true;
		if (mothership) mothership.mesh.visible = true;
		if (bgBattle) bgBattle.mesh.visible = true;
		if (GameState.gameState === 'playing') {
			HUD.show();
		} else {
			HUD.hide();
		}
		
		// Restaurar cámara
		camera.position.set(0, 100, 280);
		camera.lookAt(0, 100, 0);
		
		// Si se inicia directamente en el nivel 5, activar la secuencia del jefe
		if (startLevel === 5) {
			this.startLevel5Sequence();
		}
	}
};
