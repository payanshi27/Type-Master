const SENTENCES = [
    "The quick brown fox jumps over the lazy dog near the quiet river bank.",
    "Practice every single day and your typing speed will grow faster than you expect.",
    "Simple code is easier to read, easier to debug, and easier to improve over time.",
    "Good habits built in small steps can lead to remarkable results in the long run.",
    "Learning to type without looking at the keyboard frees your mind to focus on ideas.",
    "Stay calm when you make a mistake, press backspace, and keep moving forward.",
    "Great projects always begin with a clear plan and a steady willingness to learn.",
    "Morning light poured through the window as the city slowly began to wake up.",
    "Focus on accuracy first, because typing speed naturally follows clean muscle memory.",
    "Every developer was once a beginner who kept writing code and solving small bugs."
];

const textDisplay = document.querySelector("#text-display");
const typingArea = document.querySelector("#typing-area");
const inputField = document.querySelector("#input-field");
const timerEl = document.querySelector("#timer");
const wpmEl = document.querySelector("#wpm");
const accuracyEl = document.querySelector("#accuracy");
const bestWpmEl = document.querySelector("#best-wpm");
const resetBtn = document.querySelector("#reset-btn");
const modeButtons = document.querySelectorAll(".mode-btn");
const resultsSection = document.querySelector("#results");
const resultsTitle = document.querySelector("#results-title");
const finalWpmEl = document.querySelector("#final-wpm");
const finalAccuracyEl = document.querySelector("#final-accuracy");
const finalCorrectEl = document.querySelector("#final-correct");
const finalIncorrectEl = document.querySelector("#final-incorrect");

let allLetters = [];
let currentText = "";
let lastIndex = -1;

let selectedTime = 30;
let timeLeft = selectedTime;
let timerInterval = null;
let startTime = null;
let isRunning = false;
let isFinished = false;

function getBestKey(seconds) {
    return `typeMasterBest_${seconds}`;
}

function loadBestWpm() {
    try {
        const saved = Number(localStorage.getItem(getBestKey(selectedTime)));
        bestWpmEl.textContent = Number.isFinite(saved) && saved > 0 ? saved : 0;
    } catch {
        bestWpmEl.textContent = 0;
    }
}

function saveBestWpm(wpm) {
    try {
        const currentBest = Number(localStorage.getItem(getBestKey(selectedTime))) || 0;
        if (wpm > currentBest) {
            localStorage.setItem(getBestKey(selectedTime), String(wpm));
            bestWpmEl.textContent = wpm;
        }
    } catch {
        // Ignore storage errors if localStorage is unavailable.
    }
}

function pickRandomSentence() {
    let index = Math.floor(Math.random() * SENTENCES.length);
    if (SENTENCES.length > 1 && index === lastIndex) {
        index = (index + 1) % SENTENCES.length;
    }
    lastIndex = index;
    return SENTENCES[index];
}

function renderText() {
    currentText = pickRandomSentence();
    textDisplay.innerHTML = "";

    for (let i = 0; i < currentText.length; i++) {
        const span = document.createElement("span");
        span.classList.add("letter");
        span.textContent = currentText[i];
        if (i === 0) {
            span.classList.add("current");
        }
        textDisplay.appendChild(span);
    }

    allLetters = textDisplay.querySelectorAll(".letter");
    inputField.maxLength = currentText.length;
}

function calculateStats(input) {
    let correct = 0;
    const limit = Math.min(input.length, allLetters.length);

    for (let i = 0; i < limit; i++) {
        if (input[i] === allLetters[i].textContent) {
            correct++;
        }
    }

    const incorrect = limit - correct;
    const accuracy = limit > 0 ? Math.round((correct / limit) * 100) : 100;

    let elapsedSeconds = 0;
    if (startTime !== null) {
        elapsedSeconds = Math.min((Date.now() - startTime) / 1000, selectedTime);
    }

    const minutes = elapsedSeconds / 60;
    const wpm = minutes > 0.01 ? Math.round((correct / 5) / minutes) : 0;

    return { correct, incorrect, accuracy, wpm };
}

