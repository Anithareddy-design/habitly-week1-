// =====================================
// HABITLY - HABIT TRACKER APPLICATION
// WEEK 3: INDIVIDUAL STREAKS, FILTERS & WEEKLY CHART
// =====================================


// 1. DEFAULT HABITS

const defaultHabits = [
    { id: 1, name: "Drink more water", emoji: "💧", completedDates: [] },
    { id: 2, name: "Read a few pages", emoji: "📚", completedDates: [] },
    { id: 3, name: "Move your body", emoji: "🏃", completedDates: [] },
    { id: 4, name: "Deep work session", emoji: "✨", completedDates: [] },
    { id: 5, name: "Write a journal note", emoji: "📝", completedDates: [] }
];


// 2. DATE HELPERS

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function getToday() {
    return formatDate(new Date());
}

function getDateOffset(days) {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + days);
    return formatDate(date);
}

function dateFromString(dateString) {
    const [year, month, day] = dateString.split("-").map(Number);
    return new Date(year, month - 1, day);
}


// 3. LOAD HABITS FROM LOCAL STORAGE

function loadHabits() {
    try {
        const savedHabits = localStorage.getItem("habitlyHabits");

        if (savedHabits) {
            const parsedHabits = JSON.parse(savedHabits);

            if (Array.isArray(parsedHabits)) {
                return parsedHabits
                    .filter(habit =>
                        habit &&
                        typeof habit.id === "number" &&
                        typeof habit.name === "string" &&
                        typeof habit.emoji === "string" &&
                        Array.isArray(habit.completedDates)
                    )
                    .map(habit => ({
                        ...habit,
                        completedDates: [...new Set(
                            habit.completedDates.filter(date =>
                                typeof date === "string" &&
                                /^\d{4}-\d{2}-\d{2}$/.test(date)
                            )
                        )]
                    }));
            }
        }
    } catch (error) {
        console.error("Could not load habits:", error);
    }

    return defaultHabits.map(habit => ({
        ...habit,
        completedDates: [...habit.completedDates]
    }));
}

let habits = loadHabits();


// 4. SAVE HABITS

function saveHabits() {
    try {
        localStorage.setItem("habitlyHabits", JSON.stringify(habits));
    } catch (error) {
        console.error("Could not save habits:", error);
    }
}


// 5. WEEK 3: CALCULATE AN INDIVIDUAL HABIT STREAK
// If today is not completed, begin checking from yesterday.
// A missed day breaks the streak. This function does not change the habit.

function calculateStreak(completedDates) {
    if (!Array.isArray(completedDates) || completedDates.length === 0) {
        return 0;
    }

    const completedSet = new Set(completedDates);
    let checkDate = completedSet.has(getToday())
        ? getToday()
        : getDateOffset(-1);

    let streak = 0;

    while (completedSet.has(checkDate)) {
        streak++;

        const previousDate = dateFromString(checkDate);
        previousDate.setDate(previousDate.getDate() - 1);
        checkDate = formatDate(previousDate);
    }

    return streak;
}


// 6. LEGACY OVERALL STREAK (KEPT FOR COMPATIBILITY)
// This measures consecutive days with at least one completed habit.

function calculateCurrentStreak() {
    if (habits.length === 0) return 0;

    const activeDates = new Set(
        habits.flatMap(habit => habit.completedDates)
    );

    let checkDate = activeDates.has(getToday())
        ? getToday()
        : getDateOffset(-1);

    let streak = 0;

    while (activeDates.has(checkDate)) {
        streak++;
        const previousDate = dateFromString(checkDate);
        previousDate.setDate(previousDate.getDate() - 1);
        checkDate = formatDate(previousDate);
    }

    return streak;
}


// 7. WEEK 3: WEEKLY COMPLETION RATE
// Uses the last seven calendar days, including today.
// Each habit/day pair is one opportunity to complete a habit.

