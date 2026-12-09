const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startScreen = document.getElementById("startScreen");
const endScreen = document.getElementById("endScreen");
const endReason = document.getElementById("endReason");
const endScore = document.getElementById("endScore");
const btnStart = document.getElementById("btnStart");
const btnRestart = document.getElementById("btnRestart");

// Tài nguyên hình ảnh
const bgImg = new Image();
bgImg.src = "../images/nen.webp";

const planeImg = new Image();
planeImg.src = "../images/fighter.png";

const chickenFrames = ["b1.png", "b2.png", "b3.png", "b4.png"].map((name) => {
    const img = new Image();
    img.src = `../images/${name}`;
    return img;
});

const fuelImg = new Image();
fuelImg.src = "../images/nhienlieu.png";

const starImg = new Image();
starImg.src = "../images/star.png";

let gameRunning = false;
let animId = null;
let score = 0;
let energy = 100; // Năng lượng giảm dần theo từng giây
let waveCount = 1;
let chickenBaseSpeed = 1.15;
let frameCount = 0;
let lastEnergyTick = 0;

// Máy bay người chơi
const player = {
    width: 52,
    height: 52,
    x: canvas.width / 2 - 26,
    y: canvas.height - 72,
    speed: 5.5,
};

const keys = {};
let bullets = [];
let chickens = [];
let fuels = [];
let stars = [];
let shootCooldown = 0;

// Yêu cầu 3: Tạo ra 20 - 50 con gà bay ngẫu nhiên
function spawnChickenWave() {
    chickens = [];
    const count = 20 + Math.floor(Math.random() * 16); // 20 - 35 con gà (trong khoảng 20 - 50)
    for (let i = 0; i < count; i++) {
        chickens.push({
            x: 30 + Math.random() * (canvas.width - 90),
            y: -40 - Math.random() * 420,
            width: 38,
            height: 32,
            vx: (Math.random() - 0.5) * 2.2,
            vy: chickenBaseSpeed + Math.random() * 0.9,
            frameOffset: Math.floor(Math.random() * 4),
        });
    }
}

function spawnFuel() {
    fuels.push({
        x: 35 + Math.random() * (canvas.width - 70),
        y: -40,
        width: 34,
        height: 34,
        vy: 2.2,
    });
}

// Yêu cầu 5: Tạo ra ngôi sao (điểm thưởng) bay ngẫu nhiên
function spawnStar() {
    stars.push({
        x: 35 + Math.random() * (canvas.width - 70),
        y: -35,
        width: 30,
        height: 30,
        vx: (Math.random() - 0.5) * 1.8,
        vy: 2.4 + Math.random() * 0.8,
    });
}

function startGame() {
    score = 0;
    energy = 100;
    waveCount = 1;
    chickenBaseSpeed = 1.15;
    frameCount = 0;
    lastEnergyTick = performance.now();

    player.x = canvas.width / 2 - player.width / 2;
    player.y = canvas.height - 72;

    bullets = [];
    fuels = [];
    stars = [];
    spawnChickenWave();

    startScreen.classList.add("hidden");
    endScreen.classList.add("hidden");
    gameRunning = true;
    if (animId) cancelAnimationFrame(animId);
    loop();
}

function gameOver(reason) {
    gameRunning = false;
    cancelAnimationFrame(animId);
    endReason.textContent = reason;
    endScore.textContent = `Tổng điểm: ${score} | Lượt bay: ${waveCount}`;
    endScreen.classList.remove("hidden");
}

function shoot() {
    if (!gameRunning || shootCooldown > 0) return;
    bullets.push({
        x: player.x + player.width / 2 - 3,
        y: player.y - 12,
        width: 6,
        height: 16,
        vy: 8.5,
    });
    shootCooldown = 10;
}

btnStart.addEventListener("click", startGame);
btnRestart.addEventListener("click", startGame);

window.addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if (e.code === "Space") {
        e.preventDefault();
        shoot();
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
    player.y = Math.max(50, Math.min(canvas.height - player.height, my - player.height / 2));
});

