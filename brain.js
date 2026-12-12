// ==========================================
// ЖИВОЙ МОЗГ СПАНЧ БОБА (Машина состояний)
// ==========================================

let sbPos = 50;
let currentState = 'idle'; // 'idle' (гуляет), 'activity' (занят делом), 'talking' (в диалоге)
let actionEndTime = 0;     // До какого времени он занят текущим делом
let lastTalkEndTime = 0;   // Когда закончился последний разговор
let brainLoopTimer = null;

// Память ассоциаций и цепочек диалога
let learnedAssociations = JSON.parse(localStorage.getItem('sb_assoc')) || {};
let dialogueStep = 0;      // Шаг текущего многошагового разговора (0, 1, 2)
let dialogueTopic = null;  // Текущая тема беседы

function saveAssociations() {
  localStorage.setItem('sb_assoc', JSON.stringify(learnedAssociations));
}

// 1. Управление статусами и визуальными состояниями
function setSilentAction(statusText, moodIcon, animClass) {
  if (currentState === 'talking') return;

  const speechEl = document.getElementById('speech');
  const moodEl = document.getElementById('sb-mood');
  const svgEl = document.getElementById('spongebob-svg');

  if (speechEl) {
    speechEl.style.color = '#666';
    speechEl.style.fontStyle = 'italic';
    speechEl.textContent = statusText;
  }
  if (moodEl) {
    moodEl.textContent = moodIcon || '';
  }
  if (svgEl) {
    svgEl.style.animationDuration = animClass === 'fast' ? '0.6s' : '2.4s';
  }
}

function prepareSpeechStyle(moodIcon) {
  const speechEl = document.getElementById('speech');
  const moodEl = document.getElementById('sb-mood');
  if (speechEl) {
    speechEl.style.color = '#222';
    speechEl.style.fontStyle = 'normal';
  }
  if (moodEl) {
    moodEl.textContent = moodIcon || '💬';
  }
}

// 2. Плавное движение к цели и слежение глазами
function moveSpongeBobTo(targetX) {
  const sbEl = document.getElementById('spongebob-box');
  const pupilL = document.getElementById('pupil-l');
  const pupilR = document.getElementById('pupil-r');
  if (!sbEl) return;

  const dir = targetX < sbPos ? -1 : 1;
  sbPos = Math.max(12, Math.min(88, targetX));
  sbEl.style.left = sbPos + '%';

  if (pupilL && pupilR) {
    pupilL.setAttribute('cx', 65 + dir * 3);
    pupilR.setAttribute('cx', 95 + dir * 3);
  }
}

// 3. Главный пульс мозга (проверяет состояние раз в 2 секунды, но НЕ прерывает дела)
function startLifeCycle() {
  clearInterval(brainLoopTimer);
  lastTalkEndTime = Date.now();
  startNewActivity();

  brainLoopTimer = setInterval(function() {
    const now = Date.now();
    const inputActive = document.getElementById('input-area').classList.contains('active');

    // Если идёт диалог или открыто поле ввода — мозг ждёт игрока и не отвлекается!
    if (currentState === 'talking' || inputActive) {
      return;
    }

    // Если текущее занятие ещё не закончилось — продолжаем спокойно им заниматься
    if (now < actionEndTime) {
      return;
    }

    // Занятие завершено — выбираем следующее!
    decideNextStep();
  }, 2000);
}

// 4. Принятие решения: заняться делом или начать длинный разговор
function decideNextStep() {
  const now = Date.now();
  const secondsSinceTalk = (now - lastTalkEndTime) / 1000;

  // Начинаем разговор сами, ТОЛЬКО если молчали минимум 35 секунд и выпал шанс (30%)
  if (secondsSinceTalk > 35 && Math.random() < 0.30) {
    initiateDeepDialogue();
    return;
  }

  startNewActivity();
}

// 5. Начать полноценное занятие на 15–25 секунд
function startNewActivity() {
  const duration = (15 + Math.floor(Math.random() * 10)) * 1000; // 15-25 секунд покоя
  actionEndTime = Date.now() + duration;

  if (typeof roomState !== 'undefined' && roomState.activeFurniture.length > 0 && Math.random() < 0.65) {
    currentState = 'activity';
    const items = roomState.activeFurniture;
    const randomId = items[Math.floor(Math.random() * items.length)];
    const item = FURNITURE_DB[randomId];

    moveSpongeBobTo(item.x);
    setTimeout(function() {
      if (currentState !== 'talking') {
        const speed = (randomId === 'weights') ? 'fast' : 'normal';
        setSilentAction("*Спанч Боб " + item.actionText + "*", item.icon, speed);
      }
    }, 1100);
  } else {
    currentState = 'idle';
    const randomX = 18 + Math.floor(Math.random() * 64);
    moveSpongeBobTo(randomX);
    const idleMoods = [
      { text: "*спокойно прогуливается по комнате*", icon: "🚶" },
      { text: "*тихо насвистывает мелодию*", icon: "🎵" },
      { text: "*наблюдает за пузырьками в воде*", icon: "🫧" }
    ];
    const m = idleMoods[Math.floor(Math.random() * idleMoods.length)];
    setSilentAction(m.text, m.icon, 'normal');
  }
}

