let audioCtx = null;
let typingInterval = null;

function playVoiceBlip() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(380 + Math.random() * 220, audioCtx.currentTime);

    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.06);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.06);
  } catch (e) {}
}

function speak(text) {
  if (typeof prepareSpeechStyle === 'function') prepareSpeechStyle();
  if (typeof lastSpokeTime !== 'undefined') lastSpokeTime = Date.now();
  clearInterval(typingInterval);
  // ... остальной код без изменений
  clearInterval(typingInterval);
  const speechEl = document.getElementById('speech');
  const mouthEl = document.getElementById('mouth');
  speechEl.textContent = "";
  let i = 0;

  typingInterval = setInterval(function() {
    if (i < text.length) {
      speechEl.textContent += text[i];
      if (text[i] !== ' ') {
        playVoiceBlip();
        mouthEl.setAttribute('d', i % 2 === 0 ? 'M 62 90 Q 80 115 98 90 Z' : 'M 55 88 Q 80 108 105 88');
      }
      i++;
    } else {
      clearInterval(typingInterval);
      mouthEl.setAttribute('d', 'M 55 88 Q 80 108 105 88');
    }
  }, 45);
}