/**
 * AI SUMMARY: Sound effects (weapons, explosions, rescue, weather, and propeller engine).
 * Exports: playShootSound, playMachineGunSound, playAlienLaserSound, playExplosionSound,
 * playRescueSound, playRadioTuningSound, playThunderSound, startRainSound, stopRainSound,
 * startPropellerSound, stopPropellerSound, setPropellerPitch.
 */
import {
	initAudio,
	getAudioContext,
	getMasterSfxGain,
	getNoiseBuffer,
	isSfxMuted
} from './audioContext.js';

export function playShootSound() {
	const audioCtx = getAudioContext();
	if (!audioCtx || isSfxMuted) return;
	const masterSfxGain = getMasterSfxGain();
	const now = audioCtx.currentTime;

	const osc = audioCtx.createOscillator();
	osc.type = 'sine';
	osc.frequency.setValueAtTime(250, now);
	osc.frequency.exponentialRampToValueAtTime(40, now + 0.15);

	const oscGain = audioCtx.createGain();
	oscGain.gain.setValueAtTime(0.6, now);
	oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

	osc.connect(oscGain);
	oscGain.connect(masterSfxGain);

	const noise = audioCtx.createBufferSource();
	noise.buffer = getNoiseBuffer();
	const noiseFilter = audioCtx.createBiquadFilter();
	noiseFilter.type = 'bandpass';
	noiseFilter.frequency.setValueAtTime(1000, now);
	noiseFilter.frequency.exponentialRampToValueAtTime(100, now + 0.25);
	noiseFilter.Q.value = 1.5;

	const noiseGain = audioCtx.createGain();
	noiseGain.gain.setValueAtTime(0.4, now);
	noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

	noise.connect(noiseFilter);
	noiseFilter.connect(noiseGain);
	noiseGain.connect(masterSfxGain);

	osc.start(now);
	osc.stop(now + 0.15);
	noise.start(now);
	noise.stop(now + 0.25);
}

export function playMachineGunSound() {
	const audioCtx = getAudioContext();
	if (!audioCtx || isSfxMuted) return;
	const masterSfxGain = getMasterSfxGain();
	const now = audioCtx.currentTime;

	const noise = audioCtx.createBufferSource();
	noise.buffer = getNoiseBuffer();
	const noiseFilter = audioCtx.createBiquadFilter();
	noiseFilter.type = 'bandpass';
	noiseFilter.frequency.setValueAtTime(1200, now);
	noiseFilter.Q.value = 1;
	const noiseGain = audioCtx.createGain();
	noiseGain.gain.setValueAtTime(0.5, now);
	noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
	noise.connect(noiseFilter);
	noiseFilter.connect(noiseGain);
	noiseGain.connect(masterSfxGain);

	const osc = audioCtx.createOscillator();
	osc.type = 'square';
	osc.frequency.setValueAtTime(400, now);
	osc.frequency.exponentialRampToValueAtTime(50, now + 0.05);
	const oscGain = audioCtx.createGain();
	oscGain.gain.setValueAtTime(0.4, now);
	oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
	osc.connect(oscGain);
	oscGain.connect(masterSfxGain);

	noise.start(now);
	noise.stop(now + 0.1);
	osc.start(now);
	osc.stop(now + 0.05);
}

export function playAlienLaserSound() {
	const audioCtx = getAudioContext();
	if (!audioCtx || isSfxMuted) return;
	const masterSfxGain = getMasterSfxGain();
	const now = audioCtx.currentTime;

	const osc = audioCtx.createOscillator();
	osc.type = 'sawtooth';
	osc.frequency.setValueAtTime(800, now);
	osc.frequency.exponentialRampToValueAtTime(100, now + 0.3);

	const gain = audioCtx.createGain();
	gain.gain.setValueAtTime(0.3, now);
	gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

	osc.connect(gain);
	gain.connect(masterSfxGain);
	osc.start(now);
	osc.stop(now + 0.3);
}

