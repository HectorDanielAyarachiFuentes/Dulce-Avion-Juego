/**
 * AI SUMMARY: Generates organic low-poly lakes curved to match the planet cylinder (R=3000) with sandy shores and rocks.
 */
import { Colors } from '../utils/colors.js';

const PLANET_RADIUS = 3000;

function lakeContourFactor(ang, p1, p2) {
	return 1 + 0.16 * Math.sin(ang * 2 + p1) + 0.10 * Math.cos(ang * 3 + p2) + 0.05 * Math.sin(ang * 5);
}

function createCurvedLakeMesh(radius, depth, rings, segments, p1, p2, scaleX, scaleZ, colorTop, colorEdge) {
	const positions = [];
	const colors = [];
	const tmp = new THREE.Color();

	const getPt = (rNorm, ang, yOffset) => {
		const f = lakeContourFactor(ang, p1, p2);
		const lx = Math.cos(ang) * radius * rNorm * f;
		const lz = Math.sin(ang) * radius * rNorm * f;
		// Curvatura exacta del cilindro del planeta a lo largo del eje X (en espacio del lago)
		const wx = lx * scaleX;
		const curveY = -(wx * wx) / (2 * PLANET_RADIUS);
		return [lx, yOffset + curveY, lz];
	};

	const pushTri = (pA, pB, pC, cA, cB, cC) => {
		positions.push(pA[0], pA[1], pA[2], pB[0], pB[1], pB[2], pC[0], pC[1], pC[2]);
		colors.push(cA.r, cA.g, cA.b, cB.r, cB.g, cB.b, cC.r, cC.g, cC.b);
	};

	const colorAt = (rNorm) => {
		tmp.copy(colorTop).lerp(colorEdge, Math.pow(rNorm, 1.3));
		return tmp.clone();
	};

	// Anillos concéntricos en la superficie para que el agua y la orilla se doblen con el planeta
	for (let r = 0; r < rings; r++) {
		const r0 = r / rings;
		const r1 = (r + 1) / rings;
		const c0 = colorAt(r0);
		const c1 = colorAt(r1);

		for (let s = 0; s < segments; s++) {
			const a0 = (s / segments) * Math.PI * 2;
			const a1 = ((s + 1) / segments) * Math.PI * 2;

			const p00 = getPt(r0, a0, 0);
			const p01 = getPt(r0, a1, 0);
			const p10 = getPt(r1, a0, 0);
			const p11 = getPt(r1, a1, 0);

			if (r === 0) {
				pushTri(p00, p11, p10, c0, c1, c1);
			} else {
				pushTri(p00, p01, p11, c0, c0, c1);
				pushTri(p00, p11, p10, c0, c1, c1);
			}
		}
	}

	// Faldón lateral profundo para que nunca quede hueco visible por las olas del terreno
	const edgeCol = colorAt(1);
	for (let s = 0; s < segments; s++) {
		const a0 = (s / segments) * Math.PI * 2;
		const a1 = ((s + 1) / segments) * Math.PI * 2;
		const t0 = getPt(1, a0, 0);
		const t1 = getPt(1, a1, 0);
		const b0 = getPt(1.06, a0, -depth);
		const b1 = getPt(1.06, a1, -depth);

		pushTri(t0, t1, b1, edgeCol, edgeCol, edgeCol);
		pushTri(t0, b1, b0, edgeCol, edgeCol, edgeCol);
	}

	const geom = new THREE.BufferGeometry();
	geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
	geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
	geom.computeVertexNormals();
	return geom;
}

