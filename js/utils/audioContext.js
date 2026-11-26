/**
 * AI SUMMARY: Shared Web Audio API context, master gains, noise buffer, and mute state.
 * Exports: initAudio, getNoiseBuffer, getAudioContext, getMasterMusicGain, getMasterSfxGain,
 * isMusicMuted, isSfxMuted, currentSongId, setCurrentSongIdValue, setMusicMuted, setSfxMuted.
 */
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx;
let noiseBuffer;
let masterMusicGain;
let masterSfxGain;

export let isMusicMuted = false;
export let isSfxMuted = false;
export let currentSongId = 0;

export function getAudioContext() {
	return audioCtx;
}

export function getMasterMusicGain() {
	return masterMusicGain;
}

export function getMasterSfxGain() {
	return masterSfxGain;
}

export function setCurrentSongIdValue(id) {
	currentSongId = id;
}

export function setMusicMuted(muted) {
	isMusicMuted = muted;
	if (masterMusicGain) {
		masterMusicGain.gain.cancelScheduledValues(audioCtx ? audioCtx.currentTime : 0);
		masterMusicGain.gain.value = muted ? 0 : 0.8;
	}
	const salsa = document.getElementById('salsa-audio');
	if (salsa) {
		salsa.volume = muted ? 0 : 1.0;
	}
}

export function setSfxMuted(muted) {
	isSfxMuted = muted;
	if (masterSfxGain) {
		masterSfxGain.gain.cancelScheduledValues(audioCtx ? audioCtx.currentTime : 0);
		masterSfxGain.gain.value = muted ? 0 : 0.4;
	}
}

export function initAudio() {
	if (!audioCtx) {
		audioCtx = new AudioContext();

		masterMusicGain = audioCtx.createGain();
		masterMusicGain.gain.value = isMusicMuted ? 0 : 0.8;
		masterMusicGain.connect(audioCtx.destination);

		masterSfxGain = audioCtx.createGain();
		masterSfxGain.gain.value = isSfxMuted ? 0 : 0.4;
		masterSfxGain.connect(audioCtx.destination);
	}
}

export function getNoiseBuffer() {
	if (noiseBuffer) return noiseBuffer;
	const bufferSize = audioCtx.sampleRate * 2;
	noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
	const output = noiseBuffer.getChannelData(0);
	for (let i = 0; i < bufferSize; i++) {
		output[i] = Math.random() * 2 - 1;
	}
	return noiseBuffer;
}
