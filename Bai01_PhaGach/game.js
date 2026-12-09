const canvas = document.getElementById("gameCanvas"), ctx = canvas.getContext("2d");
const startScreen = document.getElementById("startScreen"), endScreen = document.getElementById("endScreen");
const endTitle = document.getElementById("endTitle"), endStats = document.getElementById("endStats");
const $ = (id) => document.getElementById(id);

const T = Object.assign({
    bgSrc: "../images/background.jpg", bgFallback: "#87ceeb", brickStyle: "classic",
    rowColors: ["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#a855f7", "#ec4899"],
    paddleColor: "#000", ballColor: "#15803d", ballStroke: "#bbf7d0",
    hudBg: "rgba(15,23,42,0.45)", hudText: "#fff", particles: false,
}, window.GAME_THEME || {});

const bgImg = new Image();
if (T.bgSrc) bgImg.src = T.bgSrc;

let running = false, animId = null, score = 0, lives = 3, particles = [], bricks = [], balls = [], totalBalls = 1, rowSpawns = [];
let highScore = Number(localStorage.getItem("pha_gach_high_score") || 45);
const paddle = { w: 115, h: 14, x: 342, y: canvas.height - 26, speed: 8, vx: 0, prevX: 342 };
const keys = { left: false, right: false };
const R = 9, MAX_BALLS = 28, ROWS = 7, COLS = 10, GAP = 6, TOP = 55, LEFT = 22;
const BW = (canvas.width - LEFT * 2 - GAP * (COLS - 1)) / COLS, BH = 20;

function initBricks() {
    rowSpawns = Array(ROWS).fill(0);
    bricks = Array.from({ length: ROWS }, (_, r) =>
        Array.from({ length: COLS }, (_, c) => ({
            x: LEFT + c * (BW + GAP), y: TOP + r * (BH + GAP), status: 1,
            color: T.rowColors[r % T.rowColors.length], points: ROWS - r,
        }))
    );
}

function resetBall() {
    paddle.x = paddle.prevX = (canvas.width - paddle.w) / 2;
    paddle.vx = 0;
    balls = [{ x: canvas.width / 2, y: paddle.y - R - 2, r: R, dx: 3.6, dy: -4.2 }];
}

function startGame() {
    score = 0; lives = 3; totalBalls = 1; particles = [];
    initBricks(); resetBall();
    startScreen.classList.add("hidden"); endScreen.classList.add("hidden");
    running = true;
    if (animId) cancelAnimationFrame(animId);
    loop();
}

function endGame(win) {
    running = false; cancelAnimationFrame(animId);
    if (score > highScore) localStorage.setItem("pha_gach_high_score", highScore = score);
    endTitle.textContent = win ? "Chúc Mừng! Bạn Đã Thắng!" : "Game Over! Bạn Đã Thua!";
    endTitle.style.color = win ? "#4ade80" : "#f87171";
    endStats.textContent = `Điểm: ${score} | High Score: ${highScore}`;
    endScreen.classList.remove("hidden");
}

$("btnStart").onclick = (e) => { e.stopPropagation(); startGame(); };
startScreen.onclick = () => { if (!running) startGame(); };
$("btnRestart").onclick = startGame;

canvas.onmousemove = (e) => {
    if (!running) return;
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * canvas.width;
    paddle.x = Math.max(0, Math.min(canvas.width - paddle.w, mx - paddle.w / 2));
};

onkeydown = (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = true;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = true;
};
onkeyup = (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
};

