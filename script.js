/* ═══════════════════════════════════════════════════
   KON JEETEGA ₹20 – QUIZ LOGIC & STATE
   ═══════════════════════════════════════════════════ */

// ── SOUND EFFECTS (WEB AUDIO API SYNTHESIZER) ──
const SoundEffects = {
  ctx: null,

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },

  playTone(freq, type, duration, startTime, volume = 0.1) {
    try {
      this.init();
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);

      gainNode.gain.setValueAtTime(volume, startTime);
      gainNode.gain.exponentialRampToValueAtTime(0.00001, startTime + duration);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration);
    } catch (e) {
      console.warn("Audio playTone failed: ", e);
    }
  },

  playIntro() {
    try {
      this.init();
      const now = this.ctx.currentTime;
      // Dramatic game show fanfare arpeggio (A3, C#4, E4, A4, C#5, E5, A5)
      const notes = [220, 277, 329, 440, 554, 659, 880];
      notes.forEach((freq, idx) => {
        this.playTone(freq, 'sawtooth', 0.8, now + idx * 0.12, 0.06);
      });
      // Deep synth bass chord under it
      this.playTone(110, 'triangle', 2.0, now, 0.15);
      this.playTone(165, 'triangle', 2.0, now + 0.2, 0.1);
    } catch (e) {
      console.warn("Audio playIntro failed: ", e);
    }
  },

  playCorrect() {
    try {
      this.init();
      const now = this.ctx.currentTime;
      // Positive major key arpeggio chime (C5 -> E5 -> G5 -> C6)
      this.playTone(523.25, 'sine', 0.15, now, 0.08);
      this.playTone(659.25, 'sine', 0.15, now + 0.08, 0.08);
      this.playTone(783.99, 'sine', 0.15, now + 0.16, 0.08);
      this.playTone(1046.50, 'sine', 0.4, now + 0.24, 0.1);
    } catch (e) {
      console.warn("Audio playCorrect failed: ", e);
    }
  },

  playWrong() {
    try {
      this.init();
      const now = this.ctx.currentTime;
      // Sad buzz / minor second crash
      this.playTone(180, 'sawtooth', 0.5, now, 0.1);
      this.playTone(170, 'sawtooth', 0.6, now + 0.1, 0.1);
      this.playTone(115, 'sawtooth', 0.7, now, 0.12);
    } catch (e) {
      console.warn("Audio playWrong failed: ", e);
    }
  },

  playVictory() {
    try {
      this.init();
      const now = this.ctx.currentTime;
      // Grand victory theme: rapid bright arpeggios
      const arpeggio = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50];
      arpeggio.forEach((freq, idx) => {
        this.playTone(freq, 'triangle', 0.4, now + idx * 0.1, 0.08);
      });
      const endNotes = [523.25, 659.25, 783.99, 1046.50];
      endNotes.forEach(freq => {
        this.playTone(freq, 'sine', 1.5, now + 0.8, 0.06);
      });
    } catch (e) {
      console.warn("Audio playVictory failed: ", e);
    }
  }
};

// ── QUESTION DATA ──
const questions = [
  {
    question: "Which company developed Java?",
    options: [
      "Microsoft",
      "Sun Microsystems",
      "Google",
      "Apple"
    ],
    answer: "Sun Microsystems"
  },
  {
    question: "What does HTML stand for?",
    options: [
      "Hyper Text Markup Language",
      "High Transfer Machine Language",
      "Hyperlink and Text Management Language",
      "Home Tool Markup Language"
    ],
    answer: "Hyper Text Markup Language"
  },
  {
    question: "Which planet is known as the Red Planet?",
    options: [
      "Venus",
      "Jupiter",
      "Mars",
      "Mercury"
    ],
    answer: "Mars"
  },
  {
    question: "Which is the largest ocean on Earth?",
    options: [
      "Atlantic Ocean",
      "Indian Ocean",
      "Arctic Ocean",
      "Pacific Ocean"
    ],
    answer: "Pacific Ocean"
  },
  {
    question: "Who invented the World Wide Web?",
    options: [
      "Bill Gates",
      "Steve Jobs",
      "Tim Berners-Lee",
      "Mark Zuckerberg"
    ],
    answer: "Tim Berners-Lee"
  },
  {
    question: "Which programming language is primarily used for styling web pages?",
    options: [
      "JavaScript",
      "Python",
      "CSS",
      "Java"
    ],
    answer: "CSS"
  },
  {
    question: "What is the capital city of Japan?",
    options: [
      "Kyoto",
      "Osaka",
      "Tokyo",
      "Nagoya"
    ],
    answer: "Tokyo"
  },
  {
    "question": "Which data structure works on the FIFO principle?",
    "options": [
      "Stack",
      "Queue",
      "Tree",
      "Graph"
    ],
    "answer": "Queue"
  },
  {
    "question": "Which gas do plants absorb from the atmosphere during photosynthesis?",
    "options": [
      "Oxygen",
      "Nitrogen",
      "Carbon Dioxide",
      "Hydrogen"
    ],
    "answer": "Carbon Dioxide"
  },
  {
    "question": "Which country hosted the FIFA World Cup in 2022?",
    "options": [
      "Brazil",
      "Russia",
      "Qatar",
      "Germany"
    ],
    "answer": "Qatar"
  }
];

