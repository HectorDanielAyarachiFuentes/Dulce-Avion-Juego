/**
 * AI SUMMARY: Barrel module re-exporting audio context, music sequencer, and SFX helpers.
 * Preserves backwards compatibility for callers importing from js/utils/audio.js.
 */
export {
	isMusicMuted,
	isSfxMuted,
	currentSongId,
	initAudio,
	setMusicMuted,
	setSfxMuted
} from './audioContext.js';

export {
	setSongId,
	playEpicSong,
	stopEpicSong,
	playSalsaSong,
	stopSalsaSong
} from './music.js';

export {
	playShootSound,
	playMachineGunSound,
	playAlienLaserSound,
	playExplosionSound,
	playRescueSound,
	playRadioTuningSound,
	playThunderSound,
	startRainSound,
	stopRainSound,
	startPropellerSound,
	stopPropellerSound,
	setPropellerPitch
} from './sfx.js';