// ==========================================
// МНОГОШАГОВЫЙ ЖИВОЙ ДИАЛОГ (3 реплики подряд)
// ==========================================

function initiateDeepDialogue() {
  const inputArea = document.getElementById('input-area');
  const userInput = document.getElementById('user-input');
  if (!inputArea || !userInput) return;

  currentState = 'talking';
  dialogueStep = 1;
  userInput.value = "";

  const name = (typeof memory !== 'undefined' && memory.playerName) ? memory.playerName : "друг";
  const wordObj = (typeof getRandomWordObj === 'function') ? getRandomWordObj() : null;
  const items = (typeof roomState !== 'undefined') ? roomState.activeFurniture : [];

  // Выбираем осмысленную тему разговора
  if (items.length > 0 && Math.random() < 0.5) {
    const randomId = items[Math.floor(Math.random() * items.length)];
    const item = FURNITURE_DB[randomId];
    dialogueTopic = { type: 'object', item: item };

    moveSpongeBobTo(item.x);
    prepareSpeechStyle('🤔');

    if (learnedAssociations[randomId]) {
      speak("Слушай, " + name + ", я всё смотрю на «" + item.name + "»... Ты говорил, что это «" + learnedAssociations[randomId] + "». А зачем это нужно в Бикини Боттом?");
    } else {
      speak("Эй, " + name + "! Подойди-ка! Как ты думаешь, на что похож мой «" + item.name + "»?");
    }
  } else if (wordObj) {
    dialogueTopic = { type: 'word', wordObj: wordObj };
    prepareSpeechStyle('💡');
    speak(name + ", я тут вспомнил слово «" + wordObj.word + "» (" + wordObj.meaning + "). А когда ты сам в последний раз с этим сталкивался?");
  } else {
    dialogueTopic = { type: 'life' };
    prepareSpeechStyle('😊');
    speak("Привет, " + name + "! Я как раз закончил свои дела. Расскажи, как проходит твой день?");
  }

  currentQuestionKey = 'deep_dialogue';
  inputArea.classList.add('active');
}

// Обработка шагов живого диалога (вызывается из game.js)
function handleDeepDialogueReply(userText) {
  const inputArea = document.getElementById('input-area');
  const userInput = document.getElementById('user-input');
  const name = (typeof memory !== 'undefined' && memory.playerName) ? memory.playerName : "друг";

  // Анализируем тон и слова из ответа игрока
  const tone = (typeof analyzeSentiment === 'function') ? analyzeSentiment(userText) : 'neutral';
  const words = userText.split(/\s+/);
  if (typeof linkConcepts === 'function') {
    linkConcepts(words, tone);
  }

  // Если игрок нагрубил — Спанч Боб понимает это и расстраивается!
  if (tone === 'rude') {
    dialogueStep = 0;
    dialogueTopic = null;
    currentQuestionKey = null;
    inputArea.classList.remove('active');
    stats.happy = Math.max(10, stats.happy - 15);
    if (typeof updateUI === 'function') updateUI();

    prepareSpeechStyle('😢');
    speak("Ой, " + name + "... Зачем ты так грубо сказал «" + userText + "»? Мне стало грустно... Пойду посижу один.");
    endDialogueState();
    return;
  }

  if (dialogueStep === 1) {
    if (dialogueTopic && dialogueTopic.type === 'object' && dialogueTopic.item) {
      learnedAssociations[dialogueTopic.item.id] = userText.toLowerCase();
      saveAssociations();
      linkConcepts([dialogueTopic.item.name].concat(words), tone);
    }

    dialogueStep = 2;
    prepareSpeechStyle(tone === 'kind' ? '🥰' : '😮');

    // Разбираем первое значимое слово из ответа игрока по правилам русского языка
    const mainWord = words.find(function(w) { return w.length > 3; }) || words[0];
    const gram = (typeof analyzeWordGrammar === 'function') ? analyzeWordGrammar(mainWord) : { pos: 'noun', isPlural: false };

    if (tone === 'kind') {
      speak("Ой, как по-доброму ты сказал! Мне так приятно! А почему для тебя это так важно?");
    } else if (gram.pos === 'verb') {
      speak("Понял, это действие — «" + mainWord.toLowerCase() + "»! А как часто ты любишь это делать?");
    } else {
      const plural = gram.isPlural ? mainWord.toLowerCase() : inflectRussianWord(mainWord, 'plural');
      speak("Интересно! А если таких вещей много — «" + plural + "», что бы мы с ними сделали в Бикини Боттом?");
    }
    userInput.focus();
    return;
  }

  if (dialogueStep === 2) {
    dialogueStep = 0;
    dialogueTopic = null;
    currentQuestionKey = null;
    inputArea.classList.remove('active');

    stats.happy = Math.min(100, stats.happy + (tone === 'kind' ? 15 : 8));
    if (typeof updateUI === 'function') updateUI();

    prepareSpeechStyle('😄');
    speak("Я запомнил эту связь у себя в голове, " + name + "! Спасибо за умный разговор!");
    endDialogueState();
  }
}

// Завершить любой ручной диалог и вернуть в обычный режим
function endDialogueState() {
  lastTalkEndTime = Date.now();
  setTimeout(function() {
    currentState = 'idle';
    startNewActivity();
  }, 4000);
}