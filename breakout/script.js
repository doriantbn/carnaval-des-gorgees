const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// UI Elements
const uiLayer = document.getElementById("uiLayer");
const gameTitle = document.getElementById("gameTitle");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const finalScoreEl = document.getElementById("finalScore");

// Game Constants
const BALL_RADIUS = 10;
const PADDLE_HEIGHT = 15;
const PADDLE_WIDTH = 100;
const BRICK_ROW_COUNT = 5;
const BRICK_COLUMN_COUNT = 8;
const BRICK_WIDTH = 80;
const BRICK_HEIGHT = 20;
const BRICK_PADDING = 15;
const BRICK_OFFSET_TOP = 40;
const BRICK_OFFSET_LEFT = 25;

// Game Variables
let score = 0;
let lives = 3;
let animationId;
let isGameRunning = false;

// Ball
let ball = {
    x: canvas.width / 2,
    y: canvas.height - 30,
    dx: 4,
    dy: -4,
    speed: 5
};

// Paddle
let paddle = {
    x: (canvas.width - PADDLE_WIDTH) / 2,
    speed: 7
};

// Input
let rightPressed = false;
let leftPressed = false;

// Bricks
let bricks = [];
function initBricks() {
    bricks = [];
    for (let c = 0; c < BRICK_COLUMN_COUNT; c++) {
        bricks[c] = [];
        for (let r = 0; r < BRICK_ROW_COUNT; r++) {
            bricks[c][r] = { x: 0, y: 0, status: 1 };
        }
    }
}

// Event Listeners
document.addEventListener("keydown", keyDownHandler, false);
document.addEventListener("keyup", keyUpHandler, false);
document.addEventListener("mousemove", mouseMoveHandler, false);

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);

function keyDownHandler(e) {
    if (e.key == "Right" || e.key == "ArrowRight") {
        rightPressed = true;
    } else if (e.key == "Left" || e.key == "ArrowLeft") {
        leftPressed = true;
    }
}

function keyUpHandler(e) {
    if (e.key == "Right" || e.key == "ArrowRight") {
        rightPressed = false;
    } else if (e.key == "Left" || e.key == "ArrowLeft") {
        leftPressed = false;
    }
}

function mouseMoveHandler(e) {
    const rect = canvas.getBoundingClientRect();
    const relativeX = e.clientX - rect.left;
    if (relativeX > 0 && relativeX < canvas.width) {
        paddle.x = relativeX - PADDLE_WIDTH / 2;
    }
}

function collisionDetection() {
    for (let c = 0; c < BRICK_COLUMN_COUNT; c++) {
        for (let r = 0; r < BRICK_ROW_COUNT; r++) {
            let b = bricks[c][r];
            if (b.status == 1) {
                if (ball.x > b.x && ball.x < b.x + BRICK_WIDTH && ball.y > b.y && ball.y < b.y + BRICK_HEIGHT) {
                    ball.dy = -ball.dy;
                    b.status = 0;
                    score++;
                    scoreEl.innerText = score;
                    if (score == BRICK_ROW_COUNT * BRICK_COLUMN_COUNT) {
                        gameWin();
                    }
                }
            }
        }
    }
}

function drawBall() {
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = "#3498db";
    ctx.fill();
    ctx.closePath();
}

function drawPaddle() {
    ctx.beginPath();
    ctx.rect(paddle.x, canvas.height - PADDLE_HEIGHT - 10, PADDLE_WIDTH, PADDLE_HEIGHT);
    ctx.fillStyle = "#e74c3c";
    ctx.fill();
    ctx.closePath();
}

function drawBricks() {
    for (let c = 0; c < BRICK_COLUMN_COUNT; c++) {
        for (let r = 0; r < BRICK_ROW_COUNT; r++) {
            if (bricks[c][r].status == 1) {
                let brickX = (c * (BRICK_WIDTH + BRICK_PADDING)) + BRICK_OFFSET_LEFT;
                let brickY = (r * (BRICK_HEIGHT + BRICK_PADDING)) + BRICK_OFFSET_TOP;
                bricks[c][r].x = brickX;
                bricks[c][r].y = brickY;
                ctx.beginPath();
                ctx.rect(brickX, brickY, BRICK_WIDTH, BRICK_HEIGHT);
                ctx.fillStyle = "#f1c40f";
                ctx.fill();
                ctx.closePath();
            }
        }
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBricks();
    drawBall();
    drawPaddle();

    if (!isGameRunning) return;

    collisionDetection();

    // Wall collision
    if (ball.x + ball.dx > canvas.width - BALL_RADIUS || ball.x + ball.dx < BALL_RADIUS) {
        ball.dx = -ball.dx;
    }
    if (ball.y + ball.dy < BALL_RADIUS) {
        ball.dy = -ball.dy;
    } else if (ball.y + ball.dy > canvas.height - BALL_RADIUS - 10) {
        if (ball.x > paddle.x && ball.x < paddle.x + PADDLE_WIDTH) {
             // Paddle hit
            ball.dy = -ball.dy;

            // Add slight speed increase
            const speedMultiplier = 1.05;
            // Cap speed to prevent it from going through walls
            if (Math.abs(ball.dx) < 15 && Math.abs(ball.dy) < 15) {
                ball.dy *= speedMultiplier;
                ball.dx *= speedMultiplier;
            }

        } else {
             // Floor hit
             lives--;
             livesEl.innerText = lives;
             if (!lives) {
                 gameOver();
                 return;
             } else {
                 resetBall();
             }
        }
    }

    if (rightPressed && paddle.x < canvas.width - PADDLE_WIDTH) {
        paddle.x += paddle.speed;
    } else if (leftPressed && paddle.x > 0) {
        paddle.x -= paddle.speed;
    }

    ball.x += ball.dx;
    ball.y += ball.dy;

    animationId = requestAnimationFrame(draw);
}

function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height - 30;
    // Reset speed
    ball.dx = 4 * (Math.random() > 0.5 ? 1 : -1);
    ball.dy = -4;
    paddle.x = (canvas.width - PADDLE_WIDTH) / 2;
}

function startGame() {
    score = 0;
    lives = 3;
    scoreEl.innerText = score;
    livesEl.innerText = lives;

    initBricks();
    resetBall();

    uiLayer.style.display = "none";
    isGameRunning = true;
    draw();
}

function gameOver() {
    isGameRunning = false;
    cancelAnimationFrame(animationId);
    uiLayer.style.display = "flex";
    gameTitle.innerText = "GAME OVER";
    finalScoreEl.style.display = "block";
    finalScoreEl.innerText = "Score: " + score;
    startBtn.style.display = "none";
    restartBtn.style.display = "block";
}

function gameWin() {
    isGameRunning = false;
    cancelAnimationFrame(animationId);
    uiLayer.style.display = "flex";
    gameTitle.innerText = "VICTOIRE !";
    finalScoreEl.style.display = "block";
    finalScoreEl.innerText = "Score: " + score;
    startBtn.style.display = "none";
    restartBtn.style.display = "block";
}

// Initial draw
initBricks();
drawBricks();
drawPaddle();
