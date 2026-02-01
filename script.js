const COLOURS = ["red", "green", "blue", "yellow", "violet", "orange"];

// Simplified classic path (52 positions mapped to grid)
const PATH = [
  6,7,8,9,10,11,12,13,14,
  29,44,59,74,89,104,
  119,134,133,132,131,130,
  129,128,127,126,111,96,
  81,66,51,36,21,6
];

const SAFE = [6,14,104,128,126,36];

let players = [];
let turn = 0;
let dice = 0;
let canMove = false;

function startGame() {
  const count = Number(document.getElementById("playerCount").value);
  players = [];

  for (let i = 0; i < count; i++) {
    players.push({
      colour: COLOURS[i],
      tokens: [-1, -1, -1, -1],
      home: 0
    });
  }

  turn = 0;
  createBoard();
  updateStatus();
}

function createBoard() {
  const board = document.getElementById("board");
  board.innerHTML = "";

  for (let i = 0; i < 225; i++) {
    const cell = document.createElement("div");
    cell.className = "cell";
    if (SAFE.includes(i)) cell.classList.add("safe");
    board.appendChild(cell);
  }

  drawTokens();
}

function rollDice() {
  if (canMove) return;
  dice = Math.floor(Math.random() * 6) + 1;
  document.getElementById("diceValue").innerText = dice;
  canMove = true;
}

function moveToken(tokenIndex) {
  if (!canMove) return;

  const player = players[turn];
  let pos = player.tokens[tokenIndex];

  // Leave home
  if (pos === -1 && dice === 6) {
    player.tokens[tokenIndex] = 0;
    finishTurn(false);
    return;
  }

  if (pos >= 0) {
    const next = pos + dice;
    if (next >= PATH.length) {
      player.tokens[tokenIndex] = -2;
      player.home++;
      if (player.home === 4) {
        alert(player.colour.toUpperCase() + " WINS!");
      }
      finishTurn(true);
      return;
    }

    player.tokens[tokenIndex] = next;
    const killed = checkKill(tokenIndex);
    finishTurn(killed);
  }
}

function checkKill(tokenIndex) {
  const player = players[turn];
  const cell = PATH[player.tokens[tokenIndex]];
  if (SAFE.includes(cell)) return false;

  let killed = false;

  players.forEach((op, i) => {
    if (i === turn) return;
    op.tokens.forEach((p, ti) => {
      if (p >= 0 && PATH[p] === cell) {
        op.tokens[ti] = -1;
        killed = true;
      }
    });
  });

  return killed;
}

function finishTurn(extraTurn) {
  canMove = false;
  drawTokens();
  if (dice !== 6 && !extraTurn) {
    turn = (turn + 1) % players.length;
    updateStatus();
  }
}

function drawTokens() {
  document.querySelectorAll(".cell").forEach(c => c.innerHTML = "");

  players.forEach((player, pi) => {
    player.tokens.forEach((pos, ti) => {
      if (pos >= 0) {
        const token = document.createElement("div");
        token.className = `token ${player.colour}`;
        token.onclick = () => moveToken(ti);
        document.querySelectorAll(".cell")[PATH[pos]].appendChild(token);
      }
    });
  });
}

function updateStatus() {
  document.getElementById("status").innerText =
    `Turn: ${players[turn].colour.toUpperCase()}`;
}
