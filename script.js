// Game State Management
let gameState = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let gameActive = true;
let gameMode = 'pvp'; // 'pvp' or 'ai'
let aiDifficulty = 'easy';
let scores = { X: 0, O: 0, draw: 0 };
let winningCells = [];

// DOM Elements
const gameBoard = document.getElementById('gameBoard');
const gameStatus = document.getElementById('gameStatus');
const scoreX = document.getElementById('scoreX');
const scoreO = document.getElementById('scoreO');
const scoreDraw = document.getElementById('scoreDraw');
const pvpModeBtn = document.getElementById('pvpMode');
const aiModeBtn = document.getElementById('aiMode');
const difficultyContainer = document.getElementById('difficultyContainer');
const difficultySelect = document.getElementById('difficulty');
const restartBtn = document.getElementById('restartBtn');
const resetScoreBtn = document.getElementById('resetScoreBtn');

// Winning combinations
const winningConditions = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
];

// Initialize Game
function initGame() {
    updateUI();
    addEventListeners();
    updateStatus();
}

// Update UI
function updateUI() {
    const cells = document.querySelectorAll('.cell');
    cells.forEach(cell => {
        const index = parseInt(cell.dataset.index);
        cell.textContent = gameState[index];
        cell.className = 'cell';

        if (gameState[index] === 'X') cell.classList.add('x');
        if (gameState[index] === 'O') cell.classList.add('o');

        if (winningCells.includes(index)) {
            cell.classList.add('winning');
        }
    });
}

// Update status
function updateStatus() {
    if (!gameActive) return;

    if (gameMode === 'pvp') {
        gameStatus.textContent = `Player ${currentPlayer}'s Turn`;
    } else {
        gameStatus.textContent =
            currentPlayer === 'X'
                ? "Your Turn (X)"
                : "AI's Turn (O)";
    }
}

// Handle click
function handleCellClick(index) {
    if (!gameActive || gameState[index] !== '') return;

    gameState[index] = currentPlayer;
    updateUI();

    if (checkWin()) {
        highlightWinningCells();
        updateUI();
        endGame(`Player ${currentPlayer} Wins! 🎉`);
        updateScore(currentPlayer);
        return;
    }

    if (checkDraw()) {
        endGame("It's a Draw! 🤝");
        updateScore('draw');
        return;
    }

    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    updateStatus();

    if (gameMode === 'ai' && currentPlayer === 'O') {
        setTimeout(makeAIMove, 400);
    }
}

// Check win
function checkWin() {
    return winningConditions.some(([a, b, c]) =>
        gameState[a] &&
        gameState[a] === gameState[b] &&
        gameState[a] === gameState[c]
    );
}

// Highlight win
function highlightWinningCells() {
    winningConditions.forEach(([a, b, c]) => {
        if (
            gameState[a] &&
            gameState[a] === gameState[b] &&
            gameState[a] === gameState[c]
        ) {
            winningCells = [a, b, c];
        }
    });
}

// Draw
function checkDraw() {
    return gameState.every(cell => cell !== '');
}

// End game
function endGame(message) {
    gameActive = false;
    gameStatus.textContent = message;
}

// Score update
function updateScore(winner) {
    if (winner === 'X') scores.X++;
    else if (winner === 'O') scores.O++;
    else scores.draw++;

    scoreX.textContent = scores.X;
    scoreO.textContent = scores.O;
    scoreDraw.textContent = scores.draw;
}

// Restart
function restartGame() {
    gameState = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    gameActive = true;
    winningCells = [];
    updateUI();
    updateStatus();
}

// Reset scores
function resetScores() {
    scores = { X: 0, O: 0, draw: 0 };
    scoreX.textContent = 0;
    scoreO.textContent = 0;
    scoreDraw.textContent = 0;
}

// AI Logic
function makeAIMove() {
    let move;

    if (aiDifficulty === 'easy') move = getRandomMove();
    else if (aiDifficulty === 'medium') move = getMediumMove();
    else move = getBestMove();

    gameState[move] = 'O';
    updateUI();

    if (checkWin()) {
        highlightWinningCells();
        updateUI();
        endGame("AI Wins! 🤖");
        updateScore('O');
        return;
    }

    if (checkDraw()) {
        endGame("It's a Draw! 🤝");
        updateScore('draw');
        return;
    }

    currentPlayer = 'X';
    updateStatus();
}

// Easy AI
function getRandomMove() {
    const empty = gameState
        .map((v, i) => (v === '' ? i : null))
        .filter(v => v !== null);

    return empty[Math.floor(Math.random() * empty.length)];
}

// Medium AI
function getMediumMove() {
    for (let [a, b, c] of winningConditions) {
        if (gameState[a] === 'X' && gameState[b] === 'X' && gameState[c] === '') return c;
        if (gameState[a] === 'X' && gameState[c] === 'X' && gameState[b] === '') return b;
        if (gameState[b] === 'X' && gameState[c] === 'X' && gameState[a] === '') return a;
    }
    return getRandomMove();
}

// Hard AI (Minimax)
function getBestMove() {
    let bestScore = -Infinity;
    let move;

    for (let i = 0; i < 9; i++) {
        if (gameState[i] === '') {
            gameState[i] = 'O';
            let score = minimax(gameState, 0, false);
            gameState[i] = '';
            if (score > bestScore) {
                bestScore = score;
                move = i;
            }
        }
    }
    return move;
}

function minimax(board, depth, isMax) {
    if (checkWinner(board, 'O')) return 10 - depth;
    if (checkWinner(board, 'X')) return depth - 10;
    if (board.every(c => c !== '')) return 0;

    if (isMax) {
        let best = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = 'O';
                best = Math.max(best, minimax(board, depth + 1, false));
                board[i] = '';
            }
        }
        return best;
    } else {
        let best = Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = 'X';
                best = Math.min(best, minimax(board, depth + 1, true));
                board[i] = '';
            }
        }
        return best;
    }
}

function checkWinner(board, player) {
    return winningConditions.some(([a,b,c]) =>
        board[a] === player &&
        board[b] === player &&
        board[c] === player
    );
}

// Event Listeners
function addEventListeners() {
    gameBoard.addEventListener('click', (e) => {
        if (e.target.classList.contains('cell')) {
            const index = parseInt(e.target.dataset.index);
            if (gameMode === 'pvp' || currentPlayer === 'X') {
                handleCellClick(index);
            }
        }
    });

    pvpModeBtn.addEventListener('click', () => switchMode('pvp'));
    aiModeBtn.addEventListener('click', () => switchMode('ai'));

    difficultySelect.addEventListener('change', (e) => {
        aiDifficulty = e.target.value;
    });

    restartBtn.addEventListener('click', restartGame);
    resetScoreBtn.addEventListener('click', resetScores);
}

// Mode switch
function switchMode(mode) {
    gameMode = mode;

    if (mode === 'ai') {
        aiModeBtn.classList.add('active');
        pvpModeBtn.classList.remove('active');
        difficultyContainer.style.display = 'flex';
    } else {
        pvpModeBtn.classList.add('active');
        aiModeBtn.classList.remove('active');
        difficultyContainer.style.display = 'none';
    }

    restartGame();
}

// Start game
initGame();