export function playExplosionSound() {
	const audioCtx = getAudioContext();
	if (!audioCtx || isSfxMuted) return;
	const masterSfxGain = getMasterSfxGain();
	const now = audioCtx.currentTime;

	const noise = audioCtx.createBufferSource();
	noise.buffer = getNoiseBuffer();
	const noiseFilter = audioCtx.createBiquadFilter();
	noiseFilter.type = 'lowpass';
	noiseFilter.frequency.setValueAtTime(1000, now);
	noiseFilter.frequency.exponentialRampToValueAtTime(50, now + 0.5);

	const gain = audioCtx.createGain();
	gain.gain.setValueAtTime(1.0, now);
	gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

	noise.connect(noiseFilter);
	noiseFilter.connect(gain);
	gain.connect(masterSfxGain);

	const osc = audioCtx.createOscillator();
	osc.type = 'square';
	osc.frequency.setValueAtTime(60, now);
	osc.frequency.exponentialRampToValueAtTime(20, now + 0.5);
	const oscGain = audioCtx.createGain();
	oscGain.gain.setValueAtTime(0.5, now);
	oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
	osc.connect(oscGain);
	oscGain.connect(masterSfxGain);

	noise.start(now);
	noise.stop(now + 0.5);
	osc.start(now);
	osc.stop(now + 0.5);
}

export function playRescueSound() {
	const audioCtx = getAudioContext();
	if (!audioCtx || isSfxMuted) return;
	const masterSfxGain = getMasterSfxGain();
	const now = audioCtx.currentTime;

	const osc = audioCtx.createOscillator();
	osc.type = 'sine';
	osc.frequency.setValueAtTime(440, now);
	osc.frequency.setValueAtTime(554.37, now + 0.1);
	osc.frequency.setValueAtTime(659.25, now + 0.2);
	osc.frequency.setValueAtTime(880, now + 0.3);

	const gain = audioCtx.createGain();
	gain.gain.setValueAtTime(0, now);
	gain.gain.linearRampToValueAtTime(0.5, now + 0.05);
	gain.gain.setValueAtTime(0.5, now + 0.3);
	gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

	osc.connect(gain);
	gain.connect(masterSfxGain);
	osc.start(now);
	osc.stop(now + 0.5);
}

export function playRadioTuningSound() {
	const audioCtx = getAudioContext();
	if (!audioCtx || isSfxMuted) return;
	const masterSfxGain = getMasterSfxGain();
	const now = audioCtx.currentTime;

	const noise = audioCtx.createBufferSource();
	noise.buffer = getNoiseBuffer();

	const noiseFilter = audioCtx.createBiquadFilter();
	noiseFilter.type = 'bandpass';
	noiseFilter.frequency.setValueAtTime(400, now);
	noiseFilter.frequency.linearRampToValueAtTime(3000, now + 1.0);
	noiseFilter.frequency.linearRampToValueAtTime(800, now + 2.0);
	noiseFilter.Q.value = 5.0;

	const noiseGain = audioCtx.createGain();
	noiseGain.gain.setValueAtTime(0, now);
	noiseGain.gain.linearRampToValueAtTime(0.5, now + 0.2);
	noiseGain.gain.setValueAtTime(0.5, now + 1.8);
	noiseGain.gain.linearRampToValueAtTime(0, now + 2.0);

	noise.connect(noiseFilter);
	noiseFilter.connect(noiseGain);
	noiseGain.connect(masterSfxGain);

	noise.start(now);
	noise.stop(now + 2.0);
}

export function playThunderSound() {
	const audioCtx = getAudioContext();
	if (!audioCtx || isSfxMuted) return;
	const masterSfxGain = getMasterSfxGain();
	const now = audioCtx.currentTime;

	const noise = audioCtx.createBufferSource();
	noise.buffer = getNoiseBuffer();
	const noiseFilter = audioCtx.createBiquadFilter();
	noiseFilter.type = 'lowpass';
	noiseFilter.frequency.setValueAtTime(1500, now);
	noiseFilter.frequency.exponentialRampToValueAtTime(100, now + 1.0);

	const noiseGain = audioCtx.createGain();
	noiseGain.gain.setValueAtTime(0.8, now);
	noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 4.0);

	noise.connect(noiseFilter);
	noiseFilter.connect(noiseGain);
	noiseGain.connect(masterSfxGain);

	const subOsc = audioCtx.createOscillator();
	subOsc.type = 'sine';
	subOsc.frequency.setValueAtTime(55, now);
	subOsc.frequency.exponentialRampToValueAtTime(20, now + 5.0);

	const subGain = audioCtx.createGain();
	subGain.gain.setValueAtTime(0, now);
	subGain.gain.linearRampToValueAtTime(0.8, now + 0.1);
	subGain.gain.exponentialRampToValueAtTime(0.01, now + 5.0);

	subOsc.connect(subGain);
	subGain.connect(masterSfxGain);

	const osc = audioCtx.createOscillator();
	osc.type = 'sawtooth';
	osc.frequency.setValueAtTime(40, now);
	osc.frequency.exponentialRampToValueAtTime(10, now + 4.0);

	const oscFilter = audioCtx.createBiquadFilter();
	oscFilter.type = 'lowpass';
	oscFilter.frequency.setValueAtTime(300, now);
	oscFilter.frequency.exponentialRampToValueAtTime(40, now + 4.0);

	const oscGain = audioCtx.createGain();
	oscGain.gain.setValueAtTime(0, now);
	oscGain.gain.linearRampToValueAtTime(0.4, now + 0.2);
	oscGain.gain.exponentialRampToValueAtTime(0.01, now + 4.0);

	osc.connect(oscFilter);
	oscFilter.connect(oscGain);
	oscGain.connect(masterSfxGain);

	noise.start(now);
	noise.stop(now + 4.0);
	subOsc.start(now);
	subOsc.stop(now + 5.0);
	osc.start(now);
	osc.stop(now + 4.0);
}

