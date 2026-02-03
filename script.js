function getRemainingXP(level, currentXP) {
  const targetXP = (level + 1) * 100;
  return Math.max(targetXP - currentXP, 0);
}
let jawabanGlobal = ""; 
let penjelasanGlobal = "";
let tipeGameAktif = "";  
let soalSekarang = null;
let dataLontong = [];
const icons = {
  rekening: "Bank.jpg",
  game: "Game.jpg",
  suport: "Sawer.png",
  yutup: "Yt.jpg",
  ngl: "Anon.png",
  quiz: "Way.png",
};

let currentSection = "";
let lastSection = "pendahuluan";
let USERNAME = localStorage.getItem("username") || null;
let USER_PROFILES = JSON.parse(localStorage.getItem("user_profiles")) || {};
if (USERNAME && !USER_PROFILES[USERNAME]) {
  USER_PROFILES[USERNAME] = { color: getProfileColor(USERNAME) };
  localStorage.setItem("user_profiles", JSON.stringify(USER_PROFILES));
} 
let comments = JSON.parse(localStorage.getItem("web_comments")) || [];

const canvas = document.getElementById('network-canvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let nodes = [];

let mouse = {
    x: null,
    y: null,
    radius: 100
};

class Node {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = Math.random() * 5 + 3;
        this.speedX = Math.random() * 0.5 - 0.25;
        this.speedY = Math.random() * 0.5 - 0.25;
        this.color = 'rgba(0, 255, 255, 0.8)';
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x > canvas.width || this.x < 0) this.speedX *= -1;
        if (this.y > canvas.height || this.y < 0) this.speedY *= -1;

        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < mouse.radius) {
            const forceDirectionX = dx / distance;
            const forceDirectionY = dy / distance;
            const push = 10;
            const force = (mouse.radius - distance) / mouse.radius;
            const directionX = forceDirectionX * force * push;
            const directionY = forceDirectionY * force * push;

            this.x += directionX * 0.1;
            this.y += directionY * 0.1;
        }
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
    }
}

function addNetworkAtPosition(x, y, count = 5) {
    for (let i = 0; i < count; i++) {
        const offsetX = (Math.random() - 0.5) * 100;
        const offsetY = (Math.random() - 0.5) * 100;
        const newX = x + offsetX;
        const newY = y + offsetY;
        if (newX >= 0 && newX <= canvas.width && newY >= 0 && newY <= canvas.height) {
            nodes.push(new Node(newX, newY));
        }
    }
}

function initCanvas() {
    for (let i = 0; i < 25; i++) {
        nodes.push(new Node(Math.random() * canvas.width, Math.random() * canvas.height));
    }
}

function drawConnections() {
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
            const dx = nodes[i].x - nodes[j].x;
            const dy = nodes[i].y - nodes[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < 150) {
                ctx.beginPath();
                ctx.moveTo(nodes[i].x, nodes[i].y);
                ctx.lineTo(nodes[j].x, nodes[j].y);
                ctx.stroke();
            }
        }
    }
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawConnections();
    nodes.forEach(node => {
        node.update();
        node.draw();
    });
    requestAnimationFrame(animate);
}

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    nodes = [];
    initCanvas();
});

canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    addNetworkAtPosition(x, y);
});

window.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
});

canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    addNetworkAtPosition(x, y);
});

window.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    mouse.x = touch.clientX - rect.left;
    mouse.y = touch.clientY - rect.top;
});

window.addEventListener('touchend', () => {
    mouse.x = null;
    mouse.y = null;
});

initCanvas();
animate();

function showCustomConfirm(message, onConfirm) { 
  const modal = document.getElementById("custom-confirm-modal");
  const confirmMessage = document.getElementById("confirm-message");
  const confirmYesBtn = document.getElementById("modal-confirm-yes");
  const confirmNoBtn = document.getElementById("modal-confirm-no");
  confirmMessage.innerHTML = message;
  modal.style.display = "flex";
  confirmYesBtn.replaceWith(confirmYesBtn.cloneNode(true));
  confirmNoBtn.replaceWith(confirmNoBtn.cloneNode(true));
  const newConfirmYesBtn = document.getElementById("modal-confirm-yes");
  const newConfirmNoBtn = document.getElementById("modal-confirm-no");
  newConfirmYesBtn.onclick = function () {
    modal.style.display = "none";
    onConfirm(true);
  };
  newConfirmNoBtn.onclick = function () {
    modal.style.display = "none";
    onConfirm(false);
  };
  window.onclick = function (event) {
    if (event.target === modal) {
      modal.style.display = "none";
    }
  };
}

function logoutMenu() {
  showCustomConfirm("Apakah Anda yakin ingin pergi?, anda akan meninggalkan web ini untuk selamanya.<br><br><i>Seperti dia yang meninggalkanmu untuk selamanya, dan tidak mungkin bisa kembali🥀</i>", function (result) {
    if (result) {
      confirmLogout();
    }
  });
}

function confirmLogout() {
  localStorage.removeItem("username");
  USERNAME = null;
  document.getElementById("network-canvas").style.display = "block";
  window.location.reload();
}

function hashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return hash;
}

function getProfileColor(username) {
  let hash = hashCode(username);
  let color = "#";
  for (let i = 0; i < 3; i++) {
    let value = (hash >> (i * 8)) & 255;
    value = Math.min(200, Math.max(80, value));
    color += ("00" + value.toString(16)).substr(-2);
  }
  return color;
}

function notifGG(message, type = "error", duration = 5000) {
  const toast = document.getElementById("custom-toast");
  toast.textContent = message;
  toast.className = "";
  if (type === "success") {
    toast.classList.add("toast-success");
  }
  requestAnimationFrame(() => {
    toast.classList.add("toast-show");
  });
  setTimeout(() => {
    toast.classList.remove("toast-show");
  }, duration);
}

function saveComments() {
  localStorage.setItem("web_comments", JSON.stringify(comments));
}

function getProfileIconHTML(username) {
  const userData = USER_PROFILES[username] || {};
  const bgColor = userData.color || getProfileColor(username);
  return `<div class="profile-icon" style="background-color: ${bgColor};">${username.charAt(0).toUpperCase()}</div>`;
}

function findCommentById(id, arr = comments) {
  for (const comment of arr) {
    if (comment.id === id) {
      return comment;
    }
    if (comment.replies) {
      const found = findCommentById(id, comment.replies);
      if (found) return found;
    }
  }
  return null;
}

function renderComments() {
  const commentSection = document.getElementById("comment-list");
  if (!commentSection) return;
  commentSection.innerHTML = "";
  const sortedComments = [...comments].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  sortedComments.forEach((comment) => {
    const html = createCommentHTML(comment);
    commentSection.insertAdjacentHTML("beforeend", html);
  });
}

function createCommentHTML(comment, isReply = false) {
  const parentId = comment.parentId;
  let parentUsername = null;
  if (parentId) {
    const parentComment = findCommentById(parentId);
    parentUsername = parentComment ? parentComment.username : "null";
  }
  const replyIndicator = parentId ? `<span class="reply-indicator">(${comment.username} ▶ ${parentUsername})</span>` : "";
  const sortedReplies = (comment.replies || []).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  const repliesHTML = sortedReplies.map((reply) => createCommentHTML(reply, true)).join("");
  const repliesSection = repliesHTML ? `<div class="replies">${repliesHTML}</div>` : "";
  const profileIcon = getProfileIconHTML(comment.username);

  return `
    <div class="comment-box" id="comment-${comment.id}" data-timestamp="${comment.timestamp}">
      <div class="comment-header">
        ${profileIcon}
        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-left:10px;">
          ${comment.username}
        </span>
        ${replyIndicator}
      </div>
      <div class="comment-body" data-id="${comment.id}">${comment.text}</div>
      ${repliesSection}
    </div>
  `;
}

function loginMenu() {
  const usernameInput = document.getElementById("username-input");
  const username = usernameInput.value.trim();
  
  const oldWarning = document.getElementById("duplicate-warning");
  if (oldWarning) oldWarning.remove();

  if (username.length >= 3 && username.length <= 15 && /^[a-zA-Z0-9_]+$/.test(username)) {
    
    if (USER_PROFILES && USER_PROFILES[username]) {
      notifGG(`Nama "@${username}" sudah dipakai!`, "error", 4000);

      const warningText = document.createElement("p");
      warningText.id = "duplicate-warning";
      warningText.innerHTML = "⚠️ Tolong gunakan nama yang lain, nama ini sudah dipakai orang, edit atau ubah namannya.<br><br>";
      
      warningText.style.cssText = `
        color: #ff4d4d;
        font-size: 12px;
        margin-top: 8px;
        text-align: center;
        font-weight: bold;
        animation: shake 0.5s;
      `;

      usernameInput.parentNode.insertBefore(warningText, usernameInput.nextSibling);
      
      usernameInput.style.borderColor = "#ff4d4d";
      return; 
    }

    USERNAME = username;
    localStorage.setItem("username", username);

    if (!USER_PROFILES) USER_PROFILES = {};
    USER_PROFILES[USERNAME] = { 
      color: getProfileColor(USERNAME),
      level: 1,
      xp: 0
    };
    
    localStorage.setItem("user_profiles", JSON.stringify(USER_PROFILES));
    
    document.body.classList.remove("no-scroll");
    document.getElementById("auth-screen").style.display = "none";
    document.getElementById("main-content").style.display = "block";
    
    const networkCanvas = document.getElementById("network-canvas");
    if (networkCanvas) {
        networkCanvas.style.display = "none"; 
    }
    
    profileUser();
    notifGG(`Selamat datang, @${username}!`, "success", 3000);
  } else {
    notifGG("Username tidak valid, pastikan berisi (3-15 karakter).", "error", 5000);
  }
}