function calculateWeeklyRate() {
    if (habits.length === 0) return 0;

    let completedOpportunities = 0;

    for (let offset = -6; offset <= 0; offset++) {
        const dateString = getDateOffset(offset);

        habits.forEach(habit => {
            if (habit.completedDates.includes(dateString)) {
                completedOpportunities++;
            }
        });
    }

    const totalOpportunities = habits.length * 7;

    return Math.round(
        (completedOpportunities / totalOpportunities) * 100
    );
}


// 8. WEEKLY CONSISTENCY (RETAINED FOR THE ORIGINAL WEEKLY SUMMARY)
// This preserves the original Monday-to-today calculation.

function calculateWeeklyConsistency() {
    if (habits.length === 0) return 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const monday = new Date(today);
    const dayOfWeek = monday.getDay();
    const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

    monday.setDate(monday.getDate() - daysSinceMonday);

    const daysElapsed = daysSinceMonday + 1;
    let completedOpportunities = 0;

    for (let i = 0; i < daysElapsed; i++) {
        const date = new Date(monday);
        date.setDate(monday.getDate() + i);
        const dateString = formatDate(date);

        habits.forEach(habit => {
            if (habit.completedDates.includes(dateString)) {
                completedOpportunities++;
            }
        });
    }

    const totalOpportunities = habits.length * daysElapsed;

    return totalOpportunities === 0
        ? 0
        : Math.round(
            (completedOpportunities / totalOpportunities) * 100
        );
}


// 9. SMALL DOM HELPERS

function setTextForFirstExisting(selectors, value) {
    for (const selector of selectors) {
        const element = document.querySelector(selector);
        if (element) {
            element.textContent = value;
            return;
        }
    }
}


// 10. UPDATE SUMMARY, STREAK AND PROGRESS

function updateSummary() {
    const today = getToday();

    const completedCount = habits.filter(habit =>
        habit.completedDates.includes(today)
    ).length;

    const totalCount = habits.length;

    const percentage = totalCount === 0
        ? 0
        : Math.round((completedCount / totalCount) * 100);

    const bestStreak = habits.length === 0
        ? 0
        : Math.max(...habits.map(habit =>
            calculateStreak(habit.completedDates)
        ));

    const weeklyRate = calculateWeeklyRate();

    const completedElement = document.getElementById("completed-count");
    const totalElement = document.getElementById("total-count");
    const percentageElement = document.getElementById("progress-percentage");
    const progressRing = document.getElementById("progress-ring");

    if (completedElement) completedElement.textContent = completedCount;
    if (totalElement) totalElement.textContent = totalCount;
    if (percentageElement) percentageElement.textContent = percentage + "%";

    if (progressRing) {
        const degrees = percentage * 3.6;
        progressRing.style.background = `
            conic-gradient(
                var(--burgundy) 0deg ${degrees}deg,
                var(--line) ${degrees}deg 360deg
            )
        `;
    }

    // The Week 3 brief defines the best streak as the highest
    // current streak belonging to any one habit.
    setTextForFirstExisting(
        ["#best-streak", "#current-streak", "[data-stat='best-streak']"],
        bestStreak
    );

    // Week 3 "This week" is the completion rate across the last 7 days.
    setTextForFirstExisting(
        ["#weekly-rate", "#weekly-consistency", "[data-stat='weekly-rate']"],
        weeklyRate
    );

    // Keep a separate legacy overall streak available if the page has a target.
    const overallStreakElement = document.getElementById("overall-streak");
    if (overallStreakElement) {
        overallStreakElement.textContent = calculateCurrentStreak();
    }
}


// 11. ESCAPE USER-ENTERED TEXT

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };
        return entities[character];
    });
}


// 12. WEEK 3 FILTER STATE AND CONTROLS

let currentFilter = "all";

function getFilteredHabits() {
    const today = getToday();

    if (currentFilter === "done") {
        return habits.filter(habit =>
            habit.completedDates.includes(today)
        );
    }

    if (currentFilter === "pending") {
        return habits.filter(habit =>
            !habit.completedDates.includes(today)
        );
    }

    return habits;
}