let rainNoiseNode = null;
let rainGainNode = null;

export function startRainSound() {
	if (!getAudioContext()) initAudio();
	if (rainNoiseNode) return;
	const audioCtx = getAudioContext();
	const masterSfxGain = getMasterSfxGain();

	const now = audioCtx.currentTime;
	rainNoiseNode = audioCtx.createBufferSource();
	rainNoiseNode.buffer = getNoiseBuffer();
	rainNoiseNode.loop = true;

	const noiseFilter = audioCtx.createBiquadFilter();
	noiseFilter.type = 'lowpass';
	noiseFilter.frequency.value = 800;

	rainGainNode = audioCtx.createGain();
	rainGainNode.gain.setValueAtTime(0, now);
	rainGainNode.gain.linearRampToValueAtTime(0.3, now + 2);

	rainNoiseNode.connect(noiseFilter);
	noiseFilter.connect(rainGainNode);
	rainGainNode.connect(masterSfxGain);

	rainNoiseNode.start(now);
}

export function stopRainSound() {
	if (!rainNoiseNode) return;
	const audioCtx = getAudioContext();
	const now = audioCtx.currentTime;
	if (rainGainNode) {
		rainGainNode.gain.linearRampToValueAtTime(0, now + 1);
	}
	rainNoiseNode.stop(now + 1);
	setTimeout(() => {
		rainNoiseNode = null;
		rainGainNode = null;
	}, 1000);
}

let propellerOscNode = null;
let propellerGainNode = null;

export function startPropellerSound() {
	if (!getAudioContext()) initAudio();
	if (propellerOscNode) return;
	const audioCtx = getAudioContext();
	const masterSfxGain = getMasterSfxGain();

	const now = audioCtx.currentTime;
	propellerOscNode = audioCtx.createOscillator();
	propellerOscNode.type = 'sawtooth';
	propellerOscNode.frequency.value = 60;

	const filter = audioCtx.createBiquadFilter();
	filter.type = 'lowpass';
	filter.frequency.value = 300;

	propellerGainNode = audioCtx.createGain();
	propellerGainNode.gain.setValueAtTime(0, now);
	propellerGainNode.gain.linearRampToValueAtTime(0.4, now + 1.0);

	propellerOscNode.connect(filter);
	filter.connect(propellerGainNode);
	propellerGainNode.connect(masterSfxGain);

	propellerOscNode.start(now);
}

export function stopPropellerSound() {
	if (!propellerOscNode) return;
	const audioCtx = getAudioContext();
	const now = audioCtx.currentTime;
	if (propellerGainNode) {
		propellerGainNode.gain.linearRampToValueAtTime(0, now + 0.5);
	}
	propellerOscNode.stop(now + 0.5);
	setTimeout(() => {
		propellerOscNode = null;
		propellerGainNode = null;
	}, 600);
}

export function setPropellerPitch(pitchFactor, isLooping) {
	if (!propellerOscNode || !propellerGainNode) return;
	const audioCtx = getAudioContext();
	const now = audioCtx.currentTime;

	if (isLooping) {
		propellerOscNode.frequency.setTargetAtTime(140, now, 0.05);
		propellerGainNode.gain.setTargetAtTime(0.8, now, 0.05);
	} else {
		const targetFreq = 50 + (pitchFactor * 50);
		propellerOscNode.frequency.setTargetAtTime(targetFreq, now, 0.2);
		propellerGainNode.gain.setTargetAtTime(0.4, now, 0.2);
	}
}
