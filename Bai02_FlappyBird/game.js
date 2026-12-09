const canvas = document.getElementById("gameCanvas"), ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("scoreValue"), overlay = document.getElementById("overlayScreen"), statusText = document.getElementById("statusText");

const T = Object.assign({
    skyGradient: ["#0099cc", "#0099cc"], bgSrc: "../images/background.png", bgFull: false,
    birdSrc: "../images/chim.png", pipeSrc: "../images/pipes.png", pipeColor: null, pipeBorder: null, stars: false, sunColor: null,
}, window.GAME_THEME || {});

const bgImg = new Image(); if (T.bgSrc) bgImg.src = T.bgSrc;
const birdImg = new Image(); birdImg.src = T.birdSrc;
const pipeImg = new Image(); if (T.pipeSrc) pipeImg.src = T.pipeSrc;

let running = false, animId = null, score = 0, frames = 0, overAt = 0, lastTime = 0, pipeSpeed = 2.6, spawnInt = 125, pipes = [];
const bird = { x: 240, y: 220, w: 54, h: 38, vy: 0, g: 0.26, jump: -4.8, boosted: false };
const PW = 72, GAP = 165;
const stars = Array.from({ length: 45 }, () => ({ x: Math.random() * canvas.width, y: Math.random() * canvas.height * 0.65, r: 1 + Math.random() * 2 }));

function spawnPipe(ox = 0) {
    const base = 65 + Math.random() * (canvas.height - GAP - 160);
    pipes.push({ x: canvas.width + ox, base, top: base, passed: false, phase: Math.random() * 6.28, bSpeed: 0.04 + Math.random() * 0.03, amp: 28 + Math.random() * 22 });
}

function resetAndStart() {
    score = 0; frames = 0; scoreEl.textContent = 0; pipeSpeed = 2.6; spawnInt = 125;
    Object.assign(bird, { x: 240, y: 220, vy: -3.8, g: 0.26, jump: -4.8, boosted: false });
    pipes = []; for (let i = 0; i < 3; i++) spawnPipe(i * 290);
    statusText.classList.add("hidden"); overlay.classList.add("hidden");
    running = true; lastTime = performance.now();
    if (animId) cancelAnimationFrame(animId);
    animId = requestAnimationFrame(loop);
}

function gameOver() {
    running = false; overAt = performance.now(); cancelAnimationFrame(animId);
    statusText.textContent = `Bạn Đã Thua! Điểm: ${score}`;
    statusText.classList.remove("hidden"); overlay.classList.remove("hidden");
}

const flap = () => { if (running) bird.vy = bird.jump; };
const banner = document.querySelector(".enter-banner");
if (banner) banner.onclick = () => { if (!running) resetAndStart(); };

onkeydown = (e) => {
    if (e.key === "Enter" || e.code === "Enter" || e.code === "NumpadEnter") { e.preventDefault(); if (!running) resetAndStart(); }
    else if (e.code === "Space" || e.key === "ArrowUp") { e.preventDefault(); !running && performance.now() - overAt > 400 ? resetAndStart() : flap(); }
};
canvas.onmousedown = () => (!running && performance.now() - overAt > 400 ? resetAndStart() : flap());

function update(dt) {
    frames++;
    bird.vy += bird.g * dt; bird.y += bird.vy * dt;
    if (bird.y < 0) { bird.y = 0; bird.vy = 0; }
    if (frames % 240 === 0) { pipeSpeed = Math.min(6, pipeSpeed + 0.2); spawnInt = Math.max(70, spawnInt - 5); }
    const last = pipes[pipes.length - 1];
    if (pipes.length < 5 && (!last || canvas.width - last.x >= spawnInt * 2.3)) spawnPipe();
    if (score >= 10 && !bird.boosted) { bird.boosted = true; pipeSpeed += 1; bird.g = 0.3; bird.jump = -5.2; }

    for (let i = pipes.length - 1; i >= 0; i--) {
        const p = pipes[i];
        p.x -= pipeSpeed * dt; p.phase += p.bSpeed * dt;
        p.top = Math.max(45, Math.min(canvas.height - GAP - 55, p.base + Math.sin(p.phase) * p.amp));
        const botY = p.top + GAP;
        if (!p.passed && p.x + PW < bird.x) { p.passed = true; scoreEl.textContent = ++score; }
        if (bird.x + bird.w - 6 > p.x && bird.x + 6 < p.x + PW && (bird.y + 6 < p.top || bird.y + bird.h - 6 > botY)) return gameOver();
        if (p.x + PW < -20) pipes.splice(i, 1);
    }
    if (bird.y + bird.h > canvas.height) gameOver();
}

function drawBg() {
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, T.skyGradient[0]); g.addColorStop(1, T.skyGradient[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (T.stars) { ctx.fillStyle = "#fff"; for (const s of stars) { ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill(); } }
    if (T.sunColor) { ctx.fillStyle = T.sunColor; ctx.beginPath(); ctx.arc(730, 110, 48, 0, Math.PI * 2); ctx.fill(); }
    if (T.bgSrc && bgImg.complete && bgImg.naturalWidth > 0) ctx.drawImage(bgImg, 0, T.bgFull ? 0 : canvas.height - 320, canvas.width, T.bgFull ? canvas.height : 320);
}

function draw() {
    drawBg();
    for (const p of pipes) {
        const botY = p.top + GAP, botH = canvas.height - botY;
        if (!T.pipeColor && T.pipeSrc && pipeImg.complete && pipeImg.naturalWidth > 0) {
            ctx.save(); ctx.translate(p.x + PW / 2, p.top); ctx.scale(1, -1); ctx.drawImage(pipeImg, -PW / 2, 0, PW, p.top); ctx.restore();
            ctx.drawImage(pipeImg, p.x, botY, PW, botH);
        } else {
            ctx.save(); ctx.fillStyle = T.pipeColor || "#16a34a"; ctx.strokeStyle = T.pipeBorder || "#14532d"; ctx.lineWidth = 3;
            if (T.pipeGlow) { ctx.shadowColor = T.pipeGlow; ctx.shadowBlur = 12; }
            for (const [y, h, cy] of [[0, p.top, p.top - 20], [botY, botH, botY]]) {
                ctx.fillRect(p.x, y, PW, h); ctx.strokeRect(p.x, y, PW, h);
                ctx.fillRect(p.x - 4, cy, PW + 8, 20); ctx.strokeRect(p.x - 4, cy, PW + 8, 20);
            }
            ctx.restore();
        }
    }
    if (birdImg.complete && birdImg.naturalWidth > 0) {
        ctx.save(); ctx.translate(bird.x + bird.w / 2, bird.y + bird.h / 2);
        ctx.rotate(Math.max(-0.4, Math.min(0.6, bird.vy * 0.06)));
        if (T.birdSrc?.includes("chim.png")) ctx.scale(-1, 1);
        ctx.drawImage(birdImg, -bird.w / 2, -bird.h / 2, bird.w, bird.h);
        ctx.restore();
    }
}

function loop(now = performance.now()) {
    if (!running) return;
    const dt = Math.min(2, Math.max(0.2, (now - lastTime) / 16.667));
    lastTime = now; update(dt);
    if (running) { draw(); animId = requestAnimationFrame(loop); }
}

bgImg.onload = () => { if (!running) drawBg(); };
drawBg();
