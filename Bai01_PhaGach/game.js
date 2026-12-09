const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startScreen = document.getElementById("startScreen");
const endScreen = document.getElementById("endScreen");
const endTitle = document.getElementById("endTitle");
const endStats = document.getElementById("endStats");
const btnStart = document.getElementById("btnStart");
const btnRestart = document.getElementById("btnRestart");

// Ảnh nền bầu trời
const bgImage = new Image();
bgImage.src = "../images/background.jpg";

// Trạng thái game
let gameRunning = false;
let animationId = null;
let score = 0;
let highScore = Number(localStorage.getItem("pha_gach_high_score") || 45);
let lives = 3;

// Câu 3.2: Thanh ngang màu đen hứng bóng
const paddle = {
    width: 115,
    height: 14,
    x: (canvas.width - 115) / 2,
    y: canvas.height - 26,
    speed: 8,
    vx: 0,
    prevX: (canvas.width - 115) / 2,
};

// Phím điều khiển trái/phải
const keys = { left: false, right: false };

// Câu 3.3 & 3.4: Danh sách quả banh màu xanh
let balls = [];
const BALL_RADIUS = 9;
const MAX_BALLS = 6; // Giới hạn hợp lý để không bị giật lag khi nhân đôi banh

function createBall(x, y, dx, dy) {
    return { x, y, radius: BALL_RADIUS, dx, dy };
}

// Câu 3.1: 7 hàng gạch với nhiều màu sắc khác nhau
const BRICK_ROWS = 7;
const BRICK_COLS = 10;
const BRICK_GAP = 6;
const BRICK_OFFSET_TOP = 55;
const BRICK_OFFSET_LEFT = 22;
const BRICK_WIDTH = (canvas.width - BRICK_OFFSET_LEFT * 2 - BRICK_GAP * (BRICK_COLS - 1)) / BRICK_COLS;
const BRICK_HEIGHT = 20;

const ROW_COLORS = [
    "#ef4444", // Hàng 1 (trên cùng): Đỏ
    "#f97316", // Hàng 2: Cam
    "#eab308", // Hàng 3: Vàng
    "#22c55e", // Hàng 4: Xanh lá
    "#3b82f6", // Hàng 5: Xanh dương
    "#a855f7", // Hàng 6: Tím
    "#ec4899", // Hàng 7 (dưới cùng): Hồng
];

let bricks = [];

