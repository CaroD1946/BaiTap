const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startOverlay = document.getElementById("startOverlay");
const endOverlay = document.getElementById("endOverlay");
const endReason = document.getElementById("endReason");
const endScore = document.getElementById("endScore");
const scoreValueEl = document.getElementById("scoreValue");
const livesIconsEl = document.getElementById("livesIcons");
const energyFillEl = document.getElementById("energyFill");
const energyValueEl = document.getElementById("energyValue");

// Tài nguyên hình ảnh
const bgImg = new Image();
bgImg.src = "../images/images.jpg";

const playerImg = new Image();
playerImg.src = "../images/may01.psd.png";

const enemy1Img = new Image();
enemy1Img.src = "../images/quai01.png";

const enemy2Img = new Image();
enemy2Img.src = "../images/quai1.png";

const fuelImg = new Image();
fuelImg.src = "../images/nhienlieu.png";

const starImg = new Image();
starImg.src = "../images/star.png";

let gameRunning = false;
let animId = null;
let score = 0;
let lives = 3; // Câu 3.4: 3 lượt chơi
let energy = 100; // Câu 3.2: Năng lượng giảm dần theo từng giây
let frameCount = 0;
let lastEnergyTick = 0;
let shootCooldown = 0;

const player = {
    width: 60,
    height: 52,
    x: canvas.width / 2 - 30,
    y: canvas.height - 68,
    speed: 6,
};

const keys = {};
let bullets = [];
let enemies = [];
let fuels = [];
let stars = [];

function updateHUD() {
    scoreValueEl.textContent = score;
    livesIconsEl.textContent = "❤️".repeat(Math.max(0, lives));
    energyFillEl.style.width = `${energy}%`;
    energyFillEl.style.backgroundColor = energy > 35 ? "#22c55e" : "#ef4444";
    energyValueEl.textContent = `${energy}%`;
}

// Câu 3.1: Tạo ra 2 loại chướng ngại vật, mỗi loại từ 5 - 10 con bay ngẫu nhiên từ trên xuống dưới
function spawnEnemyWave() {
    enemies = [];
    const countType1 = 5 + Math.floor(Math.random() * 6); // 5 - 10
    const countType2 = 5 + Math.floor(Math.random() * 6); // 5 - 10

    for (let i = 0; i < countType1; i++) {
        enemies.push({
            type: 1,
            x: 20 + Math.random() * (canvas.width - 70),
            y: -40 - Math.random() * 340,
            width: 40,
            height: 44,
            vx: (Math.random() - 0.5) * 1.4,
            vy: 1.5 + Math.random() * 1.1,
        });
    }

    for (let i = 0; i < countType2; i++) {
        enemies.push({
            type: 2,
            x: 20 + Math.random() * (canvas.width - 75),
            y: -45 - Math.random() * 380,
            width: 44,
            height: 48,
            vx: (Math.random() - 0.5) * 1.4,
            vy: 1.4 + Math.random() * 1.2,
        });
    }
}

function spawnFuel() {
    fuels.push({
        x: 25 + Math.random() * (canvas.width - 60),
        y: -36,
        width: 34,
        height: 34,
        vy: 2.3,
    });
}

// Câu 3.3: Ngôi sao bay ngẫu nhiên từ trên xuống dưới
function spawnStar() {
    stars.push({
        x: 25 + Math.random() * (canvas.width - 60),
        y: -36,
        width: 32,
        height: 32,
        vx: (Math.random() - 0.5) * 1.5,
        vy: 2.4 + Math.random() * 0.8,
    });
}

function startGame() {
    score = 0;
    lives = 3;
    energy = 100;
    frameCount = 0;
    lastEnergyTick = performance.now();

    player.x = canvas.width / 2 - player.width / 2;
    player.y = canvas.height - 68;

    bullets = [];
    fuels = [];
    stars = [];
    spawnEnemyWave();
    updateHUD();

    startOverlay.classList.add("hidden");
    endOverlay.classList.add("hidden");
    gameRunning = true;

    if (animId) cancelAnimationFrame(animId);
    loop();
}

function endGame(reason) {
    gameRunning = false;
    cancelAnimationFrame(animId);
    endReason.textContent = reason;
    endScore.textContent = `Điểm đạt được: ${score}`;
    endOverlay.classList.remove("hidden");
}

function shoot() {
    if (!gameRunning || shootCooldown > 0) return;
    bullets.push({
        x: player.x + player.width / 2 - 2.5,
        y: player.y - 12,
        width: 5,
        height: 15,
        vy: 9,
    });
    shootCooldown = 9;
}

// Câu 1: Nhấn nút trái chuột hoặc phím Space để bắt đầu
startOverlay.addEventListener("mousedown", (e) => {
    if (e.button === 0 && !gameRunning) startGame();
});

endOverlay.addEventListener("mousedown", (e) => {
    if (e.button === 0 && !gameRunning) startGame();
});

window.addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if (e.code === "Space") {
        e.preventDefault();
        if (!gameRunning) {
            startGame();
        } else {
            shoot();
        }
    }
});

window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
});

canvas.addEventListener("mousemove", (e) => {
    if (!gameRunning) return;
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const my = ((e.clientY - rect.top) / rect.height) * canvas.height;
    player.x = Math.max(0, Math.min(canvas.width - player.width, mx - player.width / 2));
    player.y = Math.max(40, Math.min(canvas.height - player.height, my - player.height / 2));
});

canvas.addEventListener("mousedown", (e) => {
    if (e.button === 0 && gameRunning) shoot();
});

