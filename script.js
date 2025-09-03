const timerElement = document.getElementById("timer");
const centerConteiner = document.getElementById("center-container");
const body = document.querySelector("body");
const pomodoro = document.getElementById("pomodoro");
const shortBrake = document.getElementById("shortB");
const longBrake = document.getElementById("longB");
const settingsForm = document.getElementById("settings");
const pomodoroTimer = document.getElementById("pomodoroT");
const shortTimer = document.getElementById("shortT");
const longTimer = document.getElementById("longT");
const autoBrake = document.getElementById("brakeA");
const autoPomodoro = document.getElementById("pomodoroA");
const intervalLong = document.getElementById("interval-long");
const startBtn = document.querySelector(".start-btn");
const endBtn = document.querySelector(".end-btn");
const workT = document.getElementById("workT");
const shortBT = document.getElementById("shortBT");
const longBT = document.getElementById("longBT");

let SETTINGS = "";
let PROGRESS = "";

let sec = 0;
let min = 25;
let IntervalID = "";
let lapTime = 1;
let isPomodoro = true;
let isLongBrake = false;
let isrunning = false;

// كائن لحفظ التقدم
class Progress {
  constructor(workTimes, BrakeTimesS, BrakeTimesL) {
    this.workTimes = workTimes;
    this.BrakeTimesS = BrakeTimesS;
    this.BrakeTimesL = BrakeTimesL;
  }
}

class ProgressManagement {
  constructor() {
    this.defultProgress = new Progress("0", "0", "0"); // تصفير التقدم
    PROGRESS = this.loadProgress();
    this.updateUI();
  }

  loadProgress() {
    return JSON.parse(localStorage.getItem("progress")) || this.defultProgress;
  }

  updateUI() {
    PROGRESS = this.loadProgress();
    workT.innerText = "Work Times: " + PROGRESS.workTimes;
    shortBT.innerText = "Short Brake Times: " + PROGRESS.BrakeTimesS;
    longBT.innerText = "Long Brake Times: " + PROGRESS.BrakeTimesL;
  }

  updateProgress() {
    const newProgress = new Progress(
      PROGRESS.workTimes,
      PROGRESS.BrakeTimesS,
      PROGRESS.BrakeTimesL
    );
    localStorage.setItem("progress", JSON.stringify(newProgress));
  }

  progressCleaner() {
    if (!confirm("Are you sure to reset your progress😯")) return;
    localStorage.setItem("progress", JSON.stringify(this.defultProgress));
    this.updateUI();
  }
}
// كائن لحفظ الأعدادات
class Settings {
  constructor(pomodoroT, shortT, longT, autoBrake, autoPomodoro, intervalLong) {
    this.pomodoroT = pomodoroT;
    this.shortT = shortT;
    this.longT = longT;
    this.autoBrake = autoBrake;
    this.autoPomodoro = autoPomodoro;
    this.intervalLong = intervalLong;
  }
}

class SettingsManagement {
  constructor() {
    this.defultSettings = new Settings(25, 5, 15, true, true, 3);
    SETTINGS = this.loadSettings();
    min = SETTINGS.pomodoroT;
    // تحديث قيم المدخلات في Modal الأعدادات
    pomodoroTimer.value = SETTINGS.pomodoroT;
    shortTimer.value = SETTINGS.shortT;
    longTimer.value = SETTINGS.longT;
    autoBrake.checked = SETTINGS.autoBrake;
    autoPomodoro.checked = SETTINGS.autoPomodoro;
    intervalLong.value = SETTINGS.intervalLong;
    timerElement.innerText = SETTINGS.pomodoroT + ":0";
  }

  saveSettings() {
    const newSettings = new Settings(
      pomodoroTimer.value,
      shortTimer.value,
      longTimer.value,
      autoBrake.checked,
      autoPomodoro.checked,
      intervalLong.value
    );

    localStorage.setItem("settings", JSON.stringify(newSettings));
  }
  loadSettings() {
    return JSON.parse(localStorage.getItem("settings")) || this.defultSettings;
  }
  settingsCleaner() {
    if (!confirm("Are you sure to reset your Settings🛠")) return;
    localStorage.setItem("settings", JSON.stringify(this.defultSettings));
  }
}

