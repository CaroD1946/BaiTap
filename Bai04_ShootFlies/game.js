const canvas = document.getElementById("gameCanvas"), ctx = canvas.getContext("2d");
const startOverlay = document.getElementById("startOverlay"), endOverlay = document.getElementById("endOverlay");
const endReason = document.getElementById("endReason"), endScore = document.getElementById("endScore");
const scoreEl = document.getElementById("scoreValue"), livesEl = document.getElementById("livesIcons");
const energyFill = document.getElementById("energyFill"), energyVal = document.getElementById("energyValue");

const T = Object.assign({
    bgSrc: "../images/nen.webp", bgRepeat: true, gridBg: false, playerSrc: "../images/may01.psd.png",
    enemy1Src: "../images/quai01.png", enemy2Src: "../images/quai1.png", bulletColor: "#22c55e", doubleBullet: false, particles: false,
}, window.GAME_THEME || {});

const loadImg = (s) => { const i = new Image(); i.src = s; return i; };
const bgImg = T.bgSrc ? loadImg(T.bgSrc) : null;
const playerImg = loadImg(T.playerSrc);
const enemyImgs = [loadImg(T.enemy1Src), loadImg(T.enemy2Src)];
const fuelImg = loadImg("../images/nhienlieu.png");
const starImg = loadImg("../images/star.png");

let running = false, animId = null, score = 0, lives = 3, energy = 100, frames = 0, lastTick = 0, cd = 0;
let bullets = [], enemies = [], fuels = [], stars = [], particles = [];
const keys = {}, player = { w: 60, h: 52, x: 0, y: 0, speed: 6 };
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

function updateHUD() {
    scoreEl.textContent = score;
    livesEl.textContent = "❤️".repeat(Math.max(0, lives));
    energyFill.style.width = `${energy}%`;
    energyFill.style.backgroundColor = energy > 35 ? "#22c55e" : "#ef4444";
    energyVal.textContent = `${energy}%`;
}

function spawnEnemies() {
    enemies = [];
    for (let type = 0; type < 2; type++) {
        const count = 5 + Math.floor(Math.random() * 6);
        for (let i = 0; i < count; i++) enemies.push({
            type, x: 20 + Math.random() * (canvas.width - 75), y: -40 - Math.random() * 360,
            w: type ? 44 : 40, h: type ? 48 : 44, vx: (Math.random() - 0.5) * 1.4, vy: 1.4 + Math.random() * 1.2,
        });
    }
}

function startGame() {
    score = 0; lives = 3; energy = 100; frames = 0; lastTick = performance.now();
    player.x = (canvas.width - player.w) / 2; player.y = canvas.height - 68;
    bullets = []; fuels = []; stars = []; particles = []; spawnEnemies(); updateHUD();
    startOverlay.classList.add("hidden"); endOverlay.classList.add("hidden");
    running = true;
    if (animId) cancelAnimationFrame(animId);
    loop();
}

function endGame(reason) {
    running = false; cancelAnimationFrame(animId);
    endReason.textContent = reason; endScore.textContent = `Điểm đạt được: ${score}`;
    endOverlay.classList.remove("hidden");
}

function shoot() {
    if (!running || cd > 0) return;
    if (T.doubleBullet) {
        bullets.push({ x: player.x + 10, y: player.y - 10, w: 5, h: 15, vy: 9 });
        bullets.push({ x: player.x + player.w - 15, y: player.y - 10, w: 5, h: 15, vy: 9 });
    } else bullets.push({ x: player.x + player.w / 2 - 2.5, y: player.y - 12, w: 5, h: 15, vy: 9 });
    cd = 9;
}

startOverlay.onmousedown = (e) => { if (e.button === 0 && !running) startGame(); };
endOverlay.onmousedown = (e) => { if (e.button === 0 && !running) startGame(); };
onkeydown = (e) => {
    keys[e.code] = true;
    if (e.code === "Space") { e.preventDefault(); !running ? startGame() : shoot(); }
};
onkeyup = (e) => { keys[e.code] = false; };
canvas.onmousemove = (e) => {
    if (!running) return;
    const r = canvas.getBoundingClientRect();
    player.x = Math.max(0, Math.min(canvas.width - player.w, ((e.clientX - r.left) / r.width) * canvas.width - player.w / 2));
    player.y = Math.max(40, Math.min(canvas.height - player.h, ((e.clientY - r.top) / r.height) * canvas.height - player.h / 2));
};
canvas.onmousedown = (e) => { if (e.button === 0 && running) shoot(); };

