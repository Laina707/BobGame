const tg = window.Telegram ? window.Telegram.WebApp : null;
if (tg) {
  tg.ready();
  tg.expand();
}

let memory = JSON.parse(localStorage.getItem('sb_memory')) || {
  playerName: (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) ? tg.initDataUnsafe.user.first_name : null,
  favFood: null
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
  let baseCount = Object.values(memory).filter(function(v) { return v !== null; }).length;
  let totalWords = baseCount + (typeof vocab !== 'undefined' ? vocab.length : 0);
  document.getElementById('words-count').innerText = totalWords;
}

// Запустить обучение новому слову (кнопка "Учить слово")
function askNewWord() {
  const inputArea = document.getElementById('input-area');
  const userInput = document.getElementById('user-input');
  userInput.value = "";
  pendingWord = null;
  currentQuestionKey = 'newWord';

  const prompts = [
    "Ура! Я достал свой блокнотик! Напиши любое новое слово:",
    "Какое крутое слово с суши ты мне сегодня расскажешь?",
    "Я готов учить! Напиши слово, а потом объясни, что оно значит:"
  ];
  speak(prompts[Math.floor(Math.random() * prompts.length)]);
  inputArea.classList.add('active');
  userInput.focus();
}

// Обычный разговор (кнопка "Поболтать")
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

  inputArea.classList.remove('active');
  const story = generateSmartStory(memory.playerName, memory.favFood);
  speak(story);
  stats.happy = Math.min(100, stats.happy + 5);
  updateUI();
}

function submitAnswer() {
  const val = document.getElementById('user-input').value.trim();
  if (!val) return;

  const inputArea = document.getElementById('input-area');
  const userInput = document.getElementById('user-input');
  userInput.value = "";

  if (currentQuestionKey === 'playerName') {
    memory.playerName = val;
    inputArea.classList.remove('active');
    currentQuestionKey = null;
    speak("Приятно познакомиться, " + val + "! Я запомнил твоё имя!");
    saveMemory();
  } else if (currentQuestionKey === 'favFood') {
    memory.favFood = val.toLowerCase();
    inputArea.classList.remove('active');
    currentQuestionKey = null;
    speak("Ммм, " + memory.favFood + "! Надо попросить Сквидварда попробовать это!");
    saveMemory();
  } else if (currentQuestionKey === 'newWord') {
    pendingWord = val;
    currentQuestionKey = 'wordMeaning';
    speak("«" + pendingWord + "» — звучит здорово! А что это значит?");
    userInput.focus();
  } else if (currentQuestionKey === 'wordMeaning') {
    vocab.push({ word: pendingWord, meaning: val.toLowerCase() });
    saveVocab();
    inputArea.classList.remove('active');
    speak("Записал в блокнотик! Теперь я знаю «" + pendingWord + "» (" + val.toLowerCase() + ")!");
    pendingWord = null;
    currentQuestionKey = null;
  }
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
  localStorage.removeItem('sb_vocab');
  memory = { playerName: null, favFood: null };
  vocab = [];
  updateUI();
  speak("Ой! Мой блокнотик стал пустым! Давай учить слова заново!");
}

updateUI();
if (memory.playerName) {
  speak("С возвращением, " + memory.playerName + "! Я выучил уже " + vocab.length + " слов!");
}
