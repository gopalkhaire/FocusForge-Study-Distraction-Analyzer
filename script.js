/* ---------------- BASIC SETUP ---------------- */
let time = 25 * 60;
let interval = null;

const today = new Date().toISOString().split("T")[0];
const currentMonth = today.slice(0, 7); // YYYY-MM

let data = JSON.parse(localStorage.getItem("focusData")) || {};

/* Initialize today */
if (!data[today]) {
  data[today] = { focus: 0, distractions: 0 };
}

/* ---------------- UI ELEMENTS ---------------- */
const timerEl = document.getElementById("timer");
const focusEl = document.getElementById("focusTime");
const distEl = document.getElementById("distractions");
const scoreEl = document.getElementById("focusScore");

/* ---------------- TIMER ---------------- */
function startTimer() {
  if (interval) return;

  interval = setInterval(() => {
    if (time <= 0) {
      clearInterval(interval);
      interval = null;
      time = 25 * 60;

      data[today].focus += 25;
      saveData();
      updateUI();
      return;
    }
    time--;
    updateTimer();
  }, 1000);
}

function resetTimer() {
  clearInterval(interval);
  interval = null;
  time = 25 * 60;
  updateTimer();
}

function updateTimer() {
  let m = Math.floor(time / 60);
  let s = time % 60;
  timerEl.innerText = `${m}:${s < 10 ? "0" : ""}${s}`;
}

/* ---------------- DISTRACTION ---------------- */
function addDistraction() {
  data[today].distractions++;
  saveData();
  updateUI();
}

/* ---------------- CALCULATIONS ---------------- */
function calculateFocusScore(focus, distractions) {
  let penalty = distractions * 5; // 5 min penalty
  let total = focus + penalty;
  return total === 0 ? 0 : Math.round((focus / total) * 100);
}

/* ---------------- MONTHLY SUMMARY ---------------- */
function getMonthlyStats() {
  let totalFocus = 0;
  let totalDist = 0;

  for (let day in data) {
    if (day.startsWith(currentMonth)) {
      totalFocus += data[day].focus;
      totalDist += data[day].distractions;
    }
  }
  return { totalFocus, totalDist };
}

/* ---------------- CHART ---------------- */
const ctx = document.getElementById("focusChart");
const focusChart = new Chart(ctx, {
  type: "doughnut",
  data: {
    labels: ["Focused Study", "Lost Focus"],
    datasets: [{
      data: [100, 0],
      backgroundColor: ["#22c55e", "#ef4444"]
    }]
  },
  options: {
    plugins: {
      legend: { position: "bottom" }
    }
  }
});

function updateChart(score) {
  focusChart.data.datasets[0].data = [score, 100 - score];
  focusChart.update();
  document.getElementById("chartLabel").innerText =
    `🟢 ${score}% Focused | 🔴 ${100 - score}% Distracted`;
}

/* ---------------- UI UPDATE ---------------- */
function updateUI() {
  let focus = data[today].focus;
  let dist = data[today].distractions;
  let score = calculateFocusScore(focus, dist);

  focusEl.innerText = focus;
  distEl.innerText = dist;
  scoreEl.innerText = score;

  updateChart(score);

  let monthly = getMonthlyStats();
  document.getElementById("monthlyFocus").innerText = monthly.totalFocus;
  document.getElementById("monthlyDistractions").innerText = monthly.totalDist;
}

/* ---------------- STORAGE ---------------- */
function saveData() {
  localStorage.setItem("focusData", JSON.stringify(data));
}

/* ---------------- INIT ---------------- */
updateTimer();
updateUI();