function profileUser() {
  const profileContainer = document.getElementById("user-profile-container");
  if (!USERNAME || !USER_PROFILES[USERNAME]) return;

  const user = USER_PROFILES[USERNAME];
  const level = user.level || 1;
  const xp = user.xp || 0;
  const targetXP = (level + 1) * 100;
  const remainingXP = getRemainingXP(level, xp);
  const progressPercent = Math.min((xp / targetXP) * 100, 100);
  const totalXP = getTotalXP(level, xp);
  const profileIconHtml = getProfileIconHTML(USERNAME);

  profileContainer.innerHTML = `
    <div id="user-profile" style="
      display:flex;
      flex-direction:column;
      padding:12px;
      gap:8px;
    ">

      <div style="
        display:flex;
        align-items:center;
        gap:12px;
        width:100%;
      ">
        ${profileIconHtml}

        <div style="flex-grow:1;">
          <div style="
            font-size:0.9rem;
            font-weight:bold;
            color:#00DFFF;
          ">
            @${USERNAME}
          </div>
          <div style="
            background:#00DFFF;
            color:#000;
            padding:0 6px;
            border-radius:4px;
            font-size:0.65rem;
            font-weight:bold;
            display:inline-block;
          ">
            LVL ${level}
          </div>

          <div style="
            font-size:0.85rem;
            color:#aaa;
            margin-top:2px;
          ">
            XP: <strong>${totalXP}</strong>
          </div>
        </div>

        <button onclick="logoutMenu()" style="
          margin-left:auto;
          background:transparent;
          border:1px solid #ff3b3b;
          color:#ff3b3b;
          font-size:0.6rem;
          padding:2px 8px;
          border-radius:4px;
          cursor:pointer;
        ">
          Logout
        </button>
      </div>

      <div style="width:100%; margin-top:8px;">
        <div style="
          text-align: center;
          margin-bottom: 4px;
          font-weight: 900; /* Lebih Tebal */
          font-size: 1.1rem; /* Lebih Besar */
          color: #00DFFF;
          text-shadow: 0 0 5px rgba(0, 223, 255, 0.3);
        ">
          ${Math.floor(progressPercent)}%
        </div>

        <div style="
          background:rgba(255,255,255,0.1);
          height:6px; 
          border-radius:3px;
          overflow:hidden;
        ">
          <div style="
            width:${progressPercent}%;
            background:#00DFFF;
            height:100%;
            transition:width 0.3s;
            box-shadow: 0 0 8px #00DFFF;
          "></div>
        </div>

        <div style="
          font-size:0.75rem;
          color:#888;
          margin-top:5px;
          text-align: center;
        ">
          <strong>Butuh ${remainingXP} XP lagi untuk naik level</strong>
        </div>
      </div>
    </div>
  `;
}


function getTotalXP(level, currentXP) {
  let total = 0;

  for (let i = 1; i < level; i++) {
    total += (i + 1) * 100;
  }

  return total + currentXP;
}

function getProfileColor(username) {
  let hash = hashCode(username);
  let color = "#";
  for (let i = 0; i < 3; i++) {
    let value = (hash >> (i * 8)) & 255;
    value = Math.min(200, Math.max(80, value));
    color += ("00" + value.toString(16)).substr(-2);
  }
  return color;
}

function getProfileIconHTML(username) {
  const userData = USER_PROFILES[username] || {};
  const bgColor = userData.color || getProfileColor(username);
  return `<div class="profile-icon" style="background-color: ${bgColor};">${username.charAt(0).toUpperCase()}</div>`;
}

function checkLogin() {
  const authScreen = document.getElementById("auth-screen");
  const mainContent = document.getElementById("main-content");
  const commentBtn = document.getElementById("floating-comment-btn");
  const networkCanvas = document.getElementById("network-canvas");

  if (USERNAME) {
    document.body.classList.remove("no-scroll");
    authScreen.style.display = "none";
    mainContent.style.display = "block";
    if (commentBtn) commentBtn.style.display = "flex";
    if (networkCanvas) networkCanvas.style.display = "none"; 
    profileUser();
  } else {
    document.body.classList.add("no-scroll");
    authScreen.style.display = "flex";
    mainContent.style.display = "none";
    if (commentBtn) commentBtn.style.display = "none";
    if (networkCanvas) networkCanvas.style.display = "block";
  }
}


function komenGajelas() {
  currentSection = "komentar";
  const contentDiv = document.getElementById("content");
  const commentHTML = `
    <div class="coment-section" style="margin-top: 50px;">
      <span class="hafiz">💬 Komentar</span>
      <p style="color:#00DFFF;margin-bottom:15px;font-size:0.9em;text-align:center;">
        Ingin memberi masukan atau pesan? Silakan tulis komentar anda di bawah ini.
      </p>
      
      <button onclick="window.open('https://forms.gle/ujFFDx9CdBcLU3WQ9', '_blank')" class="download-btn" 
        style="width:100%;color:#E0E0FF;font-weight:800; margin-bottom: 20px;">
        Tulis Komentar
      </button>
    </div>
  `;
  
  contentDiv.innerHTML = commentHTML;
  contentDiv.scrollIntoView({ behavior: "smooth", block: "start" });
}


function kontenMenu(section) {
  const contentDiv = document.getElementById("content");
  if (!contentDiv) return;

  lastSection = currentSection;
  currentSection = section;

    if (section === 'tambahxp') {
        contentDiv.innerHTML = `
            <h3>🎟 Game Penambah XP</h3><br>
            ${createLinkJanda("javascript:mulaiGame('CakLontong')", "CAK LONTONG", "Pikirkan secara logika🗿", "Hadiah = 500 xp")}
            ${createLinkJanda("javascript:mulaiGame('TekaTeki')", "TEKA-TEKI", "Teka-teki absurd", "Hadiah = 200 xp")}
            ${createLinkJanda("javascript:mulaiGame('AsahOtak')", "ASAH OTAK", "Uji otakmu", "Hadiah = 400 xp")}
            ${createLinkJanda("javascript:mulaiGame('TebakKata')", "TEBAK KATA", "Tebak sebuah kata", "Hadiah = 100 xp")}
            ${createLinkJanda("javascript:mulaiGame('SusunKata')", "SUSUN KATA", "Susun sebuah kata", "Hadiah = 100 xp")}
            ${createLinkJanda("javascript:mulaiGame('SiapakahAku')", "SIAPAKAH AKU?", "Tebak siapa aku!", "Hadiah = 100 xp")}
            ${createLinkJanda("javascript:mulaiGame('TebakLirik')", "TEBAK LIRIK", "Tebak sebuah lirik lagu", "Hadiah = 300 xp")}
            ${createLinkJanda("javascript:mulaiGame('TebakKalimat')", "TEBAK KALIMAT", "Tebak sebuah kalimat", "Hadiah = 150 xp")}
            ${createLinkJanda("javascript:mulaiGame('TebakTebakan')", "TEBAK-TEBAKAN", "Tebak-tebakan seru", "Hadiah = 200 xp")}
        `;
    } else {
        contentDiv.innerHTML = materi[section] || "<h3>Pilih menu di atas untuk melihat konten👀</h3>";
    }
  setTimeout(() => {
    const offset = 20; 
    const bodyRect = document.body.getBoundingClientRect().top;
    const elementRect = contentDiv.getBoundingClientRect().top;
    const elementPosition = elementRect - bodyRect;
    const offsetPosition = elementPosition - offset;

    window.scrollTo({
      top: offsetPosition,
      behavior: "smooth"
    });
  }, 100);
}


function kembaliKonten(destination) {
  kontenMenu(destination);
}

