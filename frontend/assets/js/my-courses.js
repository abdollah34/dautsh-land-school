// My Courses Page JavaScript

const API_URL = 'http://localhost:8000/backend/api';

// Check authentication
const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
const userDataString = localStorage.getItem('user');

if (!token || !userDataString) {
    window.location.href = '../auth/login.html';
}

const userData = JSON.parse(userDataString);
const userId = userData.id;
const userEmail = userData.email;

// Display user name
document.getElementById('userName').textContent = userData.full_name || 'Student';

// Update profile image
const userProfile = document.querySelector('.user-profile img');
if (userProfile) {
    userProfile.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.full_name)}&background=FF6B35&color=fff`;
}

// Logout handler
document.getElementById('logoutBtn').addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.clear();
    sessionStorage.clear();
    window.location.href = '../auth/login.html';
});

// Menu toggle for mobile
const sidebar = document.querySelector('.sidebar');
const menuToggle = document.getElementById('menuToggle');

if (menuToggle) {
    menuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('active');
    });
}

// Close sidebar when clicking outside on mobile
document.addEventListener('click', (e) => {
    if (window.innerWidth <= 968) {
        if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
            sidebar.classList.remove('active');
        }
    }
});

// Search functionality
let allCourses = [];
document.getElementById('searchInput').addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const filteredCourses = allCourses.filter(course => 
        course.title.toLowerCase().includes(searchTerm) ||
        course.description.toLowerCase().includes(searchTerm) ||
        course.level.toLowerCase().includes(searchTerm)
    );
    displayCourses(filteredCourses);
});

// Load courses
async function loadCourses() {
    try {
        // Add cache buster to prevent browser caching
        const timestamp = Date.now();
        const response = await fetch(`${API_URL}/courses/my-courses.php?user_id=${userId}&t=${timestamp}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Cache-Control': 'no-cache, no-store, must-revalidate',
                'Pragma': 'no-cache',
                'Expires': '0'
            }
        });

        const data = await response.json();
        
        console.log('My courses response:', data);

        if (data.success) {
            allCourses = data.courses || [];
            displayCourses(allCourses);
        } else {
            showError(data.message || 'Failed to load courses');
        }
    } catch (error) {
        console.error('Error loading courses:', error);
        showError('Failed to load courses. Please try again.');
    }
}