function ensureHabitFilters() {
    const grid = document.getElementById("habit-grid");
    if (!grid) return;

    // If the updated HTML already contains filter controls, use them.
    let filterContainer = document.querySelector(
        "#habit-filters, .habit-filters, .filter-controls, .filter-tabs"
    );

    if (!filterContainer) {
        filterContainer = document.createElement("div");
        filterContainer.id = "habit-filters";
        filterContainer.className = "habit-filters filter-controls";

        filterContainer.innerHTML = `
            <button type="button" class="filter-btn filter-button active"
                data-filter="all" aria-pressed="true">All</button>
            <button type="button" class="filter-btn filter-button"
                data-filter="done" aria-pressed="false">Done today</button>
            <button type="button" class="filter-btn filter-button"
                data-filter="pending" aria-pressed="false">Pending</button>
        `;

        grid.parentNode.insertBefore(filterContainer, grid);
    }

    filterContainer.addEventListener("click", event => {
        const button = event.target.closest(
            "[data-filter], .filter-btn, .filter-button"
        );

        if (!button || !filterContainer.contains(button)) return;

        const requestedFilter =
            button.dataset.filter ||
            button.dataset.habitFilter ||
            button.getAttribute("data-value");

        if (["all", "done", "pending"].includes(requestedFilter)) {
            currentFilter = requestedFilter;
            renderHabits();
        }
    });

    updateFilterButtons();
}

function updateFilterButtons() {
    const buttons = document.querySelectorAll(
        "#habit-filters [data-filter], " +
        ".habit-filters [data-filter], " +
        ".filter-controls [data-filter], " +
        ".filter-tabs [data-filter], " +
        ".filter-btn, .filter-button"
    );

    buttons.forEach(button => {
        const filter =
            button.dataset.filter ||
            button.dataset.habitFilter ||
            button.getAttribute("data-value");

        const active = filter === currentFilter;
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
    });
}


// 13. CREATE HABIT CARDS

function createHabitCard(habit, index) {
    const completed = habit.completedDates.includes(getToday());
    const streak = calculateStreak(habit.completedDates);

    return `
        <article class="habit-card">

            <div class="card-top">
                <span class="habit-icon">${escapeHTML(habit.emoji)}</span>
                <span class="category">DAILY HABIT</span>
                <span class="card-number">
                    ${String(index + 1).padStart(2, "0")}
                </span>
            </div>

            <div class="habit-card-heading">
                <h3>${escapeHTML(habit.name)}</h3>
                <span class="habit-streak streak-badge"
                    title="${streak} consecutive day${streak === 1 ? "" : "s"}">
                    🔥 ${streak} day${streak === 1 ? "" : "s"}
                </span>
            </div>

            <p class="habit-copy">
                Small steps make meaningful progress.
            </p>

            <div class="card-bottom">
                <span class="frequency">EVERY DAY</span>

                <div>
                    <input
                        class="habit-check"
                        type="checkbox"
                        id="habit-${habit.id}"
                        data-habit-id="${habit.id}"
                        ${completed ? "checked" : ""}
                    >

                    <label class="check-label" for="habit-${habit.id}">
                        <span class="check-circle">✓</span>
                        <span class="check-text">
                            ${completed ? "Completed" : "Mark complete"}
                        </span>
                    </label>
                </div>
            </div>

            <button
                type="button"
                class="delete-habit-btn"
                data-delete-id="${habit.id}"
            >
                Delete habit
            </button>

        </article>
    `;
}


// 14. RENDER HABITS WITH ACTIVE FILTER

