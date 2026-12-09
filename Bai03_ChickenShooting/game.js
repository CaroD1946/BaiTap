const canvas = document.getElementById("gameCanvas"), ctx = canvas.getContext("2d");
const startScreen = document.getElementById("startScreen"), endScreen = document.getElementById("endScreen");
const endReason = document.getElementById("endReason"), endScore = document.getElementById("endScore");

const T = Object.assign({
    bgSrc: "../images/nen.webp", bgColor: "#0b1120", planeSrc: "../images/fighter.png", planeW: 54, planeH: 54,
    chickenSrcs: ["../images/CI4_SuperChick.webp"], bulletColor: "#38bdf8", doubleBullet: false, particles: false,
}, window.GAME_THEME || {});

const loadImg = (s) => { const i = new Image(); i.src = s; return i; };
const bgImg = T.bgSrc ? loadImg(T.bgSrc) : null;
const planeImg = loadImg(T.planeSrc);
const chickenImgs = T.chickenSrcs.map(loadImg);
const fuelImg = loadImg("../images/nhienlieu.png");
const starImg = loadImg("../images/star.png");

let running = false, animId = null, score = 0, energy = 100, wave = 1, baseSpd = 1.15, frames = 0, lastTick = 0, cd = 0;
let bullets = [], chickens = [], fuels = [], stars = [], particles = [];
const keys = {}, player = { w: T.planeW, h: T.planeH, x: 0, y: 0, speed: 5.5 };
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

function spawnChickens() {
    const n = 20 + Math.floor(Math.random() * 31);
    chickens = Array.from({ length: n }, () => ({
        x: 24 + Math.random() * (canvas.width - 76), y: -40 - Math.random() * 480, w: 38, h: 36,
        vx: (Math.random() - 0.5) * 2.4, vy: baseSpd + Math.random() * 0.8, off: Math.floor(Math.random() * chickenImgs.length),
    }));
}

function startGame() {
    score = 0; energy = 100; wave = 1; baseSpd = 1.15; frames = 0; lastTick = performance.now();
    player.x = (canvas.width - player.w) / 2; player.y = canvas.height - 72;
    bullets = []; fuels = []; stars = []; particles = []; spawnChickens();
    startScreen.classList.add("hidden"); endScreen.classList.add("hidden");
    running = true;
    if (animId) cancelAnimationFrame(animId);
    loop();
}

function gameOver(reason) {
    running = false; cancelAnimationFrame(animId);
    endReason.textContent = reason;
    endScore.textContent = `Tổng điểm: ${score} | Lượt bay: ${wave}`;
    endScreen.classList.remove("hidden");
}

function shoot() {
    if (!running || cd > 0) return;
    if (T.doubleBullet) {
        bullets.push({ x: player.x + 8, y: player.y - 10, w: 5, h: 15, vy: 8.5 });
        bullets.push({ x: player.x + player.w - 13, y: player.y - 10, w: 5, h: 15, vy: 8.5 });
    } else bullets.push({ x: player.x + player.w / 2 - 3, y: player.y - 12, w: 6, h: 16, vy: 8.5 });
    cd = 10;
}

document.getElementById("btnStart").onclick = startGame;
document.getElementById("btnRestart").onclick = startGame;
onkeydown = (e) => { keys[e.code] = true; if (e.code === "Space") { e.preventDefault(); shoot(); } };
onkeyup = (e) => { keys[e.code] = false; };
canvas.onmousemove = (e) => {
    if (!running) return;
    const r = canvas.getBoundingClientRect();
    player.x = Math.max(0, Math.min(canvas.width - player.w, ((e.clientX - r.left) / r.width) * canvas.width - player.w / 2));
    player.y = Math.max(50, Math.min(canvas.height - player.h, ((e.clientY - r.top) / r.height) * canvas.height - player.h / 2));
};
canvas.onmousedown = shoot;

