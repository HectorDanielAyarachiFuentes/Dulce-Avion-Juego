/**
 * AI SUMMARY: Manages user inputs (mouse, touch, keyboard).
 */
import { GameState } from '../core/GameState.js';
import { normalize } from '../utils/math.js';

export const InputManager = {
	mousePos: { x: 0, y: 0 },
	keysDown: {},

	init: function(width, height, context) {
		this.screenWidth = width;
		this.screenHeight = height;
		this.context = context; // { camera, HUD, airplane, weaponManager, ... }

		document.addEventListener('mousemove', this.handleMouseMove.bind(this), false);
		document.addEventListener('mousedown', this.handleMouseDown.bind(this), false);
		document.addEventListener('contextmenu', (e) => e.preventDefault(), false); // Prevent default context menu
		document.addEventListener('mouseup', this.handleMouseUp.bind(this), false);
		
		document.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
		document.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
		document.addEventListener('touchend', this.handleTouchEnd.bind(this), { passive: false });

		document.addEventListener('keydown', this.handleKeyDown.bind(this), false);
		document.addEventListener('keyup', this.handleKeyUp.bind(this), false);
	},

	updateSize: function(width, height) {
		this.screenWidth = width;
		this.screenHeight = height;
	},

	isHoveringGear: function(tx, ty) {
		if (!this.context || !this.context.HUD || !this.context.HUD.gearMesh || !this.context.camera) return false;
		if (!this._raycaster) this._raycaster = new window.THREE.Raycaster();
		this._raycaster.setFromCamera({ x: tx, y: ty }, this.context.camera);
		const intersects = this._raycaster.intersectObject(this.context.HUD.gearMesh, true);
		return intersects.length > 0;
	},

	handleMouseMove: function(event) {
		if (GameState.gameState !== 'playing') {
			document.body.classList.remove('hovering-gear');
			return;
		}
		const w = window.innerWidth || this.screenWidth;
		const h = window.innerHeight || this.screenHeight;
		let tx = -1 + (event.clientX / w) * 2;
		let ty = 1 - (event.clientY / h) * 2;
		this.mousePos = { x: tx, y: ty };

		if (this.isHoveringGear(tx, ty)) {
			document.body.classList.add('hovering-gear');
		} else {
			document.body.classList.remove('hovering-gear');
		}
	},

	handleMouseDown: function(event) {
		if (GameState.gameState !== 'playing') return;
		if (event.target.tagName === 'BUTTON' || event.target.tagName === 'SELECT' || event.target.tagName === 'INPUT') return;

		const w = window.innerWidth || this.screenWidth;
		const h = window.innerHeight || this.screenHeight;
		const tx = -1 + (event.clientX / w) * 2;
		const ty = 1 - (event.clientY / h) * 2;

		if (this.isHoveringGear(tx, ty)) {
			document.body.classList.remove('hovering-gear');
			this.handleEscapeKey();
			return;
		}

		import('../utils/audio.js').then(({ initAudio, playShootSound }) => {
			initAudio();
			
			const { HUD, airplane, weaponManager } = this.context;
			
			if (event.button === 0) { // Left click
				if (!GameState.isOverheated) {
					GameState.isShootingMG = true;
				}
			} else if (event.button === 2) { // Right click
				const missileIndex = airplane.ammo - 1;
				if (airplane.fireMissile()) {
					playShootSound();
					HUD.updateAmmo(airplane.ammo);
					
					const p = airplane.mesh.position;
					const missileMesh = airplane.missileMeshes[missileIndex];
					const localZ = missileMesh.position.z;
					weaponManager.fireMissile(p.x + 10, p.y - 5, p.z + localZ);
					
					if (HUD.showMiniFlash) HUD.showMiniFlash(0xff8800);
				}
			}
		});
	},

	handleMouseUp: function() {
		GameState.isShootingMG = false;
	},

	handleTouchStart: function(event) {
		if (GameState.gameState !== 'playing') return;
		if (event.touches.length > 0) {
			const touch = event.touches[0];
			let tx = -1 + (touch.clientX / this.screenWidth) * 2;
			let ty = 1 - (touch.clientY / this.screenHeight) * 2;
			this.mousePos = { x: tx, y: ty };
			if (event.target.tagName !== 'BUTTON') {
				GameState.isShootingMG = true;
			}
		}
	},

	handleTouchMove: function(event) {
		if (event.touches.length > 0) {
			const touch = event.touches[0];
			let tx = -1 + (touch.clientX / this.screenWidth) * 2;
			let ty = 1 - (touch.clientY / this.screenHeight) * 2;
			this.mousePos = { x: tx, y: ty };
		}
	},

	handleTouchEnd: function() {
		GameState.isShootingMG = false;
	},

	handleKeyDown: function(event) {
		this.keysDown[event.code] = true;
		if (event.code === 'Space') {
			if (GameState.gameState === 'playing') {
				GameState.isShootingMG = true;
				event.preventDefault(); // Evitar scroll
			}
		}
		// Escape: abre/cierra el menú de pausa o vuelve al menú desde victoria
		if (event.code === 'Escape') {
			this.handleEscapeKey();
		}
		// DEBUG: Tecla K mata al boss instantáneamente
		if (event.code === 'KeyK' && GameState.gameState === 'playing') {
			if (this.context && this.context.weaponManager) {
				document.dispatchEvent(new Event('debugKillBoss'));
			}
		}
	},

	handleEscapeKey: function() {
		const settingsModal = document.getElementById('settings-modal');
		const closeSettingsBtn = document.getElementById('close-settings-btn');
		const restartBtn = document.getElementById('restart-btn');

		if (GameState.gameState === 'playing') {
			GameState.isShootingMG = false;
			GameState.gameState = 'paused';
			document.body.classList.remove('playing');
			if (settingsModal) settingsModal.classList.remove('hidden');
			document.dispatchEvent(new Event('openSettings'));
		} else if (GameState.gameState === 'paused') {
			if (closeSettingsBtn) closeSettingsBtn.click();
		} else if (settingsModal && !settingsModal.classList.contains('hidden')) {
			settingsModal.classList.add('hidden');
		} else if (GameState.gameState === 'gameover' || GameState.gameState === 'victory') {
			if (restartBtn) restartBtn.click();
		}
	},

	handleKeyUp: function(event) {
		this.keysDown[event.code] = false;
		if (event.code === 'Space') {
			GameState.isShootingMG = false;
		}
	}
};
