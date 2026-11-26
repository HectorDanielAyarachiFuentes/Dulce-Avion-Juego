/**
 * AI SUMMARY: Generates craggy low-poly mountain ridges with snow-capped peaks using InstancedMesh.
 */

function createMountainGeometry(seed) {
	// Cono multi-segmentado deformado de forma determinista para lograr crestas y laderas reales
	const geom = new THREE.ConeGeometry(1, 1, 9, 4);
	geom.translate(0, 0.5, 0);

	const pos = geom.attributes.position;
	const vertexOffsets = {};

	for (let i = 0; i < pos.count; i++) {
		const x = pos.getX(i);
		const y = pos.getY(i);
		const z = pos.getZ(i);
		const key = Math.round(x * 1000) + '_' + Math.round(y * 1000) + '_' + Math.round(z * 1000);

		if (!vertexOffsets[key]) {
			if (y > 0.98) {
				// Cima ligeramente desplazada para que no sea simétrica
				vertexOffsets[key] = {
					x: x + Math.sin(seed * 3.1) * 0.08,
					y: y,
					z: z + Math.cos(seed * 2.7) * 0.08
				};
			} else {
				const ang = Math.atan2(z, x);
				const ridge = 1 + 0.25 * Math.sin(ang * 3 + seed) + 0.15 * Math.cos(ang * 5 - seed * 1.3);
				const heightNoise = y > 0.05 ? (Math.sin(ang * 4 + y * 6 + seed) * 0.06) : 0;
				vertexOffsets[key] = {
					x: x * ridge,
					y: Math.max(0, y + heightNoise),
					z: z * ridge
				};
			}
		}

		pos.setXYZ(i, vertexOffsets[key].x, vertexOffsets[key].y, vertexOffsets[key].z);
	}

	const nonIndexed = geom.toNonIndexed();
	nonIndexed.computeVertexNormals();

	// Colores por vértice: base oscura -> roca media -> cumbre nevada
	const nPos = nonIndexed.attributes.position;
	const colors = new Float32Array(nPos.count * 3);
	const baseCol = new THREE.Color(0x555566);
	const rockCol = new THREE.Color(0x9a9aa8);
	const snowCol = new THREE.Color(0xf8fafc);
	const tmp = new THREE.Color();

	for (let i = 0; i < nPos.count; i++) {
		const y = nPos.getY(i);
		const x = nPos.getX(i);
		const z = nPos.getZ(i);
		const snowLine = 0.66 + 0.07 * Math.sin(Math.atan2(z, x) * 3 + seed);

		if (y >= snowLine) {
			tmp.copy(snowCol);
		} else if (y >= 0.3) {
			const t = (y - 0.3) / (snowLine - 0.3);
			tmp.copy(rockCol).lerp(snowCol, t * 0.15);
		} else {
			const t = y / 0.3;
			tmp.copy(baseCol).lerp(rockCol, t);
		}

		colors[i * 3] = tmp.r;
		colors[i * 3 + 1] = tmp.g;
		colors[i * 3 + 2] = tmp.b;
	}
	nonIndexed.setAttribute('color', new THREE.BufferAttribute(colors, 3));

	return nonIndexed;
}

export const Mountains = function() {
	this.mesh = new THREE.Object3D();
	const self = this;
	const h = 2992;

	// Tres variantes de geometría de montaña para variedad visual con InstancedMesh
	const geometries = [
		createMountainGeometry(1.2),
		createMountainGeometry(3.7),
		createMountainGeometry(6.4)
	];

	const palettes = [
		0x9c6b5e, // Roca cálida / arcilla
		0x7c748c, // Pizarra violeta
		0x8899aa  // Granito azulado
	];

	palettes.forEach((tintHex, index) => {
		const geom = geometries[index % geometries.length];
		const mat = new THREE.MeshPhongMaterial({
			color: tintHex,
			vertexColors: true,
			flatShading: true,
			shininess: 6
		});

		const countNormal = 22;
		const countDistant = 45;
		const countForeground = 2;
		const baseScale = index === 2 ? 75 : 62;

		const totalCount = countNormal + countDistant + countForeground;
		const instancedMesh = new THREE.InstancedMesh(geom, mat, totalCount);
		instancedMesh.castShadow = true;
		instancedMesh.receiveShadow = true;

		const dummy = new THREE.Object3D();
		let currentIndex = 0;

		const placeBatch = (count, layerType) => {
			const stepAngle = Math.PI * 2 / count;
			for (let i = 0; i < count; i++) {
				const a = stepAngle * i + (Math.random() - 0.5) * 0.25;

				let zPos;
				let scaleMult;

				if (layerType === 'distant') {
					zPos = -1400 - Math.random() * 1400;
					scaleMult = 1.4 + Math.random() * 1.4;
				} else if (layerType === 'normal') {
					zPos = -950 - Math.random() * 450;
					scaleMult = 0.85 + Math.random() * 1.1;
				} else {
					zPos = 120 + Math.random() * 160;
					scaleMult = 0.45 + Math.random() * 0.6;
				}

				dummy.position.set(Math.cos(a) * h, Math.sin(a) * h, zPos);
				dummy.rotation.set(0, 0, a - Math.PI / 2);
				dummy.rotateY(Math.random() * Math.PI * 2);

				const radiusScale = baseScale * scaleMult * (0.9 + Math.random() * 0.7);
				const heightScale = baseScale * scaleMult * (1.2 + Math.random() * 1.4);

				dummy.scale.set(radiusScale, heightScale, radiusScale);
				dummy.updateMatrix();
				instancedMesh.setMatrixAt(currentIndex, dummy.matrix);
				currentIndex++;
			}
		};

		placeBatch(countNormal, 'normal');
		placeBatch(countDistant, 'distant');
		placeBatch(countForeground, 'foreground');

		instancedMesh.instanceMatrix.needsUpdate = true;
		self.mesh.add(instancedMesh);
	});
};
