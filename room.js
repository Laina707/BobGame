// Состояние комнаты и купленных предметов
let roomState = JSON.parse(localStorage.getItem('sb_room')) || {
  wall: 'pineapple',
  floor: 'sand',
  ceiling: 'wood',
  ownedFurniture: ['chair', 'tv', 'gary', 'weights'], // Стартовый набор мебели
  activeFurniture: ['chair', 'tv', 'gary', 'weights']
};

// Варианты отделки (обои, пол, потолок)
const ROOM_STYLES = {
  walls: {
    pineapple: { name: 'Ананас', bg: 'radial-gradient(circle, #fff8dc 20%, #f3d060 100%)' },
    ocean:     { name: 'Океан',  bg: 'linear-gradient(180deg, #a8e6ff 0%, #56ccf2 100%)' },
    krusty:    { name: 'Красти', bg: 'repeating-linear-gradient(90deg, #ffe5d9, #ffe5d9 25px, #ffcad4 25px, #ffcad4 50px)' }
  },
  floors: {
    sand:      { name: 'Песок',  bg: '#e6c27a' },
    bamboo:    { name: 'Бамбук', bg: '#b07d48' },
    checker:   { name: 'Плитка', bg: 'repeating-linear-gradient(45deg, #ddd 0 15px, #fff 15px 30px)' }
  },
  ceilings: {
    wood:      { name: 'Балки',  bg: '#8b5a2b' },
    sky:       { name: 'Вода',   bg: '#1ca3ec' },
    coral:     { name: 'Коралл', bg: '#ff758f' }
  }
};

// Функциональная мебель (координаты X в % по комнате и действия)
const FURNITURE_DB = {
  chair: {
    id: 'chair',
    name: 'Кресло-круг',
    icon: '🛟',
    x: 18,
    actionText: 'отдыхает в кресле',
    onInteract: function() {
      stats.happy = Math.min(100, stats.happy + 8);
      updateUI();
      return "Ох, как мягко в моём кресле-спасательном круге!";
    }
  },
  tv: {
    id: 'tv',
    name: 'Телевизор',
    icon: '📺',
    x: 42,
    actionText: 'смотрит шоу Морского Супермена',
    onInteract: function() {
      const word = (typeof getRandomWordObj === 'function') ? getRandomWordObj() : null;
      if (word) {
        return "По телевизору сейчас показывают передачу про «" + word.word + "»! Это же " + word.meaning + "!";
      }
      return "Ура! По телевизору идут приключения Морского Супермена и Очкарика!";
    }
  },
  gary: {
    id: 'gary',
    name: 'Миска Гэри',
    icon: '🐌',
    x: 68,
    actionText: 'болтает с Гэри',
    onInteract: function() {
      stats.happy = Math.min(100, stats.happy + 10);
      updateUI();
      return "Гэри говорит: «Мяу!» Он передаёт тебе привет!";
    }
  },
  weights: {
    id: 'weights',
    name: 'Штанга-мишки',
    icon: '🧸',
    x: 86,
    actionText: 'качает мускулы плюшевыми мишками',
    onInteract: function() {
      stats.hunger = Math.max(10, stats.hunger - 5);
      updateUI();
      return "Раз-два! Я поднимаю целых два плюшевых мишки! Ух, аж проголодался!";
    }
  }
};

function saveRoom() {
  localStorage.setItem('sb_room', JSON.stringify(roomState));
}

// Отрисовка отделки и предметов в комнате
function renderRoom() {
  const roomEl = document.getElementById('room-area');
  const floorEl = document.getElementById('room-floor');
  const ceilingEl = document.getElementById('room-ceiling');
  const itemsLayer = document.getElementById('furniture-layer');

  if (!roomEl) return;

  roomEl.style.background = ROOM_STYLES.walls[roomState.wall].bg;
  floorEl.style.background = ROOM_STYLES.floors[roomState.floor].bg;
  ceilingEl.style.background = ROOM_STYLES.ceilings[roomState.ceiling].bg;

  itemsLayer.innerHTML = "";
  roomState.activeFurniture.forEach(function(itemId) {
    const item = FURNITURE_DB[itemId];
    if (!item) return;

    const div = document.createElement('div');
    div.className = 'furniture-item';
    div.style.left = item.x + '%';
    div.innerHTML = "<div class='f-icon'>" + item.icon + "</div><div class='f-label'>" + item.name + "</div>";
    div.onclick = function() {
      interactWithFurniture(itemId);
    };
    itemsLayer.appendChild(div);
  });
}

// Взаимодействие с предметом (по клику игрока или когда Спанч Боб сам подошёл)
function interactWithFurniture(itemId) {
  const item = FURNITURE_DB[itemId];
  if (!item) return;

  // Двигаем Спанч Боба к предмету
  if (typeof moveSpongeBobTo === 'function') {
    moveSpongeBobTo(item.x);
  }

  const reply = item.onInteract();
  speak(reply);
}

// Смена обоев / пола / потолка по кругу (для удобного тестирования)
function cycleDecor(type) {
  if (type === 'wall') {
    const keys = Object.keys(ROOM_STYLES.walls);
    roomState.wall = keys[(keys.indexOf(roomState.wall) + 1) % keys.length];
    speak("Ого! Новые обои в стиле «" + ROOM_STYLES.walls[roomState.wall].name + "»!");
  } else if (type === 'floor') {
    const keys = Object.keys(ROOM_STYLES.floors);
    roomState.floor = keys[(keys.indexOf(roomState.floor) + 1) % keys.length];
    speak("Какой классный пол: «" + ROOM_STYLES.floors[roomState.floor].name + "»!");
  } else if (type === 'ceiling') {
    const keys = Object.keys(ROOM_STYLES.ceilings);
    roomState.ceiling = keys[(keys.indexOf(roomState.ceiling) + 1) % keys.length];
    speak("Посмотри наверх! Потолок теперь «" + ROOM_STYLES.ceilings[roomState.ceiling].name + "»!");
  }
  saveRoom();
  renderRoom();
}