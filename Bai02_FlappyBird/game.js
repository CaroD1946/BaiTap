const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("scoreValue");
const overlayScreen = document.getElementById("overlayScreen");
const statusText = document.getElementById("statusText");

// Tài nguyên hình ảnh từ thư mục images/
const bgImg = new Image();
bgImg.src = "../images/background.png";

const birdImg = new Image();
birdImg.src = "../images/chim.png";

const pipeImg = new Image();
pipeImg.src = "../images/pipes.png";

let gameRunning = false;
let animId = null;
let score = 0;
let frameCount = 0;

// Câu 3.4: Tốc độ bay của chim & tốc độ cuộn (tăng khi đạt 10 điểm thưởng)
let basePipeSpeed = 3.2;
let pipeSpeed = basePipeSpeed;
let spawnInterval = 115; // Giảm dần để chướng ngại vật xuất hiện nhanh hơn (Câu 3.2)

const bird = {
    x: 240,
    y: 200,
    width: 54,
    height: 38,
    vy: 0,
    gravity: 0.38,
    jumpPower: -7.5,
    speedBoosted: false,
};

// Câu 3.1: Danh sách 2 - 5 chướng ngại vật phía trên và phía dưới
let pipes = [];
const PIPE_WIDTH = 72;
const PIPE_GAP = 165;

function spawnPipe(offsetX = 0) {
    const minTop = 65;
    const maxTop = canvas.height - PIPE_GAP - 95;
    const baseTopHeight = minTop + Math.random() * (maxTop - minTop);

    pipes.push({
        x: canvas.width + offsetX,
        baseTopHeight,
        topHeight: baseTopHeight,
        passed: false,
        // Câu 3.3: Thông số thụt lên thụt xuống
        bobPhase: Math.random() * Math.PI * 2,
        bobSpeed: 0.04 + Math.random() * 0.03,
        bobAmp: 28 + Math.random() * 22,
    });
}

function initInitialPipes() {
    pipes = [];
    // Tạo sẵn 3 cặp ống (nằm trong khoảng 2 - 5 chướng ngại vật)
    const initialCount = 3;
    for (let i = 0; i < initialCount; i++) {
        spawnPipe(i * 290);
    }
}

function resetAndStart() {
    score = 0;
    frameCount = 0;
    scoreEl.textContent = score;
    pipeSpeed = basePipeSpeed;
    spawnInterval = 115;

    bird.x = 240;
    bird.y = 200;
    bird.vy = 0;
    bird.gravity = 0.38;
    bird.jumpPower = -7.5;
    bird.speedBoosted = false;

    initInitialPipes();

    statusText.classList.add("hidden");
    overlayScreen.classList.add("hidden");
    gameRunning = true;

    if (animId) cancelAnimationFrame(animId);
    loop();
}

function gameOver() {
    gameRunning = false;
    cancelAnimationFrame(animId);
    statusText.textContent = `Bạn Đã Thua! Điểm: ${score}`;
    statusText.classList.remove("hidden");
    overlayScreen.classList.remove("hidden");
}

function flap() {
    if (!gameRunning) return;
    bird.vy = bird.jumpPower;
}

// Câu 1: Nhấn Enter để bắt đầu / chơi lại; Câu 3.5: Space / ArrowUp / Click để bay né
window.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        if (!gameRunning) {
            resetAndStart();
        }
    } else if (e.code === "Space" || e.key === "ArrowUp") {
        e.preventDefault();
        flap();
    }
});

canvas.addEventListener("mousedown", () => {
    flap();
});

