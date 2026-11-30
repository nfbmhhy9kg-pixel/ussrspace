// ===== Данные =====
const SERVER_IP = "mc.ussr.space";

// ===== Копирование IP =====
const ipBtn = document.getElementById("copy-ip-btn");
const copyIconBtn = document.getElementById("copy-icon-btn");
const toast = document.getElementById("toast");

let toastTimer = null;

function showToast() {
    toast.classList.add("toast--show");

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove("toast--show");
    }, 2000);
}

async function copyIp() {
    try {
        await navigator.clipboard.writeText(SERVER_IP);
    } catch (err) {
        // Фолбэк для старых браузеров / не-HTTPS
        const textarea = document.createElement("textarea");
        textarea.value = SERVER_IP;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        try {
            document.execCommand("copy");
        } catch (e) {
            console.error("Не удалось скопировать IP:", e);
        }
        document.body.removeChild(textarea);
    }
    showToast();
}

ipBtn.addEventListener("click", copyIp);
copyIconBtn.addEventListener("click", copyIp);

// ===== Звёздный фон =====
const canvas = document.getElementById("starfield");
const ctx = canvas.getContext("2d");

let stars = [];
let meteor = null;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    createStars();
}

function createStars() {
    const count = Math.min(260, Math.floor((canvas.width * canvas.height) / 5500));
    stars = [];
    for (let i = 0; i < count; i++) {
        stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            radius: Math.random() * 1.5 + 0.3,
            alpha: Math.random() * 0.8 + 0.2,
            twinkleSpeed: Math.random() * 0.02 + 0.005,
            phase: Math.random() * Math.PI * 2,
            gold: Math.random() < 0.18,
        });
    }
}

function drawStars(time) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const star of stars) {
        const flicker = 0.5 + 0.5 * Math.sin(time * star.twinkleSpeed * 10 + star.phase);
        const alpha = star.alpha * (0.5 + 0.5 * flicker);

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = star.gold
            ? `rgba(255, 215, 0, ${alpha})`
            : `rgba(255, 255, 255, ${alpha})`;
        ctx.fill();
    }
}

// ===== Анимация (requestAnimationFrame) =====
let lastTime = 0;

function animate(time) {
    drawStars(time);
    requestAnimationFrame(animate);
}

// ===== Инициализация =====
window.addEventListener("resize", resizeCanvas);
resizeCanvas();
requestAnimationFrame(animate);

// Автоматическое обновление года в футере
document.getElementById("year").textContent = new Date().getFullYear();
