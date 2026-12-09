const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("scoreValue");
const overlayScreen = document.getElementById("overlayScreen");
const statusText = document.getElementById("statusText");

const THEME = Object.assign(
    {
        id: "classic",
        skyGradient: ["#0099cc", "#0099cc"],
        bgSrc: "../images/background.png",
        bgFull: false,
        birdSrc: "../images/chim.png",
        pipeSrc: "../images/pipes.png",
        pipeColor: null,
        pipeBorder: null,
        stars: false,
        sunColor: null,
    },
    window.GAME_THEME || {}
);

const bgImg = new Image();
if (THEME.bgSrc) bgImg.src = THEME.bgSrc;

const birdImg = new Image();
birdImg.src = THEME.birdSrc;

const pipeImg = new Image();
if (THEME.pipeSrc) pipeImg.src = THEME.pipeSrc;

let gameRunning = false;
let animId = null;
let score = 0;
let frameCount = 0;
let gameOverAt = 0;
let lastFrameTime = 0;

let basePipeSpeed = 2.6;
let pipeSpeed = basePipeSpeed;
let spawnInterval = 125;

const bird = {
    x: 240,
    y: 220,
    width: 54,
    height: 38,
    vy: 0,
    gravity: 0.24,
    jumpPower: -6.2,
    speedBoosted: false,
};

let pipes = [];
const PIPE_WIDTH = 72;
const PIPE_GAP = 165;

const bgStars = Array.from({ length: 45 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * (canvas.height * 0.65),
    r: 1 + Math.random() * 2,
}));

function spawnPipe(offsetX = 0) {
    const minTop = 65;
    const maxTop = canvas.height - PIPE_GAP - 95;
    const baseTopHeight = minTop + Math.random() * (maxTop - minTop);

    pipes.push({
        x: canvas.width + offsetX,
        baseTopHeight,
        topHeight: baseTopHeight,
        passed: false,
        bobPhase: Math.random() * Math.PI * 2,
        bobSpeed: 0.04 + Math.random() * 0.03,
        bobAmp: 28 + Math.random() * 22,
    });
}

function initInitialPipes() {
    pipes = [];
    for (let i = 0; i < 3; i++) spawnPipe(i * 290);
}

function resetAndStart() {
    score = 0;
    frameCount = 0;
    scoreEl.textContent = score;
    pipeSpeed = basePipeSpeed;
    spawnInterval = 125;

    bird.x = 240;
    bird.y = 220;
    bird.vy = -5.0; // Nhảy nhẹ lúc bắt đầu để không rớt thẳng xuống đất ngay
    bird.gravity = 0.24;
    bird.jumpPower = -6.2;
    bird.speedBoosted = false;

    initInitialPipes();

    statusText.classList.add("hidden");
    overlayScreen.classList.add("hidden");
    gameRunning = true;
    lastFrameTime = performance.now();

    if (animId) cancelAnimationFrame(animId);
    animId = requestAnimationFrame(loop);
}

function gameOver() {
    gameRunning = false;
    gameOverAt = performance.now();
    cancelAnimationFrame(animId);
    statusText.textContent = `Bạn Đã Thua! Điểm: ${score}`;
    statusText.classList.remove("hidden");
    overlayScreen.classList.remove("hidden");
}

function flap() {
    if (!gameRunning) return;
    bird.vy = bird.jumpPower;
}

const enterBanner = document.querySelector(".enter-banner");
if (enterBanner) {
    enterBanner.addEventListener("click", () => {
        if (!gameRunning) resetAndStart();
    });
}

window.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.code === "Enter" || e.code === "NumpadEnter") {
        e.preventDefault();
        if (!gameRunning) resetAndStart();
    } else if (e.code === "Space" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!gameRunning && performance.now() - gameOverAt > 400) {
            resetAndStart();
        } else {
            flap();
        }
    }
});

canvas.addEventListener("mousedown", () => {
    if (!gameRunning && performance.now() - gameOverAt > 400) {
        resetAndStart();
    } else {
        flap();
    }
});

