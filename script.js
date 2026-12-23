
// ==========================================
// My To Do
// ==========================================

const $ = id => document.getElementById(id);

const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#039;"
}[char]));

let todos = JSON.parse(localStorage.getItem("myTodos") || "[]");

const categoryNames = {
  study: "勉強",
  school: "学校",
  club: "部活",
  private: "プライベート",
  other: "その他"
};

const priorityNames = {
  high: "高",
  medium: "中",
  low: "低"
};

function saveTodos() {
  localStorage.setItem("myTodos", JSON.stringify(todos));
}

function todayString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function renderTodos() {
  const list = $("todoList");
  const search = $("searchInput").value.toLowerCase();
  const category = $("categoryFilter").value;
  const priority = $("priorityFilter").value;
  const sort = $("sortSelect").value;

  let filtered = todos.filter(todo => {
    const matchesSearch =
      todo.title.toLowerCase().includes(search) ||
      (todo.memo || "").toLowerCase().includes(search);

    return matchesSearch &&
      (category === "all" || todo.category === category) &&
      (priority === "all" || todo.priority === priority);
  });

  filtered.sort((a, b) => {
    if (sort === "newest") return b.createdAt - a.createdAt;
    if (!a.deadline) return 1;
    if (!b.deadline) return -1;
    return a.deadline.localeCompare(b.deadline);
  });

  list.innerHTML = "";

  $("emptyMessage").hidden = filtered.length !== 0;

  filtered.forEach(todo => {
    const li = document.createElement("li");
    li.className = "todo-item";

    if (todo.completed) li.classList.add("completed");
    if (!todo.completed && todo.deadline && todo.deadline < todayString()) {
      li.classList.add("overdue");
    } else if (!todo.completed && todo.deadline === todayString()) {
      li.classList.add("due-today");
    }

    li.innerHTML = `
      <input class="todo-check" type="checkbox"
        ${todo.completed ? "checked" : ""}
        aria-label="完了">
      <div class="todo-main">
        <div class="todo-title">${escapeHTML(todo.title)}</div>
        <div class="todo-meta">
          ${todo.deadline ? "📅 " + escapeHTML(todo.deadline) : "期限なし"}
          ・${categoryNames[todo.category] || "その他"}
          ・<span class="priority-${todo.priority}">
            優先度：${priorityNames[todo.priority] || "中"}
          </span>
        </div>
        ${todo.memo ? `<div class="todo-memo">${escapeHTML(todo.memo)}</div>` : ""}
      </div>
      <div class="todo-actions">
        <button class="edit-button">編集</button>
        <button class="delete-button">削除</button>
      </div>
    `;

    li.querySelector(".todo-check").addEventListener("change", e => {
      todo.completed = e.target.checked;
      saveTodos();
      renderAll();
    });

    li.querySelector(".edit-button").addEventListener("click", () => {
      const title = prompt("ToDoの内容を編集", todo.title);
      if (title === null) return;
      if (!title.trim()) return alert("内容を入力してね！");

      const memo = prompt("メモを編集", todo.memo || "");
      if (memo === null) return;

      todo.title = title.trim();
      todo.memo = memo;
      saveTodos();
      renderAll();
    });

    li.querySelector(".delete-button").addEventListener("click", () => {
      if (!confirm("このToDoを削除する？")) return;
      todos = todos.filter(t => t.id !== todo.id);
      saveTodos();
      renderAll();
    });

    list.appendChild(li);
  });

  const completed = todos.filter(t => t.completed).length;
  const remaining = todos.length - completed;
  const percent = todos.length ? Math.round(completed / todos.length * 100) : 0;

  $("remainingCount").textContent = remaining;
  $("completedCount").textContent = completed;
  $("totalCount").textContent = todos.length;
  $("progressText").textContent = percent + "%";
  $("progressFill").style.width = percent + "%";

  renderCalendar();
}

