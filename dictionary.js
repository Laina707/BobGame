// База знаний Спанч Боба (Doko Demo Issyo механика)
let vocab = JSON.parse(localStorage.getItem('sb_vocab')) || [];
let pendingWord = null;

function saveVocab() {
  localStorage.setItem('sb_vocab', JSON.stringify(vocab));
  if (typeof updateUI === 'function') updateUI();
}

// Получить случайное выученное слово из списка
function getRandomWordObj() {
  if (vocab.length === 0) return null;
  return vocab[Math.floor(Math.random() * vocab.length)];
}

// Генерация умной фразы со случайными словами из словаря
function generateSmartStory(playerName, favFood) {
  const name = playerName || "друг";
  const food = favFood || "крабсбургер";

  if (vocab.length === 0) {
    return name + ", научи меня какому-нибудь новому слову! Нажми кнопку «Учить слово»!";
  }

  const w1 = getRandomWordObj();
  const w2 = vocab.length > 1 ? getRandomWordObj() : w1;

  const templates = [
    "Сегодня Патрик спросил меня, что такое «" + w1.word + "». Я важно ответил: это " + w1.meaning + "!",
    "Бахахаха! Представляешь, " + name + ", Мистер Крабс хочет продавать «" + w1.word + "» в Красти Краб за 5 долларов!",
    "Я сочинил песню для Гэри: «Мяу-мяу, " + w1.word + ", это ведь " + w1.meaning + "!»",
    "Сквидвард сказал, что я веду себя как «" + w1.word + "». Но я-то знаю, что это " + w1.meaning + ", так что это комплимент!",
    name + ", если смешать " + food + " и «" + w1.word + "», получится настоящий «" + w2.word + "»!",
    "На уроке вождения у миссис Пафф я перепутал педаль газа и крикнул: «" + w1.word.toUpperCase() + "!»"
  ];

  return templates[Math.floor(Math.random() * templates.length)];
}

// Открыть / закрыть блокнот со словами
function toggleNotebook() {
  const modal = document.getElementById('notebook-modal');
  const listEl = document.getElementById('vocab-list');

  if (modal.style.display === 'flex') {
    modal.style.display = 'none';
    return;
  }

  listEl.innerHTML = "";
  if (vocab.length === 0) {
    listEl.innerHTML = "<div style='text-align:center; color:#666; padding:20px;'>Блокнот пока пуст! Нажми «Учить слово», чтобы научить Спанч Боба первому слову.</div>";
  } else {
    vocab.forEach(function(item, index) {
      const row = document.createElement('div');
      row.className = 'vocab-item';
      row.innerHTML = "<div><b>" + (index + 1) + ". " + item.word + "</b> — " + item.meaning + "</div>" +
                      "<button class='del-btn' onclick='deleteWord(" + index + ")'>✖</button>";
      listEl.appendChild(row);
    });
  }

  modal.style.display = 'flex';
}

function deleteWord(index) {
  vocab.splice(index, 1);
  saveVocab();
  toggleNotebook();
  toggleNotebook();
}