export const Lake = function(scaleX = 1, scaleZ = 1) {
	this.mesh = new THREE.Object3D();

	const p1 = Math.random() * Math.PI * 2;
	const p2 = Math.random() * Math.PI * 2;

	// Orilla de arena curvada al planeta
	const sandCol = new THREE.Color(0xd9b382);
	const sandDark = new THREE.Color(0xc2955e);
	const borderGeom = createCurvedLakeMesh(49, 26, 4, 22, p1, p2, scaleX, scaleZ, sandCol, sandDark);
	const borderMat = new THREE.MeshPhongMaterial({
		color: 0xffffff,
		vertexColors: true,
		flatShading: true,
		shininess: 4
	});
	const border = new THREE.Mesh(borderGeom, borderMat);
	border.position.y = -1.5;
	border.receiveShadow = true;
	this.mesh.add(border);

	// Agua curvada al planeta con gradiente de profundidad
	const deepColor = new THREE.Color(0x0284c7);
	const shallowColor = new THREE.Color(0x2dd4bf);
	const waterGeom = createCurvedLakeMesh(42, 16, 4, 22, p1, p2, scaleX, scaleZ, deepColor, shallowColor);
	const waterMat = new THREE.MeshPhongMaterial({
		color: 0xffffff,
		vertexColors: true,
		flatShading: true,
		transparent: true,
		opacity: 0.92,
		shininess: 95,
		specular: 0xdbeafe
	});
	const water = new THREE.Mesh(waterGeom, waterMat);
	water.position.y = 0;
	water.receiveShadow = true;
	this.mesh.add(water);

	// Pequeñas rocas asentadas sobre la orilla curvada
	const rockGeom = new THREE.DodecahedronGeometry(3.0, 0);
	const rockMat = new THREE.MeshPhongMaterial({ color: Colors.grey, flatShading: true });
	for (let i = 0; i < 4; i++) {
		const ang = (Math.PI * 2 / 4) * i + Math.random() * 0.8;
		const f = lakeContourFactor(ang, p1, p2);
		const lx = Math.cos(ang) * 44 * f;
		const lz = Math.sin(ang) * 44 * f;
		const wx = lx * scaleX;
		const curveY = -(wx * wx) / (2 * PLANET_RADIUS);

		const rock = new THREE.Mesh(rockGeom, rockMat);
		rock.position.set(lx, -0.5 + curveY, lz);
		rock.scale.set((0.8 + Math.random() * 0.7) / scaleX, 0.55 + Math.random() * 0.4, (0.8 + Math.random() * 0.7) / scaleZ);
		rock.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
		rock.castShadow = true;
		rock.receiveShadow = true;
		this.mesh.add(rock);
	}
};

export const Lakes = function() {
	this.mesh = new THREE.Object3D();
	this.nLakes = 15;
	this.lakeData = [];

	const stepAngle = Math.PI * 2 / this.nLakes;

	for (let i = 0; i < this.nLakes; i++) {
		const scaleX = 1.0 + Math.random() * 1.3;
		const scaleZ = 1.0 + Math.random() * 1.3;
		const l = new Lake(scaleX, scaleZ);

		const a = stepAngle * i + (Math.random() - 0.5) * 0.5;
		const h = 3008; // Por encima de la cresta media de olas para no cortarse con el pasto

		l.mesh.position.y = Math.sin(a) * h;
		l.mesh.position.x = Math.cos(a) * h;
		l.mesh.rotation.z = a - Math.PI / 2;
		l.mesh.position.z = -400 + Math.random() * 800;
		l.mesh.scale.set(scaleX, 1, scaleZ);

		this.mesh.add(l.mesh);

		this.lakeData.push({
			angle: a,
			z: l.mesh.position.z,
			radius: 49 * Math.max(scaleX, scaleZ)
		});
	}
};

Lakes.prototype.isInside = function(angle, z, margin = 20) {
	const r = 3000;
	const x1 = Math.cos(angle) * r;
	const y1 = Math.sin(angle) * r;

	for (let i = 0; i < this.lakeData.length; i++) {
		const lake = this.lakeData[i];
		const x2 = Math.cos(lake.angle) * r;
		const y2 = Math.sin(lake.angle) * r;

		const dx = x1 - x2;
		const dy = y1 - y2;
		const dz = z - lake.z;

		const distSq = dx * dx + dy * dy + dz * dz;
		const rad = lake.radius + margin;
		if (distSq < rad * rad) {
			return true;
		}
	}
	return false;
};