function renderHabits() {
    const habitGrid = document.getElementById("habit-grid");
    if (!habitGrid) return;

    updateFilterButtons();

    if (habits.length === 0) {
        habitGrid.innerHTML = `
            <div class="empty-state">
                <h3>No habits yet!</h3>
                <p>Add your first habit and start your journey.</p>
            </div>
        `;
        return;
    }

    const visibleHabits = getFilteredHabits();

    if (visibleHabits.length === 0) {
        const message = currentFilter === "done"
            ? "No habits completed today yet."
            : "All your habits are completed for today.";

        habitGrid.innerHTML = `
            <div class="empty-state filter-empty-state">
                <h3>${message}</h3>
                <p>Try another filter or update your habits.</p>
            </div>
        `;
        return;
    }

    habitGrid.innerHTML = visibleHabits
        .map((habit, index) => createHabitCard(habit, index))
        .join("");
}


// 15. GET HABIT GRID AND HANDLE COMPLETE / UNDO

const habitGrid = document.getElementById("habit-grid");

if (habitGrid) {
    habitGrid.addEventListener("change", function(event) {
        if (!event.target.matches(".habit-check")) return;

        const habitId = Number(event.target.dataset.habitId);
        const habit = habits.find(item => item.id === habitId);
        if (!habit) return;

        const today = getToday();

        if (event.target.checked) {
            if (!habit.completedDates.includes(today)) {
                habit.completedDates.push(today);
            }
        } else {
            habit.completedDates = habit.completedDates.filter(
                date => date !== today
            );
        }

        saveHabits();
        refreshDashboard();
    });
}


// 16. ADD NEW HABIT

const addHabitForm = document.getElementById("add-habit-form");
const habitNameInput = document.getElementById("habit-name");
const habitEmojiInput = document.getElementById("habit-emoji");
const habitError = document.getElementById("habit-error");

if (addHabitForm) {
    addHabitForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const habitName = habitNameInput
            ? habitNameInput.value.trim()
            : "";

        const habitEmoji = habitEmojiInput
            ? habitEmojiInput.value
            : "⭐";

        if (habitName === "") {
            if (habitError) {
                habitError.textContent = "Please enter a habit name.";
            }
            habitNameInput?.focus();
            return;
        }

        const duplicate = habits.some(habit =>
            habit.name.toLowerCase() === habitName.toLowerCase()
        );

        if (duplicate) {
            if (habitError) {
                habitError.textContent =
                    "This habit already exists. Try another name.";
            }
            habitNameInput?.focus();
            return;
        }

        habits.push({
            id: Date.now(),
            name: habitName,
            emoji: habitEmoji,
            completedDates: []
        });

        saveHabits();
        refreshDashboard();

        if (habitNameInput) {
            habitNameInput.value = "";
            habitNameInput.focus();
        }

        if (habitError) habitError.textContent = "";
    });
}


// 17. DELETE HABIT

if (habitGrid) {
    habitGrid.addEventListener("click", function(event) {
        const deleteButton = event.target.closest(".delete-habit-btn");
        if (!deleteButton) return;

        const habitId = Number(deleteButton.dataset.deleteId);

        const confirmed = confirm(
            "Are you sure you want to delete this habit?"
        );

        if (!confirmed) return;

        habits = habits.filter(habit => habit.id !== habitId);
        saveHabits();
        refreshDashboard();
    });
}


// 18. DAILY MOTIVATIONAL QUOTE API

async function loadDailyQuote() {
    const quoteText = document.getElementById("daily-quote-text");
    const quoteAuthor = document.getElementById("daily-quote-author");

    if (!quoteText || !quoteAuthor) return;

    quoteText.textContent = "Loading today's inspiration...";
    quoteAuthor.textContent = "";

    try {
        const response = await fetch("https://dummyjson.com/quotes/random");

        if (!response.ok) {
            throw new Error("Could not fetch quote");
        }

        const data = await response.json();
        quoteText.textContent = `“${data.quote}”`;
        quoteAuthor.textContent = `— ${data.author}`;
    } catch (error) {
        console.error("Quote error:", error);
        quoteText.textContent =
            "Show up for the small things. They become the big things.";
        quoteAuthor.textContent = "— Habitly";
    }
}


// 19. DYNAMIC WEEKLY ACTIVITY (ORIGINAL WEEK VIEW)