async function mulaiGame(tipe) {
    tipeGameAktif = tipe;
    const content = document.getElementById("content");
    content.innerHTML = `<div class="game-card">Memuat soal... ⏳</div>`;
    
    const db = {
        CakLontong: 'lontong.json',
        TekaTeki: 'https://raw.githubusercontent.com/BochilTeam/database/master/games/tekateki.json',
        AsahOtak: 'https://raw.githubusercontent.com/BochilTeam/database/master/games/asahotak.json',
        TebakKata: 'https://raw.githubusercontent.com/BochilTeam/database/master/games/tebakkata.json',
        SusunKata: 'https://raw.githubusercontent.com/BochilTeam/database/master/games/susunkata.json',
        SiapakahAku: 'https://raw.githubusercontent.com/BochilTeam/database/master/games/siapakahaku.json',
        TebakLirik: 'https://raw.githubusercontent.com/BochilTeam/database/master/games/tebaklirik.json',
        TebakKalimat: 'https://raw.githubusercontent.com/BochilTeam/database/master/games/tebakkalimat.json',
        TebakTebakan: 'https://raw.githubusercontent.com/BochilTeam/database/master/games/tebaktebakan.json'
    };

    try {
        const res = await fetch(db[tipe]);
        const data = await res.json();
        const item = data[Math.floor(Math.random() * data.length)];
        
        jawabanGlobal = item.jawaban.toLowerCase().trim();
        penjelasanGlobal = item.deskripsi || item.keterangan || "Semangat🗿."; 
        
        renderTampilanGame(item.soal, tipe.toUpperCase());
    } catch (e) { 
        notifGG("Gagal memuat soal! Harap cek koneksi internet anda.", "error"); 
    }
}

function createLinkJanda(action, title, desc, desc2) {
    return `
    <div class="link-card">
      <div class="link-info">
        <div class="link-title">${title}</div>
        <div class="link-desc">${desc}</div>
        <div class="link-desc"><strong>${desc2}</strong></div>
        <button class="download-btn" onclick="${action}">MAIN</button>
      </div>
    </div>`;
}

function updateXP(amount) {
  if (!USERNAME || !USER_PROFILES[USERNAME]) return;
  
  let user = USER_PROFILES[USERNAME];
  user.xp = (user.xp || 0) + amount;
  user.level = user.level || 1;

  let targetXP = (user.level + 1) * 100;
  while (user.xp >= targetXP) {
    user.xp -= targetXP;
    user.level++;
    targetXP = (user.level + 1) * 100;
    notifGG(`🚀 LEVEL UP! Selamat, kamu naik ke level ${user.level}`, "success");
  }

  localStorage.setItem("user_profiles", JSON.stringify(USER_PROFILES));
  profileUser();
}

/* const quizData = [
  {
    question: "1. Apa fungsi dari <script> di HTML?",
    options: [
      "Buat styling",
      "Buat logic JavaScript",
      "Buat database",
      "Buat gambar"
    ],
    answer: 1
  },
  {
    question: "2. Keyword buat variabel yang bisa berubah?",
    options: ["const", "let", "static", "varia"],
    answer: 1
  },
  {
    question: "3. Output dari console.log(2 + '2')?",
    options: ["4", "22", "NaN", "error"],
    answer: 1
  }
];

function showQuiz() {
  const content = document.getElementById("content");
  let html = `<h2>🧠 Quiz Coding</h2>`;

  quizData.forEach((q, i) => {
    html += `
      <div class="quiz-box">
        <p><b>${q.question}</b></p>
        ${q.options.map((opt, idx) => `
          <label>
            <input type="radio" name="q${i}" value="${idx}">
            ${opt}
          </label><br>
        `).join("")}
      </div>
      <hr>
    `;
  });

  html += `
    <button onclick="checkAnswer()">Check Your Answer</button>
    <p id="warning" style="color:red;"></p>
    <div id="result"></div>
  `;

  content.innerHTML = html;
}

function checkAnswer() {
  let score = 0;
  let resultText = "";
  let warning = document.getElementById("warning");
  let result = document.getElementById("result");

  warning.innerText = "";
  result.innerHTML = "";

  let allAnswered = true;

  quizData.forEach((q, i) => {
    const selected = document.querySelector(`input[name="q${i}"]:checked`);

    if (!selected) {
      allAnswered = false;
    }
  });

  if (!allAnswered) {
    warning.innerText = "⚠️ Masih ada soal yang belum diisi!";
    return;
  }

  quizData.forEach((q, i) => {
    const selected = document.querySelector(`input[name="q${i}"]:checked`);
    const userAnswer = parseInt(selected.value);

    if (userAnswer === q.answer) {
      score++;
      resultText += `<p>Soal ${i + 1}: ✅ Benar</p>`;
    } else {
      resultText += `<p>Soal ${i + 1}: ❌ Salah</p>`;
    }
  });

  result.innerHTML = `
    <h3>Nilai: ${score} / ${quizData.length}</h3>
    ${resultText}
  `;
} */


function createLinkCard(url, title, desc) {
  let icon = icons.yutup;
  if (url.includes("youtube")) icon = icons.youtube;
  return `
    <div class="link-card">
      <img src="${icon}" class="icon" alt="${title}">
      <div class="link-info">
        <div class="link-title">${title}</div>
        <div class="link-desc">${desc}</div>
        <button class="download-btn" data-url="${url}">
          <span class="tai">Nonton</span>
        </button>
      </div>
    </div>
  `;
}

function createLinkGl(url, title, desc) {
  let icon = icons.ngl;
  if (url.includes("ngl.link")) icon = icons.ngl;
  return `
    <div class="link-card">
      <img src="${icon}" class="icon" alt="${title}">
      <div class="link-info">
        <div class="link-title">${title}</div>
        <div class="link-desc">${desc}</div>
        <button class="download-btn" data-url="${url}">
          <span class="tai">Kirim Pesan</span>
        </button>
      </div>
    </div>
  `;
}

function createYtCard(url, title, desc) {
  let icon = icons.yutup;
  return `
    <div class="link-card social-link-card">
      <img src="${icon}" class="icon" alt="${title}">
      <div class="link-info">
        <div class="link-title">${title}</div>
        <div class="link-desc">${desc}</div>
        <a href="${url}" target="_blank">Yutup.com</a>
      </div>
    </div>
  `;
}

function createTtCard(url, title, desc) {
  let icon = icons.tiktok;
  return `
    <div class="link-card social-link-card">
      <img src="${icon}" class="icon" alt="${title}">
      <div class="link-info">
        <div class="link-title">${title}</div>
        <div class="link-desc">${desc}</div>
        <a href="${url}" target="_blank">Tiktod.com</a>
      </div>
    </div>
  `;
}

function createLinkQuiz(url, title, desc) {
  let icon = icons.quiz;
  if (url.includes("wayground")) icon = icons.quiz;
  return `
    <div class="link-card">
      <img src="${icon}" class="icon" alt="${title}">
      <div class="link-info">
        <div class="link-title">${title}</div>
        <div class="link-desc">${desc}</div>
        <button class="download-btn" data-url="${url}">
          <span class="tai">Main</span>
        </button>
      </div>
    </div>
  `;
}

function createLinkGame(url, title, desc, comingSoon = false) {
  let icon = icons.game;
  if (url.includes("vercel.app")) icon = icons.game;
  return `
    <div class="link-card">
      <img src="${icon}" class="icon" alt="${title}">
      <div class="link-info">
        <div class="link-title">${title}</div>
        <div class="link-desc">${desc}</div>
        <button class="download-btn" ${comingSoon ? 'onclick="showComingSoonModal(this)"' : `data-url="${url}"`}>
          <span class="tai">Start Game</span>
        </button>
      </div>
    </div>
  `;
}

function showComingSoonModal(button) {
  let modal = document.createElement("div");
  modal.style.position = "fixed";
  modal.style.top = "0";
  modal.style.left = "0";
  modal.style.width = "100%";
  modal.style.height = "100%";
  modal.style.background = "rgba(0,0,0,0.6)";
  modal.style.display = "flex";
  modal.style.alignItems = "center";
  modal.style.justifyContent = "center";
  modal.style.zIndex = "9999";

  modal.innerHTML = `
    <div style="
      border:3px solid red;
      padding:30px;
      border-radius:12px;
      background:#000;
      font-size:2em;
      text-align:center;
      opacity:0;
      transform:scale(0.7);
      transition:all 0.3s ease;
      animation:glow-border 1s infinite alternate;
    ">
      <span style="color:red;animation:glow-text 1s infinite alternate;">COMING SOON!</span>
      <p style="color:inherit;font-size:1em;margin-top:15px;">Game-nya belum selesai😅</p>
      <button onclick="hideComingSoonModal(this)"
        style="margin-top:20px;padding:5px 15px;font-size:0.9em;cursor:pointer;">OK Bro</button>
    </div>
    <style>
      @keyframes glow-border {
        0% { box-shadow:0 0 5px red; }
        100% { box-shadow:0 0 20px red; }
      }
      @keyframes glow-text {
        0% { text-shadow:0 0 5px red; }
        100% { text-shadow:0 0 20px red; }
      }
    </style>
  `;
  
  /* function cekKhodam() {
  const daftarKhodam = [
    "Macan Pemarah", "Tutup Panci", "Kucing Mewing", "Nyi Blorong", 
    "Sempak Sakti", "Genderuwo Ngantuk", "Kunti Bogel", "Tuyul Racing",
    "Bakwan Jagung", "Naga Indosiar", "Sapi Reborn", "Gajah Kayang"
  ];

  const date = new Date().toDateString();
  const seed = USERNAME + date;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const index = Math.abs(hash) % daftarKhodam.length;
  const hasil = daftarKhodam[index];

  document.getElementById('khodam-result').innerHTML = `Khodam kamu adalah:<br>✨ ${hasil} ✨`;
  
} */


  document.body.appendChild(modal);
  setTimeout(() => {
    modal.firstElementChild.style.opacity = "1";
    modal.firstElementChild.style.transform = "scale(1)";
  }, 10);
}

