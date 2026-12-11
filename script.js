
// =====================================
// HABITLY - HABIT TRACKER APPLICATION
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


// 3. LOAD HABITS FROM LOCAL STORAGE

function loadHabits() {
    try {
        const savedHabits = localStorage.getItem("habitlyHabits");

        if (savedHabits) {
            const parsedHabits = JSON.parse(savedHabits);

            if (Array.isArray(parsedHabits)) {
                return parsedHabits.filter(habit =>
                    habit &&
                    typeof habit.id === "number" &&
                    typeof habit.name === "string" &&
                    typeof habit.emoji === "string" &&
                    Array.isArray(habit.completedDates)
                );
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
        localStorage.setItem(
            "habitlyHabits",
            JSON.stringify(habits)
        );
    } catch (error) {
        console.error("Could not save habits:", error);
    }
}


// 5. CALCULATE CURRENT STREAK

function calculateCurrentStreak() {

    if (habits.length === 0) return 0;

    let streak = 0;

    const today = getToday();

    let checkDate = habits.some(habit =>
        habit.completedDates.includes(today)
    ) ? today : getDateOffset(-1);

    while (
        habits.some(habit =>
            habit.completedDates.includes(checkDate)
        )
    ) {
        streak++;

        const dateParts = checkDate.split("-").map(Number);

        const previousDate = new Date(
            dateParts[0],
            dateParts[1] - 1,
            dateParts[2]
        );

        previousDate.setDate(previousDate.getDate() - 1);

        checkDate = formatDate(previousDate);
    }

    return streak;
}


// 6. CALCULATE WEEKLY CONSISTENCY

function calculateWeeklyConsistency() {

    if (habits.length === 0) return 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const monday = new Date(today);

    const dayOfWeek = monday.getDay();

    const daysSinceMonday = dayOfWeek === 0
        ? 6
        : dayOfWeek - 1;

    monday.setDate(monday.getDate() - daysSinceMonday);

    const daysElapsed = daysSinceMonday + 1;

    let completedOpportunities = 0;

    for (let i = 0; i < daysElapsed; i++) {

        const date = new Date(monday);

        date.setDate(monday.getDate() + i);

        const dateString = formatDate(date);

        habits.forEach(habit => {

            const completedDates = new Set(habit.completedDates);

            if (completedDates.has(dateString)) {
                completedOpportunities++;
            }

        });
    }

    const totalOpportunities = habits.length * daysElapsed;

    return Math.round(
        (completedOpportunities / totalOpportunities) * 100
    );
}


// 7. UPDATE SUMMARY, STREAK AND PROGRESS

function updateSummary() {

    const today = getToday();

    const completedCount = habits.filter(habit =>
        habit.completedDates.includes(today)
    ).length;

    const totalCount = habits.length;

    const percentage = totalCount === 0
        ? 0
        : Math.round((completedCount / totalCount) * 100);

    const currentStreak = calculateCurrentStreak();

    const weeklyConsistency = calculateWeeklyConsistency();

    const completedElement =
        document.getElementById("completed-count");

    const totalElement =
        document.getElementById("total-count");

    const percentageElement =
        document.getElementById("progress-percentage");

    const progressRing =
        document.getElementById("progress-ring");

    const streakElement =
        document.getElementById("current-streak");

    const consistencyElement =
        document.getElementById("weekly-consistency");

    if (completedElement) {
        completedElement.textContent = completedCount;
    }

    if (totalElement) {
        totalElement.textContent = totalCount;
    }

    if (percentageElement) {
        percentageElement.textContent = percentage + "%";
    }

    if (progressRing) {
        const degrees = percentage * 3.6;

        progressRing.style.background = `
            conic-gradient(
                #70283f 0deg ${degrees}deg,
                #eee5e2 ${degrees}deg 360deg
            )
        `;
    }

    if (streakElement) {
        streakElement.textContent = currentStreak;
    }

    if (consistencyElement) {
        consistencyElement.textContent = weeklyConsistency;
    }
}


// 8. ESCAPE USER-ENTERED TEXT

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


// 9. CREATE HABIT CARDS

function createHabitCard(habit, index) {

    const completed = habit.completedDates.includes(getToday());

    return `
        <article class="habit-card">

            <div class="card-top">

                <span class="habit-icon">
                    ${escapeHTML(habit.emoji)}
                </span>

                <span class="category">
                    DAILY HABIT
                </span>

                <span class="card-number">
                    ${String(index + 1).padStart(2, "0")}
                </span>

            </div>

            <h3>${escapeHTML(habit.name)}</h3>

            <p class="habit-copy">
                Small steps make meaningful progress.
            </p>

            <div class="card-bottom">

                <span class="frequency">
                    EVERY DAY
                </span>

                <div>

                    <input
                        class="habit-check"
                        type="checkbox"
                        id="habit-${habit.id}"
                        data-habit-id="${habit.id}"
                        ${completed ? "checked" : ""}
                    >

                    <label
                        class="check-label"
                        for="habit-${habit.id}"
                    >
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


// 10. RENDER ALL HABITS

function renderHabits() {

    const habitGrid = document.getElementById("habit-grid");

    if (!habitGrid) return;

    if (habits.length === 0) {

        habitGrid.innerHTML = `
            <div class="empty-state">
                <h3>No habits yet!</h3>
                <p>Add your first habit and start your journey.</p>
            </div>
        `;

        return;
    }

    habitGrid.innerHTML = habits
        .map((habit, index) => createHabitCard(habit, index))
        .join("");
}


// 11. GET HABIT GRID

const habitGrid = document.getElementById("habit-grid");


// 12. COMPLETE OR UNDO HABIT

if (habitGrid) {

    habitGrid.addEventListener("change", function(event) {

        if (!event.target.matches(".habit-check")) {
            return;
        }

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
        renderHabits();
        updateSummary();
        renderWeeklyActivity();
        renderAchievements();
        renderMonthlyHeatmap();

    });

}


// 13. ADD NEW HABIT

const addHabitForm =
    document.getElementById("add-habit-form");

const habitNameInput =
    document.getElementById("habit-name");

const habitEmojiInput =
    document.getElementById("habit-emoji");

const habitError =
    document.getElementById("habit-error");


if (addHabitForm) {

    addHabitForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const habitName = habitNameInput.value.trim();

        const habitEmoji = habitEmojiInput
            ? habitEmojiInput.value
            : "⭐";

        if (habitName === "") {

            if (habitError) {
                habitError.textContent =
                    "Please enter a habit name.";
            }

            habitNameInput.focus();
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

            habitNameInput.focus();
            return;
        }

        const newHabit = {
            id: Date.now(),
            name: habitName,
            emoji: habitEmoji,
            completedDates: []
        };

        habits.push(newHabit);

        saveHabits();
        renderHabits();
        updateSummary();
        renderWeeklyActivity();
        renderAchievements();
        renderMonthlyHeatmap();

        habitNameInput.value = "";

        if (habitError) {
            habitError.textContent = "";
        }

        habitNameInput.focus();

    });

}


// 14. DELETE HABIT

if (habitGrid) {

    habitGrid.addEventListener("click", function(event) {

        const deleteButton =
            event.target.closest(".delete-habit-btn");

        if (!deleteButton) return;

        const habitId = Number(deleteButton.dataset.deleteId);

        const confirmed = confirm(
            "Are you sure you want to delete this habit?"
        );

        if (!confirmed) return;

        habits = habits.filter(habit =>
            habit.id !== habitId
        );

        saveHabits();
        renderHabits();
        updateSummary();
        renderWeeklyActivity();
        renderAchievements();
        renderMonthlyHeatmap();

    });

}


// 15. DAILY MOTIVATIONAL QUOTE API

async function loadDailyQuote() {

    const quoteText =
        document.getElementById("daily-quote-text");

    const quoteAuthor =
        document.getElementById("daily-quote-author");

    if (!quoteText || !quoteAuthor) return;

    quoteText.textContent = "Loading today's inspiration...";
    quoteAuthor.textContent = "";

    try {

        const response = await fetch(
            "https://dummyjson.com/quotes/random"
        );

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


// 16. DYNAMIC WEEKLY ACTIVITY

function renderWeeklyActivity() {

    const weekTrack =
        document.getElementById("week-track");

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


// 17. ACHIEVEMENT BADGES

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

    const achievementGrid =
        document.getElementById("achievement-grid");

    if (!achievementGrid) return;

    const completedDays = new Set(
        habits.flatMap(habit => habit.completedDates)
    ).size;

    achievementGrid.innerHTML = achievementList.map(badge => {

        const unlocked = completedDays >= badge.target;

        return `
            <div class="achievement-card ${unlocked ? "unlocked" : "locked"}">

                <div class="achievement-icon">
                    ${badge.emoji}
                </div>

                <h3>${badge.name}</h3>

                <p>${badge.description}</p>

                <span class="achievement-status">
                    ${unlocked ? "✓ UNLOCKED" : "🔒 LOCKED"}
                </span>

            </div>
        `;

    }).join("");

}


// 18. MONTHLY ACTIVITY HEATMAP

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

    // Empty spaces before the first day of the month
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
                Math.ceil(
                    (count / Math.max(habits.length, 1)) * 4
                )
            );

        if (count > 0) {
            activeDays++;
            completedTotal += count;
        }

        const todayClass =
            dateString === getToday() ? " today" : "";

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


// 19. INITIAL DISPLAY

renderHabits();

updateSummary();

renderWeeklyActivity();

renderAchievements();

renderMonthlyHeatmap();

loadDailyQuote();

// =====================================
// HABITLY - FOCUS TIMER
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

    modeLabel.textContent =
        focusTimerMode === "focus" ? "FOCUS SESSION" : "BREAK TIME";

    if (focusTimerFinished) {
        status.textContent = "Session complete!";
    } else if (focusTimerRunning) {
        status.textContent = "Keep going. You've got this!";
    } else {
        status.textContent = "Ready when you are.";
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
    const progress =
        ((duration - focusTimerRemaining) / duration) * 360;

    if (circle) {
        circle.style.background =
            `conic-gradient(#70283f ${progress}deg, #eee5e2 ${progress}deg 360deg)`;
    }
}

function stopFocusTimer() {
    clearInterval(focusTimerInterval);
    focusTimerInterval = null;
    focusTimerRunning = false;
}

function selectFocusTimerMode(mode) {
    stopFocusTimer();

    focusTimerMode = mode;
    focusTimerRemaining = focusTimerDurations[mode];
    focusTimerFinished = false;

    document.getElementById("focus-mode")
        ?.classList.toggle("active", mode === "focus");

    document.getElementById("break-mode")
        ?.classList.toggle("active", mode === "break");

    document.getElementById("timer-message").textContent =
        mode === "focus"
            ? "Time to concentrate on one small task."
            : "Take a short break and recharge.";

    updateFocusTimer();
}

function startPauseFocusTimer() {
    if (focusTimerRunning) {
        stopFocusTimer();

        document.getElementById("timer-message").textContent =
            "Timer paused. Resume whenever you're ready.";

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

            document.getElementById("timer-message").textContent =
                focusTimerMode === "focus"
                    ? "Focus session complete! Great work. Take a short break."
                    : "Break complete! You're ready for another focus session.";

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

    document.getElementById("timer-message").textContent =
        "Timer reset. Start whenever you're ready.";

    updateFocusTimer();
}

// Timer button events
document.getElementById("timer-start")
    ?.addEventListener("click", startPauseFocusTimer);

document.getElementById("timer-reset")
    ?.addEventListener("click", resetFocusTimer);

document.getElementById("focus-mode")
    ?.addEventListener("click", () => selectFocusTimerMode("focus"));

document.getElementById("break-mode")
    ?.addEventListener("click", () => selectFocusTimerMode("break"));

// Show the initial timer
updateFocusTimer();
