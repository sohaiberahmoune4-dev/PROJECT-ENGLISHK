
// ==========================================
// ENGLISH & SCIENCE CHALLENGE
// COMPLETE OFFLINE QUIZ SYSTEM
// ==========================================


// 1. HTML ELEMENTS

const form = document.getElementById("participantForm");
const welcome = document.getElementById("welcome");
const quiz = document.getElementById("quiz");
const results = document.getElementById("results");

const submitBtn = document.getElementById("submitBtn");
const restartBtn = document.getElementById("restartBtn");


// 2. SETTINGS

const ADMIN_PASSWORD = "1234";
const STORAGE_KEY = "englishScienceResults";


// 3. CORRECT ANSWERS

const correctAnswers = {
    q1: "C",
    q2: "C",
    q3: "C",
    q4: "C",
    q5: "C"
};


// 4. TIMER SETTINGS

let timeLeft = 300;
let timerInterval = null;
let quizSubmitted = false;


// 5. GET SAVED RESULTS

function getResults() {
    return JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
    );
}


// 6. SAVE RESULTS

function saveResult(student) {

    const savedResults = getResults();

    savedResults.push(student);

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(savedResults)
    );
}


// 7. UPDATE TIMER DISPLAY

function updateTimerDisplay() {

    const timer = document.getElementById("time");

    if (!timer) return;

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    timer.textContent =
        String(minutes).padStart(2, "0") +
        ":" +
        String(seconds).padStart(2, "0");
}


// 8. START TIMER

function startTimer() {

    clearInterval(timerInterval);

    timeLeft = 300;
    quizSubmitted = false;

    updateTimerDisplay();

    timerInterval = setInterval(function() {

        timeLeft--;

        updateTimerDisplay();

        if (timeLeft <= 0) {

            clearInterval(timerInterval);

            alert("Time is over! Your answers will be submitted.");

            submitQuiz(true);
        }

    }, 1000);
}


// 9. START CHALLENGE

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document
        .getElementById("studentName")
        .value.trim();

    const studentClass = document
        .getElementById("studentClass")
        .value.trim();

    if (!name || !studentClass) {

        alert("Please enter your name and class!");

        return;
    }

    welcome.hidden = true;
    quiz.hidden = false;
    results.hidden = true;

    startTimer();

});


// 10. SUBMIT BUTTON

submitBtn.addEventListener("click", function() {

    submitQuiz(false);

});


// 11. CHECK ANSWERS AND SAVE SCORE

function submitQuiz(timeIsUp = false) {

    if (quizSubmitted) return;

    let score = 0;
    let answeredQuestions = 0;

    for (let i = 1; i <= 5; i++) {

        const selected = document.querySelector(
            'input[name="q' + i + '"]:checked'
        );

        if (selected) {

            answeredQuestions++;

            if (
                selected.value === correctAnswers["q" + i]
            ) {

                score += 4;

            }
        }
    }

    // Require all answers unless time has expired

    if (!timeIsUp && answeredQuestions < 5) {

        alert("Please answer all five questions!");

        return;
    }

    quizSubmitted = true;

    clearInterval(timerInterval);

    const name = document
        .getElementById("studentName")
        .value.trim();

    const studentClass = document
        .getElementById("studentClass")
        .value.trim();

    // Save participant

    const student = {

        name: name,

        studentClass: studentClass,

        score: score,

        date: new Date().toLocaleString()

    };

    saveResult(student);

    // Hide quiz

    quiz.hidden = true;

    results.hidden = false;

    // Show thank you message only

    document.getElementById("resultName").textContent =
        "Thank you, " + name + "!";

    document.getElementById("score").textContent =
        "Your answers have been submitted successfully.";

    document.getElementById("resultMessage").textContent =
        "Thank you for participating in our challenge!";

}


// 12. RESTART FOR NEXT PARTICIPANT

