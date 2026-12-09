const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startScreen = document.getElementById("startScreen");
const endScreen = document.getElementById("endScreen");
const endTitle = document.getElementById("endTitle");
const endStats = document.getElementById("endStats");
const btnStart = document.getElementById("btnStart");
const btnRestart = document.getElementById("btnRestart");

const THEME = Object.assign(
    {
        id: "classic",
        bgSrc: "../images/background.jpg",
        bgFallback: "#87ceeb",
        brickStyle: "classic",
        rowColors: ["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#a855f7", "#ec4899"],
        paddleColor: "#000000",
        paddleGlow: null,
        ballColor: "#15803d",
        ballStroke: "#bbf7d0",
        ballGlow: null,
        hudBg: "rgba(15, 23, 42, 0.45)",
        hudText: "#ffffff",
        particles: false,
    },
    window.GAME_THEME || {}
);

const bgImage = new Image();
if (THEME.bgSrc) bgImage.src = THEME.bgSrc;

let gameRunning = false;
let animationId = null;
let score = 0;
let highScore = Number(localStorage.getItem("pha_gach_high_score") || 45);
let lives = 3;
let particles = [];

const paddle = {
    width: 115,
    height: 14,
    x: (canvas.width - 115) / 2,
    y: canvas.height - 26,
    speed: 8,
    vx: 0,
    prevX: (canvas.width - 115) / 2,
};

const keys = { left: false, right: false };
let balls = [];
const BALL_RADIUS = 9;
const MAX_TOTAL_BALLS = 28;
let totalBallsCreated = 1;
let rowSpawnCount = [];

function createBall(x, y, dx, dy) {
    return { x, y, radius: BALL_RADIUS, dx, dy };
}

const BRICK_ROWS = 7;
const BRICK_COLS = 10;
const BRICK_GAP = 6;
const BRICK_OFFSET_TOP = 55;
const BRICK_OFFSET_LEFT = 22;
const BRICK_WIDTH = (canvas.width - BRICK_OFFSET_LEFT * 2 - BRICK_GAP * (BRICK_COLS - 1)) / BRICK_COLS;
const BRICK_HEIGHT = 20;

let bricks = [];

function initBricks() {
    bricks = [];
    rowSpawnCount = Array(BRICK_ROWS).fill(0);
    for (let r = 0; r < BRICK_ROWS; r++) {
        bricks[r] = [];
        for (let c = 0; c < BRICK_COLS; c++) {
            bricks[r][c] = {
                x: BRICK_OFFSET_LEFT + c * (BRICK_WIDTH + BRICK_GAP),
                y: BRICK_OFFSET_TOP + r * (BRICK_HEIGHT + BRICK_GAP),
                status: 1,
                color: THEME.rowColors[r % THEME.rowColors.length],
                points: BRICK_ROWS - r,
                row: r,
            };
        }
    }
}

function spawnParticles(x, y, color) {
    if (!THEME.particles) return;
    for (let i = 0; i < 8; i++) {
        particles.push({
            x,
            y,
            vx: (Math.random() - 0.5) * 5,
            vy: (Math.random() - 0.5) * 5,
            life: 24,
            color,
            size: THEME.brickStyle === "pixel" ? 5 : 3.5,
        });
    }
}

function resetBallOnPaddle() {
    paddle.x = (canvas.width - paddle.width) / 2;
    paddle.prevX = paddle.x;
    paddle.vx = 0;
    balls = [createBall(canvas.width / 2, paddle.y - BALL_RADIUS - 2, 3.6, -4.2)];
}

function startGame() {
    score = 0;
    lives = 3;
    totalBallsCreated = 1;
    particles = [];
    initBricks();
    resetBallOnPaddle();
    startScreen.classList.add("hidden");
    endScreen.classList.add("hidden");
    gameRunning = true;
    if (animationId) cancelAnimationFrame(animationId);
    gameLoop();
}

function endGame(isWin) {
    gameRunning = false;
    cancelAnimationFrame(animationId);
    if (score > highScore) {
        highScore = score;
        localStorage.setItem("pha_gach_high_score", highScore);
    }
    endTitle.textContent = isWin ? "Chúc Mừng! Bạn Đã Thắng!" : "Game Over! Bạn Đã Thua!";
    endTitle.style.color = isWin ? "#4ade80" : "#f87171";
    endStats.textContent = `Điểm: ${score} | High Score: ${highScore}`;
    endScreen.classList.remove("hidden");
}

