const elements = {
  quizScreen: document.querySelector("#quiz-screen"),
  resultScreen: document.querySelector("#result-screen"),
  errorScreen: document.querySelector("#error-screen"),
  errorMessage: document.querySelector("#error-message"),

  questionCount: document.querySelector("#question-count"),
  progressPercent: document.querySelector("#progress-percent"),
  progressBar: document.querySelector("#progress-bar"),

  questionCategory: document.querySelector("#question-category"),
  questionText: document.querySelector("#question-text"),
  options: document.querySelector("#options"),

  score: document.querySelector("#score"),
  feedback: document.querySelector("#feedback"),
  feedbackTitle: document.querySelector("#feedback-title"),
  feedbackExplanation: document.querySelector("#feedback-explanation"),

  nextButton: document.querySelector("#next-btn"),
  hint: document.querySelector("#hint"),

  finalScore: document.querySelector("#final-score"),
  totalScore: document.querySelector("#total-score"),
  resultMessage: document.querySelector("#result-message"),
  restartButton: document.querySelector("#restart-btn"),

  uploadInput: document.querySelector("#json-upload"),
  uploadButton: document.querySelector("#upload-btn"),
  errorUploadButton: document.querySelector("#error-upload-btn"),
  fileStatus: document.querySelector("#file-status"),
};

let questions = [];
let currentQuestionIndex = 0;
let score = 0;
let hasAnswered = false;

// Load default questions from questions.json
async function loadQuestions() {
  try {
    const response = await fetch("./questions.json");

    if (!response.ok) {
      throw new Error("Could not find questions.json.");
    }

    const data = await response.json();

    questions = validateQuestions(data);

    elements.fileStatus.textContent = `Using default questions.json (${questions.length} questions)`;

    startQuiz();
  } catch (error) {
    showError(error.message);
  }
}

// Validate the structure of question data
function validateQuestions(data) {
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error("JSON must contain a non-empty array of questions.");
  }

  data.forEach((question, index) => {
    if (
      !question ||
      typeof question.question !== "string" ||
      !question.question.trim()
    ) {
      throw new Error(`Question ${index + 1} has an invalid question.`);
    }

    if (
      !Array.isArray(question.options) ||
      question.options.length !== 4 ||
      !question.options.every(
        (option) => typeof option === "string" && option.trim(),
      )
    ) {
      throw new Error(
        `Question ${index + 1} must have exactly 4 valid options.`,
      );
    }

    if (
      !Number.isInteger(question.answer) ||
      question.answer < 0 ||
      question.answer > 3
    ) {
      throw new Error(
        `Question ${index + 1} has an invalid answer index. Use 0, 1, 2, or 3.`,
      );
    }

    if (
      question.category !== undefined &&
      typeof question.category !== "string"
    ) {
      throw new Error(`Question ${index + 1} has an invalid category.`);
    }

    if (
      question.explanation !== undefined &&
      typeof question.explanation !== "string"
    ) {
      throw new Error(`Question ${index + 1} has an invalid explanation.`);
    }
  });

  return data;
}

// Start or restart the quiz
function startQuiz() {
  currentQuestionIndex = 0;
  score = 0;
  hasAnswered = false;

  elements.quizScreen.classList.remove("hidden");
  elements.resultScreen.classList.add("hidden");
  elements.errorScreen.classList.add("hidden");

  renderQuestion();
}

// Render the current question
function renderQuestion() {
  const question = questions[currentQuestionIndex];

  if (!question) {
    showResults();
    return;
  }

  hasAnswered = false;

  const totalQuestions = questions.length;
  const questionNumber = currentQuestionIndex + 1;
  const progress = Math.round((currentQuestionIndex / totalQuestions) * 100);

  elements.questionCount.textContent = `Question ${questionNumber} of ${totalQuestions}`;

  elements.progressPercent.textContent = `${progress}%`;
  elements.progressBar.style.width = `${progress}%`;

  elements.questionCategory.textContent = question.category || "GENERAL";

  elements.questionText.textContent = question.question;

  elements.options.innerHTML = "";

  elements.feedback.classList.add("hidden");
  elements.nextButton.disabled = true;

  elements.nextButton.textContent =
    currentQuestionIndex === totalQuestions - 1
      ? "See results →"
      : "Next question →";

  elements.hint.textContent = "Select an answer to continue.";

  question.options.forEach((option, index) => {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "option";

    const letter = document.createElement("span");
    letter.className = "option-letter";
    letter.textContent = String.fromCharCode(65 + index);

    const text = document.createElement("span");
    text.textContent = option;

    button.append(letter, text);

    button.addEventListener("click", () => {
      selectAnswer(index);
    });

    elements.options.appendChild(button);
  });
}