function updateLiveStats(input) {
    const stats = calculateStats(input);
    wpmEl.textContent = stats.wpm;
    accuracyEl.textContent = `${stats.accuracy}%`;
}

function updateLetterDetails(input) {
    const limit = Math.min(input.length, allLetters.length);

    for (let i = 0; i < allLetters.length; i++) {
        const letter = allLetters[i];
        letter.classList.remove("correct", "incorrect", "current");

        if (i < limit) {
            if (input[i] === letter.textContent) {
                letter.classList.add("correct");
            } else {
                letter.classList.add("incorrect");
            }
        }
    }

    if (input.length < allLetters.length) {
        allLetters[input.length].classList.add("current");
    }
}

function startTimer() {
    if (isRunning || isFinished) return;

    isRunning = true;
    startTime = Date.now();

    timerInterval = setInterval(function () {
        timeLeft--;
        timerEl.textContent = `${timeLeft}s`;
        updateLiveStats(inputField.value);

        if (timeLeft <= 0) {
            finishTest("Time's up!");
        }
    }, 1000);
}

function finishTest(reason) {
    if (isFinished) return;

    isFinished = true;
    isRunning = false;
    clearInterval(timerInterval);
    timerInterval = null;

    const input = inputField.value;
    const stats = calculateStats(input);

    // If time ran out with nothing typed, show 0% instead of 100%.
    const finalAccuracy = input.length > 0 ? stats.accuracy : 0;

    wpmEl.textContent = stats.wpm;
    accuracyEl.textContent = `${finalAccuracy}%`;

    resultsTitle.textContent = reason;
    finalWpmEl.textContent = stats.wpm;
    finalAccuracyEl.textContent = `${finalAccuracy}%`;
    finalCorrectEl.textContent = stats.correct;
    finalIncorrectEl.textContent = stats.incorrect;
    resultsSection.classList.remove("hidden");

    saveBestWpm(stats.wpm);
    typingArea.classList.add("finished");
    inputField.disabled = true;
}

function resetTest() {
    clearInterval(timerInterval);
    timerInterval = null;
    startTime = null;
    isRunning = false;
    isFinished = false;

    timeLeft = selectedTime;
    timerEl.textContent = `${timeLeft}s`;
    wpmEl.textContent = "0";
    accuracyEl.textContent = "100%";

    resultsSection.classList.add("hidden");
    typingArea.classList.remove("finished");
    inputField.disabled = false;
    inputField.value = "";

    renderText();
    loadBestWpm();
    inputField.focus();
}

inputField.addEventListener("input", function () {
    if (isFinished) return;

    const inputValue = inputField.value.slice(0, allLetters.length);
    if (inputField.value.length > allLetters.length) {
        inputField.value = inputValue;
    }

    if (inputValue.length > 0 && !isRunning) {
        startTimer();
    }

    updateLetterDetails(inputValue);
    updateLiveStats(inputValue);

    if (inputValue.length === allLetters.length && allLetters.length > 0) {
        finishTest("Completed!");
    }
});

inputField.addEventListener("focus", function () {
    typingArea.classList.add("focused");
    typingArea.classList.remove("blurred");
});

inputField.addEventListener("blur", function () {
    typingArea.classList.remove("focused");
    typingArea.classList.add("blurred");
});

typingArea.addEventListener("click", function () {
    if (!isFinished) {
        inputField.focus();
    }
});

resetBtn.addEventListener("click", resetTest);

modeButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        modeButtons.forEach(function (btn) {
            btn.classList.remove("active");
        });
        button.classList.add("active");
        selectedTime = Number(button.dataset.time);
        resetTest();
    });
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        resetTest();
    }
});

document.addEventListener("DOMContentLoaded", function () {
    resetTest();
});