function update() {
    frameCount++;

    // Cập nhật vị trí chim
    bird.vy += bird.gravity;
    bird.y += bird.vy;

    // Câu 3.2: Tăng tốc độ xuất hiện & tốc độ di chuyển của chướng ngại vật theo thời gian
    if (frameCount % 240 === 0) {
        pipeSpeed = Math.min(7.0, pipeSpeed + 0.25);
        spawnInterval = Math.max(62, spawnInterval - 6);
    }

    // Tạo thêm ống giữ số lượng từ 2 - 5 cặp chướng ngại vật trên màn hình
    const lastPipe = pipes[pipes.length - 1];
    if (pipes.length < 5 && (!lastPipe || canvas.width - lastPipe.x >= spawnInterval * 2.3)) {
        spawnPipe(0);
    }

    // Câu 3.4: Khi đạt 10 điểm thưởng -> tăng tốc độ bay của chim
    if (score >= 10 && !bird.speedBoosted) {
        bird.speedBoosted = true;
        pipeSpeed += 1.2;
        bird.gravity = 0.44;
        bird.jumpPower = -8.2;
    }

    for (let i = pipes.length - 1; i >= 0; i--) {
        const p = pipes[i];
        p.x -= pipeSpeed;

        // Câu 3.3: Chướng ngại vật thụt lên thụt xuống
        p.bobPhase += p.bobSpeed;
        const offset = Math.sin(p.bobPhase) * p.bobAmp;
        p.topHeight = Math.max(45, Math.min(canvas.height - PIPE_GAP - 55, p.baseTopHeight + offset));

        const bottomY = p.topHeight + PIPE_GAP;

        // Tính điểm khi chim bay qua ống
        if (!p.passed && p.x + PIPE_WIDTH < bird.x) {
            p.passed = true;
            score++;
            scoreEl.textContent = score;
        }

        // Câu 3.6: Va chạm giữa chim và ống trên / ống dưới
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

        if (p.x + PIPE_WIDTH < -20) {
            pipes.splice(i, 1);
        }
    }

    // Va chạm trần hoặc rơi xuống đất
    if (bird.y < 0 || bird.y + bird.height > canvas.height) {
        gameOver();
    }
}

function drawBackground() {
    ctx.fillStyle = "#0099cc";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (bgImg.complete && bgImg.naturalWidth > 0) {
        // Vẽ dải nền thành phố + mây ở nửa dưới giống Hình 1 & 2
        const bgHeight = 320;
        ctx.drawImage(bgImg, 0, canvas.height - bgHeight, canvas.width, bgHeight);
    }
}

function drawPipes() {
    for (const p of pipes) {
        const bottomY = p.topHeight + PIPE_GAP;
        const bottomHeight = canvas.height - bottomY;

        if (pipeImg.complete && pipeImg.naturalWidth > 0) {
            // Ống trên (lật dọc)
            ctx.save();
            ctx.translate(p.x + PIPE_WIDTH / 2, p.topHeight);
            ctx.scale(1, -1);
            ctx.drawImage(pipeImg, -PIPE_WIDTH / 2, 0, PIPE_WIDTH, p.topHeight);
            ctx.restore();

            // Ống dưới
            ctx.drawImage(pipeImg, p.x, bottomY, PIPE_WIDTH, bottomHeight);
        } else {
            ctx.fillStyle = "#16a34a";
            ctx.fillRect(p.x, 0, PIPE_WIDTH, p.topHeight);
            ctx.fillRect(p.x, bottomY, PIPE_WIDTH, bottomHeight);
        }
    }
}

function drawBird() {
    if (birdImg.complete && birdImg.naturalWidth > 0) {
        ctx.save();
        ctx.translate(bird.x + bird.width / 2, bird.y + bird.height / 2);
        const angle = Math.max(-0.4, Math.min(0.6, bird.vy * 0.06));
        ctx.rotate(angle);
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

function loop() {
    if (!gameRunning) return;
    update();
    if (!gameRunning) return;
    draw();
    animId = requestAnimationFrame(loop);
}

// Vẽ sẵn màn hình nền ban đầu (Hình 1)
bgImg.onload = () => {
    if (!gameRunning) drawBackground();
};
drawBackground();