function initBricks() {
    bricks = [];
    for (let r = 0; r < BRICK_ROWS; r++) {
        bricks[r] = [];
        for (let c = 0; c < BRICK_COLS; c++) {
            bricks[r][c] = {
                x: BRICK_OFFSET_LEFT + c * (BRICK_WIDTH + BRICK_GAP),
                y: BRICK_OFFSET_TOP + r * (BRICK_HEIGHT + BRICK_GAP),
                status: 1,
                color: ROW_COLORS[r],
                // Điểm tăng dần theo hàng gạch được phá (hàng càng cao điểm càng cao)
                points: BRICK_ROWS - r,
                row: r,
            };
        }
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

// Câu 1: Nhấn nút Bắt đầu chơi hoặc click chuột trái để chơi
btnStart.addEventListener("click", (e) => {
    e.stopPropagation();
    startGame();
});

startScreen.addEventListener("click", () => {
    if (!gameRunning) startGame();
});

btnRestart.addEventListener("click", startGame);

// Điều khiển thanh ngang bằng chuột & bàn phím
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
    // Cập nhật vị trí và vận tốc thanh ngang
    if (keys.left) paddle.x -= paddle.speed;
    if (keys.right) paddle.x += paddle.speed;
    paddle.x = Math.max(0, Math.min(canvas.width - paddle.width, paddle.x));
    paddle.vx = paddle.x - paddle.prevX;
    paddle.prevX = paddle.x;

    let remainingBricks = 0;

    for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        b.x += b.dx;
        b.y += b.dy;

        // Va chạm tường trái / phải / trên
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

        // Câu 3.5: Chạm thanh ngang thì quả banh tâng lên theo hướng di chuyển của thanh ngang
        if (
            b.dy > 0 &&
            b.y + b.radius >= paddle.y &&
            b.y - b.radius <= paddle.y + paddle.height &&
            b.x + b.radius >= paddle.x &&
            b.x - b.radius <= paddle.x + paddle.width
        ) {
            b.y = paddle.y - b.radius;
            b.dy = -Math.abs(b.dy);

            // Điều chỉnh góc nảy theo vị trí chạm trên thanh + hướng di chuyển paddle.vx
            const hitOffset = (b.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2);
            b.dx = hitOffset * 4.5 + paddle.vx * 0.25;
            if (Math.abs(b.dx) < 1.2) b.dx = b.dx >= 0 ? 1.5 : -1.5;
            b.dx = Math.max(-6.5, Math.min(6.5, b.dx));
        }

        // Va chạm với 7 hàng gạch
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

                    // Điểm tăng dần theo từng hàng gạch được phá
                    score += brick.points;
                    if (score > highScore) {
                        highScore = score;
                        localStorage.setItem("pha_gach_high_score", highScore);
                    }

                    // Câu 3.4: Tạo ra thêm 2 quả banh khi đụng gạch từ hàng thứ 2 trở lên (r <= 5 từ dưới lên hoặc r >= 1)
                    if (r <= BRICK_ROWS - 2 && balls.length + 2 <= MAX_BALLS) {
                        balls.push(createBall(b.x, b.y, -Math.abs(b.dx) - 0.8, 3.8));
                        balls.push(createBall(b.x, b.y, Math.abs(b.dx) + 0.8, 3.8));
                    }
                    break;
                }
            }
        }

        // Câu 3.5: Bóng chạm đáy
        if (b.y - b.radius > canvas.height) {
            balls.splice(i, 1);
        }
    }

    // Nếu không còn quả banh nào trên sân -> trừ 1 lượt chơi
    if (balls.length === 0) {
        lives--;
        if (lives <= 0) {
            endGame(false);
            return;
        }
        resetBallOnPaddle();
    }

    // Kiểm tra thắng cuộc (phá hết toàn bộ gạch)
    for (let r = 0; r < BRICK_ROWS; r++) {
        for (let c = 0; c < BRICK_COLS; c++) {
            if (bricks[r][c].status === 1) remainingBricks++;
        }
    }
    if (remainingBricks === 0) {
        endGame(true);
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Vẽ background
    if (bgImage.complete && bgImage.naturalWidth > 0) {
        ctx.drawImage(bgImage, 0, 0, canvas.width, canvas.height);
    } else {
        ctx.fillStyle = "#87ceeb";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Thanh thông tin trên cùng (Score, High Score, Lives)
    ctx.fillStyle = "rgba(15, 23, 42, 0.45)";
    ctx.fillRect(0, 0, canvas.width, 38);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px Segoe UI, Arial";
    ctx.textAlign = "left";
    ctx.fillText(`Score: ${score}`, 18, 25);

    ctx.textAlign = "right";
    ctx.fillText(`High Score: ${highScore}    Lives: ${lives}`, canvas.width - 18, 25);

    // Vẽ 7 hàng gạch nhiều màu sắc
    for (let r = 0; r < BRICK_ROWS; r++) {
        for (let c = 0; c < BRICK_COLS; c++) {
            const brick = bricks[r][c];
            if (brick.status === 1) {
                ctx.fillStyle = brick.color;
                ctx.fillRect(brick.x, brick.y, BRICK_WIDTH, BRICK_HEIGHT);
                ctx.strokeStyle = "rgba(255,255,255,0.45)";
                ctx.strokeRect(brick.x, brick.y, BRICK_WIDTH, BRICK_HEIGHT);
            }
        }
    }

    // Vẽ thanh ngang màu đen
    ctx.fillStyle = "#000000";
    ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);

    // Vẽ các quả banh màu xanh lá
    for (const b of balls) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fillStyle = "#15803d";
        ctx.fill();
        ctx.strokeStyle = "#bbf7d0";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.closePath();
    }
}

function gameLoop() {
    if (!gameRunning) return;
    update();
    if (!gameRunning) return;
    draw();
    animationId = requestAnimationFrame(gameLoop);
}