function renderWeeklyActivity() {
    const weekTrack = document.getElementById("week-track");
    if (!weekTrack) return;

    const today = new Date();
    const dayNames = ["S", "M", "T", "W", "T", "F", "S"];

    const startOfWeek = new Date(today);
    startOfWeek.setHours(0, 0, 0, 0);
    startOfWeek.setDate(today.getDate() - today.getDay());

    weekTrack.innerHTML = "";

    for (let i = 0; i < 7; i++) {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);

        const dateString = formatDate(date);
        const isToday = dateString === getToday();

        const completed = habits.some(habit =>
            habit.completedDates.includes(dateString)
        );

        const day = document.createElement("div");
        day.className = "week-day";

        const label = document.createElement("span");
        label.textContent = dayNames[i];

        const marker = document.createElement("b");

        if (completed) {
            marker.classList.add("day-done");
            marker.textContent = "✓";
        } else if (isToday) {
            marker.classList.add("day-current");
            marker.textContent = "•";
        } else {
            marker.textContent = "·";
        }

        marker.title = dateString;
        day.appendChild(label);
        day.appendChild(marker);
        weekTrack.appendChild(day);
    }
}


// 20. WEEK 3: WEEKLY PERCENTAGE BAR CHART

function ensureWeeklyChart() {
    let chartRoot = document.querySelector(
        "#weekly-chart, #weekly-bar-chart, .weekly-chart, " +
        ".weekly-bar-chart, .weekly-chart-section, .weekly-chart-panel"
    );

    if (chartRoot) return chartRoot;

    // Add the chart below the existing weekly activity panel if the HTML
    // does not already include a Week 3 chart container.
    const weekTrack = document.getElementById("week-track");
    const weekPanel = weekTrack?.closest(".week-panel, section, .weekly-section");

    chartRoot = document.createElement("section");
    chartRoot.id = "weekly-chart";
    chartRoot.className = "weekly-chart-section weekly-chart-panel";
    chartRoot.innerHTML = `
        <div class="weekly-chart-heading">
            <div>
                <span class="section-label">YOUR LAST 7 DAYS</span>
                <h3>Weekly progress</h3>
                <p class="section-description">
                    Daily completion percentage across all your habits.
                </p>
            </div>
        </div>
        <div class="weekly-chart" id="weekly-bar-chart"
            role="img" aria-label="Weekly habit completion chart"></div>
    `;

    if (weekPanel?.parentNode) {
        weekPanel.parentNode.insertBefore(chartRoot, weekPanel.nextSibling);
    } else if (habitGrid?.parentNode) {
        habitGrid.parentNode.insertBefore(chartRoot, habitGrid.nextSibling);
    }

    return chartRoot;
}

function renderWeeklyChart() {
    const chartRoot = ensureWeeklyChart();
    if (!chartRoot) return;

    let chart = chartRoot.matches("#weekly-bar-chart, .weekly-chart, .weekly-bar-chart")
        ? chartRoot
        : chartRoot.querySelector(
            "#weekly-bar-chart, .weekly-chart, .weekly-bar-chart, .chart-bars"
        );

    if (!chart) {
        chart = chartRoot;
    }

    const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const today = new Date();
    const bars = [];

    for (let offset = -6; offset <= 0; offset++) {
        const date = new Date(today);
        date.setHours(0, 0, 0, 0);
        date.setDate(date.getDate() + offset);

        const dateString = formatDate(date);
        const completedCount = habits.filter(habit =>
            habit.completedDates.includes(dateString)
        ).length;

        const percentage = habits.length === 0
            ? 0
            : Math.round((completedCount / habits.length) * 100);

        const isToday = offset === 0;
        const label = dayLabels[date.getDay()];

        bars.push(`
            <div class="chart-column weekly-chart-column bar-column ${isToday ? "today" : ""}"
                aria-label="${label}: ${percentage}% completed">
                <span class="chart-value bar-value weekly-bar-value">
                    ${percentage}%
                </span>
                <div class="chart-bar-track bar-track weekly-bar-track">
                    <div class="chart-bar-fill bar-fill weekly-bar-fill"
                        style="height: ${percentage}%"
                        title="${completedCount} of ${habits.length} habits"></div>
                </div>
                <span class="chart-label bar-label weekly-bar-label">
                    ${label}${isToday ? " •" : ""}
                </span>
            </div>
        `);
    }

    chart.innerHTML = bars.join("");
    chart.setAttribute(
        "aria-label",
        habits.length === 0
            ? "No habits available. Weekly completion is zero percent."
            : "Weekly completion percentages for the last seven days."
    );

    const weeklyAverage = calculateWeeklyRate();
    const averageElement = document.getElementById("weekly-chart-average");
    const summaryElement = document.getElementById("weekly-chart-summary");

    if (averageElement) averageElement.textContent = weeklyAverage + "%";
    if (summaryElement) {
        summaryElement.textContent = habits.length === 0
            ? "Add a habit to start tracking your weekly progress."
            : `You've completed ${weeklyAverage}% of your habit opportunities over the last 7 days.`;
    }

    // Support a separate chart title/value element if present in the HTML.
    setTextForFirstExisting(
        ["#this-week-rate", "#weekly-chart-rate", "[data-stat='this-week']"],
        weeklyAverage + "%"
    );
}


