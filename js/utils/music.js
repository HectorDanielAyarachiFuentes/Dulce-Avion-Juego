/**
 * AI SUMMARY: Procedural BSO music sequencer (7 songs) and salsa track playback.
 * Exports: setSongId, playEpicSong, stopEpicSong, playSalsaSong, stopSalsaSong.
 */
import {
	initAudio,
	getAudioContext,
	getMasterMusicGain,
	getNoiseBuffer,
	isMusicMuted,
	currentSongId,
	setCurrentSongIdValue
} from './audioContext.js';

let currentSchedulerTimer = null;

export function setSongId(id) {
	setCurrentSongIdValue(id);
	playEpicSong();
}

export function stopEpicSong() {
	if (currentSchedulerTimer) {
		clearTimeout(currentSchedulerTimer);
		currentSchedulerTimer = null;
	}
}

export function playSalsaSong() {
	stopEpicSong();
	const salsa = document.getElementById('salsa-audio');
	if (salsa) {
		salsa.volume = 0;
		salsa.play().catch(e => console.log('Salsa autoplay blocked:', e));

		const targetVol = isMusicMuted ? 0 : 1.0;
		let currentVol = 0;
		const fadeInterval = setInterval(() => {
			currentVol += 0.05;
			if (currentVol >= targetVol) {
				currentVol = targetVol;
				clearInterval(fadeInterval);
			}
			salsa.volume = currentVol;
		}, 150);
	}
}

export function stopSalsaSong() {
	const salsa = document.getElementById('salsa-audio');
	if (salsa) {
		salsa.pause();
		salsa.currentTime = 0;
	}
}