// ── APPLICATION STATE ──
let currentQuestionIndex = 0;
let score = 0;
let totalQuestions = questions.length;
let answered = false;

// ── DOM REFERENCES ──
const introOverlay      = document.getElementById('intro-overlay');
const landingScreen     = document.getElementById('landing-screen');
const quizScreen        = document.getElementById('quiz-screen');
const resultsScreen     = document.getElementById('results-screen');
const questionCounter   = document.getElementById('question-counter');
const scoreDisplay      = document.getElementById('score-display');
const progressBar       = document.getElementById('progress-bar');
const questionText      = document.getElementById('question-text');
const optionsContainer  = document.getElementById('options-container');
const feedbackArea      = document.getElementById('feedback-area');
const feedbackMessage   = document.getElementById('feedback-message');
const nextBtn           = document.getElementById('next-btn');
const correctCountEl    = document.getElementById('correct-count');
const wrongCountEl      = document.getElementById('wrong-count');
const finalScoreEl      = document.getElementById('final-score');
const scoreRingFill     = document.getElementById('score-ring-fill');
const scoreRingText     = document.getElementById('score-ring-text');
const resultMessage     = document.getElementById('result-message');
const resultsIcon       = document.getElementById('results-icon');

// ═══════════════════════════════════════════════════
// INITIALIZATION & AUTOPLAY UNLOCK
// ═══════════════════════════════════════════════════

// One-time click unlock for Audio Context
function unlockAudio() {
  SoundEffects.init();
  window.removeEventListener('click', unlockAudio);
  window.removeEventListener('touchstart', unlockAudio);
}
window.addEventListener('click', unlockAudio);
window.addEventListener('touchstart', unlockAudio);

window.addEventListener('DOMContentLoaded', () => {
  // Fade out the overlay after 2.5s
  setTimeout(() => {
    introOverlay.classList.add('fade-out');
    setTimeout(() => {
      introOverlay.style.display = 'none';
    }, 800);
  }, 2500);
});

// ═══════════════════════════════════════════════════
// QUIZ FLOW
// ═══════════════════════════════════════════════════

function startQuiz() {
  // Unlock audio in case it was blocked
  SoundEffects.init();
  
  currentQuestionIndex = 0;
  score = 0;
  answered = false;

  showScreen(quizScreen);
  loadQuestion();
}

function loadQuestion() {
  answered = false;
  const q = questions[currentQuestionIndex];

  // Update header labels
  questionCounter.textContent = `Question ${currentQuestionIndex + 1} of ${totalQuestions}`;
  scoreDisplay.textContent = `Score: ${score} / ${currentQuestionIndex}`;

  // Update progress bar
  const progressPercent = (currentQuestionIndex / totalQuestions) * 100;
  progressBar.style.width = progressPercent + '%';

  // Set question text
  questionText.textContent = q.question;

  // Build options
  const letters = ['A', 'B', 'C', 'D'];
  optionsContainer.innerHTML = '';

  q.options.forEach((option, index) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.id = `option-${index}`;
    btn.innerHTML = `
      <span class="option-letter">${letters[index]}</span>
      <span class="option-text">${option}</span>
    `;
    btn.addEventListener('click', () => selectAnswer(option, btn));

    // Staggered entrance animation
    btn.style.opacity = '0';
    btn.style.transform = 'translateY(12px)';
    setTimeout(() => {
      btn.style.transition = 'opacity 0.35s ease, transform 0.35s ease, background 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease';
      btn.style.opacity = '1';
      btn.style.transform = 'translateY(0)';
    }, 80 + index * 80);

    optionsContainer.appendChild(btn);
  });

  // Hide feedback & next button
  feedbackArea.classList.add('hidden');
  feedbackArea.classList.remove('show');
  nextBtn.classList.add('hidden');
}