function hideComingSoonModal(button) {
  const modal = button.closest('div[style*="position: fixed"]');
  modal.firstElementChild.style.opacity = "0";
  modal.firstElementChild.style.transform = "scale(0.7)";
  setTimeout(() => modal.remove(), 300);
}

function createLinkGambar(url, title, desc) {
  let icon = icons.rekening;
  if (/\.(jpg|jpeg|png|gif|webp)$/i.test(url)) icon = icons.rekening;
  return `
    <div class="link-card">
      <img src="${icon}" class="icon" alt="${title}">
      <div class="link-info">
        <div class="link-title">${title}</div>
        <div class="link-desc">${desc}</div>
        <button class="download-btn" data-url="${url}">
          <span class="tai">Nomor Rekening Admin🙈</span>
        </button>
      </div>
    </div>
  `;
}

function createLinkSuport(url, title, desc) {
  let icon = icons.suport;
  if (/\.(jpg|jpeg|png|gif|webp)$/i.test(url)) icon = icons.suport;
  return `
    <div class="link-card">
      <img src="${icon}" class="icon" alt="${title}">
      <div class="link-info">
      <div class="link-title">${title}</div>
      <div class="link-desc">${desc}</div>
        <a href="${url}" target="_blank">saweria.crot</a>
        </button>
      </div>
    </div>
  `;
}

function createKhodamCard() { 
return `
        <div class="link-card" style="border: 2px dashed #00DFFF; background: rgba(0, 223, 255, 0.05); display: flex; flex-direction: column; align-items: center; text-align: center; padding: 15px;">
      <div class="link-info" style="width: 100%;">
        <div class="link-title">Cek Khodam👻</div>
        <div class="link-desc" style="margin-bottom: 15px;">Halo <b>${USERNAME}</b>, klik tombol di bawah untuk mengecek khodam anda!<br><br>Note:<br>Hanya untuk bercanda, jangan dianggap serius!.</div>
        
        <button class="download-btn" onclick="prosesCekKhodam()" style="width: 100%; max-width: 200px; margin: 0 auto;">
          <span class="tai">Cek Sekarang!</span>
        </button>
      </div>

      <div id="loading-khodam" style="display:none; margin-top: 20px;">
        <div class="loader" style="width:20px; height:20px; border-width:3px; margin: 0 auto 10px;"></div>
        <p>Mendeteksi jin di sekitarmu...</p>
      </div>

      <div id="result-khodam" style="display:none; margin-top: 20px; padding: 15px; border: 2px solid #ff00ff; border-radius: 10px; background: rgba(255,0,255,0.1); width: 100%;">
         <h4 style="font-size: 1.1rem; margin-bottom: 10px; color: #fff;">Khodam ${USERNAME} Adalah:</h4>
         <div style="font-size: 1.8rem; font-weight: bold; color: #ff00ff; text-shadow: 0 0 10px #ff00ff;" id="nama-khodam-hasil"></div>
         <p id="saran-khodam" style="margin-top: 10px; font-style: italic; color: #ccc; font-size: 0.9rem;"></p>
      </div>
    </div>
  `;
}