canvas.addEventListener("mousedown", () => {
    shoot();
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

    // Điều khiển máy bay bằng bàn phím
    if (keys["ArrowLeft"] || keys["KeyA"]) player.x -= player.speed;
    if (keys["ArrowRight"] || keys["KeyD"]) player.x += player.speed;
    if (keys["ArrowUp"] || keys["KeyW"]) player.y -= player.speed;
    if (keys["ArrowDown"] || keys["KeyS"]) player.y += player.speed;

    player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
    player.y = Math.max(50, Math.min(canvas.height - player.height, player.y));

    // Yêu cầu 4: Năng lượng giảm dần theo từng giây, hết nhiên liệu -> thua cuộc
    if (now - lastEnergyTick >= 1000) {
        energy -= 4;
        lastEnergyTick = now;
        if (energy <= 0) {
            energy = 0;
            gameOver("Hết năng lượng nhiên liệu!");
            return;
        }
    }

    // Ngôi sao bay ngẫu nhiên định kỳ
    if (frameCount % 190 === 0) {
        spawnStar();
    }

    // Cập nhật đạn & va chạm đạn vào gà (Yêu cầu 7)
    for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        b.y -= b.vy;
        if (b.y + b.height < 0) {
            bullets.splice(i, 1);
            continue;
        }

        for (let j = chickens.length - 1; j >= 0; j--) {
            if (isColliding(b, chickens[j])) {
                chickens.splice(j, 1);
                bullets.splice(i, 1);
                score += 1;
                break;
            }
        }
    }

    // Cập nhật đàn gà (bay ngẫu nhiên + va chạm máy bay)
    for (let i = chickens.length - 1; i >= 0; i--) {
        const c = chickens[i];
        c.x += c.vx;
        c.y += c.vy;

        if (c.x < 5 || c.x + c.width > canvas.width - 5) {
            c.vx = -c.vx;
        }

        // Yêu cầu 8: Máy bay chạm gà -> thua cuộc
        if (isColliding(player, c)) {
            gameOver("Máy bay đã va chạm vào gà!");
            return;
        }

        if (c.y > canvas.height + 20) {
            chickens.splice(i, 1);
        }
    }

    // Hết 1 lượt bay: Tạo nhiên liệu (Yêu cầu 4) & tăng tốc độ bay của gà (Yêu cầu 6)
    if (chickens.length === 0) {
        waveCount++;
        chickenBaseSpeed = Math.min(4.2, chickenBaseSpeed + 0.35);
        spawnFuel();
        spawnChickenWave();
    }

    // Cập nhật nhiên liệu (Yêu cầu 8: chạm nhiên liệu -> tăng năng lượng)
    for (let i = fuels.length - 1; i >= 0; i--) {
        const f = fuels[i];
        f.y += f.vy;
        if (isColliding(player, f)) {
            energy = Math.min(100, energy + 30);
            fuels.splice(i, 1);
            continue;
        }
        if (f.y > canvas.height + 20) fuels.splice(i, 1);
    }

    // Cập nhật ngôi sao (Yêu cầu 8: chạm ngôi sao -> tăng điểm thưởng)
    for (let i = stars.length - 1; i >= 0; i--) {
        const s = stars[i];
        s.x += s.vx;
        s.y += s.vy;
        if (s.x < 5 || s.x + s.width > canvas.width - 5) s.vx = -s.vx;

        if (isColliding(player, s)) {
            score += 5;
            stars.splice(i, 1);
            continue;
        }
        if (s.y > canvas.height + 20) stars.splice(i, 1);
    }
}

function drawHUD() {
    // Icon gà + Điểm (trái trên giống Hình 1 & 2)
    const iconChicken = chickenFrames[0];
    if (iconChicken.complete && iconChicken.naturalWidth > 0) {
        ctx.drawImage(iconChicken, 14, 12, 26, 22);
    }
    ctx.fillStyle = "#f97316";
    ctx.font = "bold 18px Segoe UI, Arial";
    ctx.textAlign = "left";
    ctx.fillText(`${score}`, 46, 30);

    // Thanh Năng lượng
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 15px Segoe UI, Arial";
    ctx.fillText(`Năng lượng: ${energy}%`, 120, 29);

    ctx.fillStyle = "#334155";
    ctx.fillRect(245, 16, 150, 14);
    ctx.fillStyle = energy > 35 ? "#22c55e" : "#ef4444";
    ctx.fillRect(245, 16, (150 * energy) / 100, 14);
    ctx.strokeStyle = "#ffffff";
    ctx.strokeRect(245, 16, 150, 14);

    // Lượt bay ở góc phải
    ctx.fillStyle = "#facc15";
    ctx.textAlign = "right";
    ctx.fillText(`Lượt: ${waveCount}`, canvas.width - 18, 29);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background (Yêu cầu 2)
    if (bgImg.complete && bgImg.naturalWidth > 0) {
        ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
    } else {
        ctx.fillStyle = "#0b1120";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Vẽ đạn
    ctx.fillStyle = "#38bdf8";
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

    // Vẽ đàn gà bay
    const animIdx = Math.floor(frameCount / 8) % chickenFrames.length;
    for (const c of chickens) {
        const img = chickenFrames[(animIdx + c.frameOffset) % chickenFrames.length];
        if (img.complete && img.naturalWidth > 0) {
            ctx.drawImage(img, c.x, c.y, c.width, c.height);
        } else {
            ctx.fillStyle = "#eab308";
            ctx.fillRect(c.x, c.y, c.width, c.height);
        }
    }

    // Vẽ máy bay
    if (planeImg.complete && planeImg.naturalWidth > 0) {
        ctx.drawImage(planeImg, player.x, player.y, player.width, player.height);
    } else {
        ctx.fillStyle = "#60a5fa";
        ctx.fillRect(player.x, player.y, player.width, player.height);
    }

    drawHUD();
}

function loop(now = performance.now()) {
    if (!gameRunning) return;
    update(now);
    if (!gameRunning) return;
    draw();
    animId = requestAnimationFrame(loop);
}