// 21. ACHIEVEMENT BADGES

const achievementList = [
    {
        id: "first",
        emoji: "🌱",
        name: "First Step",
        description: "Complete your first habit.",
        target: 1
    },
    {
        id: "three",
        emoji: "🔥",
        name: "Getting Consistent",
        description: "Complete habits on 3 different days.",
        target: 3
    },
    {
        id: "seven",
        emoji: "⭐",
        name: "One Week Strong",
        description: "Complete habits on 7 different days.",
        target: 7
    },
    {
        id: "thirty",
        emoji: "🏆",
        name: "Habit Master",
        description: "Complete habits on 30 different days.",
        target: 30
    }
];

function renderAchievements() {
    const achievementGrid = document.getElementById("achievement-grid");
    if (!achievementGrid) return;

    const completedDays = new Set(
        habits.flatMap(habit => habit.completedDates)
    ).size;

    achievementGrid.innerHTML = achievementList.map(badge => {
        const unlocked = completedDays >= badge.target;

        return `
            <div class="achievement-card ${unlocked ? "unlocked" : "locked"}">
                <div class="achievement-icon">${badge.emoji}</div>
                <h3>${badge.name}</h3>
                <p>${badge.description}</p>
                <span class="achievement-status">
                    ${unlocked ? "✓ UNLOCKED" : "🔒 LOCKED"}
                </span>
            </div>
        `;
    }).join("");
}


// 22. MONTHLY ACTIVITY HEATMAP

function renderMonthlyHeatmap() {
    const grid = document.getElementById("heatmap-grid");
    const monthLabel = document.getElementById("heatmap-month");
    const note = document.getElementById("heatmap-note");

    if (!grid) return;

    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();

    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    if (monthLabel) {
        monthLabel.textContent = today.toLocaleDateString(
            undefined,
            { month: "long", year: "numeric" }
        );
    }

    const cells = [];

    for (let i = 0; i < firstDay.getDay(); i++) {
        cells.push('<div class="heatmap-empty"></div>');
    }

    let activeDays = 0;
    let completedTotal = 0;

    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dateString = formatDate(date);

        const count = habits.filter(habit =>
            habit.completedDates.includes(dateString)
        ).length;

        const level = count === 0
            ? 0
            : Math.min(
                4,
                Math.ceil((count / Math.max(habits.length, 1)) * 4)
            );

        if (count > 0) {
            activeDays++;
            completedTotal += count;
        }

        const todayClass = dateString === getToday() ? " today" : "";

        cells.push(`
            <div
                class="heatmap-day level-${level}${todayClass}"
                title="${count} of ${habits.length} habits completed on ${dateString}"
                aria-label="${count} habits completed on ${dateString}"
            >
                ${day}
            </div>
        `);
    }

    grid.innerHTML = cells.join("");

    if (note) {
        note.textContent =
            `${activeDays} active days • ${completedTotal} habits completed this month`;
    }
}


