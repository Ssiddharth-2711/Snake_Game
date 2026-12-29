
// ======================================
// 1. SOUND SYSTEM
// ======================================

const audioContext = new (window.AudioContext || window.webkitAudioContext)();

let soundEnabled = true;

function playSound(frequency, duration) {
    if (!soundEnabled) return;

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = "sine";

    gain.gain.setValueAtTime(0.2, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + duration
    );

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
}

// Sound toggle - register only once
const soundToggle = document.getElementById("sound-toggle");

soundToggle.addEventListener("click", () => {
    soundEnabled = !soundEnabled;

    soundToggle.textContent = soundEnabled
        ? "🔊 Sound ON"
        : "🔇 Sound OFF";
});


// ======================================
// 2. GAME ELEMENTS
// ======================================

const board = document.getElementById("board");
const scoreElement = document.getElementById("score");
const highScoreElement = document.getElementById("high-score");
const timeElement = document.getElementById("time");

const gridSize = 20;
const totalCells = gridSize * gridSize;


// ======================================
// 3. GAME VARIABLES
// ======================================

let cells = [];
let snake = [42, 41, 40];
let food = 100;

let direction = 1;
let nextDirection = 1;

let speed = Number(document.getElementById("level").value);

let gameInterval = null;
let timerInterval = null;

let score = 0;
let seconds = 0;

let gameOver = false;
let started = false;
let paused = false;


// Load high score
let highScore =
    Number(localStorage.getItem("snakeHighScore")) || 0;

highScoreElement.textContent = highScore;


// ======================================
// 4. CREATE BOARD
// ======================================

function createBoard() {
    board.innerHTML = "";
    cells = [];

    for (let i = 0; i < totalCells; i++) {
        const cell = document.createElement("div");

        cell.classList.add("cell");

        board.appendChild(cell);
        cells.push(cell);
    }
}


// ======================================
// 5. DRAW GAME
// ======================================

function drawGame() {
    cells.forEach(cell => {
        cell.classList.remove(
            "snake",
            "food",
            "snake-head"
        );
    });

    snake.forEach(position => {
        cells[position].classList.add("snake");
    });

    cells[snake[0]].classList.add("snake-head");

    cells[food].classList.add("food");
}


// ======================================
// 6. GENERATE FOOD
// ======================================

function generateFood() {
    if (snake.length === totalCells) {
        endGame("You Win!");
        return;
    }

    do {
        food = Math.floor(Math.random() * totalCells);
    } while (snake.includes(food));
}


// ======================================
// 7. UPDATE SCORE
// ======================================

function updateScore() {
    scoreElement.textContent = score;

    if (score > highScore) {
        highScore = score;

        highScoreElement.textContent = highScore;

        localStorage.setItem(
            "snakeHighScore",
            highScore
        );
    }
}


// ======================================
// 8. MOVE SNAKE
// ======================================

function moveSnake() {
    direction = nextDirection;

    const head = snake[0];
    const newHead = head + direction;

    // Wall collision
    if (
        newHead < 0 ||
        newHead >= totalCells ||
        (direction === 1 &&
            head % gridSize === gridSize - 1) ||
        (direction === -1 &&
            head % gridSize === 0)
    ) {
        endGame("Game Over!");
        return;
    }

    // Food check
    const eating = newHead === food;

    const bodyToCheck = eating
        ? snake
        : snake.slice(0, -1);

    // Self collision
    if (bodyToCheck.includes(newHead)) {
        endGame("Game Over!");
        return;
    }

    snake.unshift(newHead);

    if (eating) {
        score += 10;

        updateScore();

        playSound(600, 0.15);

        generateFood();
    } else {
        snake.pop();
    }

    drawGame();
}


// ======================================
// 9. TIMER
// ======================================

function startTimer() {
    if (timerInterval !== null) return;

    timerInterval = setInterval(() => {
        seconds++;

        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        timeElement.textContent =
            String(minutes).padStart(2, "0") +
            ":" +
            String(remainingSeconds).padStart(2, "0");

    }, 1000);
}


// ======================================
// 10. START GAME
// ======================================

function startGame() {
    if (gameInterval !== null || gameOver) return;

    started = true;
    paused = false;

    gameInterval = setInterval(moveSnake, speed);

    startTimer();
}


// ======================================
// 11. PAUSE GAME
// ======================================