function addTodo() {
  const title = $("todoInput").value.trim();

  if (!title) {
    alert("ToDoを入力してね！");
    return;
  }

  // 隠しコマンド
  if (title === "ゲーム") {
    $("secretPanel").hidden = false;
    $("gameArea").hidden = true;
    $("todoInput").value = "";

    $("secretPanel").scrollIntoView({
      behavior: "smooth",
      block: "center"
    });

    alert("🎉 シークレットゲームを発見！");
    return;
  }

  todos.push({
    id: Date.now() + Math.random(),
    title,
    deadline: $("deadlineInput").value,
    priority: $("priorityInput").value,
    category: $("categoryInput").value,
    memo: $("memoInput").value.trim(),
    completed: false,
    createdAt: Date.now()
  });

  saveTodos();

  $("todoInput").value = "";
  $("deadlineInput").value = "";
  $("memoInput").value = "";

  renderAll();
}

$("addButton").addEventListener("click", addTodo);
$("todoInput").addEventListener("keydown", e => {
  if (e.key === "Enter") addTodo();
});

["searchInput", "categoryFilter", "priorityFilter", "sortSelect"]
  .forEach(id => $(id).addEventListener("input", renderTodos));


// ==========================================
// カレンダー
// ==========================================

let calendarDate = new Date();

