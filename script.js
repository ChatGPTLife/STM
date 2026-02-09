const App = {
    tasks: JSON.parse(localStorage.getItem('stm_tasks')) || [],
    darkMode: localStorage.getItem('stm_theme') === 'dark',
    timer: { interval: null, timeLeft: 1500, initTime: 1500 },
    date: new Date(),

    init() {
        this.bindEvents();
        this.render();
        this.applyTheme();
    },

    bindEvents() {
        document.querySelectorAll('.nav-item').forEach(el =>
            el.onclick = () => this.switchTab(el.id));

        document.getElementById('taskForm').onsubmit = (e) => this.addTask(e);
        document.getElementById('theme-toggle').onclick = () => this.toggleTheme();

        document.querySelectorAll('.mode-btn').forEach(btn => btn.onclick = (e) => {
            this.timer.initTime = e.target.dataset.time * 60;
            this.timer.timeLeft = this.timer.initTime;
            this.updateTimer();
        });
    },

    switchTab(tab) {
        document.querySelectorAll('.nav-item').forEach(el => el.classList.toggle('active', el.id === tab));
        document.querySelectorAll('.view').forEach(el => el.classList.toggle('active', el.id === `view-${tab}`));
        document.getElementById('page-title').textContent = tab.charAt(0).toUpperCase() + tab.slice(1);
    },

    addTask(e) {
        e.preventDefault();
        const title = document.getElementById('inpTitle').value;
        const subject = document.getElementById('inpSubject').value;
        const deadline = document.getElementById('inpDeadline').value;
        const priority = document.getElementById('inpPriority').value;
        const desc = document.getElementById('inpDesc').value;

        this.tasks.push({ id: Date.now(), title, subject, deadline, priority, desc, completed: false });
        this.save();
        e.target.reset();
    },

    save() {
        localStorage.setItem('stm_tasks', JSON.stringify(this.tasks));
        this.render();
    },

    render() {
        this.renderTasks();
        this.renderCalendar();
        this.renderStats();
    },

    renderTasks() {
        const list = document.getElementById('taskList');
        list.innerHTML = this.tasks.map(t => `
            <div class="task-item ${t.completed ? 'completed' : ''}">
                <div>
                    <b>${t.title}</b> <small>(${t.deadline})</small><br>
                    <small>${t.subject} - ${t.priority}</small>
                </div>
                <div>
                    <button class="btn btn-success" onclick="App.toggle(${t.id})">✓</button>
                    <button class="btn btn-danger" onclick="App.del(${t.id})">✕</button>
                </div>
            </div>
        `).join('');
    },

    renderCalendar() {
        const y = this.date.getFullYear(), m = this.date.getMonth();
        document.getElementById('monthYear').innerText = new Date(y, m).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
        const days = document.getElementById('calendarDays');
        days.innerHTML = '';

        // Empty slots
        for (let i = 0; i < new Date(y, m, 1).getDay(); i++) days.appendChild(document.createElement('div'));

        // Days
        for (let i = 1; i <= new Date(y, m + 1, 0).getDate(); i++) {
            const d = document.createElement('div');
            d.className = 'day ' + (new Date().toDateString() === new Date(y, m, i).toDateString() ? 'today' : '');
            d.innerHTML = `${i}`;

            // Task dots
            const dateStr = `${y}-${String(m + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
            if (this.tasks.some(t => t.deadline === dateStr && !t.completed)) d.innerHTML += '<div class="dot"></div>';

            d.onclick = () => {
                this.switchTab('tasks');
                document.getElementById('inpDeadline').value = dateStr;
            };
            days.appendChild(d);
        }
    },

    renderStats() {
        const total = this.tasks.length;
        const pending = this.tasks.filter(t => !t.completed).length;
        document.getElementById('statTotal').innerText = total;
        document.getElementById('statPending').innerText = pending;
    },

    toggle(id) {
        const t = this.tasks.find(x => x.id === id);
        if (t) t.completed = !t.completed;
        this.save();
    },

    del(id) {
        this.tasks = this.tasks.filter(x => x.id !== id);
        this.save();
    },

    prevMonth() { this.date.setMonth(this.date.getMonth() - 1); this.renderCalendar(); },
    nextMonth() { this.date.setMonth(this.date.getMonth() + 1); this.renderCalendar(); },

    startTimer() {
        if (this.timer.interval) clearInterval(this.timer.interval);
        this.timer.interval = setInterval(() => {
            this.timer.timeLeft--;
            this.updateTimer();
            if (this.timer.timeLeft <= 0) clearInterval(this.timer.interval);
        }, 1000);
    },

    pauseTimer() { clearInterval(this.timer.interval); },
    resetTimer() { clearInterval(this.timer.interval); this.timer.timeLeft = this.timer.initTime; this.updateTimer(); },

    updateTimer() {
        const m = Math.floor(this.timer.timeLeft / 60);
        const s = this.timer.timeLeft % 60;
        document.getElementById('timerDisplay').innerText = `${m}:${String(s).padStart(2, '0')}`;
    },

    toggleTheme() {
        this.darkMode = !this.darkMode;
        localStorage.setItem('stm_theme', this.darkMode ? 'dark' : '');
        this.applyTheme();
    },

    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.darkMode ? 'dark' : '');
    }
};

App.init();