function pauseGame() {
    if (!started || gameOver || paused) return;

    paused = true;

    clearInterval(gameInterval);
    clearInterval(timerInterval);

    gameInterval = null;
    timerInterval = null;

    document.getElementById("pause-screen").style.display = "flex";
}


// ======================================
// 12. RESUME GAME
// ======================================

function resumeGame() {
    if (!paused || gameOver) return;

    paused = false;

    document.getElementById("pause-screen").style.display = "none";

    gameInterval = setInterval(moveSnake, speed);

    startTimer();
}


// ======================================
// 13. RESTART GAME
// ======================================

function restartGame() {
    clearInterval(gameInterval);
    clearInterval(timerInterval);

    gameInterval = null;
    timerInterval = null;

    snake = [42, 41, 40];

    food = 100;

    direction = 1;
    nextDirection = 1;

    score = 0;
    seconds = 0;

    gameOver = false;
    started = false;
    paused = false;

    scoreElement.textContent = "0";
    timeElement.textContent = "00:00";

    document.getElementById("game-over").style.display = "none";
    document.getElementById("pause-screen").style.display = "none";

    speed = Number(document.getElementById("level").value);

    generateFood();

    drawGame();
}


// ======================================
// 14. END GAME
// ======================================

function endGame(message = "Game Over!") {
    if (gameOver) return;

    gameOver = true;
    started = false;
    paused = false;

    clearInterval(gameInterval);
    clearInterval(timerInterval);

    gameInterval = null;
    timerInterval = null;

    playSound(150, 0.5);

    document.getElementById("pause-screen").style.display = "none";

    document.getElementById("game-over").style.display = "flex";

    document.querySelector("#game-over h2").textContent = message;

    document.getElementById("final-score").textContent = score;
}


// ======================================
// 15. CHANGE DIFFICULTY
// ======================================

function changeDifficulty() {
    speed = Number(document.getElementById("level").value);

    if (gameInterval !== null) {
        clearInterval(gameInterval);

        gameInterval = setInterval(moveSnake, speed);
    }
}


// ======================================
// 16. KEYBOARD CONTROLS
// ======================================

document.addEventListener("keydown", event => {
    const keys = [
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight"
    ];

    if (keys.includes(event.key)) {
        event.preventDefault();
    }

    if (!started || paused || gameOver) return;

    if (event.key === "ArrowUp" && direction !== gridSize) {
        nextDirection = -gridSize;
    }

    else if (
        event.key === "ArrowDown" &&
        direction !== -gridSize
    ) {
        nextDirection = gridSize;
    }

    else if (event.key === "ArrowLeft" && direction !== 1) {
        nextDirection = -1;
    }

    else if (event.key === "ArrowRight" && direction !== -1) {
        nextDirection = 1;
    }
});


// ======================================
// 17. MOBILE CONTROLS
// ======================================

document.querySelectorAll(".mobile-controls button")
    .forEach(button => {

        button.addEventListener("click", () => {
            if (!started || paused || gameOver) return;

            const dir = button.dataset.direction;

            if (dir === "up" && direction !== gridSize) {
                nextDirection = -gridSize;
            }

            else if (dir === "down" && direction !== -gridSize) {
                nextDirection = gridSize;
            }

            else if (dir === "left" && direction !== 1) {
                nextDirection = -1;
            }

            else if (dir === "right" && direction !== -1) {
                nextDirection = 1;
            }
        });
    });


// ======================================
// 18. BUTTON EVENTS
// ======================================

document.getElementById("start")
    .addEventListener("click", startGame);

document.getElementById("pause")
    .addEventListener("click", pauseGame);

document.getElementById("resume-btn")
    .addEventListener("click", resumeGame);

document.getElementById("restart")
    .addEventListener("click", () => {
        restartGame();
        startGame();
    });

document.getElementById("play-again")
    .addEventListener("click", () => {
        restartGame();
        startGame();
    });

document.getElementById("level")
    .addEventListener("change", changeDifficulty);


// ======================================
// 19. INITIALIZE GAME
// ======================================

createBoard();

generateFood();

drawGame();


// ======================================
// 20. WELCOME SCREEN
// ======================================

const startScreen = document.getElementById("start-screen");

const playBtn = document.getElementById("play-btn");

playBtn.addEventListener("click", () => {
    startScreen.style.display = "none";
    startGame();
});
