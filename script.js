// ===== Данные =====
const FORUM_KEY = "ussr_forum_threads";
const COPY_IP = "mc.ussr.space";

// ===== Хранилище тем форума (localStorage) =====
function loadThreads() {
    try {
        const raw = localStorage.getItem(FORUM_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        return [];
    }
}

function saveThreads(threads) {
    try {
        localStorage.setItem(FORUM_KEY, JSON.stringify(threads));
    } catch (e) {
        console.error("Не удалось сохранить темы:", e);
    }
}

function formatDate(ts) {
    try {
        return new Date(ts).toLocaleDateString("ru-RU", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    } catch (e) {
        return "";
    }
}

// ===== Тост =====
const toastEl = document.getElementById("toast");

function showToast(message) {
    if (!toastEl) return;
    const span = toastEl.querySelector("span");
    if (span) span.textContent = message;
    toastEl.classList.add("toast--show");
    clearTimeout(toastEl.timer);
    toastEl.timer = setTimeout(() => {
        toastEl.classList.remove("toast--show");
    }, 2000);
}

// ===== Копирование IP =====
function initCopyIP() {
    const ipBtn = document.getElementById("copy-ip-btn");
    const copyIconBtn = document.getElementById("copy-icon-btn");

    async function copy() {
        try {
            await navigator.clipboard.writeText(COPY_IP);
        } catch (err) {
            const textarea = document.createElement("textarea");
            textarea.value = COPY_IP;
            textarea.style.position = "fixed";
            textarea.style.opacity = "0";
            document.body.appendChild(textarea);
            textarea.select();
            try { document.execCommand("copy"); } catch (e) {}
            document.body.removeChild(textarea);
        }
        showToast("IP скопирован!");
    }

    if (ipBtn) ipBtn.addEventListener("click", copy);
    if (copyIconBtn) copyIconBtn.addEventListener("click", copy);
}

// ===== Вход / Регистрация (одна страница, переключатель табов) =====
function initAuth() {
    const form = document.getElementById("auth-form");
    if (!form) return;

    const tabs = form.querySelectorAll(".auth__tab");
    const title = document.getElementById("auth-title");
    const registerOnly = form.querySelector(".register-only");
    const submitBtn = form.querySelector(".auth__btn");

    let mode = "login"; // "login" | "register"

    function switchMode(newMode) {
        mode = newMode;
        tabs.forEach(t => t.classList.toggle("auth__tab--active", t.dataset.mode === newMode));
        if (registerOnly) registerOnly.style.display = newMode === "register" ? "block" : "none";
        if (title) title.textContent = newMode === "login" ? "Войти в аккаунт" : "Создать аккаунт";
        if (submitBtn) submitBtn.textContent = newMode === "login" ? "Войти" : "Зарегистрироваться";
    }

    tabs.forEach(tab => {
        tab.addEventListener("click", () => switchMode(tab.dataset.mode));
    });

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const nick = form.elements.nick.value.trim();
        const pass = form.elements.pass.value.trim();
        const pass2 = form.elements.pass2.value.trim();

        if (!nick || !pass) {
            showToast("Заполните все поля");
            return;
        }
        if (mode === "register") {
            if (!pass2) {
                showToast("Подтвердите пароль");
                return;
            }
            if (pass !== pass2) {
                showToast("Пароли не совпадают");
                return;
            }
            if (pass.length < 4) {
                showToast("Пароль должен быть не короче 4 символов");
                return;
            }
            showToast(`Аккаунт ${nick} создан!`);
        } else {
            showToast(`Добро пожаловать, ${nick}!`);
        }

        form.reset();
    });
}