function selectAnswer(selected, clickedBtn) {
  if (answered) return;
  answered = true;

  const q = questions[currentQuestionIndex];
  const isCorrect = selected === q.answer;

  // Disable all options
  const allOptions = optionsContainer.querySelectorAll('.option-btn');
  allOptions.forEach(btn => btn.classList.add('disabled'));

  if (isCorrect) {
    score++;
    clickedBtn.classList.add('correct');
    feedbackMessage.textContent = 'Correct Answer! 🎉';
    feedbackMessage.className = 'feedback-message correct';
    SoundEffects.playCorrect();
  } else {
    clickedBtn.classList.add('wrong');
    feedbackMessage.textContent = 'Wrong Answer! ❌';
    feedbackMessage.className = 'feedback-message wrong';
    SoundEffects.playWrong();

    // Highlight correct answer in green
    allOptions.forEach(btn => {
      const optText = btn.querySelector('.option-text').textContent;
      if (optText === q.answer) {
        btn.classList.add('correct');
      }
    });
  }

  // Update running score
  scoreDisplay.textContent = `Score: ${score} / ${currentQuestionIndex + 1}`;

  // Show feedback panel
  feedbackArea.classList.remove('hidden');
  feedbackArea.classList.add('show');

  // Show Next Question button
  setTimeout(() => {
    nextBtn.classList.remove('hidden');
    nextBtn.style.opacity = '0';
    nextBtn.style.transform = 'translateY(8px)';
    requestAnimationFrame(() => {
      nextBtn.style.transition = 'opacity 0.35s ease, transform 0.35s ease, background 0.2s ease, box-shadow 0.2s ease';
      nextBtn.style.opacity = '1';
      nextBtn.style.transform = 'translateY(0)';
    });
  }, 300);
}

function nextQuestion() {
  currentQuestionIndex++;

  if (currentQuestionIndex < totalQuestions) {
    // Slide out animation, then load next question
    const quizCard = document.querySelector('.quiz-card');
    quizCard.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
    quizCard.style.opacity = '0';
    quizCard.style.transform = 'translateX(-20px)';

    setTimeout(() => {
      loadQuestion();
      quizCard.style.transform = 'translateX(20px)';
      requestAnimationFrame(() => {
        quizCard.style.opacity = '1';
        quizCard.style.transform = 'translateX(0)';
      });
    }, 250);
  } else {
    showResults();
  }
}

// ═══════════════════════════════════════════════════
// RESULTS SCREEN
// ═══════════════════════════════════════════════════

function showResults() {
  const wrongAnswers = totalQuestions - score;
  const percentage = Math.round((score / totalQuestions) * 100);

  // Set score display values
  correctCountEl.textContent = score;
  wrongCountEl.textContent = wrongAnswers;
  finalScoreEl.textContent = percentage + '%';
  scoreRingText.textContent = percentage + '%';

  // Result messages & icons based on final score percentage
  if (percentage >= 90) {
    resultMessage.textContent = '₹20 is practically yours! 🏆';
    resultsIcon.textContent = '🏆';
  } else if (percentage >= 70) {
    resultMessage.textContent = 'So close to becoming the ₹20 champion! 🔥';
    resultsIcon.textContent = '🔥';
  } else if (percentage >= 50) {
    resultMessage.textContent = 'Not bad! A little more practice and ₹20 is yours.';
    resultsIcon.textContent = '💪';
  } else {
    resultMessage.textContent = 'Looks like the ₹20 slipped away this time 😅';
    resultsIcon.textContent = '😅';
  }

  // Play Victory sound!
  SoundEffects.playVictory();

  showScreen(resultsScreen);

  // Animate score ring progress
  const circumference = 2 * Math.PI * 52;
  const offset = circumference - (percentage / 100) * circumference;

  scoreRingFill.style.transition = 'none';
  scoreRingFill.style.strokeDashoffset = circumference;

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      scoreRingFill.style.transition = 'stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1)';
      scoreRingFill.style.strokeDashoffset = offset;
    });
  });

  // Color coordinate the ring fill
  if (percentage >= 70) {
    scoreRingFill.style.stroke = '#2ed573';
  } else if (percentage >= 50) {
    scoreRingFill.style.stroke = '#ffa502';
  } else {
    scoreRingFill.style.stroke = '#ff4757';
  }
}

function restartQuiz() {
  score = 0;
  currentQuestionIndex = 0;
  answered = false;

  showScreen(quizScreen);
  loadQuestion();
}

// ═══════════════════════════════════════════════════
// SCREEN MANAGEMENT
// ═══════════════════════════════════════════════════

function showScreen(targetScreen) {
  const screens = [landingScreen, quizScreen, resultsScreen];
  screens.forEach(screen => {
    if (screen === targetScreen) {
      screen.classList.remove('hidden');
      screen.classList.remove('screen-enter');
      void screen.offsetWidth; // Force reflow
      screen.classList.add('screen-enter');
    } else {
      screen.classList.add('hidden');
    }
  });
}