function update(dt) {
    frameCount++;
    bird.vy += bird.gravity * dt;
    bird.y += bird.vy * dt;
    if (bird.y < 0) {
        bird.y = 0;
        bird.vy = 0;
    }

    if (frameCount % 240 === 0) {
        pipeSpeed = Math.min(6.0, pipeSpeed + 0.2);
        spawnInterval = Math.max(70, spawnInterval - 5);
    }

    const lastPipe = pipes[pipes.length - 1];
    if (pipes.length < 5 && (!lastPipe || canvas.width - lastPipe.x >= spawnInterval * 2.3)) {
        spawnPipe(0);
    }

    if (score >= 10 && !bird.speedBoosted) {
        bird.speedBoosted = true;
        pipeSpeed += 1.0;
        bird.gravity = 0.29;
        bird.jumpPower = -6.8;
    }

    for (let i = pipes.length - 1; i >= 0; i--) {
        const p = pipes[i];
        p.x -= pipeSpeed * dt;

        p.bobPhase += p.bobSpeed * dt;
        const offset = Math.sin(p.bobPhase) * p.bobAmp;
        p.topHeight = Math.max(45, Math.min(canvas.height - PIPE_GAP - 55, p.baseTopHeight + offset));
        const bottomY = p.topHeight + PIPE_GAP;

        if (!p.passed && p.x + PIPE_WIDTH < bird.x) {
            p.passed = true;
            score++;
            scoreEl.textContent = score;
        }

        const hitBoxPad = 6;
        const bx1 = bird.x + hitBoxPad;
        const bx2 = bird.x + bird.width - hitBoxPad;
        const by1 = bird.y + hitBoxPad;
        const by2 = bird.y + bird.height - hitBoxPad;

        if (bx2 > p.x && bx1 < p.x + PIPE_WIDTH) {
            if (by1 < p.topHeight || by2 > bottomY) {
                gameOver();
                return;
            }
        }

        if (p.x + PIPE_WIDTH < -20) pipes.splice(i, 1);
    }

    if (bird.y + bird.height > canvas.height) {
        gameOver();
    }
}

function drawBackground() {
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, THEME.skyGradient[0]);
    g.addColorStop(1, THEME.skyGradient[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (THEME.stars) {
        ctx.fillStyle = "#ffffff";
        for (const st of bgStars) {
            ctx.beginPath();
            ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    if (THEME.sunColor) {
        ctx.save();
        ctx.fillStyle = THEME.sunColor;
        ctx.beginPath();
        ctx.arc(730, 110, 48, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    if (THEME.bgSrc && bgImg.complete && bgImg.naturalWidth > 0) {
        if (THEME.bgFull) {
            ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
        } else {
            const bgHeight = 320;
            ctx.drawImage(bgImg, 0, canvas.height - bgHeight, canvas.width, bgHeight);
        }
    }
}

function drawPipes() {
    for (const p of pipes) {
        const bottomY = p.topHeight + PIPE_GAP;
        const bottomHeight = canvas.height - bottomY;

        if (!THEME.pipeColor && THEME.pipeSrc && pipeImg.complete && pipeImg.naturalWidth > 0) {
            ctx.save();
            ctx.translate(p.x + PIPE_WIDTH / 2, p.topHeight);
            ctx.scale(1, -1);
            ctx.drawImage(pipeImg, -PIPE_WIDTH / 2, 0, PIPE_WIDTH, p.topHeight);
            ctx.restore();
            ctx.drawImage(pipeImg, p.x, bottomY, PIPE_WIDTH, bottomHeight);
        } else {
            ctx.save();
            ctx.fillStyle = THEME.pipeColor || "#16a34a";
            ctx.strokeStyle = THEME.pipeBorder || "#14532d";
            ctx.lineWidth = 3;
            if (THEME.pipeGlow) {
                ctx.shadowColor = THEME.pipeGlow;
                ctx.shadowBlur = 12;
            }
            ctx.fillRect(p.x, 0, PIPE_WIDTH, p.topHeight);
            ctx.strokeRect(p.x, 0, PIPE_WIDTH, p.topHeight);
            ctx.fillRect(p.x - 4, p.topHeight - 20, PIPE_WIDTH + 8, 20);
            ctx.strokeRect(p.x - 4, p.topHeight - 20, PIPE_WIDTH + 8, 20);

            ctx.fillRect(p.x, bottomY, PIPE_WIDTH, bottomHeight);
            ctx.strokeRect(p.x, bottomY, PIPE_WIDTH, bottomHeight);
            ctx.fillRect(p.x - 4, bottomY, PIPE_WIDTH + 8, 20);
            ctx.strokeRect(p.x - 4, bottomY, PIPE_WIDTH + 8, 20);
            ctx.restore();
        }
    }
}

function drawBird() {
    if (birdImg.complete && birdImg.naturalWidth > 0) {
        ctx.save();
        ctx.translate(bird.x + bird.width / 2, bird.y + bird.height / 2);
        const angle = Math.max(-0.4, Math.min(0.6, bird.vy * 0.06));
        ctx.rotate(angle);
        // Ảnh chim.png quay mặt sang trái -> lật ngang để quay đúng hướng bay sang phải
        if (THEME.birdSrc && THEME.birdSrc.includes("chim.png")) {
            ctx.scale(-1, 1);
        }
        ctx.drawImage(birdImg, -bird.width / 2, -bird.height / 2, bird.width, bird.height);
        ctx.restore();
    } else {
        ctx.fillStyle = "#facc15";
        ctx.fillRect(bird.x, bird.y, bird.width, bird.height);
    }
}

function draw() {
    drawBackground();
    drawPipes();
    drawBird();
}

function loop(now = performance.now()) {
    if (!gameRunning) return;
    const dt = Math.min(2.0, Math.max(0.2, (now - lastFrameTime) / 16.667));
    lastFrameTime = now;
    update(dt);
    if (!gameRunning) return;
    draw();
    animId = requestAnimationFrame(loop);
}

bgImg.onload = () => {
    if (!gameRunning) drawBackground();
};
drawBackground();