function update() {
    if (keys.left) paddle.x -= paddle.speed;
    if (keys.right) paddle.x += paddle.speed;
    paddle.x = Math.max(0, Math.min(canvas.width - paddle.w, paddle.x));
    paddle.vx = paddle.x - paddle.prevX;
    paddle.prevX = paddle.x;

    particles = particles.filter((p) => { p.x += p.vx; p.y += p.vy; return --p.life > 0; });

    for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        b.x += b.dx; b.y += b.dy;
        if (b.x - b.r < 0) { b.x = b.r; b.dx = Math.abs(b.dx); }
        else if (b.x + b.r > canvas.width) { b.x = canvas.width - b.r; b.dx = -Math.abs(b.dx); }
        if (b.y - b.r < 38) { b.y = 38 + b.r; b.dy = Math.abs(b.dy); }

        if (b.dy > 0 && b.y + b.r >= paddle.y && b.y - b.r <= paddle.y + paddle.h && b.x + b.r >= paddle.x && b.x - b.r <= paddle.x + paddle.w) {
            b.y = paddle.y - b.r; b.dy = -Math.abs(b.dy);
            const off = (b.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2);
            b.dx = Math.max(-6.5, Math.min(6.5, off * 4.5 + paddle.vx * 0.25));
            if (Math.abs(b.dx) < 1.2) b.dx = b.dx >= 0 ? 1.5 : -1.5;
        }

        outer: for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const br = bricks[r][c];
                if (br.status !== 1) continue;
                if (b.x + b.r > br.x && b.x - b.r < br.x + BW && b.y + b.r > br.y && b.y - b.r < br.y + BH) {
                    br.status = 0; b.dy = -b.dy;
                    if (T.particles) for (let k = 0; k < 8; k++) particles.push({ x: br.x + BW / 2, y: br.y + BH / 2, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 5, life: 24, color: br.color, size: T.brickStyle === "pixel" ? 5 : 3.5 });
                    score += br.points;
                    if (score > highScore) localStorage.setItem("pha_gach_high_score", highScore = score);
                    const floor = ROWS - r;
                    if (floor >= 2 && floor <= 7 && rowSpawns[r] < 1 && totalBalls + floor <= MAX_BALLS) {
                        for (let k = 0; k < floor; k++) balls.push({ x: b.x, y: b.y, r: R, dx: ((k - (floor - 1) / 2) * 1.15) || 1.2, dy: 3.6 + (k % 2) * 0.4 });
                        rowSpawns[r] = 1; totalBalls += floor;
                    }
                    break outer;
                }
            }
        }
        if (b.y - b.r > canvas.height) balls.splice(i, 1);
    }

    if (balls.length === 0) {
        if (--lives <= 0) return endGame(false);
        resetBall();
    }
    if (bricks.every((row) => row.every((br) => br.status === 0))) endGame(true);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (T.bgSrc && bgImg.complete && bgImg.naturalWidth > 0) {
        ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
        if (T.bgOverlay) { ctx.fillStyle = T.bgOverlay; ctx.fillRect(0, 0, canvas.width, canvas.height); }
    } else if (T.bgGradient) {
        const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
        g.addColorStop(0, T.bgGradient[0]); g.addColorStop(1, T.bgGradient[1]);
        ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
        ctx.fillStyle = T.bgFallback; ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.fillStyle = T.hudBg; ctx.fillRect(0, 0, canvas.width, 38);
    ctx.fillStyle = T.hudText;
    ctx.font = T.brickStyle === "pixel" ? "bold 15px monospace" : "bold 16px Segoe UI, Arial";
    ctx.textAlign = "left"; ctx.fillText(`Score: ${score}`, 18, 25);
    ctx.textAlign = "right"; ctx.fillText(`High Score: ${highScore}    Lives: ${lives}`, canvas.width - 18, 25);

    for (const row of bricks) for (const br of row) if (br.status === 1) {
        ctx.save(); ctx.fillStyle = br.color;
        if (T.brickStyle === "neon") {
            ctx.shadowColor = br.color; ctx.shadowBlur = 10; ctx.fillRect(br.x, br.y, BW, BH);
            ctx.strokeStyle = "#fff"; ctx.strokeRect(br.x + 1, br.y + 1, BW - 2, BH - 2);
        } else if (T.brickStyle === "rounded") {
            ctx.beginPath(); ctx.roundRect(br.x, br.y, BW, BH, 8); ctx.fill();
            ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.stroke();
        } else if (T.brickStyle === "pixel") {
            ctx.fillRect(br.x, br.y, BW, BH); ctx.lineWidth = 2; ctx.strokeStyle = "#000"; ctx.strokeRect(br.x, br.y, BW, BH);
            ctx.fillStyle = "rgba(255,255,255,0.3)"; ctx.fillRect(br.x + 2, br.y + 2, BW - 4, 4);
        } else {
            ctx.fillRect(br.x, br.y, BW, BH); ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.strokeRect(br.x, br.y, BW, BH);
        }
        ctx.restore();
    }

    for (const p of particles) { ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); }

    ctx.save();
    if (T.paddleGlow) { ctx.shadowColor = T.paddleGlow; ctx.shadowBlur = 12; }
    ctx.fillStyle = T.paddleColor;
    if (T.brickStyle === "rounded") { ctx.beginPath(); ctx.roundRect(paddle.x, paddle.y, paddle.w, paddle.h, 7); ctx.fill(); }
    else ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);
    ctx.restore();

    for (const b of balls) {
        ctx.save();
        if (T.ballGlow) { ctx.shadowColor = T.ballGlow; ctx.shadowBlur = 12; }
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = T.ballColor; ctx.fill();
        ctx.strokeStyle = T.ballStroke; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.restore();
    }
}

function loop() {
    if (!running) return;
    update();
    if (running) { draw(); animId = requestAnimationFrame(loop); }
}