function renderCalendar() {
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();

  $("calendarTitle").textContent = `${year}年 ${month + 1}月`;

  const calendar = $("calendar");
  calendar.innerHTML = "";

  ["日", "月", "火", "水", "木", "金", "土"].forEach(day => {
    const el = document.createElement("div");
    el.className = "calendar-weekday";
    el.textContent = day;
    calendar.appendChild(el);
  });

  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();

  for (let i = 0; i < firstDay; i++) {
    calendar.appendChild(document.createElement("div"));
  }

  for (let day = 1; day <= lastDate; day++) {
    const dateString =
      `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    const tasks = todos.filter(t => t.deadline === dateString);
    const el = document.createElement("div");
    el.className = "calendar-day";

    if (dateString === todayString()) el.classList.add("today");
    if (tasks.length) el.classList.add("has-task");

    el.innerHTML = `
      <strong>${day}</strong>
      ${tasks.length ? `<small>${tasks.length}件の予定</small>` : ""}
    `;

    el.title = tasks.map(t => t.title).join("\n");
    calendar.appendChild(el);
  }
}

$("prevMonth").addEventListener("click", () => {
  calendarDate.setMonth(calendarDate.getMonth() - 1);
  renderCalendar();
});

$("nextMonth").addEventListener("click", () => {
  calendarDate.setMonth(calendarDate.getMonth() + 1);
  renderCalendar();
});


// ==========================================
// タイマー
// ==========================================

let stopwatchSeconds = 0;
let stopwatchInterval = null;
let countdownSeconds = 300;
let countdownInterval = null;

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  return [h, m, s].map(n => String(n).padStart(2, "0")).join(":");
}

function formatCountdown(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

$("startStopwatch").addEventListener("click", () => {
  if (stopwatchInterval) {
    clearInterval(stopwatchInterval);
    stopwatchInterval = null;
    $("startStopwatch").textContent = "再開";
  } else {
    stopwatchInterval = setInterval(() => {
      stopwatchSeconds++;
      $("stopwatchDisplay").textContent = formatTime(stopwatchSeconds);
    }, 1000);
    $("startStopwatch").textContent = "ストップ";
  }
});

$("resetStopwatch").addEventListener("click", () => {
  clearInterval(stopwatchInterval);
  stopwatchInterval = null;
  stopwatchSeconds = 0;
  $("stopwatchDisplay").textContent = "00:00:00";
  $("startStopwatch").textContent = "スタート";
});

$("stopwatchTab").addEventListener("click", () => {
  $("stopwatchArea").hidden = false;
  $("countdownArea").hidden = true;
  $("stopwatchTab").classList.add("active");
  $("countdownTab").classList.remove("active");
});

$("countdownTab").addEventListener("click", () => {
  $("stopwatchArea").hidden = true;
  $("countdownArea").hidden = false;
  $("countdownTab").classList.add("active");
  $("stopwatchTab").classList.remove("active");
});

function updateCountdownDisplay() {
  $("countdownDisplay").textContent = formatCountdown(countdownSeconds);
}

$("startCountdown").addEventListener("click", () => {
  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
    $("startCountdown").textContent = "再開";
    return;
  }

  if (countdownSeconds <= 0) {
    countdownSeconds =
      Math.max(0, Number($("timerMinutes").value) * 60 +
      Number($("timerSeconds").value));
  }

  if (countdownSeconds <= 0) {
    alert("時間を設定してね！");
    return;
  }

  $("startCountdown").textContent = "一時停止";

  countdownInterval = setInterval(() => {
    countdownSeconds--;
    updateCountdownDisplay();

    if (countdownSeconds <= 0) {
      clearInterval(countdownInterval);
      countdownInterval = null;
      $("startCountdown").textContent = "スタート";
      alert("⏰ 時間だよ！");
    }
  }, 1000);
});

$("resetCountdown").addEventListener("click", () => {
  clearInterval(countdownInterval);
  countdownInterval = null;

  countdownSeconds =
    Math.max(0, Number($("timerMinutes").value) * 60 +
    Number($("timerSeconds").value));

  updateCountdownDisplay();
  $("startCountdown").textContent = "スタート";
});


// ==========================================
// ミニゲーム共通
// ==========================================

let gameCleanup = null;

function closeGame() {
  if (gameCleanup) gameCleanup();
  gameCleanup = null;
  $("gameArea").hidden = true;
  $("gameContent").innerHTML = "";
}

$("closeGameButton").addEventListener("click", closeGame);

document.querySelectorAll("[data-game]").forEach(button => {
  button.addEventListener("click", () => {
    closeGame();
    $("gameArea").hidden = false;

    const game = button.dataset.game;
    const names = {
      ttt: "○×ゲーム",
      number: "数字当て",
      memory: "記憶ゲーム",
      snake: "スネーク",
      rpg: "勇者の冒険 RPG"
    };

    $("gameTitle").textContent = names[game];

    if (game === "ttt") startTicTacToe();
    if (game === "number") startNumberGame();
    if (game === "memory") startMemoryGame();
    if (game === "snake") startSnakeGame();
    if (game === "rpg") startRPG();

    $("gameArea").scrollIntoView({ behavior: "smooth", block: "start" });
  });
});


// ==========================================
// 1. ○×ゲーム
// ==========================================

function startTicTacToe() {
  const area = $("gameContent");

  let board = Array(9).fill("");
  let finished = false;

  area.innerHTML = `
    <div class="game-card">
      <p id="tttMessage">あなたは ○！ コンピューターは × だよ。</p>
      <div class="ttt-board" id="tttBoard"></div>
      <button id="tttReset" class="primary">もう一度遊ぶ</button>
    </div>
  `;

  const wins = [
    [0,1,2], [3,4,5], [6,7,8],
    [0,3,6], [1,4,7], [2,5,8],
    [0,4,8], [2,4,6]
  ];

  function winner() {
    for (const line of wins) {
      const [a,b,c] = line;
      if (board[a] && board[a] === board[b] && board[b] === board[c]) {
        return board[a];
      }
    }
    if (board.every(Boolean)) return "draw";
    return null;
  }

  function render() {
    const boardEl = $("tttBoard");
    boardEl.innerHTML = "";

    board.forEach((value, index) => {
      const button = document.createElement("button");
      button.className = "ttt-cell";
      button.textContent = value;
      button.addEventListener("click", () => playerMove(index));
      boardEl.appendChild(button);
    });
  }

  function checkEnd() {
    const result = winner();
    if (!result) return false;

    finished = true;
    $("tttMessage").textContent =
      result === "draw" ? "引き分け！" :
      result === "○" ? "🎉 あなたの勝ち！" : "コンピューターの勝ち！";

    return true;
  }

  function playerMove(index) {
    if (finished || board[index]) return;

    board[index] = "○";
    render();

    if (checkEnd()) return;

    const empty = board.map((v, i) => v ? null : i).filter(v => v !== null);
    const move = empty[Math.floor(Math.random() * empty.length)];

    board[move] = "×";
    render();
    checkEnd();
  }

  function reset() {
    board = Array(9).fill("");
    finished = false;
    $("tttMessage").textContent = "あなたは ○！ コンピューターは × だよ。";
    render();
  }

  $("tttReset").addEventListener("click", reset);
  render();
}


// ==========================================
// 2. 数字当てゲーム
// ==========================================

function startNumberGame() {
  let answer = Math.floor(Math.random() * 100) + 1;
  let tries = 0;

  $("gameContent").innerHTML = `
    <div class="game-card">
      <p>1から100までの数字を当てよう！</p>
      <div class="number-display">？</div>
      <input id="guessInput" type="number" min="1" max="100" placeholder="数字を入力">
      <button id="guessButton" class="primary">予想する</button>
      <p id="guessMessage">何回で当てられるかな？</p>
      <p id="guessCount">挑戦回数：0回</p>
      <button id="guessReset">もう一度</button>
    </div>
  `;

  function reset() {
    answer = Math.floor(Math.random() * 100) + 1;
    tries = 0;
    $("guessMessage").textContent = "新しい数字に挑戦！";
    $("guessCount").textContent = "挑戦回数：0回";
    $("guessInput").value = "";
    $("guessInput").disabled = false;
  }

  $("guessButton").addEventListener("click", () => {
    const value = Number($("guessInput").value);

    if (!Number.isInteger(value) || value < 1 || value > 100) {
      $("guessMessage").textContent = "1〜100の整数を入力してね。";
      return;
    }

    tries++;
    $("guessCount").textContent = `挑戦回数：${tries}回`;

    if (value === answer) {
      $("guessMessage").textContent = `🎉 正解！ ${tries}回で当たった！`;
      $("guessInput").disabled = true;
    } else if (value < answer) {
      $("guessMessage").textContent = "もっと大きい数字だよ！";
    } else {
      $("guessMessage").textContent = "もっと小さい数字だよ！";
    }
  });

  $("guessReset").addEventListener("click", reset);
}


// ==========================================
// 3. 記憶ゲーム
// ==========================================

function startMemoryGame() {
  const symbols = ["🍎", "🍋", "🍇", "🍒", "⭐", "🌙", "🐱", "🌸"];
  let cards = [...symbols, ...symbols].sort(() => Math.random() - 0.5);
  let opened = [];
  let matched = [];
  let locked = false;
  let moves = 0;

  $("gameContent").innerHTML = `
    <div class="game-card">
      <p>同じ絵柄のカードを見つけよう！</p>
      <p id="memoryMoves">挑戦回数：0回</p>
      <div class="memory-board" id="memoryBoard"></div>
      <p id="memoryMessage">全部のペアを見つけよう！</p>
      <button id="memoryReset">もう一度</button>
    </div>
  `;

  function render() {
    const board = $("memoryBoard");
    board.innerHTML = "";

    cards.forEach((symbol, index) => {
      const button = document.createElement("button");
      button.className = "memory-card";
      button.textContent =
        matched.includes(index) || opened.includes(index) ? symbol : "?";

      button.disabled = matched.includes(index) || opened.includes(index);
      button.addEventListener("click", () => flip(index));
      board.appendChild(button);
    });
  }

  function flip(index) {
    if (locked || opened.includes(index) || matched.includes(index)) return;

    opened.push(index);
    render();

    if (opened.length === 2) {
      moves++;
      $("memoryMoves").textContent = `挑戦回数：${moves}回`;

      if (cards[opened[0]] === cards[opened[1]]) {
        matched.push(...opened);
        opened = [];
        render();

        if (matched.length === cards.length) {
          $("memoryMessage").textContent = `🎉 全部そろった！ ${moves}回でクリア！`;
        }
      } else {
        locked = true;
        setTimeout(() => {
          opened = [];
          locked = false;
          render();
        }, 800);
      }
    }
  }

  function reset() {
    cards = [...symbols, ...symbols].sort(() => Math.random() - 0.5);
    opened = [];
    matched = [];
    locked = false;
    moves = 0;
    $("memoryMoves").textContent = "挑戦回数：0回";
    $("memoryMessage").textContent = "全部のペアを見つけよう！";
    render();
  }

  $("memoryReset").addEventListener("click", reset);
  render();
}


// ==========================================
// 4. スネークゲーム
// ==========================================

function startSnakeGame() {
  const area = $("gameContent");

  area.innerHTML = `
    <div class="game-card">
      <p>矢印キーでヘビを動かそう！</p>
      <canvas id="snakeCanvas" width="400" height="400"></canvas>
      <p id="snakeScore">スコア：0</p>
      <button id="snakeStart" class="primary">スタート</button>
      <button id="snakeReset">リセット</button>
      <div class="rpg-controls">
        <span></span><button data-dir="up">▲</button><span></span>
        <button data-dir="left">◀</button>
        <button data-dir="down">▼</button>
        <button data-dir="right">▶</button>
      </div>
    </div>
  `;

  const canvas = $("snakeCanvas");
  const ctx = canvas.getContext("2d");
  const size = 20;
  const cells = 20;

  let snake, food, direction, nextDirection, score, timer, running;

  function reset() {
    clearInterval(timer);
    running = false;
    snake = [{x: 10, y: 10}, {x: 9, y: 10}];
    direction = {x: 1, y: 0};
    nextDirection = direction;
    score = 0;
    placeFood();
    draw();
    $("snakeScore").textContent = "スコア：0";
    $("snakeStart").textContent = "スタート";
  }

  function placeFood() {
    do {
      food = {
        x: Math.floor(Math.random() * cells),
        y: Math.floor(Math.random() * cells)
      };
    } while (snake.some(p => p.x === food.x && p.y === food.y));
  }

  function draw() {
    ctx.fillStyle = "#172b35";
    ctx.fillRect(0, 0, 400, 400);

    ctx.fillStyle = "#e65e65";
    ctx.fillRect(food.x * size, food.y * size, size - 2, size - 2);

    snake.forEach((p, i) => {
      ctx.fillStyle = i === 0 ? "#8ce6a4" : "#40b875";
      ctx.fillRect(p.x * size, p.y * size, size - 2, size - 2);
    });
  }

  function step() {
    direction = nextDirection;

    const head = {
      x: snake[0].x + direction.x,
      y: snake[0].y + direction.y
    };

    if (
      head.x < 0 || head.x >= cells ||
      head.y < 0 || head.y >= cells ||
      snake.some(p => p.x === head.x && p.y === head.y)
    ) {
      clearInterval(timer);
      running = false;
      $("snakeStart").textContent = "もう一度";
      alert("ゲームオーバー！ スコア：" + score);
      return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
      score += 10;
      $("snakeScore").textContent = "スコア：" + score;
      placeFood();
    } else {
      snake.pop();
    }

    draw();
  }

  function changeDirection(dir) {
    const directions = {
      up: {x: 0, y: -1},
      down: {x: 0, y: 1},
      left: {x: -1, y: 0},
      right: {x: 1, y: 0}
    };

    const next = directions[dir];
    if (!next) return;

    if (next.x === -direction.x && next.y === -direction.y) return;
    nextDirection = next;
  }

  function keyHandler(e) {
    const map = {
      ArrowUp: "up",
      ArrowDown: "down",
      ArrowLeft: "left",
      ArrowRight: "right"
    };

    if (map[e.key]) {
      e.preventDefault();
      changeDirection(map[e.key]);
    }
  }

  document.addEventListener("keydown", keyHandler);

  area.querySelectorAll("[data-dir]").forEach(button => {
    button.addEventListener("click", () => changeDirection(button.dataset.dir));
  });

  $("snakeStart").addEventListener("click", () => {
    if (running) return;
    if (snake.length === 0) reset();
    running = true;
    $("snakeStart").textContent = "プレイ中";
    timer = setInterval(step, 130);
  });

  $("snakeReset").addEventListener("click", reset);

  gameCleanup = () => {
    clearInterval(timer);
    document.removeEventListener("keydown", keyHandler);
  };

  reset();
}


// ==========================================
// 5. RPG 勇者の冒険
// ==========================================

function startRPG() {
  const area = $("gameContent");

  area.innerHTML = `
    <div class="game-card">
      <p>ファンタジーの世界を冒険しよう！</p>

      <div class="rpg-layout">
        <div>
          <canvas id="rpgCanvas" width="640" height="480"></canvas>

          <div class="rpg-controls">
            <span></span><button data-move="up">▲</button><span></span>
            <button data-move="left">◀</button>
            <button data-move="down">▼</button>
            <button data-move="right">▶</button>
          </div>

          <p class="muted">矢印キー / WASDでも移動できるよ。</p>
        </div>

        <div class="rpg-info">
          <h3>勇者のステータス</h3>
          <p id="rpgLevel"></p>
          <p id="rpgHp"></p>
          <p id="rpgAttack"></p>
          <p id="rpgGold"></p>
          <p id="rpgWeapon"></p>
          <p id="rpgArmor"></p>
          <hr>
          <h4>持ち物</h4>
          <p id="rpgItems"></p>
          <button id="rpgSaveButton">セーブ</button>
          <button id="rpgResetButton">最初から</button>
        </div>
      </div>

      <div id="rpgMessage" class="rpg-message">
        ルミナ村へようこそ！村人に話しかけてみよう。
      </div>

      <div id="rpgBattle" hidden></div>
    </div>
  `;

  const canvas = $("rpgCanvas");
  const ctx = canvas.getContext("2d");
  const tile = 40;
  const cols = 16;
  const rows = 12;

  const maps = {
    village: {
      name: "ルミナ村",
      tiles: [
        "################",
        "#....H.........#",
        "#..............#",
        "#..N...........#",
        "#..............#",
        "#......M.......#",
        "#..............#",
        "#....T.........#",
        "#..............#",
        "#..............#",
        "#..............#",
        "################"
      ]
    },
    field: {
      name: "草原",
      tiles: [
        "################",
        "#..............#",
        "#..E...........#",
        "#..............#",
        "#.......T......#",
        "#..............#",
        "#....E.........#",
        "#..............#",
        "#..............#",
        "#..............#",
        "#..............#",
        "################"
      ]
    },
    forest: {
      name: "深い森",
      tiles: [
        "################",
        "#..T......T....#",
        "#..............#",
        "#....E.........#",
        "#..............#",
        "#......T.......#",
        "#..............#",
        "#..E...........#",
        "#..............#",
        "#..............#",
        "#..............#",
        "################"
      ]
    },
    cave: {
      name: "古代の洞窟",
      tiles: [
        "################",
        "#..............#",
        "#..E...........#",
        "#..............#",
        "#......T.......#",
        "#..............#",
        "#..............#",
        "#.....E........#",
        "#..............#",
        "#..............#",
        "#..............#",
        "################"
      ]
    },
    castle: {
      name: "魔王の城",
      tiles: [
        "################",
        "#..............#",
        "#....E.........#",
        "#..............#",
        "#......T.......#",
        "#..............#",
        "#..............#",
        "#..............#",
        "#..............#",
        "#..............#",
        "#..............#",
        "################"
      ]
    }
  };

  let game = loadRPG();

  function newRPG() {
    return {
      x: 2,
      y: 2,
      stage: "village",
      level: 1,
      exp: 0,
      hp: 30,
      maxHp: 30,
      attack: 5,
      gold: 10,
      weapon: "木の剣",
      armor: "旅人の服",
      potions: 2,
      defeated: [],
      chests: [],
      bossDefeated: false
    };
  }

  function loadRPG() {
    try {
      const saved = JSON.parse(localStorage.getItem("myRPGSave"));
      return saved ? {...newRPG(), ...saved} : newRPG();
    } catch {
      return newRPG();
    }
  }

  function saveRPG() {
    localStorage.setItem("myRPGSave", JSON.stringify(game));
    $("rpgMessage").textContent = "💾 冒険の記録を保存した！";
    updateInfo();
  }

  function updateInfo() {
    $("rpgLevel").textContent = `レベル：${game.level}（EXP ${game.exp}）`;
    $("rpgHp").textContent = `HP：${game.hp} / ${game.maxHp}`;
    $("rpgAttack").textContent = `攻撃力：${game.attack}`;
    $("rpgGold").textContent = `所持金：${game.gold} G`;
    $("rpgWeapon").textContent = `武器：${game.weapon}`;
    $("rpgArmor").textContent = `防具：${game.armor}`;
    $("rpgItems").textContent = `回復薬 × ${game.potions}`;
  }

  function tileAt(x, y) {
    return maps[game.stage].tiles[y]?.[x] || "#";
  }

  function drawRPG() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const map = maps[game.stage];

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const tileType = tileAt(x, y);
        const px = x * tile;
        const py = y * tile;

        if (tileType === "#") {
          ctx.fillStyle = "#253d35";
        } else if (game.stage === "cave") {
          ctx.fillStyle = "#5a5665";
        } else if (game.stage === "castle") {
          ctx.fillStyle = "#5c536d";
        } else {
          ctx.fillStyle = "#4d9562";
        }

        ctx.fillRect(px, py, tile, tile);

        if (tileType === "#") {
          ctx.fillStyle = "#315849";
          ctx.fillRect(px + 5, py + 5, 30, 30);
        } else if (tileType === "H") {
          ctx.fillStyle = "#b56c43";
          ctx.fillRect(px + 5, py + 8, 30, 28);
          ctx.fillStyle = "#e3bd74";
          ctx.beginPath();
          ctx.moveTo(px + 2, py + 10);
          ctx.lineTo(px + 20, py - 2);
          ctx.lineTo(px + 38, py + 10);
          ctx.fill();
        } else if (tileType === "N") {
          ctx.font = "25px sans-serif";
          ctx.fillText("🧙", px + 5, py + 30);
        } else if (tileType === "M") {
          ctx.font = "25px sans-serif";
          ctx.fillText("🛒", px + 5, py + 30);
        } else if (tileType === "E") {
          ctx.font = "25px sans-serif";
          ctx.fillText("👾", px + 5, py + 30);
        } else if (tileType === "T") {
          ctx.font = "25px sans-serif";
          ctx.fillText("📦", px + 5, py + 30);
        }
      }
    }

    ctx.font = "26px sans-serif";
    ctx.fillText("🧝", game.x * tile + 5, game.y * tile + 30);

    ctx.fillStyle = "white";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText(map.name, 12, 22);
  }

  function message(text) {
    $("rpgMessage").textContent = text;
  }

  function changeStage(stage) {
    game.stage = stage;
    game.x = 2;
    game.y = 2;
    message(`エリア移動：${maps[stage].name}`);
    drawRPG();
    updateInfo();
    saveRPGSilent();
  }

  function saveRPGSilent() {
    localStorage.setItem("myRPGSave", JSON.stringify(game));
  }

  function moveRPG(dx, dy) {
    if (!$("rpgBattle").hidden) return;

    const nx = game.x + dx;
    const ny = game.y + dy;
    const target = tileAt(nx, ny);

    if (target === "#") return;

    game.x = nx;
    game.y = ny;

    if (target === "N") {
      message("村人：勇者よ、草原の敵を倒して村を守っておくれ！");
    } else if (target === "M") {
      shop();
    } else if (target === "H") {
      message("村の家だ。ここは安全そうだ。");
    } else if (target === "T") {
      openChest(nx, ny);
    } else if (target === "E") {
      startBattle(false, nx, ny);
    } else if (game.stage === "village" && nx === 14 && ny === 10) {
      changeStage("field");
    } else if (game.stage === "field" && nx === 14 && ny === 10) {
      changeStage("forest");
    } else if (game.stage === "forest" && nx === 14 && ny === 10) {
      changeStage("cave");
    } else if (game.stage === "cave" && nx === 14 && ny === 10) {
      changeStage("castle");
    } else if (game.stage === "castle" && nx === 14 && ny === 10) {
      startBattle(true, nx, ny);
    } else {
      message(`現在地：${maps[game.stage].name}`);
    }

    drawRPG();
    updateInfo();
    saveRPGSilent();
  }

  function openChest(x, y) {
    const key = `${game.stage}-${x}-${y}`;

    if (game.chests.includes(key)) {
      message("この宝箱は空っぽだ。");
      return;
    }

    game.chests.push(key);
    const reward = 10 + Math.floor(Math.random() * 20);
    game.gold += reward;
    message(`宝箱を発見！ ${reward} Gを手に入れた！`);
  }

  function shop() {
    const choice = prompt(
      "旅の商人だよ！\n" +
      "1：回復薬（10G）\n" +
      "2：鉄の剣（30G）\n" +
      "3：鉄の鎧（30G）\n" +
      "キャンセルで戻る"
    );

    if (choice === "1" && game.gold >= 10) {
      game.gold -= 10;
      game.potions++;
      message("回復薬を購入した！");
    } else if (choice === "2" && game.gold >= 30) {
      game.gold -= 30;
      game.weapon = "鉄の剣";
      game.attack += 3;
      message("鉄の剣を装備した！攻撃力アップ！");
    } else if (choice === "3" && game.gold >= 30) {
      game.gold -= 30;
      game.armor = "鉄の鎧";
      game.maxHp += 10;
      game.hp = game.maxHp;
      message("鉄の鎧を装備した！最大HPアップ！");
    } else if (choice) {
      message("お金が足りないか、選択が違うみたい。");
    }

    updateInfo();
    saveRPGSilent();
  }

  function startBattle(boss, x, y) {
    const monster = boss
      ? {name: "闇のドラゴン", hp: 45, attack: 8, exp: 40, gold: 50}
      : {name: "森のモンスター", hp: 15, attack: 4, exp: 10, gold: 8};

    $("rpgBattle").hidden = false;
    $("rpgBattle").innerHTML = `
      <div class="battle-box">
        <h3>⚔️ ${monster.name}が現れた！</h3>
        <p id="battleStatus">敵HP：${monster.hp}</p>
        <p>あなたのHP：${game.hp}</p>
        <button id="battleAttack" class="primary">攻撃する</button>
        <button id="battlePotion">回復薬を使う</button>
        <button id="battleRun">逃げる</button>
        <p id="battleMessage">どうする？</p>
      </div>
    `;

    function finishBattle(victory) {
      $("rpgBattle").hidden = true;

      if (victory) {
        game.exp += monster.exp;
        game.gold += monster.gold;

        if (boss) {
          game.bossDefeated = true;
          message("🏆 ドラゴンを倒した！世界に平和が戻った！");
        } else {
          message(`${monster.name}を倒した！ EXPとゴールドを獲得！`);
        }

        if (game.exp >= game.level * 20) {
          game.exp = 0;
          game.level++;
          game.maxHp += 5;
          game.hp = game.maxHp;
          game.attack += 2;
          message(`🎉 レベルアップ！ レベル${game.level}になった！`);
        }
      } else {
        game.hp = Math.max(1, Math.floor(game.maxHp / 2));
        message("村に戻って休憩した。HPが回復した！");
        game.stage = "village";
        game.x = 2;
        game.y = 2;
      }

      updateInfo();
      drawRPG();
      saveRPGSilent();
    }

    $("battleAttack").addEventListener("click", () => {
      monster.hp -= game.attack;
      $("battleMessage").textContent = `あなたの攻撃！ ${game.attack}ダメージ！`;

      if (monster.hp <= 0) {
        finishBattle(true);
        return;
      }

      game.hp -= monster.attack;
      $("battleStatus").textContent = `敵HP：${monster.hp}`;
      $("battleMessage").textContent += ` 敵の反撃！ ${monster.attack}ダメージ！`;

      if (game.hp <= 0) finishBattle(false);
      else updateInfo();
    });

    $("battlePotion").addEventListener("click", () => {
      if (game.potions <= 0) {
        $("battleMessage").textContent = "回復薬がない！";
        return;
      }

      if (game.hp >= game.maxHp) {
        $("battleMessage").textContent = "HPは満タンだよ！";
        return;
      }

      game.potions--;
      game.hp = Math.min(game.maxHp, game.hp + 15);
      game.hp -= monster.attack;

      $("battleMessage").textContent = "回復薬を使った！敵の反撃！";
      $("battleStatus").textContent = `敵HP：${monster.hp}`;

      if (game.hp <= 0) finishBattle(false);
      else updateInfo();
    });

    $("battleRun").addEventListener("click", () => {
      if (boss) {
        $("battleMessage").textContent = "ボス戦からは逃げられない！";
        return;
      }
      finishBattle(false);
    });
  }

  function keyHandler(e) {
    const keys = {
      ArrowUp: [0, -1], w: [0, -1], W: [0, -1],
      ArrowDown: [0, 1], s: [0, 1], S: [0, 1],
      ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0],
      ArrowRight: [1, 0], d: [1, 0], D: [1, 0]
    };

    if (keys[e.key]) {
      e.preventDefault();
      moveRPG(...keys[e.key]);
    }
  }

  document.addEventListener("keydown", keyHandler);

  area.querySelectorAll("[data-move]").forEach(button => {
    button.addEventListener("click", () => {
      const directions = {
        up: [0, -1],
        down: [0, 1],
        left: [-1, 0],
        right: [1, 0]
      };
      moveRPG(...directions[button.dataset.move]);
    });
  });

  $("rpgSaveButton").addEventListener("click", saveRPG);

  $("rpgResetButton").addEventListener("click", () => {
    if (!confirm("冒険の記録を消して最初から始める？")) return;
    game = newRPG();
    saveRPGSilent();
    updateInfo();
    drawRPG();
    message("新しい冒険が始まった！");
  });

  gameCleanup = () => {
    document.removeEventListener("keydown", keyHandler);
  };

  updateInfo();
  drawRPG();
}


// ==========================================
// 初期表示
// ==========================================

function renderAll() {
  renderTodos();
}

renderAll();
updateCountdownDisplay();