// BSO: Secuenciador Procedural Avanzado (7 Canciones)
export function playEpicSong() {
	initAudio();
	const audioCtx = getAudioContext();
	const masterMusicGain = getMasterMusicGain();

	if (currentSchedulerTimer) {
		clearTimeout(currentSchedulerTimer);
	}

	const SONGS = {
		0: { // 1. Épica Original
			bpm: 135,
			chords: [[110.00, 220.00, 164.81], [87.31, 174.61, 130.81], [130.81, 261.63, 196.00], [98.00, 196.00, 146.83]],
			style: 'epic'
		},
		1: { // 2. El Cóndor Pasa (Versión Quena Completa)
			bpm: 100,
			chords: [[0, 0, 0]],
			style: 'el_condor_pasa'
		},
		2: { // 3. Vuelo Solitario (Andina Triste 2)
			bpm: 70,
			chords: [[146.83, 174.61, 220.00], [130.81, 164.81, 196.00], [110.00, 130.81, 164.81], [146.83, 174.61, 220.00]],
			style: 'sad_andina'
		},
		3: { // 4. Carnavalito en las Nubes (Alegre)
			bpm: 110,
			chords: [[130.81, 164.81, 196.00], [130.81, 196.00, 261.63], [98.00, 146.83, 196.00], [130.81, 164.81, 196.00]],
			style: 'happy_andina'
		},
		4: { // 5. Caporal del Cielo (Alegre)
			bpm: 115,
			chords: [[110.00, 130.81, 164.81], [87.31, 130.81, 174.61], [98.00, 146.83, 196.00], [110.00, 164.81, 220.00]],
			style: 'happy_caporal'
		},
		5: { // 6. Nazca Espacial (Misterio/Alien)
			bpm: 85,
			chords: [[110.00, 116.54, 164.81], [110.00, 138.59, 164.81], [110.00, 116.54, 164.81], [98.00, 103.83, 146.83]],
			style: 'alien'
		},
		6: { // 7. Contacto en los Andes (Misterio/Alien)
			bpm: 90,
			chords: [[146.83, 174.61, 220.00], [138.59, 164.81, 207.65], [146.83, 174.61, 220.00], [155.56, 185.00, 233.08]],
			style: 'alien'
		}
	};

	const currentSong = SONGS[currentSongId];
	const beatDuration = 60 / currentSong.bpm;

	function playNote(freq, type, startTime, duration, vol, isAlien = false) {
		const osc = audioCtx.createOscillator();
		const gain = audioCtx.createGain();
		osc.type = type;
		osc.frequency.value = freq;

		if (isAlien) {
			const lfo = audioCtx.createOscillator();
			lfo.frequency.value = 6;
			const lfoGain = audioCtx.createGain();
			lfoGain.gain.value = freq * 0.05;
			lfo.connect(lfoGain);
			lfoGain.connect(osc.frequency);
			lfo.start(startTime);
			lfo.stop(startTime + duration);
		}

		if (type === 'sine') {
			gain.gain.setValueAtTime(0, startTime);
			gain.gain.linearRampToValueAtTime(vol, startTime + duration * 0.3);
			gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration - 0.01);
		} else {
			gain.gain.setValueAtTime(0, startTime);
			gain.gain.linearRampToValueAtTime(vol, startTime + 0.02);
			gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration - 0.01);
		}

		osc.connect(gain);
		gain.connect(masterMusicGain);
		osc.start(startTime);
		osc.stop(startTime + duration);
	}

	function playDrum(type, startTime) {
		if (type === 'kick') {
			const osc = audioCtx.createOscillator();
			const gain = audioCtx.createGain();
			osc.frequency.setValueAtTime(150, startTime);
			osc.frequency.exponentialRampToValueAtTime(30, startTime + 0.1);
			gain.gain.setValueAtTime(0.8, startTime);
			gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.1);
			osc.connect(gain);
			gain.connect(masterMusicGain);
			osc.start(startTime);
			osc.stop(startTime + 0.1);
		} else if (type === 'snare' || type === 'hat') {
			const noise = audioCtx.createBufferSource();
			noise.buffer = getNoiseBuffer();
			const filter = audioCtx.createBiquadFilter();
			filter.type = type === 'hat' ? 'highpass' : 'bandpass';
			filter.frequency.value = type === 'hat' ? 5000 : 1500;
			const gain = audioCtx.createGain();
			gain.gain.setValueAtTime(type === 'hat' ? 0.1 : 0.3, startTime);
			gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.05);
			noise.connect(filter);
			filter.connect(gain);
			gain.connect(masterMusicGain);
			noise.start(startTime);
			noise.stop(startTime + 0.05);
		}
	}

	function scheduleMeasure(startTime, measureIndex) {
		const numChords = currentSong.chords.length || 1;
		const chordIndex = measureIndex % numChords;
		const chord = currentSong.chords[chordIndex] || [0, 0, 0];
		const rootFreq = chord[0] || 0;

		const isIntro = measureIndex < 8;
		const isDev = measureIndex >= 8 && measureIndex < 16;
		const isEpic = measureIndex >= 16;

		if (currentSong.style === 'epic') {
			for (let i = 0; i < 16; i++) {
				const time = startTime + i * (beatDuration / 4);
				playNote(rootFreq, 'sawtooth', time, beatDuration / 4, isEpic ? 0.4 : 0.25);
			}
			const arps = isIntro ? 8 : 16;
			for (let i = 0; i < arps; i++) {
				const time = startTime + i * (beatDuration * 4 / arps);
				playNote(chord[i % 3] * 2, 'square', time, beatDuration * 4 / arps, 0.1);
			}
			if (isDev || isEpic) {
				for (let i = 0; i < 4; i++) playDrum('kick', startTime + i * beatDuration);
			}
			if (isEpic) {
				for (let i = 0; i < 16; i++) playDrum('hat', startTime + i * (beatDuration / 4));
			}
		} else if (currentSong.style === 'el_condor_pasa') {
			const m = measureIndex % 44;

			const e4 = 329.63, g4 = 392.00, a4 = 440.00, b4 = 493.88;
			const c5 = 523.25, d5 = 587.33, e5 = 659.25;
			const a5 = 880.00, b5 = 987.77, c6 = 1046.50, d6 = 1174.66;

			const melody = [
				[{ b: 0, p: e4, d: 1 }, { b: 1, p: a4, d: 1 }, { b: 2, p: c5, d: 1 }, { b: 3, p: b4, d: 1 }],
				[{ b: 0, p: a4, d: 0.5 }, { b: 0.5, p: b4, d: 0.5 }, { b: 1, p: c5, d: 1 }, { b: 2, p: a4, d: 2 }],
				[{ b: 0, p: e4, d: 1 }, { b: 1, p: a4, d: 1 }, { b: 2, p: c5, d: 1 }, { b: 3, p: b4, d: 1 }],
				[{ b: 0, p: a4, d: 0.5 }, { b: 0.5, p: b4, d: 0.5 }, { b: 1, p: c5, d: 1 }, { b: 2, p: a4, d: 2 }],

				[{ b: 0, p: e5, d: 2 }, { b: 2, p: e5, d: 2 }],
				[{ b: 0, p: e5, d: 1 }, { b: 1, p: e5, d: 1 }, { b: 2, p: e5, d: 2 }],
				[{ b: 0, p: d5, d: 2 }, { b: 2, p: c5, d: 2 }],
				[{ b: 0, p: b4, d: 4 }],

				[{ b: 0, p: a4, d: 2 }, { b: 2, p: b4, d: 2 }],
				[{ b: 0, p: c5, d: 1 }, { b: 1, p: b4, d: 1 }, { b: 2, p: c5, d: 1 }, { b: 3, p: d5, d: 1 }],
				[{ b: 0, p: e5, d: 4 }],
				[{ b: 0, p: a4, d: 4 }],

				[{ b: 0, p: e5, d: 2 }, { b: 2, p: e5, d: 2 }],
				[{ b: 0, p: e5, d: 1 }, { b: 1, p: e5, d: 1 }, { b: 2, p: e5, d: 2 }],
				[{ b: 0, p: d5, d: 2 }, { b: 2, p: c5, d: 2 }],
				[{ b: 0, p: b4, d: 4 }],

				[{ b: 0, p: a4, d: 2 }, { b: 2, p: b4, d: 2 }],
				[{ b: 0, p: c5, d: 1 }, { b: 1, p: b4, d: 1 }, { b: 2, p: c5, d: 1 }, { b: 3, p: d5, d: 1 }],
				[{ b: 0, p: e5, d: 4 }],
				[{ b: 0, p: a4, d: 4 }],

				[{ b: 0, p: g4, d: 2 }, { b: 2, p: a4, d: 2 }],
				[{ b: 0, p: b4, d: 1 }, { b: 1, p: g4, d: 1 }, { b: 2, p: a4, d: 1 }, { b: 3, p: b4, d: 1 }],
				[{ b: 0, p: c5, d: 1 }, { b: 1, p: b4, d: 1 }, { b: 2, p: c5, d: 1 }, { b: 3, p: d5, d: 1 }],
				[{ b: 0, p: a4, d: 4 }],

				[{ b: 0, p: e4, d: 2 }, { b: 2, p: a4, d: 2 }],
				[{ b: 0, p: c5, d: 1 }, { b: 1, p: b4, d: 1 }, { b: 2, p: c5, d: 1 }, { b: 3, p: d5, d: 1 }],
				[{ b: 0, p: e5, d: 4 }],
				[],

				[{ b: 0, p: e5, d: 2 }, { b: 2, p: e5, d: 2 }],
				[{ b: 0, p: e5, d: 1 }, { b: 1, p: e5, d: 1 }, { b: 2, p: e5, d: 2 }],
				[{ b: 0, p: d5, d: 2 }, { b: 2, p: c5, d: 2 }],
				[{ b: 0, p: b4, d: 4 }],

				[{ b: 0, p: a4, d: 2 }, { b: 2, p: b4, d: 2 }],
				[{ b: 0, p: c5, d: 1 }, { b: 1, p: b4, d: 1 }, { b: 2, p: c5, d: 1 }, { b: 3, p: d5, d: 1 }],
				[{ b: 0, p: e5, d: 4 }],
				[{ b: 0, p: a4, d: 4 }],

				[{ b: 0, p: e5, d: 1 }, { b: 1, p: c6, d: 1 }, { b: 2, p: c6, d: 1 }, { b: 3, p: c6, d: 1 }],
				[{ b: 0, p: c6, d: 0.5 }, { b: 0.5, p: b5, d: 0.5 }, { b: 1, p: a5, d: 1 }, { b: 2, p: b5, d: 0.5 }, { b: 2.5, p: c6, d: 0.5 }, { b: 3, p: a5, d: 1 }],
				[{ b: 0, p: e5, d: 1 }, { b: 1, p: c6, d: 1 }, { b: 2, p: c6, d: 1 }, { b: 3, p: c6, d: 1 }],
				[{ b: 0, p: c6, d: 0.5 }, { b: 0.5, p: b5, d: 0.5 }, { b: 1, p: a5, d: 1 }, { b: 2, p: b5, d: 0.5 }, { b: 2.5, p: c6, d: 0.5 }, { b: 3, p: a5, d: 1 }],
				[{ b: 0, p: e5, d: 1 }, { b: 1, p: d6, d: 1 }, { b: 2, p: c6, d: 1 }, { b: 3, p: d6, d: 1 }],
				[{ b: 0, p: c6, d: 0.5 }, { b: 0.5, p: b5, d: 0.5 }, { b: 1, p: a5, d: 1 }, { b: 2, p: b5, d: 0.5 }, { b: 2.5, p: c6, d: 0.5 }, { b: 3, p: a5, d: 1 }],
				[{ b: 0, p: e5, d: 1 }, { b: 1, p: d6, d: 1 }, { b: 2, p: c6, d: 1 }, { b: 3, p: d6, d: 1 }],
				[{ b: 0, p: c6, d: 0.5 }, { b: 0.5, p: b5, d: 0.5 }, { b: 1, p: a5, d: 1 }, { b: 2, p: b5, d: 0.5 }, { b: 2.5, p: c6, d: 0.5 }, { b: 3, p: a5, d: 1 }]
			];

			const Am = { bass: 110.00, chord: [220.00, 261.63, 329.63] };
			const G = { bass: 98.00, chord: [196.00, 246.94, 293.66] };
			const C = { bass: 130.81, chord: [261.63, 329.63, 392.00] };
			const Em = { bass: 82.41, chord: [164.81, 196.00, 246.94] };

			const chordsMap = [
				Am, Am, Am, Am,
				Am, Am, G, Em,
				Am, C, Em, Am,
				Am, Am, G, Em,
				Am, C, Em, Am,
				G, G, C, Am,
				Am, C, Em, Am,
				Am, Am, G, Em,
				Am, C, Em, Am,
				C, Am, C, Am,
				G, Am, G, Am
			];

			const notes = melody[m] || [];
			for (let note of notes) {
				playNote(note.p, 'sine', startTime + note.b * beatDuration, note.d * beatDuration * 0.95, 0.45);
			}

			const c = chordsMap[m];
			if (c) {
				playNote(c.bass, 'triangle', startTime, beatDuration * 1.5, 0.4);
				playNote(c.bass, 'triangle', startTime + beatDuration * 2, beatDuration * 1.5, 0.4);
				for (let b of [1, 2.5, 3.5]) {
					for (let freq of c.chord) {
						playNote(freq, 'triangle', startTime + b * beatDuration, beatDuration * 0.4, 0.15);
					}
				}

				const isHuayno = m >= 36;
				if (isHuayno) {
					playDrum('kick', startTime);
					playDrum('hat', startTime + beatDuration * 0.5);
					playDrum('kick', startTime + beatDuration * 1);
					playDrum('hat', startTime + beatDuration * 1.5);
					playDrum('kick', startTime + beatDuration * 2);
					playDrum('hat', startTime + beatDuration * 2.5);
					playDrum('kick', startTime + beatDuration * 3);
					playDrum('hat', startTime + beatDuration * 3.5);
				} else {
					playDrum('kick', startTime);
					playDrum('kick', startTime + beatDuration * 2);
					playDrum('hat', startTime + beatDuration * 1);
					playDrum('hat', startTime + beatDuration * 3);
				}
			}
		} else if (currentSong.style === 'sad_andina') {
			playNote(rootFreq / 2, 'triangle', startTime, beatDuration * 2, 0.4);
			playNote(rootFreq / 2, 'triangle', startTime + beatDuration * 2, beatDuration * 2, 0.4);

			const notes = isIntro ? 2 : 4;
			for (let i = 0; i < notes; i++) {
				const time = startTime + i * (beatDuration * 4 / notes);
				const note = (i === notes - 1) ? chord[2] : chord[i % 3];
				playNote(note * 2, 'sine', time, beatDuration * 4 / notes, 0.3);
			}
			if (isEpic) {
				for (let i = 0; i < 4; i++) playDrum('hat', startTime + i * beatDuration);
			}
		} else if (currentSong.style === 'happy_andina') {
			playNote(rootFreq, 'square', startTime, beatDuration / 2, 0.3);
			playNote(rootFreq, 'square', startTime + beatDuration, beatDuration / 2, 0.3);
			playNote(chord[1], 'square', startTime + beatDuration * 1.5, beatDuration / 2, 0.3);

			for (let i = 0; i < 4; i++) {
				playDrum('kick', startTime + i * beatDuration);
				if (i % 2 !== 0) playDrum('snare', startTime + i * beatDuration + beatDuration / 2);
			}

			for (let i = 0; i < 8; i++) {
				const time = startTime + i * (beatDuration / 2);
				playNote(chord[i % 3] * 4, 'triangle', time, beatDuration / 2, 0.15);
			}
		} else if (currentSong.style === 'happy_caporal') {
			playDrum('kick', startTime);
			playDrum('kick', startTime + beatDuration * 0.75);
			playDrum('kick', startTime + beatDuration * 2);
			playDrum('kick', startTime + beatDuration * 2.75);

			playNote(rootFreq, 'sawtooth', startTime, beatDuration * 0.5, 0.3);
			playNote(rootFreq, 'sawtooth', startTime + beatDuration * 2, beatDuration * 0.5, 0.3);

			for (let i = 0; i < 8; i++) {
				const time = startTime + i * (beatDuration / 2);
				playNote(chord[i % 2] * 2, 'square', time, beatDuration / 2, 0.15);
			}
		} else if (currentSong.style === 'alien') {
			playNote(rootFreq * 2, 'sine', startTime, beatDuration * 4, 0.2, true);

			if (isDev || isEpic) {
				playNote(rootFreq / 2, 'sawtooth', startTime, beatDuration * 0.5, 0.3);
				playNote(chord[1] / 2, 'sawtooth', startTime + beatDuration * 1.5, beatDuration * 0.5, 0.3);
			}

			for (let i = 0; i < 16; i++) {
				const time = startTime + i * (beatDuration / 4);
				if (Math.random() > 0.7) {
					playDrum('hat', time);
				}
			}
		}
	}

	let currentMeasure = 0;
	let nextScheduleTime = audioCtx.currentTime + 0.1;
	const localSongId = currentSongId;

	function scheduler() {
		if (localSongId !== currentSongId) return;

		while (nextScheduleTime < audioCtx.currentTime + 0.5) {
			scheduleMeasure(nextScheduleTime, currentMeasure);
			nextScheduleTime += beatDuration * 4;
			currentMeasure++;

			if (currentSong.style === 'el_condor_pasa' && currentMeasure >= 44) {
				currentMeasure = 0;
			} else if (currentMeasure >= 32) {
				currentMeasure = 8;
			}
		}
		currentSchedulerTimer = setTimeout(scheduler, 100);
	}

	scheduler();
}
