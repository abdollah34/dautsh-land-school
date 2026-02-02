// Exercise Page JavaScript - DaF Compact Style
const API_URL = 'http://localhost:8000/backend/api';

let currentExercise = null;
let questions = [];
let currentQuestionIndex = 0;
let userAnswers = [];
let timer = null;
let timeRemaining = 0;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadUserProfile();
    loadExercise();
    setupMobileSidebar();
});

// Check authentication
function checkAuth() {
    const authToken = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
    if (!authToken) {
        window.location.href = '../auth/login.html';
        return;
    }
}

// Load user profile
async function loadUserProfile() {
    const authToken = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
    const userData = JSON.parse(localStorage.getItem('user') || sessionStorage.getItem('user') || '{}');
    
    if (userData.full_name) {
        document.getElementById('profileName').textContent = userData.full_name;
        document.getElementById('profileAvatar').src = `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.full_name)}&background=FF6B35&color=fff`;
    }
}

// Get exercise ID from URL
function getExerciseId() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('id');
}

// Load exercise data
async function loadExercise() {
    const exerciseId = getExerciseId();
    if (!exerciseId) {
        alert('No exercise specified');
        window.location.href = '../courses/my-courses.html';
        return;
    }

    try {
        const authToken = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
        console.log('Loading exercise ID:', exerciseId);
        console.log('API URL:', `${API_URL}/exercises/get.php?id=${exerciseId}`);
        
        const response = await fetch(`${API_URL}/exercises/get.php?id=${exerciseId}`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        console.log('Response status:', response.status);
        const data = await response.json();
        console.log('Response data:', data);
        
        if (data.success) {
            currentExercise = data.exercise;
            questions = JSON.parse(currentExercise.questions);
            userAnswers = new Array(questions.length).fill(null);
            
            // Set exercise info
            document.getElementById('exerciseTitle').textContent = currentExercise.title;
            document.getElementById('exerciseTitleMain').textContent = currentExercise.title;
            document.getElementById('exerciseDescription').textContent = currentExercise.description;
            document.getElementById('totalPoints').textContent = `${currentExercise.total_points} Points`;
            
            // Start timer if time limit exists
            if (currentExercise.time_limit_minutes) {
                timeRemaining = currentExercise.time_limit_minutes * 60;
                startTimer();
            } else {
                document.getElementById('timeRemaining').textContent = 'No Limit';
            }
            
            // Render first question
            renderQuestion();
            updateProgress();
        } else {
            console.error('API Error:', data.message);
            alert(data.message || 'Failed to load exercise');
            window.location.href = '../courses/my-courses.html';
        }
    } catch (error) {
        console.error('Error loading exercise:', error);
        alert('Failed to load exercise. Please check console for details.');
    }
}

// Start timer
function startTimer() {
    timer = setInterval(() => {
        timeRemaining--;
        const minutes = Math.floor(timeRemaining / 60);
        const seconds = timeRemaining % 60;
        document.getElementById('timeRemaining').textContent = 
            `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        
        if (timeRemaining <= 0) {
            clearInterval(timer);
            alert('Time is up! Submitting your answers...');
            submitExercise();
        }
    }, 1000);
}

// Render current question
function renderQuestion() {
    const question = questions[currentQuestionIndex];
    const container = document.getElementById('questionsContainer');
    
    let html = `
        <div class="question-item active">
            <div class="question-header">
                <span class="question-number">Question ${currentQuestionIndex + 1} of ${questions.length}</span>
                <div class="question-text">${question.question}</div>
                <div class="question-points"><i class="fas fa-star"></i> ${question.points} points</div>
            </div>
    `;
    
    // Render based on question type
    switch (question.type) {
        case 'multiple_choice':
            html += renderMultipleChoice(question);
            break;
        case 'fill_blank':
            html += renderFillBlank(question);
            break;
        case 'true_false':
            html += renderTrueFalse(question);
            break;
        case 'matching':
            html += renderMatching(question);
            break;
    }
    
    html += `</div>`;
    container.innerHTML = html;
    
    // Restore saved answer if exists
    restoreAnswer(question.type);
}

// Render multiple choice
function renderMultipleChoice(question) {
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    return `
        <ul class="options-list">
            ${question.options.map((option, index) => `
                <li class="option-item" data-index="${index}" onclick="selectOption(${index})">
                    <span class="option-letter">${letters[index]}</span>
                    <span class="option-text">${option}</span>
                </li>
            `).join('')}
        </ul>
    `;
}

// Render fill in the blank
function renderFillBlank(question) {
    return `
        <div class="fill-blank-container">
            <input type="text" 
                   class="fill-blank-input" 
                   id="fillBlankInput"
                   placeholder="Type your answer here..."
                   onchange="saveBlankAnswer(this.value)">
        </div>
    `;
}

// Render true/false
function renderTrueFalse(question) {
    return `
        <div class="true-false-options">
            <div class="tf-option" data-value="true" onclick="selectTrueFalse(true)">
                <i class="fas fa-check-circle"></i>
                True / Richtig
            </div>
            <div class="tf-option" data-value="false" onclick="selectTrueFalse(false)">
                <i class="fas fa-times-circle"></i>
                False / Falsch
            </div>
        </div>
    `;
}

// Render matching
function renderMatching(question) {
    // Create shuffled options for right side
    const rightOptions = [...question.pairs.map(p => p.right)].sort(() => Math.random() - 0.5);
    
    return `
        <div class="matching-container">
            ${question.pairs.map((pair, index) => `
                <div class="match-pair">
                    <div class="match-left">${pair.left}</div>
                    <div class="match-arrow"><i class="fas fa-arrow-right"></i></div>
                    <div class="match-right">
                        <select class="match-select" onchange="saveMatchAnswer(${index}, this.value)">
                            <option value="">Select match...</option>
                            ${rightOptions.map(opt => `
                                <option value="${opt}">${opt}</option>
                            `).join('')}
                        </select>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// Select multiple choice option
window.selectOption = function(index) {
    const options = document.querySelectorAll('.option-item');
    options.forEach(opt => opt.classList.remove('selected'));
    options[index].classList.add('selected');
    userAnswers[currentQuestionIndex] = index;
};

// Save blank answer
window.saveBlankAnswer = function(value) {
    userAnswers[currentQuestionIndex] = value.trim();
};

// Select true/false
window.selectTrueFalse = function(value) {
    const options = document.querySelectorAll('.tf-option');
    options.forEach(opt => opt.classList.remove('selected'));
    document.querySelector(`[data-value="${value}"]`).classList.add('selected');
    userAnswers[currentQuestionIndex] = value;
};

// Save matching answer
window.saveMatchAnswer = function(pairIndex, value) {
    if (!userAnswers[currentQuestionIndex]) {
        userAnswers[currentQuestionIndex] = [];
    }
    userAnswers[currentQuestionIndex][pairIndex] = value;
};

// Restore saved answer
function restoreAnswer(type) {
    const answer = userAnswers[currentQuestionIndex];
    if (answer === null || answer === undefined) return;
    
    switch (type) {
        case 'multiple_choice':
            if (typeof answer === 'number') {
                const options = document.querySelectorAll('.option-item');
                options[answer]?.classList.add('selected');
            }
            break;
        case 'fill_blank':
            const input = document.getElementById('fillBlankInput');
            if (input) input.value = answer;
            break;
        case 'true_false':
            const tfOption = document.querySelector(`[data-value="${answer}"]`);
            tfOption?.classList.add('selected');
            break;
        case 'matching':
            if (Array.isArray(answer)) {
                const selects = document.querySelectorAll('.match-select');
                answer.forEach((val, index) => {
                    if (selects[index]) selects[index].value = val || '';
                });
            }
            break;
    }
}

// Navigation
window.nextQuestion = function() {
    if (currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;
        renderQuestion();
        updateProgress();
    }
};

window.previousQuestion = function() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        renderQuestion();
        updateProgress();
    }
};

// Update progress and navigation buttons
function updateProgress() {
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
    document.getElementById('progressFill').style.width = `${progress}%`;
    document.getElementById('progressText').textContent = 
        `Question ${currentQuestionIndex + 1} of ${questions.length}`;
    
    // Update navigation buttons
    document.getElementById('prevBtn').disabled = currentQuestionIndex === 0;
    
    if (currentQuestionIndex === questions.length - 1) {
        document.getElementById('nextBtn').style.display = 'none';
        document.getElementById('submitBtn').style.display = 'inline-flex';
    } else {
        document.getElementById('nextBtn').style.display = 'inline-flex';
        document.getElementById('submitBtn').style.display = 'none';
    }
}

// Submit exercise
window.submitExercise = async function() {
    // Check if all questions answered
    const unanswered = userAnswers.some(answer => answer === null || answer === undefined || answer === '');
    if (unanswered) {
        if (!confirm('You have unanswered questions. Submit anyway?')) {
            return;
        }
    }
    
    // Calculate score
    let score = 0;
    questions.forEach((question, index) => {
        const userAnswer = userAnswers[index];
        let isCorrect = false;
        
        switch (question.type) {
            case 'multiple_choice':
                isCorrect = userAnswer === question.correct_answer;
                break;
            case 'fill_blank':
                isCorrect = userAnswer?.toLowerCase() === question.correct_answer.toLowerCase();
                break;
            case 'true_false':
                isCorrect = userAnswer === question.correct_answer;
                break;
            case 'matching':
                if (Array.isArray(userAnswer) && Array.isArray(question.pairs)) {
                    const correctAnswers = question.pairs.every((pair, idx) => 
                        userAnswer[idx] === pair.right
                    );
                    isCorrect = correctAnswers;
                }
                break;
        }
        
        if (isCorrect) {
            score += question.points;
        }
    });
    
    // Stop timer
    if (timer) clearInterval(timer);
    
    // Submit to backend
    try {
        const authToken = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
        const response = await fetch(`${API_URL}/exercises/submit.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({
                exercise_id: currentExercise.id,
                answers: JSON.stringify(userAnswers),
                score: score
            })
        });
        
        const data = await response.json();
        if (data.success) {
            showResults(score);
            // Trigger notification if notification system is available
            if (window.notificationSystem) {
                const percentage = Math.round((score / currentExercise.total_points) * 100);
                const passed = percentage >= currentExercise.passing_score;
                window.notificationSystem.addExerciseResultNotification(
                    currentExercise.title,
                    score,
                    currentExercise.total_points,
                    passed
                );
            }
        } else {
            alert(data.message || 'Failed to submit exercise');
        }
    } catch (error) {
        console.error('Error submitting exercise:', error);
        // Still show results even if submission fails
        showResults(score);
    }
};

// Show results
function showResults(score) {
    const percentage = Math.round((score / currentExercise.total_points) * 100);
    const passed = percentage >= currentExercise.passing_score;
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="result-icon ${passed ? 'pass' : 'fail'}">
                <i class="fas fa-${passed ? 'check-circle' : 'times-circle'}"></i>
            </div>
            <div class="result-score">${percentage}%</div>
            <div class="result-message">
                ${passed ? 'Excellent! You passed! 🎉' : 'Keep practicing! You can try again. 💪'}
            </div>
            <div class="result-details">
                <div class="result-detail-item">
                    <span>Your Score:</span>
                    <strong>${score} / ${currentExercise.total_points}</strong>
                </div>
                <div class="result-detail-item">
                    <span>Passing Score:</span>
                    <strong>${currentExercise.passing_score}%</strong>
                </div>
                <div class="result-detail-item">
                    <span>Status:</span>
                    <strong style="color: ${passed ? '#27ae60' : '#e74c3c'}">
                        ${passed ? 'PASSED ✓' : 'FAILED ✗'}
                    </strong>
                </div>
            </div>
            <button class="btn btn-primary" onclick="window.location.href='../courses/my-courses.html'">
                <i class="fas fa-arrow-left"></i> Back to My Courses
            </button>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// Mobile sidebar
function setupMobileSidebar() {
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.querySelector('.sidebar');
    
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
    }
    
    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768) {
            if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        }
    });
}

// Logout
window.logout = function() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('user');
    window.location.href = '../auth/login.html';
};
