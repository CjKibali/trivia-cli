
const readline = require("readline/promises");
const { stdin: input, stdout: output } = require("process");

const rl = readline.createInterface({ input, output });

// 1. QUESTIONS DATABASE
const questions = [
    {
        question: "What is the capital of Kenya?",
        options: ["Nairobi", "Mombasa", "Kisumu", "Nakuru"],
        answer: "Nairobi"
    },
    {
        question: "Which language runs in a web browser?",
        options: ["Python", "JavaScript", "C++", "Java"],
        answer: "JavaScript"
    },
    {
        question: "Which of these numbers is prime?",
        options: ["10", "2", "12", "25"],
        answer: "2"
    },
    {
        question: "Which CLI command is used to make a directory?",
        options: ["touch", "cd", "ls", "mkdir"],
        answer: "mkdir"
    },
    {
        question: "Which HTML tag is used when adding internal styling?",
        options: ["<p></p>", "<h1></h1>", "<style></style>", "<a></a>"],
        answer: "<style></style>"
    }
];

// 2. GAME SETTINGS
const TIME_LIMIT = 15;
let score = 0;
let results = [];

// 3. DISPLAY A QUESTION
function displayQuestion(item, index) {
    console.log(`\nQuestion ${index + 1}: ${item.question}`);

    item.options.forEach(function(option, optionIndex) {
        console.log(`${optionIndex + 1}. ${option}`);
    });
}

// 4. GET USER ANSWER WITH A TIMER
async function getAnswer() {
    const controller = new AbortController();

    console.log(`\nYou have ${TIME_LIMIT} seconds to answer.`);

    const timeout = setTimeout(function() {
        controller.abort();
    }, TIME_LIMIT * 1000);

    try {
        const answer = await rl.question(
            "Your answer (1-4): ",
            { signal: controller.signal }
        );

        return answer;

    } catch (error) {
        if (error.name === "AbortError") {
            return null;
        }

        throw error;

    } finally {
        clearTimeout(timeout);
    }
}

// 5. CHECK USER ANSWER
function checkAnswer(userAnswer, item) {
    const selectedOption = item.options[Number(userAnswer) - 1];

    if (selectedOption === item.answer) {
        console.log("\nCorrect! Well done!");

        score++;

        results.push({
            question: item.question,
            userAnswer: selectedOption,
            correctAnswer: item.answer,
            correct: true
        });

    } else {
        console.log(`\nIncorrect! The correct answer is ${item.answer}.`);

        results.push({
            question: item.question,
            userAnswer: selectedOption || "Invalid answer",
            correctAnswer: item.answer,
            correct: false
        });
    }
}

// 6. DISPLAY FINAL RESULTS
function endGame(playerName, totalTime) {
    const incorrectAnswers = results.filter(function(result) {
        return !result.correct;
    });

    const percentage = (score / questions.length) * 100;

    console.log("GAME OVER!");

    console.log(`Player: ${playerName}`);
    console.log(`Total questions: ${questions.length}`);
    console.log(`Correct answers: ${score}`);
    console.log(`Incorrect answers: ${incorrectAnswers.length}`);
    console.log(`Final score: ${percentage}%`);
    console.log(`Total time taken: ${totalTime} seconds`);

    if (percentage >= 80) {
        console.log("\nExcellent performance!");
    } else if (percentage >= 50) {
        console.log("\nGood effort! Keep practising.");
    } else {
        console.log("\nKeep learning. You can do better!");
    }

    console.log("\nThank you for playing!");
}

// 7. START THE GAME
async function startGame() {
    console.log("WELCOME TO TRIVIA!");

    const playerName = (await rl.question("Enter your name: ")).trim();

    if (!playerName) {
        console.log("Please enter a valid name.");
        return;
    }

    console.log(`\nWelcome, ${playerName}!`);
    console.log(`You will answer ${questions.length} questions.`);
    console.log(`You have ${TIME_LIMIT} seconds per question.`);

    const start = await rl.question("\nEnter START to begin: ");

    if (start.trim().toLowerCase() !== "start") {
        console.log("Game cancelled. Goodbye!");
        return;
    }

    const startTime = Date.now();

    // 8. LOOP THROUGH QUESTIONS
    for (const [index, item] of questions.entries()) {

        displayQuestion(item, index);

        const userAnswer = await getAnswer();

        if (userAnswer === null) {
            console.log("\nTime's up! You did not answer in time.");

            results.push({
                question: item.question,
                userAnswer: "Timed out",
                correctAnswer: item.answer,
                correct: false
            });

            continue;
        }

        const answer = userAnswer.trim();

        if (!["1", "2", "3", "4"].includes(answer)) {
            console.log("\nInvalid selection! This question will count as incorrect.");

            results.push({
                question: item.question,
                userAnswer: "Invalid answer",
                correctAnswer: item.answer,
                correct: false
            });

            continue;
        }

        checkAnswer(answer, item);
    }

    const endTime = Date.now();

    const totalTime = Math.round((endTime - startTime) / 1000);

    // 9. SHOW FINAL RESULTS
    endGame(playerName, totalTime);
}

// 10. RUN THE APPLICATION
startGame()
    .catch(function(error) {
        console.error("An error occurred:", error);
    })
    .finally(function() {
        rl.close();
    });
