const RUDE_ROOTS = [
  'дурак', 'туп', 'глуп', 'идиот', 'плох', 'урод', 'злой', 'ненавиж',
  'отстой', 'бред', 'чушь', 'беси', 'достал', 'заткни', 'фигн', 'хрен',
  'мусор', 'вонюч', 'лентяй', 'жадн', 'страшн', 'гад', 'мерзк', 'скучн'
];

const KIND_ROOTS = [
  'друг', 'добр', 'любл', 'красив', 'умн', 'крут', 'класс', 'супер',
  'мил', 'радост', 'счаст', 'весел', 'вкусн', 'помощ', 'спасиб', 'лучш',
  'прекрасн', 'замечательн', 'гений', 'молодец', 'нежн', 'тепл', 'уют'
];

let neuralGraph = JSON.parse(localStorage.getItem('sb_neural_graph')) || {};

function saveNeuralGraph() {
  localStorage.setItem('sb_neural_graph', JSON.stringify(neuralGraph));
}

function analyzeSentiment(text) {
  const lower = text.toLowerCase();
  let score = 0;

  RUDE_ROOTS.forEach(function(root) {
    if (lower.includes(root)) score -= 2;
  });

  KIND_ROOTS.forEach(function(root) {
    if (lower.includes(root)) score += 2;
  });

  if (score < 0) return 'rude';
  if (score > 0) return 'kind';
  return 'neutral';
}

function analyzeWordGrammar(word) {
  const w = word.toLowerCase().trim().replace(/[^а-яё-]/g, '');
  let pos = 'noun';
  let isPlural = false;

  const commonAdverbs = [
    'вчера', 'сегодня', 'завтра', 'всегда', 'никогда', 'иногда', 'теперь',
    'сейчас', 'потом', 'скоро', 'давно', 'рано', 'поздно', 'утром', 'вечером',
    'здесь', 'там', 'тут', 'везде', 'дома', 'далеко', 'близко', 'вверх', 'вниз',
    'очень', 'почти', 'совсем', 'вдруг', 'сразу', 'нарочно', 'случайно', 'тихо', 'громко'
  ];

  if (/(ть|ти|чь|ться|тся|ют|ят|ут|ат|ешь|ишь|ем|им|ете|ите)$/.test(w) && w.length > 3) {
    pos = 'verb';
    if (/(ют|ят|ут|ат|ем|им|ете|ите)$/.test(w)) isPlural = true;
  } else if (/(ый|ий|ой|ая|яя|ое|ее|ые|ие)$/.test(w) && w.length > 3) {
    pos = 'adj';
    if (/(ые|ие)$/.test(w)) isPlural = true;
  } else if (commonAdverbs.indexOf(w) !== -1 || (/(ски|цки|ому|ему|ью)$/.test(w) && w.length > 4) || (w.endsWith('о') && w.length > 4 && !/(окно|море|поле|небо|дело|слово|место|лицо|яйцо|кольцо|письмо)$/.test(w))) {
    pos = 'adv';
  } else {
    pos = 'noun';
    if (/(ы|и|ов|ев|ей)$/.test(w) && w.length > 3 && !/(ция|сия|ние|тие|ость)$/.test(w)) {
      isPlural = true;
    }
  }

  return {
    base: w,
    pos: pos,
    isPlural: isPlural,
    tone: analyzeSentiment(w)
  };
}

function inflectRussianWord(word, form) {
  const w = word.toLowerCase().trim();
  if (!w) return word;

  if (form === 'plural') {
    if (/[кхгшщжч]$/.test(w)) return w + 'и';
    if (w.endsWith('а')) {
      const stem = w.slice(0, -1);
      return /[кхгшщжч]$/.test(stem) ? stem + 'и' : stem + 'ы';
    }
    if (w.endsWith('я')) return w.slice(0, -1) + 'и';
    if (w.endsWith('ь')) return w.slice(0, -1) + 'и';
    if (w.endsWith('й')) return w.slice(0, -1) + 'и';
    if (w.endsWith('о')) return w.slice(0, -1) + 'а';
    if (w.endsWith('е')) return w.slice(0, -1) + 'я';
    return w + 'ы';
  }

  if (form === 'singular') {
    if (w.endsWith('ы')) return w.slice(0, -1);
    if (w.endsWith('и')) {
      const stem = w.slice(0, -1);
      return /[кхгшщжч]$/.test(stem) ? stem + 'а' : stem;
    }
    return w;
  }

  if (form === 'accusative') {
    if (w.endsWith('а')) return w.slice(0, -1) + 'у';
    if (w.endsWith('я')) return w.slice(0, -1) + 'ю';
    return w;
  }

  return w;
}

function linkConcepts(wordsArray, contextTone) {
  const cleanWords = wordsArray
    .map(function(w) { return w.toLowerCase().replace(/[^а-яё-]/g, ''); })
    .filter(function(w) { return w.length > 2; });

  cleanWords.forEach(function(w1) {
    if (!neuralGraph[w1]) {
      const g = analyzeWordGrammar(w1);
      neuralGraph[w1] = {
        pos: g.pos,
        tone: contextTone || g.tone,
        links: {},
        count: 0
      };
    }
    neuralGraph[w1].count += 1;

    cleanWords.forEach(function(w2) {
      if (w1 !== w2) {
        neuralGraph[w1].links[w2] = (neuralGraph[w1].links[w2] || 0) + 1;
      }
    });
  });

  saveNeuralGraph();
}

function getStrongestAssociation(word) {
  const w = word.toLowerCase().trim();
  const node = neuralGraph[w];
  if (!node || !node.links) return null;

  let bestWord = null;
  let maxWeight = 0;
  Object.keys(node.links).forEach(function(linkedWord) {
    if (node.links[linkedWord] > maxWeight) {
      maxWeight = node.links[linkedWord];
      bestWord = linkedWord;
    }
  });
  return bestWord;
}