function isColliding(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

function update(now) {
    frameCount++;
    if (shootCooldown > 0) shootCooldown--;

    if (keys["ArrowLeft"] || keys["KeyA"]) player.x -= player.speed;
    if (keys["ArrowRight"] || keys["KeyD"]) player.x += player.speed;
    if (keys["ArrowUp"] || keys["KeyW"]) player.y -= player.speed;
    if (keys["ArrowDown"] || keys["KeyS"]) player.y += player.speed;

    player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
    player.y = Math.max(40, Math.min(canvas.height - player.height, player.y));

    // Câu 3.2: Năng lượng giảm dần theo từng giây, hết nhiên liệu -> thua cuộc
    if (now - lastEnergyTick >= 1000) {
        energy -= 4;
        lastEnergyTick = now;
        if (energy <= 0) {
            energy = 0;
            updateHUD();
            endGame("Hết nhiên liệu năng lượng!");
            return;
        }
        updateHUD();
    }

    if (frameCount % 180 === 0) {
        spawnStar();
    }

    // Câu 3.5: Đạn bắn tiêu diệt chướng ngại vật
    for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        b.y -= b.vy;
        if (b.y + b.height < 0) {
            bullets.splice(i, 1);
            continue;
        }

        for (let j = enemies.length - 1; j >= 0; j--) {
            if (isColliding(b, enemies[j])) {
                enemies.splice(j, 1);
                bullets.splice(i, 1);
                score += 10;
                updateHUD();
                break;
            }
        }
    }

    // Cập nhật 2 loại chướng ngại vật
    for (let i = enemies.length - 1; i >= 0; i--) {
        const en = enemies[i];
        en.x += en.vx;
        en.y += en.vy;

        if (en.x < 5 || en.x + en.width > canvas.width - 5) {
            en.vx = -en.vx;
        }

        // Câu 3.6: Chạm chướng ngại vật -> mất 1 lượt chơi, hết 3 lượt -> thua cuộc
        if (isColliding(player, en)) {
            enemies.splice(i, 1);
            lives--;
            updateHUD();
            if (lives <= 0) {
                endGame("Đã hết 3 lượt chơi do va chạm chướng ngại vật!");
                return;
            }
            continue;
        }

        if (en.y > canvas.height + 20) {
            enemies.splice(i, 1);
        }
    }

    // Câu 3.2: Sau khi máy bay né tránh hết 1 lượt chướng ngại vật -> tạo nhiên liệu & đợt mới
    if (enemies.length === 0) {
        spawnFuel();
        spawnEnemyWave();
    }

    // Câu 3.6: Chạm nhiên liệu -> năng lượng tăng lên
    for (let i = fuels.length - 1; i >= 0; i--) {
        const f = fuels[i];
        f.y += f.vy;
        if (isColliding(player, f)) {
            energy = Math.min(100, energy + 30);
            fuels.splice(i, 1);
            updateHUD();
            continue;
        }
        if (f.y > canvas.height + 20) fuels.splice(i, 1);
    }

    // Câu 3.6: Chạm ngôi sao -> điểm thưởng tăng
    for (let i = stars.length - 1; i >= 0; i--) {
        const s = stars[i];
        s.x += s.vx;
        s.y += s.vy;
        if (s.x < 5 || s.x + s.width > canvas.width - 5) s.vx = -s.vx;

        if (isColliding(player, s)) {
            score += 20;
            stars.splice(i, 1);
            updateHUD();
            continue;
        }
        if (s.y > canvas.height + 20) stars.splice(i, 1);
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Nền vũ trụ
    if (bgImg.complete && bgImg.naturalWidth > 0) {
        const pattern = ctx.createPattern(bgImg, "repeat");
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Vẽ đạn xanh lá giống Hình 1 & 2
    ctx.fillStyle = "#22c55e";
    for (const b of bullets) {
        ctx.fillRect(b.x, b.y, b.width, b.height);
    }

    // Vẽ nhiên liệu
    for (const f of fuels) {
        if (fuelImg.complete && fuelImg.naturalWidth > 0) {
            ctx.drawImage(fuelImg, f.x, f.y, f.width, f.height);
        } else {
            ctx.fillStyle = "#22c55e";
            ctx.fillRect(f.x, f.y, f.width, f.height);
        }
    }

    // Vẽ ngôi sao
    for (const s of stars) {
        if (starImg.complete && starImg.naturalWidth > 0) {
            ctx.drawImage(starImg, s.x, s.y, s.width, s.height);
        } else {
            ctx.fillStyle = "#facc15";
            ctx.fillRect(s.x, s.y, s.width, s.height);
        }
    }

    // Vẽ 2 loại chướng ngại vật
    for (const en of enemies) {
        const img = en.type === 1 ? enemy1Img : enemy2Img;
        if (img.complete && img.naturalWidth > 0) {
            ctx.drawImage(img, en.x, en.y, en.width, en.height);
        } else {
            ctx.fillStyle = en.type === 1 ? "#4ade80" : "#a3e635";
            ctx.fillRect(en.x, en.y, en.width, en.height);
        }
    }

    // Vẽ máy bay
    if (playerImg.complete && playerImg.naturalWidth > 0) {
        ctx.drawImage(playerImg, player.x, player.y, player.width, player.height);
    } else {
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(player.x, player.y, player.width, player.height);
    }
}

function loop(now = performance.now()) {
    if (!gameRunning) return;
    update(now);
    if (!gameRunning) return;
    draw();
    animId = requestAnimationFrame(loop);
}

playerImg.onload = () => {
    if (!gameRunning) draw();
};
draw();