// كائن المؤقت المسؤل الكبير
class Timer {
  constructor(ui, progress) {
    this.ui = ui;
    this.progress = progress;
  }
  startTimer() {
    startBtn.innerText = "Pause";
    endBtn.disabled = false;
    centerConteiner.style.backgroundColor = "#e0e0e0";
    isrunning = true;

    IntervalID = setInterval(() => {
      if (min == 0 && sec == 0) {
        // عند انتهاء المؤقت
        this.endTimer();
        return;
      }
      if (sec == 0) { // عند وصول الثواني ل0 يقل الدقائق
        min--;
        sec = 60;
      }
      sec--;
      timerElement.innerText = `${min}:${sec}`; // تحديث الواجهه
    }, 1000);
  }

  endTimer() {
    sec = 0;
    isrunning = true;

    if (isPomodoro) {
      PROGRESS.workTimes++; // يتم اضافة 1 للتقدم في الPomodoro
      if (lapTime == SETTINGS.intervalLong) { // اذا وصل لعدد معين من العمل يأخذ استراحه طويله
        this.ui.openTab(SETTINGS.longT, "#497ebaff", longBrake);
        lapTime = 1;
        this.notification("Long Brake", "Time to take Long Brake💤");
      } else {
        this.ui.openTab(SETTINGS.shortT, "#49bab4ff", shortBrake);
        lapTime++;
        this.notification("Short Brake", "Time to take Short Brake🌊");
      }
    } else {
      isLongBrake ? PROGRESS.BrakeTimesL++ : PROGRESS.BrakeTimesS++;
      this.ui.openTab(SETTINGS.pomodoroT, "#ba4949", pomodoro);
      this.notification("Let's Gooo", "Time to Work🍅");
    }

    // تحديث مربع التقدم
    this.progress.updateProgress();
    this.progress.updateUI();

    // اذا كان مفعل التشغيل التلقائي في ال|Brake | Pomodoro
    if (
      (!SETTINGS.autoBrake && !isPomodoro) ||
      (!SETTINGS.autoPomodoro && isPomodoro)
    ) {
      this.pauseTimer();
      isrunning = false;
    }
  }

  pauseTimer() {
    startBtn.innerText = "Start";
    endBtn.disabled = true;
    clearInterval(IntervalID); // اغلاق المؤقت الحالي
  }

  notification(title, bodyMessage) {
    Notification.requestPermission().then((permisson) => {
      if (permisson === "granted") { // بعد طلب السماح من الأشعارات
        new Notification(title, {
          body: bodyMessage,
        });
      }
    });
  }
}

class UI {
  constructor(timer, settings, progress) {
    this.timer = timer;
    this.settings = settings;
    this.progress = progress;
    this.initClicks();
  }
  openTab(minutes, bg, selectedElement) {
    min = minutes; // فتح اي Tab بعد انتهاء الوقت او الضغط على ازرار التنقل
    body.style.backgroundColor = bg;
    timerElement.innerText = `${min}:${sec}`;
    [longBrake, shortBrake, pomodoro].map((e) => {
      e.className = "selector";
      e.disabled = false;
    });
    selectedElement == pomodoro ? (isPomodoro = true) : (isPomodoro = false);
    selectedElement == longBrake ? (isLongBrake = true) : (isLongBrake = false);
    selectedElement.className = "selector checked";
    selectedElement.disabled = true;
  }
  initClicks() { // تهيئة الضغطات
    body.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      const data = btn.dataset.btn;
      if (data == "save-settings") {
        this.settings.saveSettings();
      } else if (data == "clean-settings") {
        this.settings.settingsCleaner();
      } else if (data == "pomodoro" && !isrunning) {
        this.openTab(SETTINGS.pomodoroT, "#ba4949", pomodoro);
      } else if (data == "shortB" && !isrunning) {
        this.openTab(SETTINGS.shortT, "#49bab4ff", shortBrake);
      } else if (data == "longB" && !isrunning) {
        this.openTab(SETTINGS.longT, "#497ebaff", longBrake);
      } else if (data == "clean-progress") {
        this.progress.progressCleaner();
      } else if (data == "start-btn") {
        if (startBtn.textContent == "Pause") {
          this.timer.pauseTimer();
          centerConteiner.style.backgroundColor = "#1c91ff";
          return;
        }
        this.timer.startTimer();
      } else if (data == "end-btn") {
        if (!confirm("Are You Sure To End Your Task")) return;
        this.timer.endTimer();
      } else if (data == "setting-btn") {
        settingsForm.style.display = "flex"
      } else {
        settingsForm.style.display = "none"
      }
    });
  }
}

// Start Point
document.addEventListener("DOMContentLoaded", () => {
  const settings = new SettingsManagement();
  const progress = new ProgressManagement();
  const ui = new UI(null, settings, progress);
  const timer = new Timer(ui, progress);
  ui.timer = timer;
});