// ===== Форум =====
function renderForumThreads() {
    const container = document.getElementById("forum-threads");
    if (!container) return;

    const threads = loadThreads();
    container.innerHTML = "";

    if (!threads.length) {
        container.innerHTML = '<p class="forum__empty">Тем пока нет. Создайте первую тему.</p>';
        return;
    }

    for (const t of threads) {
        const topicEl = document.createElement("div");
        topicEl.className = `forum__topic${t.replies > 0 ? " w--opened" : ""}`;
        topicEl.setAttribute("role", "button");
        topicEl.setAttribute("tabindex", "0");

        const header = document.createElement("div");
        header.className = "forum__topic-header";

        const badge = document.createElement("span");
        badge.className = "forum__badge";
        badge.textContent = t.category || "Общее";
        header.appendChild(badge);

        const title = document.createElement("h3");
        title.className = "forum__title";
        title.textContent = t.title;
        header.appendChild(title);

        const meta = document.createElement("div");
        meta.className = "forum__meta";
        meta.innerHTML = `<span class="forum__author">Автор: ${t.author || "Гость"}</span><span class="forum__date">${formatDate(t.createdAt)}</span>`;
        header.appendChild(meta);

        const replies = document.createElement("span");
        replies.className = "forum__replies";
        replies.textContent = `${t.replies} ответов`;
        header.appendChild(replies);

        topicEl.appendChild(header);

        if (t.replies > 0 && t.body) {
            const excerpt = document.createElement("p");
            excerpt.className = "forum__excerpt";
            excerpt.textContent = t.body;
            topicEl.appendChild(excerpt);
        }

        // Форма ответа (ветка)
        const replyForm = document.createElement("form");
        replyForm.className = "forum__reply-form";
        replyForm.innerHTML = `
            <div class="forum__row">
                <div class="forum__col half">
                    <label class="forum__label">Ваш ник</label>
                    <input type="text" name="author" class="forum__input" placeholder="Ваш ник">
                </div>
                <div class="forum__col half">
                    <label class="forum__label">Категория</label>
                    <select name="category" class="forum__select">
                        <option value="Общее">Общее</option>
                        <option value="Помощь">Помощь</option>
                        <option value="Баги">Баги</option>
                    </select>
                </div>
            </div>
            <textarea name="body" class="forum__textarea" placeholder="Ваш ответ..." rows="2" required></textarea>
            <button type="submit" class="forum__submit small">Ответить</button>
        `;

        replyForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const formData = new FormData(replyForm);
            const data = Object.fromEntries(formData.entries());

            if (!data.body.trim()) {
                showToast("Введите текст ответа");
                return;
            }

            const threads = loadThreads();
            const thread = threads.find(t => t.id === t.id);
            if (thread) {
                thread.replies++;
                saveThreads(threads);
                renderForumThreads();
                showToast("Ваш ответ опубликован!");
            }
        });

        topicEl.appendChild(replyForm);
        container.appendChild(topicEl);
    }
}

function initForum() {
    const form = document.getElementById("new-topic-form");
    if (!form) return;

    renderForumThreads();

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const title = form.elements.title.value.trim();
        const author = form.elements.author.value.trim();
        const body = form.elements.body.value.trim();
        const category = form.elements.category.value.trim();

        if (!title) {
            showToast("Введите название темы");
            return;
        }

        const threads = loadThreads();
        threads.push({
            id: Date.now(),
            title,
            body,
            author,
            category,
            createdAt: Date.now(),
            replies: 0,
        });
        saveThreads(threads);
        renderForumThreads();
        form.reset();
        showToast("Тема создана!");
    });
}

// ===== Инициализация =====
document.addEventListener("DOMContentLoaded", () => {
    initCopyIP();
    initAuth();
    initForum();
});

// ===== Звёздный фон (canvas) =====
const canvas = document.getElementById("starfield");
const ctx = canvas && canvas.getContext("2d");

if (canvas && ctx) {
    let stars = [];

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

    function animate(time) {
        drawStars(time);
        requestAnimationFrame(animate);
    }

    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();
    requestAnimationFrame(animate);
}

// ===== Год в футере =====
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ===== Мобильная навигация =====
const navToggle = document.getElementById("nav-toggle");
const navLinks = document.getElementById("nav-links");
const linkItems = document.querySelectorAll(".nav__link");

function closeMenu() {
    navToggle.classList.remove("is-open");
    navLinks.classList.remove("is-open");
}

if (navToggle) {
    navToggle.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("is-open");
        navToggle.classList.toggle("is-open", isOpen);
    });
}

linkItems.forEach(link => {
    link.addEventListener("click", closeMenu);
});