// Handle answer selection
function selectAnswer(selectedIndex) {
  if (hasAnswered) return;

  hasAnswered = true;

  const question = questions[currentQuestionIndex];
  const correctIndex = question.answer;
  const isCorrect = selectedIndex === correctIndex;

  const optionButtons = elements.options.querySelectorAll(".option");

  optionButtons.forEach((button, index) => {
    button.disabled = true;

    if (index === correctIndex) {
      button.classList.add("correct");
    }

    if (index === selectedIndex && !isCorrect) {
      button.classList.add("incorrect");
    }
  });

  if (isCorrect) {
    score++;

    elements.feedbackTitle.textContent = "Correct answer!";
    elements.feedbackTitle.style.color = "var(--success)";
  } else {
    elements.feedbackTitle.textContent = "Not quite!";
    elements.feedbackTitle.style.color = "var(--danger)";
  }

  elements.feedbackExplanation.textContent =
    question.explanation ||
    (isCorrect
      ? "Great job! You selected the correct answer."
      : `The correct answer is: ${question.options[correctIndex]}`);

  elements.feedback.classList.remove("hidden");

  elements.nextButton.disabled = false;
  elements.hint.textContent = "Answer submitted.";
}

// Move to the next question
function goToNextQuestion() {
  if (!hasAnswered) return;

  currentQuestionIndex++;

  if (currentQuestionIndex >= questions.length) {
    showResults();
  } else {
    renderQuestion();
  }
}

// Display final results
function showResults() {
  elements.quizScreen.classList.add("hidden");
  elements.resultScreen.classList.remove("hidden");

  elements.finalScore.textContent = score;
  elements.totalScore.textContent = questions.length;

  const percentage = (score / questions.length) * 100;

  if (percentage === 100) {
    elements.resultMessage.textContent = "Perfect score! Excellent work.";
  } else if (percentage >= 70) {
    elements.resultMessage.textContent = "Great job! You know your stuff.";
  } else if (percentage >= 40) {
    elements.resultMessage.textContent = "Good effort! Keep practicing.";
  } else {
    elements.resultMessage.textContent = "Keep learning. You'll get better!";
  }
}

// Display an error
function showError(message) {
  elements.quizScreen.classList.add("hidden");
  elements.resultScreen.classList.add("hidden");
  elements.errorScreen.classList.remove("hidden");

  elements.errorMessage.textContent = message;
}

// Handle JSON file upload
async function uploadQuestionFile(event) {
  const file = event.target.files?.[0];

  if (!file) return;

  try {
    const text = await file.text();
    const parsedData = JSON.parse(text);

    questions = validateQuestions(parsedData);

    elements.fileStatus.textContent = `Loaded: ${file.name} (${questions.length} questions)`;

    startQuiz();
  } catch (error) {
    showError(`Could not load JSON: ${error.message}`);
  } finally {
    // Allow the same file to be selected again
    event.target.value = "";
  }
}

// Open the file picker
elements.uploadButton.addEventListener("click", () => {
  elements.uploadInput.click();
});

elements.errorUploadButton.addEventListener("click", () => {
  elements.uploadInput.click();
});

// Listen for uploaded files
elements.uploadInput.addEventListener("change", uploadQuestionFile);

// Quiz event listeners
elements.nextButton.addEventListener("click", goToNextQuestion);

elements.restartButton.addEventListener("click", startQuiz);

// Initialize the application
loadQuestions();
