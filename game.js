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
let pendingObjectId = null;

function saveMemory() {
  localStorage.setItem('sb_memory', JSON.stringify(memory));
  updateUI();
}

function updateUI() {
  document.getElementById('hunger').innerText = stats.hunger;
  document.getElementById('happy').innerText = stats.happy;
  let baseCount = Object.values(memory).filter(function(v) { return v !== null; }).length;
  let assocCount = (typeof learnedAssociations !== 'undefined') ? Object.keys(learnedAssociations).length : 0;
  let totalWords = baseCount + assocCount + (typeof vocab !== 'undefined' ? vocab.length : 0);
  document.getElementById('words-count').innerText = totalWords;
}

function askNewWord() {
  const inputArea = document.getElementById('input-area');
  const userInput = document.getElementById('user-input');
  userInput.value = "";
  pendingWord = null;
  currentQuestionKey = 'newWord';

  if (typeof currentState !== 'undefined') currentState = 'talking';

  const prompts = [
    "Ура! Я достал свой блокнотик! Напиши любое новое слово:",
    "Какое крутое слово с суши ты мне сегодня расскажешь?",
    "Я готов учить! Напиши слово, а потом объясни, что оно значит:"
  ];
  speak(prompts[Math.floor(Math.random() * prompts.length)]);
  inputArea.classList.add('active');
  userInput.focus();
}

function startDialogue() {
  const inputArea = document.getElementById('input-area');
  const userInput = document.getElementById('user-input');
  userInput.value = "";

  if (!memory.playerName) {
    currentQuestionKey = 'playerName';
    if (typeof currentState !== 'undefined') currentState = 'talking';
    speak("Я готов! А как тебя зовут, мой новый друг?");
    inputArea.classList.add('active');
    userInput.focus();
    return;
  }

  if (!memory.favFood) {
    currentQuestionKey = 'favFood';
    if (typeof currentState !== 'undefined') currentState = 'talking';
    speak(memory.playerName + ", я обожаю крабсбургеры! А какая твоя самая любимая еда?");
    inputArea.classList.add('active');
    userInput.focus();
    return;
  }

  if (typeof initiateDeepDialogue === 'function') {
    initiateDeepDialogue();
  } else {
    inputArea.classList.remove('active');
    speak(generateSmartStory(memory.playerName, memory.favFood));
  }
}

function submitAnswer() {
  const val = document.getElementById('user-input').value.trim();
  if (!val) return;

  const inputArea = document.getElementById('input-area');
  const userInput = document.getElementById('user-input');
  userInput.value = "";

  if (currentQuestionKey === 'deep_dialogue' && typeof handleDeepDialogueReply === 'function') {
    handleDeepDialogueReply(val);
    return;
  }

  if (currentQuestionKey === 'playerName') {
    memory.playerName = val;
    inputArea.classList.remove('active');
    currentQuestionKey = null;
    speak("Приятно познакомиться, " + val + "! Я запомнил твоё имя!");
    saveMemory();
    if (typeof endDialogueState === 'function') endDialogueState();
  } else if (currentQuestionKey === 'favFood') {
    memory.favFood = val.toLowerCase();
    inputArea.classList.remove('active');
    currentQuestionKey = null;
    speak("Ммм, " + memory.favFood + "! Надо попросить Сквидварда попробовать это!");
    saveMemory();
    if (typeof endDialogueState === 'function') endDialogueState();
  } else if (currentQuestionKey === 'newWord') {
    pendingWord = val;
    currentQuestionKey = 'wordMeaning';
    speak("«" + pendingWord + "» — звучит здорово! А что это значит?");
    userInput.focus();
  } else if (currentQuestionKey === 'wordMeaning') {
    const info = learnWordEntry(pendingWord, val);
    let grammarDesc = '';

    if (info.pos === 'adv') {
      grammarDesc = 'наречие (неизменяемое слово, отвечает на вопрос «как?»)';
    } else {
      const posText = info.pos === 'verb' ? 'глагол (действие)' : (info.pos === 'adj' ? 'прилагательное' : 'существительное');
      const numText = info.isPlural ? 'во множественном числе' : 'в единственном числе';
      grammarDesc = posText + ' ' + numText;
    }

    const toneText = info.tone === 'rude' ? ' Но звучит оно грубовато!' : (info.tone === 'kind' ? ' И оно очень доброе!' : '');

    inputArea.classList.remove('active');
    speak("Записал! «" + pendingWord + "» — это " + grammarDesc + "." + toneText);
    pendingWord = null;
    currentQuestionKey = null;
    if (typeof endDialogueState === 'function') endDialogueState();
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
  localStorage.removeItem('sb_assoc');
  localStorage.removeItem('sb_room');
  localStorage.removeItem('sb_neural_graph');
  memory = { playerName: null, favFood: null };
  vocab = [];
  if (typeof learnedAssociations !== 'undefined') learnedAssociations = {};
  if (typeof neuralGraph !== 'undefined') neuralGraph = {};
  if (typeof currentState !== 'undefined') currentState = 'idle';
  document.getElementById('input-area').classList.remove('active');
  updateUI();
  if (typeof renderRoom === 'function') renderRoom();
  speak("Ой! Я всё забыл и вернул комнату в исходный вид! Давай начинать заново!");
}

updateUI();
if (typeof renderRoom === 'function') renderRoom();
if (typeof startLifeCycle === 'function') startLifeCycle();

if (memory.playerName) {
  speak("С возвращением, " + memory.playerName + "! Я готов общаться и учить слова!");
}