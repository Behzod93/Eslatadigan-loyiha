let tasks = JSON.parse(localStorage.getItem('myTasks')) || [];
let currentFilter = 'daily';

const modal = document.getElementById("taskModal");
const addBtn = document.getElementById("addBtn");
const closeBtn = document.getElementsByClassName("close")[0];
const alertSound = document.getElementById("alertSound");

// 1. Modal boshqaruvi
addBtn.onclick = () => modal.style.display = "block";
closeBtn.onclick = () => modal.style.display = "none";
window.onclick = (event) => { if (event.target == modal) modal.style.display = "none"; }

// 2. Signalni to'xtatish (Global funksiya)
function stopAlarm() {
    alertSound.pause();
    alertSound.currentTime = 0;
}

// 3. Vazifani saqlash
function saveTask() {
    const text = document.getElementById('taskInput').value;
    const type = document.getElementById('taskType').value;
    const date = document.getElementById('taskDate').value;

    if (!text || !date) return alert("Iltimos, barcha maydonlarni to'ldiring!");

    const newTask = {
        id: Date.now(),
        text,
        type,
        date,
        completed: false,
        notified: false
    };

    tasks.push(newTask);
    updateLocalStorage();
    renderTasks();
    modal.style.display = "none";
    document.getElementById('taskInput').value = '';
}

function updateLocalStorage() {
    localStorage.setItem('myTasks', JSON.stringify(tasks));
}

// 4. Filtrlash
function filterTasks(type) {
    currentFilter = type;
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.innerText.toLowerCase().includes(type === 'daily' ? 'kun' : type === 'monthly' ? 'oy' : 'yil'));
    });
    renderTasks();
}

// 5. Ekranga chiqarish (Asosiy mantiq)
function renderTasks() {
    const list = document.getElementById('taskList');
    list.innerHTML = '';

    const filtered = tasks.filter(t => t.type === currentFilter);
    const now = new Date().getTime();
    
    let playAlarm = false;

    filtered.forEach(task => {
        const taskTime = new Date(task.date).getTime();
        const isUrgent = taskTime <= now;

        // Signal berish mantiqi
        if (isUrgent && !task.notified) {
            playAlarm = true;
            task.notified = true; 
            updateLocalStorage();
        }

        const card = document.createElement('div');
        card.className = `task-card ${isUrgent ? 'urgent' : ''}`;
        card.innerHTML = `
            <h3>${task.text}</h3>
            <p>📅 ${new Date(task.date).toLocaleString('uz-UZ')}</p>
            <div class="card-actions">
                ${isUrgent ? `<button onclick="stopAlarm()" class="stop-btn">🔕 Signalni o'chirish</button>` : ''}
                <button onclick="deleteTask(${task.id})" class="del-btn">O'chirish</button>
            </div>
        `;
        list.appendChild(card);
    });

    if (playAlarm) {
        alertSound.loop = true;
        alertSound.play().catch(e => console.log("Ovozni yoqish uchun sahifani bosing!"));
    }
}

// 6. O'chirish
function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    stopAlarm(); // Vazifa o'chsa signal ham o'chsin
    updateLocalStorage();
    renderTasks();
}

// Har 10 soniyada tekshirib turish
setInterval(renderTasks, 10000);

// Sahifa yuklanganda ishga tushirish
renderTasks();