let vocab = JSON.parse(localStorage.getItem('sb_vocab')) || [];
let pendingWord = null;

function saveVocab() {
  localStorage.setItem('sb_vocab', JSON.stringify(vocab));
  if (typeof updateUI === 'function') updateUI();
}

function learnWordEntry(word, meaning) {
  const gram = analyzeWordGrammar(word);
  const meaningTone = analyzeSentiment(meaning);
  const finalTone = gram.tone !== 'neutral' ? gram.tone : meaningTone;

  const allTokens = [word].concat(meaning.split(/\s+/));
  linkConcepts(allTokens, finalTone);

  vocab.push({
    word: word.trim(),
    meaning: meaning.toLowerCase().trim(),
    pos: gram.pos,
    isPlural: gram.isPlural,
    tone: finalTone
  });

  saveVocab();
  return { pos: gram.pos, isPlural: gram.isPlural, tone: finalTone };
}

function getRandomWordObj() {
  if (vocab.length === 0) return null;
  return vocab[Math.floor(Math.random() * vocab.length)];
}

// Получить случайное доброе или нейтральное слово нужной части речи
function getCleanWordByPos(targetPos) {
  const list = vocab.filter(function(item) {
    return item.pos === targetPos && item.tone !== 'rude';
  });
  if (list.length === 0) return null;
  return list[Math.floor(Math.random() * list.length)];
}

// Умный конструктор комбинаций из разных частей речи
function buildSmartCombination(name) {
  const adv = getCleanWordByPos('adv');
  const verb = getCleanWordByPos('verb');
  const adj = getCleanWordByPos('adj');
  const noun = getCleanWordByPos('noun');

  const combos = [];

  // 1. Наречие + Глагол ("весело мечтать")
  if (adv && verb) {
    const a = adv.word.toLowerCase();
    const v = verb.word.toLowerCase();
    combos.push(name + ", мы с Патриком придумали новое занятие: будем " + a + " " + v + "! Присоединишься?");
    combos.push("Мистер Крабс сказал, что в Красти Краб нужно работать, а не " + a + " " + v + "!");
  }

  // 2. Прилагательное + Существительное ("огромный ананас")
  if (adj && noun) {
    const ad = adj.word.toLowerCase();
    const nSingle = noun.isPlural ? inflectRussianWord(noun.word, 'singular') : noun.word.toLowerCase();
    combos.push("Мне сегодня приснился невероятно " + ad + " «" + nSingle + "» прямо посреди Бикини Боттом!");
  }

  // 3. Глагол + Существительное в винительном падеже ("изучать медузу")
  if (verb && noun) {
    const v = verb.word.toLowerCase();
    const nSingle = noun.isPlural ? inflectRussianWord(noun.word, 'singular') : noun.word.toLowerCase();
    const nAcc = inflectRussianWord(nSingle, 'accusative');
    combos.push("Сэнди научила меня каратэ, а я научил её " + v + " «" + nAcc + "»!");
  }

  if (combos.length === 0) return null;
  return combos[Math.floor(Math.random() * combos.length)];
}

function generateSmartStory(playerName, favFood) {
  const name = playerName || "друг";

  if (vocab.length === 0) {
    return name + ", научи меня какому-нибудь слову! Нажми «📚 Учить», и я разберу его по правилам русского языка!";
  }

  // В 55% случаев пробуем объединить два разных слова в умную фразу!
  if (vocab.length >= 2 && Math.random() < 0.55) {
    const comboPhrase = buildSmartCombination(name);
    if (comboPhrase) return comboPhrase;
  }

  const wObj = getRandomWordObj();
  const w = wObj.word.toLowerCase();
  const m = wObj.meaning;
  const pos = wObj.pos || 'noun';
  const tone = wObj.tone || 'neutral';

  if (tone === 'rude') {
    return "Ой-ой, " + name + "... Слово «" + w + "» звучит как-то грубо (" + m + "). Давай лучше говорить друг другу добрые слова!";
  }

  if (pos === 'verb') {
    const verbPhrases = [
      name + ", представляешь, мы с Патриком весь день пытались " + w + "! Это же значит " + m + "!",
      "Мистер Крабс сказал: «Спанч Боб, на кухне нужно жарить крабсбургеры, а не " + w + "!»",
      "Я спросил у Гэри, умеет ли он " + w + ", а он ответил только «Мяу»!"
    ];
    return verbPhrases[Math.floor(Math.random() * verbPhrases.length)];
  }

  if (pos === 'adj') {
    return "Сквидвард сегодня такой " + w + "! Прямо воплощение слова «" + m + "», бахахаха!";
  }

  if (pos === 'adv') {
    const advPhrases = [
      name + ", я сегодня жарил крабсбургеры так " + w + "! Мистер Крабс даже удивился!",
      "Патрик сказал, что если ловить медуз " + w + " (" + m + "), то они сами прыгнут в сачок!",
      "Сквидвард играет на кларнете слишком грустно, а я люблю делать всё " + w + "!"
    ];
    return advPhrases[Math.floor(Math.random() * advPhrases.length)];
  }

  const singleForm = wObj.isPlural ? inflectRussianWord(w, 'singular') : w;
  const pluralForm = wObj.isPlural ? w : inflectRussianWord(w, 'plural');
  const accForm = inflectRussianWord(singleForm, 'accusative');

  const assoc = getStrongestAssociation(w);
  const assocHint = assoc ? " Кстати, это слово у меня в голове связано с «" + assoc + "»!" : "";

  const nounPhrases = [
    "Смотри, " + name + ": если один — это «" + singleForm + "», а когда их много — это уже «" + pluralForm + "»!" + assocHint,
    "Сегодня на поляне медуз я увидел настоящую «" + accForm + "» (" + m + ")!" + assocHint,
    "Патрик мечтает собрать целую коллекцию, где будут одни «" + pluralForm + "»!" + assocHint
  ];

  return nounPhrases[Math.floor(Math.random() * nounPhrases.length)];
}

function toggleNotebook() {
  const modal = document.getElementById('notebook-modal');
  const listEl = document.getElementById('vocab-list');

  if (modal.style.display === 'flex') {
    modal.style.display = 'none';
    return;
  }

  const posNames = { noun: 'Сущ.', verb: 'Глагол', adj: 'Прил.', adv: 'Наречие' };
  const toneIcons = { kind: '💛 Доброе', rude: '💢 Грубое', neutral: '📘 Обычное' };

  listEl.innerHTML = "";
  if (vocab.length === 0) {
    listEl.innerHTML = "<div style='text-align:center; color:#666; padding:20px;'>Блокнот пока пуст! Нажми «📚 Учить», чтобы научить Спанч Боба первому слову.</div>";
  } else {
    vocab.forEach(function(item, index) {
      const pName = posNames[item.pos] || 'Слово';
      const tIcon = toneIcons[item.tone] || '📘';
      const numLabel = item.isPlural ? 'мн.ч.' : 'ед.ч.';
      const row = document.createElement('div');
      row.className = 'vocab-item';
      row.innerHTML = "<div><b>" + (index + 1) + ". " + item.word + "</b> — " + item.meaning +
                      "<div style='font-size:11px; color:#666;'>" + pName + " (" + numLabel + ") • " + tIcon + "</div></div>" +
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