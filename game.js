const tg = window.Telegram ? window.Telegram.WebApp : null;
if (tg) {
  tg.ready();
  tg.expand();
}

let memory = JSON.parse(localStorage.getItem('sb_memory')) || {
  playerName: (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) ? tg.initDataUnsafe.user.first_name : null,
  favFood: null,
  newWord: null,
  wordMeaning: null
};

let stats = { hunger: 80, happy: 90 };
let currentQuestionKey = null;

function saveMemory() {
  localStorage.setItem('sb_memory', JSON.stringify(memory));
  updateUI();
}

function updateUI() {
  document.getElementById('hunger').innerText = stats.hunger;
  document.getElementById('happy').innerText = stats.happy;
  let count = Object.values(memory).filter(function(v) { return v !== null; }).length;
  document.getElementById('words-count').innerText = count;
}

function startDialogue() {
  const inputArea = document.getElementById('input-area');
  const userInput = document.getElementById('user-input');
  userInput.value = "";

  if (!memory.playerName) {
    currentQuestionKey = 'playerName';
    speak("Я готов! А как тебя зовут, мой новый друг?");
    inputArea.classList.add('active');
    userInput.focus();
    return;
  }

  if (!memory.favFood) {
    currentQuestionKey = 'favFood';
    speak(memory.playerName + ", я обожаю крабсбургеры! А какая твоя самая любимая еда?");
    inputArea.classList.add('active');
    userInput.focus();
    return;
  }

  if (!memory.newWord) {
    currentQuestionKey = 'newWord';
    speak("Научи меня какому-нибудь крутому слову с суши! Напиши одно слово:");
    inputArea.classList.add('active');
    userInput.focus();
    return;
  }

  if (memory.newWord && !memory.wordMeaning) {
    currentQuestionKey = 'wordMeaning';
    speak("«" + memory.newWord + "» — звучит здорово! А что это значит?");
    inputArea.classList.add('active');
    userInput.focus();
    return;
  }

  inputArea.classList.remove('active');
  const phrases = [
    "Бахахаха! " + memory.playerName + ", ты лучший друг во всём Бикини Боттом!",
    "Интересно, а Мистер Крабс разрешит мне приготовить «" + memory.favFood + "» в Красти Краб?",
    "Сегодня я рассказал Патрику слово «" + memory.newWord + "»! Сказал ему, что это «" + memory.wordMeaning + "»!",
    "Гэри сказал «Мяу», а я ответил ему: «" + memory.newWord + "»!",
    memory.playerName + ", давай поймаем медузу и угостим её блюдом «" + memory.favFood + "»!"
  ];
  const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];
  speak(randomPhrase);
  stats.happy = Math.min(100, stats.happy + 5);
  updateUI();
}

function submitAnswer() {
  const val = document.getElementById('user-input').value.trim();
  if (!val) return;

  document.getElementById('input-area').classList.remove('active');

  if (currentQuestionKey === 'playerName') {
    memory.playerName = val;
    speak("Приятно познакомиться, " + val + "! Я запомнил твоё имя!");
  } else if (currentQuestionKey === 'favFood') {
    memory.favFood = val.toLowerCase();
    speak("Ммм, " + memory.favFood + "! Надо попросить Сквидварда попробовать это!");
  } else if (currentQuestionKey === 'newWord') {
    memory.newWord = val;
    saveMemory();
    setTimeout(function() { startDialogue(); }, 2000);
    return;
  } else if (currentQuestionKey === 'wordMeaning') {
    memory.wordMeaning = val.toLowerCase();
    speak("Записал в свой блокнотик! Теперь я знаю, что «" + memory.newWord + "» — это " + memory.wordMeaning + "!");
  }

  currentQuestionKey = null;
  saveMemory();
}

document.getElementById('user-input').addEventListener('keypress', function(e) {
  if (e.key === 'Enter') submitAnswer();
});

function feedSpongeBob() {
  stats.hunger = Math.min(100, stats.hunger + 15);
  let food = memory.favFood ? "или даже " + memory.favFood : "с секретным соусом";
  speak("Ням-ням! Вкусный крабсбургер " + food + "!");
  updateUI();
}

function petSpongeBob() {
  if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred('light');
  stats.happy = Math.min(100, stats.happy + 5);
  let name = memory.playerName ? ", " + memory.playerName : "";
  speak("Бахахаха! Щекотно" + name + "!");
  updateUI();
}

function resetMemory() {
  localStorage.removeItem('sb_memory');
  memory = { playerName: null, favFood: null, newWord: null, wordMeaning: null };
  updateUI();
  speak("Ой! Я всё забыл! Давай знакомиться заново!");
}

updateUI();
if (memory.playerName) {
  speak("С возвращением, " + memory.playerName + "! Я так рад тебя видеть!");
}