function update(now) {
    frames++; if (cd > 0) cd--;
    if (keys.ArrowLeft || keys.KeyA) player.x -= player.speed;
    if (keys.ArrowRight || keys.KeyD) player.x += player.speed;
    if (keys.ArrowUp || keys.KeyW) player.y -= player.speed;
    if (keys.ArrowDown || keys.KeyS) player.y += player.speed;
    player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));
    player.y = Math.max(40, Math.min(canvas.height - player.h, player.y));

    particles = particles.filter((p) => { p.x += p.vx; p.y += p.vy; return --p.life > 0; });
    if (now - lastTick >= 1000) {
        lastTick = now;
        if ((energy -= 4) <= 0) { energy = 0; updateHUD(); return endGame("Hết nhiên liệu năng lượng!"); }
        updateHUD();
    }
    if (frames % 180 === 0) stars.push({ x: 25 + Math.random() * (canvas.width - 60), y: -36, w: 32, h: 32, vx: (Math.random() - 0.5) * 1.5, vy: 2.4 + Math.random() * 0.8 });

    for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i]; b.y -= b.vy;
        if (b.y + b.h < 0) { bullets.splice(i, 1); continue; }
        for (let j = enemies.length - 1; j >= 0; j--) {
            if (hit(b, enemies[j])) {
                if (T.particles) for (let k = 0; k < 8; k++) particles.push({ x: enemies[j].x + 20, y: enemies[j].y + 20, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 5, life: 18, color: T.bulletColor });
                enemies.splice(j, 1); bullets.splice(i, 1); score += 10; updateHUD(); break;
            }
        }
    }

    for (let i = enemies.length - 1; i >= 0; i--) {
        const en = enemies[i]; en.x += en.vx; en.y += en.vy;
        if (en.x < 5 || en.x + en.w > canvas.width - 5) en.vx = -en.vx;
        if (hit(player, en)) {
            enemies.splice(i, 1); lives--; updateHUD();
            if (lives <= 0) return endGame("Đã hết 3 lượt chơi do va chạm chướng ngại vật!");
            continue;
        }
        if (en.y > canvas.height + 20) enemies.splice(i, 1);
    }

    if (enemies.length === 0) {
        fuels.push({ x: 25 + Math.random() * (canvas.width - 60), y: -36, w: 34, h: 34, vy: 2.3 });
        spawnEnemies();
    }

    fuels = fuels.filter((f) => { f.y += f.vy; if (hit(player, f)) { energy = Math.min(100, energy + 30); updateHUD(); return false; } return f.y <= canvas.height + 20; });
    stars = stars.filter((s) => { s.x += s.vx; s.y += s.vy; if (s.x < 5 || s.x + s.w > canvas.width - 5) s.vx = -s.vx; if (hit(player, s)) { score += 20; updateHUD(); return false; } return s.y <= canvas.height + 20; });
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (T.gridBg) {
        ctx.fillStyle = "#030712"; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = "rgba(56,189,248,0.16)"; ctx.lineWidth = 1;
        for (let x = 0; x < canvas.width; x += 35) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke(); }
        for (let y = 0; y < canvas.height; y += 35) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke(); }
    } else if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
        ctx.fillStyle = T.bgRepeat ? ctx.createPattern(bgImg, "repeat") : "#000";
        if (T.bgRepeat) ctx.fillRect(0, 0, canvas.width, canvas.height);
        else ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
    }

    ctx.fillStyle = T.bulletColor;
    for (const b of bullets) ctx.fillRect(b.x, b.y, b.w, b.h);
    for (const p of particles) { ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, 4, 4); }
    for (const f of fuels) if (fuelImg.complete) ctx.drawImage(fuelImg, f.x, f.y, f.w, f.h);
    for (const s of stars) if (starImg.complete) ctx.drawImage(starImg, s.x, s.y, s.w, s.h);
    for (const en of enemies) { const im = enemyImgs[en.type]; if (im.complete) ctx.drawImage(im, en.x, en.y, en.w, en.h); }
    if (playerImg.complete) ctx.drawImage(playerImg, player.x, player.y, player.w, player.h);
}

function loop(now = performance.now()) {
    if (!running) return;
    update(now);
    if (running) { draw(); animId = requestAnimationFrame(loop); }
}

playerImg.onload = () => { if (!running) draw(); };
draw();