function renderHalamanTekaTeki(item) {
    const content = document.getElementById("content");
    content.innerHTML = `
        <div class="game-card">
            <h2 style="color:#00DFFF; margin-bottom:15px;">🧩 TEKA-TEKI</h2>
            <div class="question-box">${item.soal}</div>

            <input type="text" id="inputGame" class="game-input" placeholder="Ketik jawaban..." autocomplete="off">

            <div id="feedbackGame" style="min-height: 25px; margin-bottom: 15px; font-weight: bold;"></div>

            <div class="game-buttons" id="areaTombol">
                <button class="btn-game" onclick="prosesCekJawaban()">JAWAB</button>
                <button class="btn-game" style="background:#ff3b3b; color:white;" onclick="prosesMenyerah()">MENYERAH</button>
            </div>
            
            <button class="back-btn-yt" onclick="kontenMenu('tambahxp')" style="margin-top: 20px;">KEMBALI</button>
        </div>
    `;

    const inputGame = document.getElementById("inputGame");

    inputGame.addEventListener("focus", () => {
        setTimeout(() => {
            inputGame.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 300);
    });

    setTimeout(() => inputGame.focus(), 100);
}


function prosesCekJawaban() {
    const inputUser = document.getElementById("inputGame").value.toLowerCase().trim();
    const feedback = document.getElementById("feedbackGame");
    const areaTombol = document.getElementById("areaTombol");

    if (inputUser === jawabanGlobal) {
        let xpDapat = 100; 
        const tipe = window.tipeGameAktif;

        if (tipe === 'CakLontong') xpDapat = 500;
        else if (tipe === 'TekaTeki') xpDapat = 200;
        else if (tipe === 'AsahOtak') xpDapat = 400;
        else if (tipe === 'SiapakahAku') xpDapat = 150;
        else if (tipe === 'TebakLirik') xpDapat = 300;
        else if (tipe === 'TebakKalimat') xpDapat = 150;
        else if (tipe === 'TebakTebakan') xpDapat = 200;

        updateXP(xpDapat);

        feedback.style.color = "#00ff99";
        feedback.innerHTML = `<b>BENAR! +${xpDapat} XP</b><br><small>${penjelasanGlobal}</small>`;
        
        notifGG(`Mantap! +${xpDapat} XP`, "success");

        areaTombol.innerHTML = `
            <button class="btn-game btn-next" style="width:100%;" onclick="mulaiGame('${tipe}')">SOAL SELANJUTNYA</button>
            <button class="back-btn-yt" onclick="kontenMenu('tambahxp')" style="margin-top:10px;">KEMBALI</button>
        `;
    } else {
        feedback.style.color = "#ff4757";
        feedback.innerHTML = "<b>SALAH!</b> Coba lagi om...";
    }
}


function prosesMenyerah() {
    const feedback = document.getElementById("feedbackGame");
    const areaTombol = document.getElementById("areaTombol");
    const inputGame = document.getElementById("inputGame");
    
    if(inputGame) inputGame.disabled = true;

    feedback.style.color = "#ff3b3b";
    let teks = `Jawabannya: <span style="color:#00DFFF">${jawabanGlobal.toUpperCase()}</span>`;
    
    if (tipeGameAktif === 'lontong' && penjelasanGlobal) {
        teks += `<br><small style="color:white; font-style:italic;">${penjelasanGlobal}</small>`;
    }
    
    feedback.innerHTML = teks;
    
    areaTombol.innerHTML = `
        <button class="btn-game btn-next" style="width:100%;" onclick="mulaiGame('${tipeGameAktif}')">SOAL LAINNYA</button>
        <button class="back-btn-yt" onclick="kontenMenu('xpandlimit')" style="margin-top:10px;">KEMBALI</button>
    `;
    
    showToast("Yah, nyerah!", "error");
}

function cekCooldownNama(nama, jenisCek) {
    const storageKey = `cooldown_${jenisCek}`;
    const dataCooldown = JSON.parse(localStorage.getItem(storageKey)) || {};
    const waktuSekarang = Date.now();
    const durasiTunggu = 15 * 60 * 1000;

    const namaKey = nama.toLowerCase().trim();

    if (dataCooldown[namaKey]) {
        const selisihWaktu = waktuSekarang - dataCooldown[namaKey];
        if (selisihWaktu < durasiTunggu) {
            const sisaDetikTotal = Math.ceil((durasiTunggu - selisihWaktu) / 1000);
            const sisaMenit = Math.floor(sisaDetikTotal / 60);
            const sisaDetik = sisaDetikTotal % 60;
            return { status: true, menit: sisaMenit, detik: sisaDetik };
        }
    }

    dataCooldown[namaKey] = waktuSekarang;
    localStorage.setItem(storageKey, JSON.stringify(dataCooldown));
    return { status: false };
}



function prosesCekGanteng() {
  const nama = document.getElementById('namaGanteng').value;
  const loading = document.getElementById('loading-ganteng');
  const result = document.getElementById('result-ganteng');
  const teksHasil = document.getElementById('teks-hasil-ganteng');
  const persenTeks = document.getElementById('persen-ganteng');
  const saranTeks = document.getElementById('saran-ganteng');
  
    if (!nama) {
    notifGG("Isi nama seseorang yang mau dicek!🗿", "error");
    return;
  }
  
    const cooldown = cekCooldownNama(nama, "ganteng");
    if (cooldown.status) {
        notifGG(`Nama "${nama}" sudah dicek! Tunggu ${cooldown.menit}m ${cooldown.detik}s lagi.`, "error", 7000);
        resultDiv.innerHTML = `<p style="color:#ff3b3b;">❌  cek lagi nanti, jangan spam!.</p>`;
        return;
    }

    const persen = Math.floor(Math.random() * 101);
    let komentar = "";

  result.style.display = 'none';
  loading.style.display = 'block';

  const skor = Math.floor(Math.random() * 101);

  let saran = "";
  if (skor > 90) saran = "Aduh Gantengnya! Seganteng Admin🗿";
  else if (skor > 70) saran = "Cukup ganteng, aman buat deketin cewek.";
  else if (skor > 50) saran = "Lumayan lah, yang penting PD.";
  else if (skor > 20) saran = "Minimal mandi dulu bang biar naik skornya.";
  else saran = "Waduh... mending fokus perbaiki kepribadian aja🗿";

  setTimeout(() => {
    loading.style.display = 'none';
    result.style.display = 'block';
    
    teksHasil.innerText = `Tingkat Kegantengan ${nama}:`;
    persenTeks.innerText = `${skor}%`;
    saranTeks.innerText = saran;
    
    notifGG("Penilaian Selesai!", "success");
  }, 1500); 
}

function prosesCekCantik() {
  const nama = document.getElementById('namaCantik').value;
  const loading = document.getElementById('loading-cantik');
  const result = document.getElementById('result-cantik');
  const teksHasil = document.getElementById('teks-hasil-cantik');
  const persenTeks = document.getElementById('persen-cantik');
  const saranTeks = document.getElementById('saran-cantik');
  
  if (!nama) {
    notifGG("Isi nama seseorang yang mau dicek!🗿", "error");
    return;
  }
  
      const cooldown = cekCooldownNama(nama, "ganteng");
    if (cooldown.status) {
        notifGG(`Nama "${nama}" sudah dicek! Tunggu ${cooldown.menit}m ${cooldown.detik}s lagi.`, "error", 5000);
        resultDiv.innerHTML = `<p style="color:#ff3b3b;">❌ Cek lagi nanti, jangan spam!</p>`;
        return;
    }

  result.style.display = 'none';
  loading.style.display = 'block';

  const skor = Math.floor(Math.random() * 101);

  let saran = "";
  if (skor > 90) saran = "Cantik Banget!😋😍, kiw cewek😉";
  else if (skor > 70) saran = "Cukup Cantik";
  else if (skor > 50) saran = "Lumayan lah, yang penting PD.";
  else if (skor > 20) saran = "Coba pake skincare kak, biar tambah cantik🗿.";
  else saran = "Waduh... mending fokus perbaiki kepribadian aja🗿";

  setTimeout(() => {
    loading.style.display = 'none';
    result.style.display = 'block';
    
    teksHasil.innerText = `Tingkat Kecantikan ${nama}:`;
    persenTeks.innerText = `${skor}%`;
    saranTeks.innerText = saran;
    
    notifGG("Penilaian Selesai!", "success");
  }, 1500); 
}

function cekCooldownJodoh(nama1, nama2) {
    const storageKey = "cooldown_jodoh";
    const dataCooldown = JSON.parse(localStorage.getItem(storageKey)) || {};
    const waktuSekarang = Date.now();
    const durasiTunggu = 15 * 60 * 1000; 

    const pasanganKey = [nama1.toLowerCase().trim(), nama2.toLowerCase().trim()].sort().join("_");

    if (dataCooldown[pasanganKey]) {
        const selisihWaktu = waktuSekarang - dataCooldown[pasanganKey];
        if (selisihWaktu < durasiTunggu) {
            const sisaDetikTotal = Math.ceil((durasiTunggu - selisihWaktu) / 1000);
            const sisaMenit = Math.floor(sisaDetikTotal / 60);
            const sisaDetik = sisaDetikTotal % 60;
            return { status: true, menit: sisaMenit, detik: sisaDetik };
        }
    }

    dataCooldown[pasanganKey] = waktuSekarang;
    localStorage.setItem(storageKey, JSON.stringify(dataCooldown));
    return { status: false };
}

function prosesRamalJodoh() {
  const nama1 = document.getElementById('namaUser').value;
  const nama2 = document.getElementById('namaJodoh').value;
  const loading = document.getElementById('loading-jodoh');
  const result = document.getElementById('result-jodoh');
  const teksHasil = document.getElementById('teks-hasil-jodoh');
  const persenTeks = document.getElementById('persen-jodoh');
  const saranTeks = document.getElementById('saran-jodoh');

  
    if (!nama1 || !nama2) {
        notifGG("Masukkan nama dikedua kolom dulu,jangan halu sendiri🗿", "error", 5000);
        return;
    }

    if (nama1.toLowerCase() === nama2.toLowerCase()) {
        notifGG("Nama gaboleh sama, emang lu mau ngapain?🤨", "error", 5000);
        return;
    }

    const cooldown = cekCooldownJodoh(nama1, nama2);
    if (cooldown.status) {
        notifGG(`Pasangan ini sudah diramal! Tunggu ${cooldown.menit} menit ${cooldown.detik} detik lagi.`, "error");
        resultDiv.innerHTML = `<p style="color:#ff3b3b; font-weight:bold;">❌ Cooldown: Harap tunggu 15 menit untuk meramal pasangan yang sama.</p>`;
        return;
    }

  result.style.display = 'none';
  loading.style.display = 'block';

  const skor = Math.floor(Math.random() * 101);

  let saran = "";
  if (skor > 90) saran = "Wah, fiks nikah ini mah! Langsung gas pelaminan!💍";
  else if (skor > 70) saran = "Cocok banget, tinggal tunggu waktu yang tepat aja.";
  else if (skor > 50) saran = "Lumayan cocok, tapi harus banyak sabar ya.";
  else if (skor > 20) saran = "Kayaknya mending temenan aja deh, daripada sakit hati.";
  else saran = "Waduh... Kayaknya dia cuman ngangep kamu sebagai teman. yang sabar ya bro!🥀";

  setTimeout(() => {
    loading.style.display = 'none';
    result.style.display = 'block';
    
    teksHasil.innerText = `Kecocokan ${nama1} & ${nama2}:`;
    persenTeks.innerText = `${skor}%`;
    saranTeks.innerText = saran;
    
    notifGG("Ramalan Selesai!💘", "success");
  }, 2000); 
}

function renderTampilanGame(soal, judul) {
  const content = document.getElementById("content");
  content.innerHTML = `
        <div class="game-card">
            <h2 style="color:#00DFFF; margin-bottom:15px;">🧩 ${judul}</h2>
            <div class="question-box" style="background:rgba(255,255,255,0.05); padding:15px; border-radius:8px; margin-bottom:15px;">${soal}</div>
            
            <input type="text" id="inputGame" class="game-input" placeholder="Ketik jawaban..." autocomplete="off">
            
            <div id="feedbackGame" style="min-height: 25px; margin-bottom: 15px; font-weight: bold;"></div>
            
            <div class="game-buttons" id="areaTombol">
                <button class="btn-game" onclick="cekJawaban()">JAWAB</button>
                <button class="btn-game" style="background:#ff3b3b; color:white;" onclick="prosesMenyerah()">MENYERAH</button>
                <button class="back-btn-yt" onclick="kontenMenu('tambahxp')" style="margin-top:10px; width:100%;">KEMBALI</button>
            </div>
        </div>
  `;
    const inputGame = document.getElementById("inputGame");
    if (inputGame) {
        inputGame.addEventListener("focus", () => {
            setTimeout(() => {
                inputGame.scrollIntoView({ behavior: "smooth", block: "center" });
            }, 300);
        });
    }
}


function prosesCekJawaban() {
    const inputUser = document.getElementById("inputGame").value.toLowerCase().trim();
    const feedback = document.getElementById("feedbackGame");
    const areaTombol = document.getElementById("areaTombol");

    if (inputUser === jawabanGlobal) {
        updateXP(xpDapat);

        feedback.style.color = "#00ff99";
        feedback.innerHTML = `<b>BENAR! +${xpDapat} XP</b><br><small>${penjelasanGlobal}</small>`;
        
        notifGG(`Anjay Benar! +${xpDapat} XP`, "success");

        areaTombol.innerHTML = `
            <button class="btn-game btn-next" style="width:100%;" onclick="mulaiGame('${tipeGameAktif}')">SOAL SELANJUTNYA</button>
            <button class="back-btn-yt" onclick="kontenMenu('tambahxp')" style="margin-top:10px;">KEMBALI</button>
        `;
    } else {
        feedback.style.color = "#ff4757";
        feedback.innerHTML = "<b>SALAH MAS!</b> Coba dipikir lagi...";
        notifGG("Salah om!", "error");
    }
}


function prosesMenyerah() {
    const feedback = document.getElementById("feedbackGame");
    const areaTombol = document.getElementById("areaTombol");
    const inputGame = document.getElementById("inputGame");
    
    if(inputGame) inputGame.disabled = true;

    feedback.style.color = "#ff3b3b";
    let teksJawaban = `Jawabannya: <span style="color:#00DFFF">${jawabanGlobal.toUpperCase()}</span>`;
    
    if (penjelasanGlobal) {
        teksJawaban += `<br><small style="color:white; font-style:italic;">${penjelasanGlobal}</small>`;
    }
    
    feedback.innerHTML = teksJawaban;
    
    areaTombol.innerHTML = `
        <button class="btn-game btn-next" style="width:100%;" onclick="mulaiGame('${tipeGameAktif}')">SOAL LAINNYA</button>
        <button class="back-btn-yt" onclick="kontenMenu('tambahxp')" style="margin-top:10px; width:100%;">KEMBALI</button>
    `;
    
    notifGG("Lemah, gitu doang nyerah😏", "error");
}


function menyerahLontong() {
    const fb = document.getElementById("feedback");
    fb.innerHTML = `
        <div style="margin-top: 10px; padding: 10px; border: 1px dashed #ff9800;">
            <span style="color:yellow; font-weight:bold;">Jawabannya: ${jawabanGlobal.toUpperCase()}</span><br>
            <small style="color:white; font-style:italic;">"${penjelasanGlobal}"</small>
        </div>
    `;
    notifGG("Lemah, gitu doang nyerah😏", "error");
}

function cekJawaban() {
  const inputEl = document.getElementById("inputGame");
  const fb = document.getElementById("feedbackGame");
  const val = inputEl.value.toLowerCase().trim();
  
  if (!val) return;

  if (val === jawabanGlobal) {
    let xpDapat = 100;
    if (tipeGameAktif === 'CakLontong') xpDapat = 500;
    else if (tipeGameAktif === 'TekaTeki') xpDapat = 200;
    else if (tipeGameAktif === 'AsahOtak') xpDapat = 400;
    else if (tipeGameAktif === 'TebakLirik') xpDapat = 300;
    else if (tipeGameAktif === 'TebakKalimat') xpDapat = 150;
    else if (tipeGameAktif === 'TebakTebakan') xpDapat = 200;
    updateXP(xpDapat);

    fb.innerHTML = `<span style="color:#00ff99;">BENAR! +${xpDapat} XP</span><br><small style="color:#fff;">${penjelasanGlobal}</small>`;
    notifGG(`Anjay Bener! +${xpDapat} XP`, "success");

    document.getElementById("areaTombol").innerHTML = `
        <button class="btn-game btn-next" style="width:100%;" onclick="mulaiGame('${tipeGameAktif}')">SOAL SELANJUTNYA</button>
        <button class="back-btn-yt" onclick="kontenMenu('tambahxp')" style="margin-top:10px; width:100%;">KEMBALI</button>
    `;
  } else {
    fb.innerHTML = `<span style="color:#ff3b3b;">SALAH! Coba lagi om.</span>`;
  }
}

function prosesCekKhodam() {
  const loading = document.getElementById('loading-khodam');
  const result = document.getElementById('result-khodam');
  const namaHasil = document.getElementById('nama-khodam-hasil');
  const saranTeks = document.getElementById('saran-khodam');
  
  const COOLDOWN_TIME = 15 * 60 * 1000;
  const lastCheck = localStorage.getItem("last_khodam_check");
  const now = Date.now();

  if (lastCheck && now - lastCheck < COOLDOWN_TIME) {
    const remainingMs = COOLDOWN_TIME - (now - lastCheck);
    const minutesLeft = Math.floor(remainingMs / 60000);
    const secondsLeft = Math.floor((remainingMs % 60000) / 1000);
    notifGG(`Tunggu ${minutesLeft} menit ${secondsLeft} detik lagi untuk cek khodam berikutnya!`, "error", 5000);
    return; 
  }

  const daftarKhodam = [
    "Buaya darat", "Tutup Panci", "Kucing Mewing", "Babi Ngepet",
    "Sempak Sakti", "Biawak Terbang", "Bahlil☠️", "Tuyul Racing", "kunti salto", "Pedang Mas Amba☠️", "Jule", "Dompet Kosong",
    "Naga Indosiar", "Sapi Reborn", "Gajah Kayang", "Mie Ayam😋", 
    "Singa Dangdut", "Jin Tomang", "Kecoa Terbang", "Pocong Kayang","Ultraman"
  ];

  const deskripsi = [
    "Khodam ini melindungimu dari kelaparan.",
    "Hati-hati, khodam ini sering hilang di malam jumat.",
    "Sangat setia, tapi suka mencuri perhatian.",
    "Membuatmu jago lari dari kenyataan.",
    "Khodam yang bisa membuatmu terbang",
    "Hati-hati dengan khodam yang satu ini",
    "Penyebab kamu selalu sedih",
    "Khodam yang bisa menghasilkan banyak uang",
    "Khodam langka yang hanya dimiliki orang gabut."
  ];

  result.style.display = 'none';
  loading.style.display = 'block';

  setTimeout(() => {
    const indexK = Math.floor(Math.random() * daftarKhodam.length);
    const indexD = Math.floor(Math.random() * deskripsi.length);
    
    loading.style.display = 'none';
    result.style.display = 'block';
    
    namaHasil.innerText = `✨ ${daftarKhodam[indexK]} ✨`;
    saranTeks.innerText = deskripsi[indexD];
    
    localStorage.setItem("last_khodam_check", Date.now());
    notifGG("Khodam berhasil dicek!🎉", "success");
  }, 1500);
}

function getInitialPP(name) {
  const initial = name.charAt(0).toUpperCase();
  const colors = ['#FF5733', '#33FF57', '#3357FF', '#F333FF', '#FF33A8', '#00DFFF'];
  const charCode = name.charCodeAt(0) || 0;
  const bgColor = colors[charCode % colors.length];

  return `data:image/svg+xml;utf8,
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="50" fill="${bgColor}"/>
    <text x="50%" y="54%" text-anchor="middle"
      fill="white" font-size="48"
      font-family="Arial" dominant-baseline="middle">
      ${initial}
    </text>
  </svg>`;
}

function prosesUnggahPP(input) {
  if (input.files && input.files[0]) {
    const file = input.files[0];
    if (file.size > 5 * 1024 * 1024) {
      notifGG("Kebesaran mas, susah masukinnya🗿! Maksimal 5MB ya.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = function(e) {
      USER_PROFILES[USERNAME].profilePic = e.target.result;
      localStorage.setItem("user_profiles", JSON.stringify(USER_PROFILES));
      profileUser();
      notifGG("Foto profil berhasil diperbarui!", "success", 4500);
    };
    reader.readAsDataURL(file);
  }
}

/*async function prosesYtMp3() {
  const url = document.getElementById('ytUrl').value;
  const loading = document.getElementById('loading-yt');
  const result = document.getElementById('result-yt');
  const statusTeks = document.querySelector('#loading-yt p');

  if (!url) {
    notifGG("Isi dulu link YouTubenya!🗿", "error");
    return;
  }

  loading.style.display = 'block';
  result.style.display = 'none';
  statusTeks.innerText = "Lagi ngerayu server YouTube... 🎻";

  try {
    // Kita gunakan API pihak ketiga yang lebih stabil untuk browser
    const response = await fetch(`https://api.cobalt.tools/api/json`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify({
        url: url,
        downloadMode: "audio", // Khusus ambil MP3/Audio
        audioFormat: "mp3"
      })
    });

    const data = await response.json();

    if (data.url) {
      // Jika berhasil dapat link
      document.getElementById('yt-title').innerText = "Audio Berhasil Diambil!";
      document.getElementById('yt-audio-player').src = data.url;
      document.getElementById('yt-download-link').href = data.url;

      loading.style.display = 'none';
      result.style.display = 'block';
      notifGG("Berhasil! Silakan download🎧", "success");
    } else {
      throw new Error("API tidak memberikan link.");
    }
  } catch (error) {
    console.error(error);
    loading.style.display = 'none';
    
    // SOLUSI TERAKHIR: JIKA API MATI SEMUA
    // Kita arahkan user ke web eksternal secara otomatis
    notifGG("Server sibuk, mengalihkan ke downloader eksternal...", "info");
    
    setTimeout(() => {
        window.open(`https://ytmp3.mobi/id10/`, '_blank');
    }, 2000);
  }
} */


const materi = {
  pendahuluan: `
    <h3>📚 Pendahuluan<br><br></h3>
    <p>Web ini gw buat cuma karena gabut, jadi kalo fitur nya random maklumin aja karena gw gatau tema webnya mau gimana🗿, dan jika ada kekurangan atau kesamaan dengan web yang lain mohon di maafkan, untuk semua fitur yang ada di web ini cuma untuk bercanda, jadi jangan terlalu dianggap serius🗿.</p>
    `,
  tentang: `
    <h3>🌐 Tentang Web<br><br></h3>
    <p>Web ini hasil dari kegabutan developer yang sedang belajar <strong>coding</strong>, anda bisa menggunakan web ini untuk belajar, bermain, atau hanya ingin melihat-lihat saja. Oh ya, btw kalo mau ngirim kritik/saran tentang web ini ke admin klik ikon "💬" di pojok kanan bawah layar, jika tidak ada coba <b>refresh</b> browser anda.</p>
  `,
  tiktok: `
    <h3>📱 TikTok Admin<br><br></h3>
    ${createTtCard("https://tiktok.com/@hafizz_105", "TikTok Admin", "Klik tautan untuk buka profil")}
    <p>Minimal <strong>follow</strong> lah🤭</p>
  `,
  youtube: `
    <h3>📺 YouTube Admin<br><br></h3>
    ${createYtCard("https://www.youtube.com/@hafizmc105", "YouTube Admin", "Klik tautan untuk buka channel")}
    <p>Jangan Lupa <strong>Subscribe😉</strong><br><br>Walaupun ga ada videonya😅</p>
  `,
  ngl: `
  <h3>🎭 Pesan Anonim<br><br></h3>
  ${createLinkGl("https://ngl.link/hafiz105", "Tolong hibur orang yang satu ini🎭🥀", "Type = NGL Link")}
  `,
  khodam: `
    ${createKhodamCard()}
  `,
cekganteng: `
        <div class="link-card" style="border: 2px dashed #00DFFF; background: rgba(0, 223, 255, 0.05); display: flex; flex-direction: column; align-items: center; text-align: center; padding: 15px;">
    <h3>😎 Cek Kegantengan🗿</h3>
    <p>Masukkan namamu untuk melihat seberapa ganteng kamu hari ini.</p>
    <p><strong>Note</strong>: Hanya untuk bercanda! gausah baper🗿</p><br>
    <input type="text" id="namaGanteng" placeholder="Masukkan Nama..." 
           style="width: 80%; padding: 12px; border-radius: 8px; border: 1px solid #00DFFF; background: #1a1a1a; color: white; text-align: center;">
    <br><br>
    <button class="download-btn" onclick="prosesCekGanteng()">
      <span class="tai">Cek Sekarang!🗿</span>
    </button>
    <div id="loading-ganteng" style="display:none; margin-top: 20px;">
      <div class="loader" style="width:20px; height:20px; border-width:3px; margin: 0 auto 10px;"></div>
      <p>Sedang menilai ketampanan...</p>
    </div>

    <div id="result-ganteng" style="display:none; margin-top: 20px; padding: 15px; border: 2px solid #00DFFF; border-radius: 10px; background: rgba(0,223,255,0.1);">
       <h4 id="teks-hasil-ganteng" style="font-size: 1.2rem; margin-bottom: 10px;"></h4>
       <div style="font-size: 2.5rem; font-weight: bold; color: #00DFFF;" id="persen-ganteng"></div>
       <p id="saran-ganteng" style="margin-top: 10px; font-style: italic; color: #ccc;"></p>
    </div>
  </div>
`,

cekcantik: `
        <div class="link-card" style="border: 2px dashed #00DFFF; background: rgba(0, 223, 255, 0.05); display: flex; flex-direction: column; align-items: center; text-align: center; padding: 15px;">
    <h3>Cek Kecantikan😍</h3>
    <p>Masukkan namamu untuk melihat seberapa cantik kamu hari ini.</p>
    <p><strong>Note</strong>: Hanya untuk bercanda! gausah baper🗿</p>
    <input type="text" id="namaCantik" placeholder="Masukkan Nama..." 
           style="width: 80%; padding: 12px; border-radius: 8px; border: 1px solid #00DFFF; background: #1a1a1a; color: white; text-align: center;">
    <br><br>
    <button class="download-btn" onclick="prosesCekCantik()">
      <span class="tai">Cek Sekarang!😋</span>
    </button>

    <div id="loading-cantik" style="display:none; margin-top: 20px;">
      <div class="loader" style="width:20px; height:20px; border-width:3px; margin: 0 auto 10px;"></div>
      <p>Sedang menilai kecantikan...</p>
    </div>

    <div id="result-cantik" style="display:none; margin-top: 20px; padding: 15px; border: 2px solid #00DFFF; border-radius: 10px; background: rgba(0,223,255,0.1);">
       <h4 id="teks-hasil-cantik" style="font-size: 1.2rem; margin-bottom: 10px;"></h4>
       <div style="font-size: 2.5rem; font-weight: bold; color: #00DFFF;" id="persen-cantik"></div>
       <p id="saran-cantik" style="margin-top: 10px; font-style: italic; color: #ccc;"></p>
    </div>
  </div>
`,

ramaljodoh: `
  <div class="link-card" style="border: 2px dashed #ff69b4; background: rgba(255, 105, 180, 0.05); display: flex; flex-direction: column; align-items: center; text-align: center; padding: 15px;">
    <h3>💘 Ramal Jodoh 💘</h3>
    <p>Masukkan namamu dan nama si doi untuk melihat kecocokan kalian!</p>
    <p><strong>Note</strong>: Hanya untuk bercanda! jangan dianggap serius</p>
    <input type="text" id="namaUser" placeholder="Nama Kamu..." 
           style="width: 80%; padding: 12px; border-radius: 8px; border: 1px solid #ff69b4; background: #1a1a1a; color: white; text-align: center; margin-bottom: 10px;">
    <input type="text" id="namaJodoh" placeholder="Nama Doi..." 
           style="width: 80%; padding: 12px; border-radius: 8px; border: 1px solid #ff69b4; background: #1a1a1a; color: white; text-align: center;">
    <br><br>
    <button class="download-btn" onclick="prosesRamalJodoh()" style="background: linear-gradient(45deg, #ff69b4, #ff1493);">
      <span class="tai">Ramal Sekarang! ✨</span>
    </button>
    
    <div id="loading-jodoh" style="display:none; margin-top: 20px;">
      <div class="loader" style="width:20px; height:20px; border-width:3px; margin: 0 auto 10px; border-color: #ff69b4; border-top-color: transparent;"></div>
      <p>Menghitung frekuensi cinta...💓</p>
    </div>

    <div id="result-jodoh" style="display:none; margin-top: 20px; padding: 15px; border: 2px solid #ff69b4; border-radius: 10px; background: rgba(255,105,180,0.1); width: 100%;">
       <h4 id="teks-hasil-jodoh" style="font-size: 1.1rem; margin-bottom: 10px;"></h4>
       <div style="font-size: 2.5rem; font-weight: bold; color: #ff69b4; text-shadow: 0 0 10px #ff69b4;" id="persen-jodoh"></div>
       <p id="saran-jodoh" style="margin-top: 10px; font-style: italic; color: #ccc;"></p>
    </div>
  </div>
`,

/* ytmp3: `
        <div class="link-card" style="border: 2px dashed #00DFFF; background: rgba(0, 223, 255, 0.05); display: flex; flex-direction: column; align-items: center; text-align: center; padding: 15px;">
    <h3>🎵 YouTube Downloader MP3 🎵</h3>
    <p>Masukkan link YouTube untuk mengambil audionya secara gratis.</p>
    <br>
    <input type="text" id="ytUrl" placeholder="https://www.youtube.com/watch?v=..." 
           style="width: 80%; padding: 12px; border-radius: 8px; border: 1px solid #00DFFF; background: #1a1a1a; color: white; text-align: center;">
    <br><br>
    <button class="download-btn" onclick="prosesYtMp3()">
      <span class="tai">Ambil Audio 🎧</span>
    </button>
    
    <div id="loading-yt" style="display:none; margin-top: 20px;">
      <div class="loader" style="width:20px; height:20px; border-width:3px; margin: 0 auto 10px;"></div>
      <p>Sedang memproses... Mohon tunggu.</p>
    </div>

    <div id="result-yt" style="display:none; margin-top: 20px; padding: 15px; border: 1px solid #00DFFF; border-radius: 10px;">
       <p id="yt-title" style="font-weight:bold; margin-bottom:10px;"></p>
       <audio id="yt-audio-player" controls style="width:100%; margin-bottom:15px;"></audio>
       <br>
       <a id="yt-download-link" href="#" target="_blank">
         <button class="youtube-btn">Download Sekarang</button>
       </a>
    </div>
  </div>
`, */

  tambahxp:``,

  rekening: `
    <h3>No Rekening🫣<br><br></h3>
    ${createLinkGambar("https://files.catbox.moe/uqnr00.jpg", "Nomor Rekening", "Type = ?")}
  `,
  game: `
    <h3>🎮 Game Gabut Admin<br><br></h3>
    ${createLinkGame("https://gabut-ebon.vercel.app/", "Ular Nokia🗿", "Type = Game")}
    ${createLinkGame("https://tic-tac-toe-brown-two-55.vercel.app/", "Tic Tac Toe VS Bot", "Type = Game")}
    ${createLinkGame("https://tic-tac-toe-pvp.vercel.app/", "Tic Tac Toe PvP", "Type = Game")}
    ${createLinkGame("https://dinochrome-two.vercel.app/", "Dino.chrome (by gugel)", "type = Game")}
    ${createLinkGame("Coming Soon", "Beat Fire", "Type = Game", true)}
    <p style="margin-top:20px;padding:10px;font-weight:400;font-size:1rem;border-left:5px solid #00DFFF;background:#2a2a2a;color:#E0E0FF;border-radius:5px;">
      <strong style="display:block;text-align:left;margin-bottom:5px;text-shadow:none;">Note:</strong>
      Tidak semua game di atas mendukung pc/laptop!!!
    </p>
  `,
  coding: `
    <h3>💻 Belajar Coding<br><br></h3>
    ${createLinkCard("https://youtu.be/0oA1Z6UKM5M?si=UPxS3FE5S1wVMiEc", "HTML", "Type = Video")}
    ${createLinkCard("https://youtu.be/V-DD30lGAL0?si=4su_I-yctcuwc-1A", "CSS", "Type = Video")}
    ${createLinkCard("https://youtu.be/mD6uSGSjgr4?si=c94G4blzzQG-606x", "JavaScript", "Type = Video")}
    ${createLinkCard("https://youtu.be/poZtdyC24P4?si=gGGnkfA2vq-c-oqF", "Python", "Type = Video")}
    ${createLinkCard("https://youtu.be/27Pe6vxqhsc?si=31dwazBlihTPOGVO", "PHP", "Type = Video")}
    ${createLinkCard("https://youtu.be/dHCiO5VGrCY?feature=shared", "Scratch", "Type = Video")}
  `,
  quiz: `
    <h3>🧠 Quiz Coding<br><br></h3>
    ${createLinkQuiz("https://wayground.com/join?gc=46632954", "HTML", "Type = Quiz")}
    ${createLinkQuiz("https://wayground.com/join?gc=38506490", "CSS", "Type = Quiz")}
    ${createLinkQuiz("https://wayground.com/join?gc=55939066", "JavaScript", "Type = Quiz")}
    ${createLinkQuiz("https://wayground.com/join?gc=01740794", "Pyton", "Type = Quiz")}
    ${createLinkQuiz("https://wayground.com/join?gc=28375034", "PHP", "Type = Quiz")}
    ${createLinkQuiz("https://wayground.com/join?gc=40073210", "Scratch", "Type = Quiz")}
  `,
  quizrandom: `
    <h3>🧠 Quiz Mapel Dasar<br><br></h3>
    ${createLinkQuiz("https://wayground.com/join?gc=55799802", "Bahasa Indonesia", "Type = Quiz")}   
    ${createLinkQuiz("https://wayground.com/join?gc=38596602", "Bahasa Inggris", "Type = Quiz")}
    ${createLinkQuiz("https://wayground.com/join?gc=57286650", "Matematika", "Type = Quiz")}
    ${createLinkQuiz("https://wayground.com/join?gc=04970436", "IPA", "Type = Quiz")}
    ${createLinkQuiz("https://wayground.com/join?gc=22013892", "IPS", "Type = Quiz")}
    ${createLinkQuiz("https://wayground.com/join?gc=06327046", "PPKN", "Type = Quiz")}
    ${createLinkQuiz("https://wayground.com/join?gc=62142214", "Informatika", "Type = Quiz")}
    ${createLinkQuiz("https://wayground.com/join?gc=28096262", "Seni Budaya", "Type = Quiz")}
    ${createLinkQuiz("https://wayground.com/join?gc=57505542", "Agama (Islam)", "Type = Quiz")}
    ${createLinkQuiz("https://wayground.com/join?gc=21067526", "PJOK", "Type = Quiz")}
  `,
  
  liternumer: `
  <h3>🧠 Latihan Soal Literasi & Numerasi<br><br></h3>
  ${createLinkQuiz("https://wayground.com/join?gc=56779062", "Literasi", "Type = Quiz")}
  ${createLinkQuiz("https://wayground.com/join?gc=27784630", "Numerasi", "Type = Quiz")}
  `,
  
  suport: `
  <h3>Bantu suport dong😁<br><br></h3>
  ${createLinkSuport("https://saweria.co/Hafiz105", "Saweria", "Klik link dibawah")}
      <p style="margin-top:20px;padding:10px;font-weight:400;font-size:1rem;border-left:5px solid #00DFFF;background:#2a2a2a;color:#E0E0FF;border-radius:5px;">
      <strong style="display:block;text-align:left;margin-bottom:5px;text-shadow:none;">Note:</strong>
      Bukan bermaksud memaksa, kalo gamau ya gapapa🗿!
    </p>
  `
};

window.onload = () => {
  const splashScreen = document.getElementById("splash-screen");
  setTimeout(() => {
    splashScreen.classList.add("hidden");
    checkLogin();
    if (USERNAME) {
      kontenMenu(null);
    }
  }, 1500);
};

canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    nodes.push(new Node(x, y));
});