// Display courses
function displayCourses(courses) {
    const container = document.getElementById('coursesContainer');

    if (!courses || courses.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-book-open"></i>
                <h3>No courses yet</h3>
                <p>You don't have access to any courses yet. Please check your subscription status.</p>
                <a href="browse.html" class="btn">Browse Courses</a>
            </div>
        `;
        return;
    }

    container.innerHTML = courses.map(course => `
        <div class="course-card">
            <!-- Course Header -->
            <div class="course-header">
                <div class="course-title-section">
                    <span class="course-level-badge">${course.level.toUpperCase()}</span>
                    <h2 class="course-title">${course.title}</h2>
                    <p class="course-description">${course.description}</p>
                </div>
                <div class="course-progress-section">
                    <span class="progress-percentage">${course.progress || 0}%</span>
                    <span class="progress-label">Complete</span>
                </div>
            </div>

            <!-- Progress Bar -->
            <div class="course-progress-bar">
                <div class="progress-fill" style="width: ${course.progress || 0}%"></div>
            </div>

            <!-- Course Stats -->
            <div class="course-stats">
                <div class="stat-item">
                    <div class="stat-icon">
                        <i class="fas fa-video"></i>
                    </div>
                    <div class="stat-content">
                        <span class="stat-label">Live Classes</span>
                        <span class="stat-value">${course.completed_lessons || 0}/${course.total_lessons || 0}</span>
                    </div>
                </div>
                <div class="stat-item">
                    <div class="stat-icon">
                        <i class="fas fa-play-circle"></i>
                    </div>
                    <div class="stat-content">
                        <span class="stat-label">Recorded</span>
                        <span class="stat-value">${course.total_recorded || 0}</span>
                    </div>
                </div>
                <div class="stat-item">
                    <div class="stat-icon">
                        <i class="fas fa-tasks"></i>
                    </div>
                    <div class="stat-content">
                        <span class="stat-label">Exercises</span>
                        <span class="stat-value">${course.completed_exercises || 0}/${course.total_exercises || 0}</span>
                    </div>
                </div>
                <div class="stat-item">
                    <div class="stat-icon">
                        <i class="fas fa-clock"></i>
                    </div>
                    <div class="stat-content">
                        <span class="stat-label">Duration</span>
                        <span class="stat-value">${course.duration_hours || 'N/A'} hrs</span>
                    </div>
                </div>
            </div>

            <!-- Tabs -->
            <div class="course-tabs">
                <button class="tab-btn active" data-tab="live-${course.id}">
                    <i class="fas fa-video"></i> Live Classes
                </button>
                <button class="tab-btn" data-tab="exercises-${course.id}">
                    <i class="fas fa-tasks"></i> Exercises
                </button>
            </div>

            <!-- Live Classes Tab -->
            <div class="tab-content active" id="live-${course.id}">
                ${renderLiveClasses(course.live_classes || [])}
            </div>

            <!-- Exercises Tab -->
            <div class="tab-content" id="exercises-${course.id}">
                ${renderExercises(course.exercises || [])}
            </div>
        </div>
    `).join('');
    
    // Attach tab click handlers
    attachTabHandlers();
}

// Render live classes
function renderLiveClasses(liveClasses) {
    if (!liveClasses || liveClasses.length === 0) {
        return `
            <div class="tab-empty-state">
                <i class="fas fa-video"></i>
                <p>No live classes scheduled yet</p>
            </div>
        `;
    }

    return `
        <div class="classes-list">
            ${liveClasses.map(cls => {
                const startDate = new Date(cls.scheduled_time);
                const now = new Date();
                const timeDiff = startDate - now;
                const minutesUntil = Math.floor(timeDiff / 60000);
                
                // Check if class is happening now or starting soon (within 15 minutes)
                const isLive = minutesUntil <= 0 && minutesUntil > -(cls.duration || 120);
                const isStartingSoon = minutesUntil > 0 && minutesUntil <= 15;
                const canJoin = isLive || isStartingSoon;
                const isPast = minutesUntil < -(cls.duration || 120);
                
                let status = 'upcoming';
                let statusText = 'Upcoming';
                
                if (isLive) {
                    status = 'live';
                    statusText = 'Live Now';
                } else if (isStartingSoon) {
                    status = 'starting-soon';
                    statusText = `Starts in ${minutesUntil} min`;
                } else if (isPast) {
                    status = 'completed';
                    statusText = 'Completed';
                }
                
                return `
                    <div class="class-item">
                        <div class="class-info">
                            <div class="class-title">${cls.title}</div>
                            <div class="class-meta">
                                <span><i class="fas fa-calendar"></i>${formatDate(cls.scheduled_time)}</span>
                                <span><i class="fas fa-clock"></i>${cls.duration} min</span>
                                <span class="status-badge ${status}">
                                    <i class="fas fa-circle"></i>${statusText}
                                </span>
                            </div>
                        </div>
                        <div class="class-actions">
                            ${canJoin && cls.meeting_link ? `
                                <a href="${cls.meeting_link}" target="_blank" class="btn btn-primary">
                                    <i class="fas fa-video"></i> ${isLive ? 'Join Now' : 'Join Class'}
                                </a>
                            ` : ''}
                            ${isPast && cls.has_recording ? `
                                <button class="btn btn-secondary" onclick="watchRecording(${cls.id})">
                                    <i class="fas fa-play"></i> Watch Recording
                                </button>
                            ` : ''}
                            ${!canJoin && !isPast ? `
                                <button class="btn btn-disabled" disabled>
                                    <i class="fas fa-lock"></i> Not Available Yet
                                </button>
                            ` : ''}
                        </div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

// Render exercises
function renderExercises(exercises) {
    if (!exercises || exercises.length === 0) {
        return `
            <div class="tab-empty-state">
                <i class="fas fa-tasks"></i>
                <p>No exercises available yet</p>
            </div>
        `;
    }

    return `
        <div class="exercises-list">
            ${exercises.map(exercise => {
                return `
                    <div class="exercise-item">
                        <div class="exercise-info">
                            <div class="exercise-title">${exercise.title}</div>
                            <div class="exercise-meta">
                                <span><i class="fas fa-book"></i>${exercise.lesson_title}</span>
                                <span><i class="fas fa-star"></i>${exercise.total_points} Points</span>
                                ${exercise.time_limit_minutes ? `<span><i class="fas fa-clock"></i>${exercise.time_limit_minutes} min</span>` : ''}
                                ${exercise.is_submitted ? `
                                    <span class="status-badge completed">
                                        <i class="fas fa-check"></i>Completed (${exercise.score}%)
                                    </span>
                                ` : `
                                    <span class="status-badge upcoming">
                                        <i class="fas fa-hourglass-half"></i>Not Started
                                    </span>
                                `}
                            </div>
                        </div>
                        <div class="exercise-actions">
                            ${exercise.is_submitted ? `
                                <button class="btn btn-secondary" onclick="viewExercise(${exercise.id})">
                                    <i class="fas fa-eye"></i> View Results
                                </button>
                                <button class="btn btn-primary" onclick="startExercise(${exercise.id})">
                                    <i class="fas fa-redo"></i> Retake
                                </button>
                            ` : `
                                <button class="btn btn-primary" onclick="startExercise(${exercise.id})">
                                    <i class="fas fa-pen"></i> Start Exercise
                                </button>
                            `}
                        </div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

// Attach tab handlers
function attachTabHandlers() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            const card = btn.closest('.course-card');
            
            // Remove active class from all tabs and contents in this card
            card.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            card.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked tab and corresponding content
            btn.classList.add('active');
            card.querySelector(`#${tabId}`).classList.add('active');
            
            // Save active tab to localStorage and URL hash
            const courseId = tabId.split('-')[1]; // Extract course ID
            const tabType = tabId.split('-')[0]; // Extract tab type (live or exercises)
            localStorage.setItem(`course-${courseId}-active-tab`, tabType);
            
            // Update URL hash without causing page refresh
            if (history.replaceState) {
                history.replaceState(null, null, `#${tabType}-${courseId}`);
            }
        });
    });
    
    // Restore active tabs from localStorage and URL hash on load
    restoreActiveTabs();
}

// Watch recording
window.watchRecording = function(lessonId) {
    // Find the recording URL from the courses data
    let recordingUrl = null;
    
    allCourses.forEach(course => {
        if (course.live_classes) {
            course.live_classes.forEach(cls => {
                if (cls.id === lessonId && cls.video_url) {
                    recordingUrl = cls.video_url;
                }
            });
        }
    });
    
    if (recordingUrl) {
        // Open Google Drive video in new tab
        window.open(recordingUrl, '_blank');
    } else {
        alert('Recording not available yet. Please check back later.');
    }
};

// Start exercise
window.startExercise = function(exerciseId) {
    window.location.href = `../exercises/take-exercise.html?id=${exerciseId}`;
};

// View exercise submission
window.viewExercise = function(exerciseId) {
    alert(`View submission feature coming soon for exercise ${exerciseId}`);
    // TODO: Implement submission viewer
};

// Restore active tabs from localStorage and URL hash
function restoreActiveTabs() {
    // Check URL hash first (takes priority)
    let targetTab = null;
    if (window.location.hash) {
        const hash = window.location.hash.substring(1); // Remove #
        if (hash.includes('-')) {
            const [tabType, courseId] = hash.split('-');
            if (['live', 'exercises'].includes(tabType) && courseId) {
                targetTab = { courseId, tabType };
            }
        }
    }
    
    // Restore each course's tab state
    document.querySelectorAll('.course-card').forEach(card => {
        const liveTab = card.querySelector('[data-tab^="live-"]');
        if (!liveTab) return;
        
        const tabId = liveTab.getAttribute('data-tab');
        const courseId = tabId.split('-')[1];
        
        let activeTabType = 'live'; // Default to live classes
        
        // Check if this is the target from URL hash
        if (targetTab && targetTab.courseId === courseId) {
            activeTabType = targetTab.tabType;
        } else {
            // Otherwise check localStorage
            const savedTab = localStorage.getItem(`course-${courseId}-active-tab`);
            if (savedTab && ['live', 'exercises'].includes(savedTab)) {
                activeTabType = savedTab;
            }
        }
        
        // Apply the active tab
        const targetTabBtn = card.querySelector(`[data-tab="${activeTabType}-${courseId}"]`);
        const targetContent = card.querySelector(`#${activeTabType}-${courseId}`);
        
        if (targetTabBtn && targetContent) {
            // Remove active from all tabs in this card
            card.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            card.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            
            // Set the correct tab as active
            targetTabBtn.classList.add('active');
            targetContent.classList.add('active');
        }
    });
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Europe/Berlin', // GMT+1
        hour12: false // 24-hour format
    };
    return date.toLocaleDateString('en-GB', options);
}

// Show error
function showError(message) {
    const container = document.getElementById('coursesContainer');
    container.innerHTML = `
        <div class="empty-state">
            <i class="fas fa-exclamation-triangle" style="color: #dc3545;"></i>
            <h3>Error Loading Courses</h3>
            <p>${message}</p>
            <button onclick="loadCourses()" class="btn btn-primary">
                <i class="fas fa-redo"></i> Retry
            </button>
        </div>
    `;
}

// Initialize
loadCourses();

// Handle hash changes for browser navigation
window.addEventListener('hashchange', () => {
    restoreActiveTabs();
});