btnStart.addEventListener("click", (e) => {
    e.stopPropagation();
    startGame();
});
startScreen.addEventListener("click", () => {
    if (!gameRunning) startGame();
});
btnRestart.addEventListener("click", startGame);

canvas.addEventListener("mousemove", (e) => {
    if (!gameRunning) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = ((e.clientX - rect.left) / rect.width) * canvas.width;
    paddle.x = Math.max(0, Math.min(canvas.width - paddle.width, mouseX - paddle.width / 2));
});

window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = true;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = true;
});
window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
});

function update() {
    if (keys.left) paddle.x -= paddle.speed;
    if (keys.right) paddle.x += paddle.speed;
    paddle.x = Math.max(0, Math.min(canvas.width - paddle.width, paddle.x));
    paddle.vx = paddle.x - paddle.prevX;
    paddle.prevX = paddle.x;

    for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life--;
        if (pt.life <= 0) particles.splice(i, 1);
    }

    let remainingBricks = 0;

    for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        b.x += b.dx;
        b.y += b.dy;

        if (b.x - b.radius < 0) {
            b.x = b.radius;
            b.dx = Math.abs(b.dx);
        } else if (b.x + b.radius > canvas.width) {
            b.x = canvas.width - b.radius;
            b.dx = -Math.abs(b.dx);
        }
        if (b.y - b.radius < 38) {
            b.y = 38 + b.radius;
            b.dy = Math.abs(b.dy);
        }

        if (
            b.dy > 0 &&
            b.y + b.radius >= paddle.y &&
            b.y - b.radius <= paddle.y + paddle.height &&
            b.x + b.radius >= paddle.x &&
            b.x - b.radius <= paddle.x + paddle.width
        ) {
            b.y = paddle.y - b.radius;
            b.dy = -Math.abs(b.dy);
            const hitOffset = (b.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2);
            b.dx = hitOffset * 4.5 + paddle.vx * 0.25;
            if (Math.abs(b.dx) < 1.2) b.dx = b.dx >= 0 ? 1.5 : -1.5;
            b.dx = Math.max(-6.5, Math.min(6.5, b.dx));
        }

        for (let r = 0; r < BRICK_ROWS; r++) {
            for (let c = 0; c < BRICK_COLS; c++) {
                const brick = bricks[r][c];
                if (brick.status !== 1) continue;

                if (
                    b.x + b.radius > brick.x &&
                    b.x - b.radius < brick.x + BRICK_WIDTH &&
                    b.y + b.radius > brick.y &&
                    b.y - b.radius < brick.y + BRICK_HEIGHT
                ) {
                    brick.status = 0;
                    b.dy = -b.dy;
                    spawnParticles(brick.x + BRICK_WIDTH / 2, brick.y + BRICK_HEIGHT / 2, brick.color);

                    score += brick.points;
                    if (score > highScore) {
                        highScore = score;
                        localStorage.setItem("pha_gach_high_score", highScore);
                    }

                    // Câu 3.4: Tầng 1 spawn 2 quả, tầng 2 spawn 3... đến tầng 6 spawn 7 quả thì hết (1 + 2+3+4+5+6+7 = 28 bi)
                    const floor = BRICK_ROWS - r;
                    const spawnCount = floor + 1;
                    if (floor >= 1 && floor <= 6 && rowSpawnCount[r] < 1 && totalBallsCreated + spawnCount <= MAX_TOTAL_BALLS) {
                        for (let k = 0; k < spawnCount; k++) {
                            const spreadDx = (k - (spawnCount - 1) / 2) * 1.15;
                            balls.push(createBall(b.x, b.y, spreadDx || 1.2, 3.6 + (k % 2) * 0.4));
                        }
                        rowSpawnCount[r] = 1;
                        totalBallsCreated += spawnCount;
                    }
                    break;
                }
            }
        }

        if (b.y - b.radius > canvas.height) {
            balls.splice(i, 1);
        }
    }

    if (balls.length === 0) {
        lives--;
        if (lives <= 0) {
            endGame(false);
            return;
        }
        resetBallOnPaddle();
    }

    for (let r = 0; r < BRICK_ROWS; r++) {
        for (let c = 0; c < BRICK_COLS; c++) {
            if (bricks[r][c].status === 1) remainingBricks++;
        }
    }
    if (remainingBricks === 0) endGame(true);
}