// 23. ONE REFRESH FUNCTION FOR ALL HABIT ACTIONS

function refreshDashboard() {
    renderHabits();
    updateSummary();
    renderWeeklyActivity();
    renderWeeklyChart();
    renderAchievements();
    renderMonthlyHeatmap();
}


// 24. INITIAL DISPLAY

ensureHabitFilters();
renderHabits();
updateSummary();
renderWeeklyActivity();
renderWeeklyChart();
renderAchievements();
renderMonthlyHeatmap();
loadDailyQuote();


// =====================================
// HABITLY - FOCUS TIMER (WEEK 2 FEATURE)
// =====================================

let focusTimerInterval = null;
let focusTimerMode = "focus";
let focusTimerRemaining = 25 * 60;
let focusTimerRunning = false;
let focusTimerFinished = false;

const focusTimerDurations = {
    focus: 25 * 60,
    break: 5 * 60
};

function updateFocusTimer() {
    const display = document.getElementById("timer-display");
    const modeLabel = document.getElementById("timer-mode");
    const status = document.getElementById("timer-status");
    const startButton = document.getElementById("timer-start");
    const circle = document.querySelector(".timer-circle");

    if (!display) return;

    const minutes = Math.floor(focusTimerRemaining / 60);
    const seconds = focusTimerRemaining % 60;

    display.textContent =
        `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

    if (modeLabel) {
        modeLabel.textContent =
            focusTimerMode === "focus" ? "FOCUS SESSION" : "BREAK TIME";
    }

    if (status) {
        if (focusTimerFinished) {
            status.textContent = "Session complete!";
        } else if (focusTimerRunning) {
            status.textContent = "Keep going. You've got this!";
        } else {
            status.textContent = "Ready when you are.";
        }
    }

    if (startButton) {
        if (focusTimerRunning) {
            startButton.textContent = "Pause";
        } else if (
            focusTimerRemaining === focusTimerDurations[focusTimerMode] ||
            focusTimerRemaining === 0
        ) {
            startButton.textContent =
                focusTimerMode === "focus" ? "Start Focus" : "Start Break";
        } else {
            startButton.textContent = "Resume";
        }
    }

    const duration = focusTimerDurations[focusTimerMode];
    const progress = duration === 0
        ? 0
        : ((duration - focusTimerRemaining) / duration) * 360;

    if (circle) {
        circle.style.background =
            `conic-gradient(var(--burgundy) ${progress}deg, var(--line) ${progress}deg 360deg)`;
    }
}

function stopFocusTimer() {
    clearInterval(focusTimerInterval);
    focusTimerInterval = null;
    focusTimerRunning = false;
}

function selectFocusTimerMode(mode) {
    if (!focusTimerDurations[mode]) return;

    stopFocusTimer();
    focusTimerMode = mode;
    focusTimerRemaining = focusTimerDurations[mode];
    focusTimerFinished = false;

    document.getElementById("focus-mode")
        ?.classList.toggle("active", mode === "focus");

    document.getElementById("break-mode")
        ?.classList.toggle("active", mode === "break");

    const message = document.getElementById("timer-message");
    if (message) {
        message.textContent = mode === "focus"
            ? "Time to concentrate on one small task."
            : "Take a short break and recharge.";
    }

    updateFocusTimer();
}

function startPauseFocusTimer() {
    if (focusTimerRunning) {
        stopFocusTimer();

        const message = document.getElementById("timer-message");
        if (message) {
            message.textContent =
                "Timer paused. Resume whenever you're ready.";
        }

        updateFocusTimer();
        return;
    }

    if (focusTimerRemaining === 0) {
        focusTimerRemaining = focusTimerDurations[focusTimerMode];
    }

    focusTimerFinished = false;
    focusTimerRunning = true;
    updateFocusTimer();

    focusTimerInterval = setInterval(() => {
        focusTimerRemaining--;

        if (focusTimerRemaining <= 0) {
            focusTimerRemaining = 0;
            stopFocusTimer();
            focusTimerFinished = true;

            const message = document.getElementById("timer-message");
            if (message) {
                message.textContent = focusTimerMode === "focus"
                    ? "Focus session complete! Great work. Take a short break."
                    : "Break complete! You're ready for another focus session.";
            }

            updateFocusTimer();
            return;
        }

        updateFocusTimer();
    }, 1000);
}

function resetFocusTimer() {
    stopFocusTimer();
    focusTimerRemaining = focusTimerDurations[focusTimerMode];
    focusTimerFinished = false;

    const message = document.getElementById("timer-message");
    if (message) {
        message.textContent = "Timer reset. Start whenever you're ready.";
    }

    updateFocusTimer();
}


// 25. TIMER BUTTON EVENTS

document.getElementById("timer-start")
    ?.addEventListener("click", startPauseFocusTimer);

document.getElementById("timer-reset")
    ?.addEventListener("click", resetFocusTimer);

document.getElementById("focus-mode")
    ?.addEventListener("click", () => selectFocusTimerMode("focus"));

document.getElementById("break-mode")
    ?.addEventListener("click", () => selectFocusTimerMode("break"));

updateFocusTimer();

// =====================================
// HABITLY — WEEK 4: THEME PREFERENCE
// =====================================

const THEME_STORAGE_KEY = "habitlyTheme";
const themeToggle = document.getElementById("theme-toggle");
const systemThemePreference = window.matchMedia
    ? window.matchMedia("(prefers-color-scheme: dark)")
    : null;

function getSavedTheme() {
    try {
        const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
        return savedTheme === "light" || savedTheme === "dark"
            ? savedTheme
            : null;
    } catch (error) {
        console.warn("Could not read the saved theme preference:", error);
        return null;
    }
}

function getPreferredTheme() {
    return getSavedTheme() || (
        systemThemePreference && systemThemePreference.matches
            ? "dark"
            : "light"
    );
}

function applyTheme(theme) {
    const safeTheme = theme === "dark" ? "dark" : "light";
    const isDark = safeTheme === "dark";

    document.documentElement.setAttribute("data-theme", safeTheme);

    if (themeToggle) {
        themeToggle.setAttribute("aria-pressed", String(isDark));
        themeToggle.setAttribute(
            "aria-label",
            isDark ? "Switch to light mode" : "Switch to dark mode"
        );
        themeToggle.setAttribute(
            "title",
            isDark ? "Switch to light mode" : "Switch to dark mode"
        );

        const icon = themeToggle.querySelector(".theme-toggle-icon");
        const label = themeToggle.querySelector(".theme-toggle-label");

        if (icon) icon.textContent = isDark ? "☀" : "☾";
        if (label) label.textContent = isDark ? "Light mode" : "Dark mode";
    }
}

function saveThemePreference(theme) {
    try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (error) {
        console.warn("Could not save the theme preference:", error);
    }
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute("data-theme");
    const nextTheme = currentTheme === "dark" ? "light" : "dark";

    applyTheme(nextTheme);
    saveThemePreference(nextTheme);
}

// First visit follows the operating system. A saved choice takes priority.
applyTheme(getPreferredTheme());

themeToggle?.addEventListener("click", toggleTheme);

// Follow system changes only while the user has not saved a preference.
if (systemThemePreference) {
    const handleSystemThemeChange = event => {
        if (getSavedTheme()) return;
        applyTheme(event.matches ? "dark" : "light");
    };

    if (typeof systemThemePreference.addEventListener === "function") {
        systemThemePreference.addEventListener("change", handleSystemThemeChange);
    } else if (typeof systemThemePreference.addListener === "function") {
        // Compatibility with older browsers.
        systemThemePreference.addListener(handleSystemThemeChange);
    }
}

