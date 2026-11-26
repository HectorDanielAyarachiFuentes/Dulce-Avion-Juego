/**
 * AI SUMMARY: Configures lighting for the 3D scene (Ambient, Hemisphere, Directional, and Rim).
 */
export let hemisphereLight, shadowLight, ambientLight, rimLight;

export function createLights(scene) {
	ambientLight = new THREE.AmbientLight(0xfaebd7, 1.4);

	hemisphereLight = new THREE.HemisphereLight(0x9ed8ff, 0x4b3b2c, 2.2);

	shadowLight = new THREE.DirectionalLight(0xffeedd, 4.2);
	shadowLight.position.set(150, 350, 350);
	shadowLight.castShadow = true;

	shadowLight.shadow.camera.left = -400;
	shadowLight.shadow.camera.right = 400;
	shadowLight.shadow.camera.top = 400;
	shadowLight.shadow.camera.bottom = -400;
	shadowLight.shadow.camera.near = 1;
	shadowLight.shadow.camera.far = 1000;
	shadowLight.shadow.bias = -0.0005;
	shadowLight.shadow.normalBias = 0.04;

	shadowLight.shadow.mapSize.width = 2048;
	shadowLight.shadow.mapSize.height = 2048;

	// Luz de contra/borde para separar los modelos low-poly del fondo
	rimLight = new THREE.DirectionalLight(0xaad4ff, 1.3);
	rimLight.position.set(-140, 220, -280);

	scene.add(ambientLight);
	scene.add(hemisphereLight);
	scene.add(shadowLight);
	scene.add(rimLight);
}