function drawBackground() {
    if (THEME.bgSrc && bgImage.complete && bgImage.naturalWidth > 0) {
        ctx.drawImage(bgImage, 0, 0, canvas.width, canvas.height);
        if (THEME.bgOverlay) {
            ctx.fillStyle = THEME.bgOverlay;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
    } else if (THEME.bgGradient) {
        const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
        g.addColorStop(0, THEME.bgGradient[0]);
        g.addColorStop(1, THEME.bgGradient[1]);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
        ctx.fillStyle = THEME.bgFallback;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
}

function drawBricks() {
    for (let r = 0; r < BRICK_ROWS; r++) {
        for (let c = 0; c < BRICK_COLS; c++) {
            const brick = bricks[r][c];
            if (brick.status !== 1) continue;

            ctx.save();
            ctx.fillStyle = brick.color;
            if (THEME.brickStyle === "neon") {
                ctx.shadowColor = brick.color;
                ctx.shadowBlur = 10;
                ctx.fillRect(brick.x, brick.y, BRICK_WIDTH, BRICK_HEIGHT);
                ctx.strokeStyle = "#ffffff";
                ctx.strokeRect(brick.x + 1, brick.y + 1, BRICK_WIDTH - 2, BRICK_HEIGHT - 2);
            } else if (THEME.brickStyle === "rounded") {
                ctx.beginPath();
                ctx.roundRect(brick.x, brick.y, BRICK_WIDTH, BRICK_HEIGHT, 8);
                ctx.fill();
                ctx.strokeStyle = "rgba(255,255,255,0.6)";
                ctx.stroke();
            } else if (THEME.brickStyle === "pixel") {
                ctx.fillRect(brick.x, brick.y, BRICK_WIDTH, BRICK_HEIGHT);
                ctx.lineWidth = 2;
                ctx.strokeStyle = "#000000";
                ctx.strokeRect(brick.x, brick.y, BRICK_WIDTH, BRICK_HEIGHT);
                ctx.fillStyle = "rgba(255,255,255,0.3)";
                ctx.fillRect(brick.x + 2, brick.y + 2, BRICK_WIDTH - 4, 4);
            } else {
                ctx.fillRect(brick.x, brick.y, BRICK_WIDTH, BRICK_HEIGHT);
                ctx.strokeStyle = "rgba(255,255,255,0.45)";
                ctx.strokeRect(brick.x, brick.y, BRICK_WIDTH, BRICK_HEIGHT);
            }
            ctx.restore();
        }
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBackground();

    ctx.fillStyle = THEME.hudBg;
    ctx.fillRect(0, 0, canvas.width, 38);

    ctx.fillStyle = THEME.hudText;
    ctx.font = THEME.brickStyle === "pixel" ? "bold 15px monospace" : "bold 16px Segoe UI, Arial";
    ctx.textAlign = "left";
    ctx.fillText(`Score: ${score}`, 18, 25);
    ctx.textAlign = "right";
    ctx.fillText(`High Score: ${highScore}    Lives: ${lives}`, canvas.width - 18, 25);

    drawBricks();

    // Particles
    for (const pt of particles) {
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    }

    // Paddle
    ctx.save();
    if (THEME.paddleGlow) {
        ctx.shadowColor = THEME.paddleGlow;
        ctx.shadowBlur = 12;
    }
    ctx.fillStyle = THEME.paddleColor;
    if (THEME.brickStyle === "rounded") {
        ctx.beginPath();
        ctx.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, 7);
        ctx.fill();
    } else {
        ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
    }
    ctx.restore();

    // Balls
    for (const b of balls) {
        ctx.save();
        if (THEME.ballGlow) {
            ctx.shadowColor = THEME.ballGlow;
            ctx.shadowBlur = 12;
        }
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fillStyle = THEME.ballColor;
        ctx.fill();
        ctx.strokeStyle = THEME.ballStroke;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.closePath();
        ctx.restore();
    }
}

function gameLoop() {
    if (!gameRunning) return;
    update();
    if (!gameRunning) return;
    draw();
    animationId = requestAnimationFrame(gameLoop);
}