restartBtn.addEventListener("click", function() {

    clearInterval(timerInterval);

    quizSubmitted = false;

    timeLeft = 300;

    form.reset();

    document.querySelectorAll(
        'input[type="radio"]'
    ).forEach(function(input) {

        input.checked = false;

    });

    updateTimerDisplay();

    results.hidden = true;

    quiz.hidden = true;

    welcome.hidden = false;

});


// ==========================================
// 13. ORGANIZER DASHBOARD
// ==========================================


// Create organizer button

const adminButton = document.createElement("button");

adminButton.textContent = "Organizer Dashboard";

adminButton.style.maxWidth = "250px";

adminButton.style.margin = "25px auto";

adminButton.style.backgroundColor = "#725137";

document.body.appendChild(adminButton);


// Create dashboard

const dashboard = document.createElement("section");

dashboard.hidden = true;

dashboard.innerHTML = `

    <h2>Organizer Dashboard</h2>

    <h3 id="participantCount">Participants: 0</h3>

    <div style="overflow-x:auto;">

        <table style="width:100%; border-collapse:collapse;">

            <thead>

                <tr>
                    <th>Name</th>
                    <th>Class</th>
                    <th>Score</th>
                    <th>Date</th>
                </tr>

            </thead>

            <tbody id="participantsTable"></tbody>

        </table>

    </div>

    <button id="exportButton">
        Export Results (CSV)
    </button>

    <button id="closeDashboard">
        Close Dashboard
    </button>

`;

document.body.appendChild(dashboard);


// 14. OPEN DASHBOARD

adminButton.addEventListener("click", function() {

    const password = prompt(
        "Enter organizer password:"
    );

    if (password !== ADMIN_PASSWORD) {

        alert("Incorrect password!");

        return;
    }

    welcome.hidden = true;
    quiz.hidden = true;
    results.hidden = true;

    dashboard.hidden = false;

    displayResults();

});


// 15. DISPLAY RESULTS

function displayResults() {

    const savedResults = getResults();

    const table = document.getElementById(
        "participantsTable"
    );

    table.innerHTML = "";

    document.getElementById(
        "participantCount"
    ).textContent =
        "Participants: " + savedResults.length;

    // Sort by score

    savedResults.sort(function(a, b) {

        return b.score - a.score;

    });

    savedResults.forEach(function(student, index) {

        const row = document.createElement("tr");

        const values = [

            student.name,

            student.studentClass,

            student.score + " / 20",

            student.date

        ];

        values.forEach(function(value) {

            const cell = document.createElement("td");

            cell.textContent = value;

            cell.style.padding = "10px";

            cell.style.borderBottom =
                "1px solid #D9C2A8";

            row.appendChild(cell);

        });

        table.appendChild(row);

    });

}


// 16. EXPORT RESULTS TO CSV

document.getElementById("exportButton")
.addEventListener("click", function() {

    const savedResults = getResults();

    if (savedResults.length === 0) {

        alert("No participants yet!");

        return;
    }

    const header = [
        "Name",
        "Class",
        "Score",
        "Date"
    ];

    const rows = savedResults.map(function(student) {

        return [

            student.name,

            student.studentClass,

            student.score + "/20",

            student.date

        ];

    });

    function escapeCSV(value) {

        return '"' +
            String(value).replace(/"/g, '""') +
            '"';

    }

    const csv = [header, ...rows]

        .map(function(row) {

            return row.map(escapeCSV).join(",");

        })

        .join("\n");

    const blob = new Blob(

        ["\uFEFF" + csv],

        { type: "text/csv;charset=utf-8;" }

    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "Challenge_Results.csv";

    link.click();

    URL.revokeObjectURL(url);

});


// 17. CLOSE DASHBOARD

document.getElementById("closeDashboard")
.addEventListener("click", function() {

    dashboard.hidden = true;

    welcome.hidden = false;

});


// ==========================================
// END OF PROJECT JAVASCRIPT
// ==========================================