function update(now) {
    frames++; if (cd > 0) cd--;
    if (keys.ArrowLeft || keys.KeyA) player.x -= player.speed;
    if (keys.ArrowRight || keys.KeyD) player.x += player.speed;
    if (keys.ArrowUp || keys.KeyW) player.y -= player.speed;
    if (keys.ArrowDown || keys.KeyS) player.y += player.speed;
    if (keys.Space) shoot();
    player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));
    player.y = Math.max(50, Math.min(canvas.height - player.h, player.y));

    particles = particles.filter((p) => { p.x += p.vx; p.y += p.vy; return --p.life > 0; });
    if (now - lastTick >= 1000) {
        lastTick = now;
        if ((energy -= 3) <= 0) { energy = 0; return gameOver("Hết năng lượng nhiên liệu!"); }
    }
    if (frames % 190 === 0) stars.push({ x: 35 + Math.random() * (canvas.width - 70), y: -35, w: 30, h: 30, vx: (Math.random() - 0.5) * 1.8, vy: 2.4 + Math.random() * 0.8 });

    for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i]; b.y -= b.vy;
        if (b.y + b.h < 0) { bullets.splice(i, 1); continue; }
        for (let j = chickens.length - 1; j >= 0; j--) {
            if (hit(b, chickens[j])) {
                if (T.particles) for (let k = 0; k < 8; k++) particles.push({ x: chickens[j].x + 18, y: chickens[j].y + 16, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 5, life: 18, color: T.bulletColor });
                chickens.splice(j, 1); bullets.splice(i, 1); score++; break;
            }
        }
    }

    for (let i = chickens.length - 1; i >= 0; i--) {
        const c = chickens[i]; c.x += c.vx; c.y += c.vy;
        if (c.x < 5 || c.x + c.w > canvas.width - 5) c.vx = -c.vx;
        if (hit(player, c)) return gameOver("Máy bay đã va chạm vào gà!");
        if (c.y > canvas.height + 20) chickens.splice(i, 1);
    }

    if (chickens.length === 0) {
        wave++; baseSpd = Math.min(4.2, baseSpd + 0.35);
        fuels.push({ x: 35 + Math.random() * (canvas.width - 70), y: -40, w: 34, h: 34, vy: 2.2 });
        spawnChickens();
    }

    fuels = fuels.filter((f) => { f.y += f.vy; if (hit(player, f)) { energy = Math.min(100, energy + 30); return false; } return f.y <= canvas.height + 20; });
    stars = stars.filter((s) => { s.x += s.vx; s.y += s.vy; if (s.x < 5 || s.x + s.w > canvas.width - 5) s.vx = -s.vx; if (hit(player, s)) { score += 5; return false; } return s.y <= canvas.height + 20; });
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
    else { ctx.fillStyle = T.bgColor; ctx.fillRect(0, 0, canvas.width, canvas.height); }

    ctx.fillStyle = T.bulletColor;
    for (const b of bullets) ctx.fillRect(b.x, b.y, b.w, b.h);
    for (const p of particles) { ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, 4, 4); }
    for (const f of fuels) if (fuelImg.complete) ctx.drawImage(fuelImg, f.x, f.y, f.w, f.h);
    for (const s of stars) if (starImg.complete) ctx.drawImage(starImg, s.x, s.y, s.w, s.h);

    const idx = Math.floor(frames / 8) % chickenImgs.length;
    for (const c of chickens) { const im = chickenImgs[(idx + c.off) % chickenImgs.length]; if (im.complete) ctx.drawImage(im, c.x, c.y, c.w, c.h); }
    if (planeImg.complete) ctx.drawImage(planeImg, player.x, player.y, player.w, player.h);

    if (chickenImgs[0].complete) ctx.drawImage(chickenImgs[0], 14, 10, 28, 26);
    ctx.fillStyle = "#f97316"; ctx.font = "bold 18px Segoe UI, Arial"; ctx.textAlign = "left"; ctx.fillText(score, 48, 30);
    ctx.fillStyle = "#ef4444"; ctx.font = "18px Segoe UI, Arial"; ctx.fillText("❤️", 105, 29);
    ctx.fillStyle = "#fff"; ctx.font = "bold 15px Segoe UI, Arial"; ctx.fillText(`Năng lượng: ${energy}%`, 132, 29);
    ctx.fillStyle = "#334155"; ctx.fillRect(262, 16, 150, 14);
    ctx.fillStyle = energy > 35 ? "#22c55e" : "#ef4444"; ctx.fillRect(262, 16, 1.5 * energy, 14);
    ctx.strokeStyle = "#fff"; ctx.strokeRect(262, 16, 150, 14);
    ctx.fillStyle = "#facc15"; ctx.textAlign = "right"; ctx.fillText(`Lượt: ${wave}`, canvas.width - 18, 29);
}

function loop(now = performance.now()) {
    if (!running) return;
    update(now);
    if (running) { draw(); animId = requestAnimationFrame(loop); }
}