window.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
});

canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    nodes.push(new Node(x, y));
});

window.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    mouse.x = touch.clientX - rect.left;
    mouse.y = touch.clientY - rect.top;
});

window.addEventListener('touchend', () => {
    mouse.x = null;
    mouse.y = null;
});

function showNotification(message, isError = false) {
  let notif = document.getElementById('notification');
  if(!notif) {
    notif = document.createElement('div');
    notif.id = 'notification';
    document.body.appendChild(notif);
  }
  notif.textContent = message;
  if(isError) notif.classList.add('error'); 
  else notif.classList.remove('error');
  notif.classList.add('show');
  setTimeout(() => notif.classList.remove('show'), 3000);
}

function ke(url) { window.open(url,'_blank'); }

function copyLink() {
  const url = window.location.href;
  navigator.clipboard.writeText(url)
    .then(() => showNotification("Link berhasil disalin"))
    .catch(() => showNotification("Gagal menyalin link", true));
}

document.addEventListener("click", function (e) {
  const content = document.getElementById("content");
  const btn = e.target.closest(".download-btn, .ireng-btn");
  const socialLink = e.target.closest(".social-link-card a.social-btn");
  if (socialLink) return;

  if (btn && btn.dataset.url) {
    const url = btn.dataset.url;
    let backDestination = currentSection;
    if (url.match(/\.(mp4|webm|ogg)$/i)) {
      content.innerHTML = `
        <div class="media-wrapper">
          <div class="link-title">🎥 Video Player</div>
          <video controls autoplay>
            <source src="${url}" type="video/mp4">
          </video>
          <div class="button-group">
            <button class="youtube-btn" onclick="window.open('${url}', '_blank')">Nonton/Download</button>
            <button class="back-btn-yt" onclick="kembaliKonten('${backDestination}')">Kembali</button>
          </div>
        </div>
      `;
    } else if (url.match(/\.(jpg|jpeg|png|gif|webp)$/i)) {
      content.innerHTML = `
        <div class="media-wrapper">
          <img src="${url}" alt="Gambar terkait">
          <div class="button-group">
            <button class="youtube-btn" onclick="window.open('${url}', '_blank')">Lihat Lebih jelas👀</button>
            <button class="back-btn-yt" onclick="kembaliKonten('${backDestination}')">Kembali</button>
          </div>
        </div>
      `;
    } else if (url.includes("youtu")) {
      if (url.includes("/channel/") || url.includes("/@") || url.includes("/user/")) {
        window.open(url, "_blank");
      } else {
        const match = url.match(/(youtu\.be\/|v=)([A-Za-z0-9_-]{11})/);
        const id = match ? match[2] : "";
        content.innerHTML = `
          <div class="media-wrapper">
            <div class="link-title">🎬 YouTube</div>
            <iframe src="https://www.youtube.com/embed/${id}" allowfullscreen></iframe>
            <div class="button-group">
              <button class="youtube-btn" onclick="window.open('${url}', '_blank')">Tonton di Yutup</button>
              <button class="back-btn-yt" onclick="kembaliKonten('${backDestination}')">Kembali</button>
            </div>
          </div>
        `;
      }
    } else {
      window.open(url, "_blank");
    }
  }
});
