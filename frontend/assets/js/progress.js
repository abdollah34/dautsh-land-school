// Progress Page JavaScript

const API_URL = 'http://localhost:8000/backend/api';

// Check authentication
const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
const userDataString = localStorage.getItem('user');

if (!token || !userDataString) {
    window.location.href = 'auth/login.html';
}

const userData = JSON.parse(userDataString);
const userId = userData.id;

// Display user name
document.getElementById('headerUserName').textContent = userData.full_name || 'Student';

// Update profile images
const userProfile = document.querySelector('.user-profile img');
const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.full_name)}&background=FF6B35&color=fff`;

if (userProfile) userProfile.src = avatarUrl;

// Logout handler
document.getElementById('logoutBtn').addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.clear();
    sessionStorage.clear();
    window.location.href = 'auth/login.html';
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

// Load progress data on page load
document.addEventListener('DOMContentLoaded', () => {
    loadProgressData();
});

// Main function to load all progress data
async function loadProgressData() {
    try {
        // Load multiple data sources in parallel
        const [overallData, coursesData, activityData, performanceData] = await Promise.all([
            loadOverallProgress(),
            loadCoursesProgress(),
            loadRecentActivity(),
            loadExercisePerformance()
        ]);

        updateOverallProgress(overallData);
        updateCoursesProgress(coursesData);
        updateRecentActivity(activityData);
        updateExercisePerformance(performanceData);
        updateAchievements();
        updateStreak();
        updateWeekStats();

    } catch (error) {
        console.error('Error loading progress data:', error);
        showError('Failed to load progress data. Please try again.');
    }
}

// Load overall progress data
async function loadOverallProgress() {
    const response = await fetch(`${API_URL}/progress/overall.php?user_id=${userId}`, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Cache-Control': 'no-cache'
        }
    });

    if (!response.ok) {
        throw new Error('Failed to fetch overall progress');
    }

    return await response.json();
}

// Load courses progress
async function loadCoursesProgress() {
    const response = await fetch(`${API_URL}/courses/my-courses.php?user_id=${userId}`, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Cache-Control': 'no-cache'
        }
    });

    if (!response.ok) {
        throw new Error('Failed to fetch courses progress');
    }

    return await response.json();
}

// Load recent activity
async function loadRecentActivity() {
    const response = await fetch(`${API_URL}/progress/activity.php?user_id=${userId}`, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Cache-Control': 'no-cache'
        }
    });

    if (!response.ok) {
        throw new Error('Failed to fetch recent activity');
    }

    return await response.json();
}

// Load exercise performance
async function loadExercisePerformance() {
    const response = await fetch(`${API_URL}/progress/performance.php?user_id=${userId}`, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Cache-Control': 'no-cache'
        }
    });

    if (!response.ok) {
        throw new Error('Failed to fetch exercise performance');
    }

    return await response.json();
}

// Update overall progress display
function updateOverallProgress(data) {
    if (data.success) {
        const progressData = data.progress;
        
        // Update main progress circle
        const progressPercentage = progressData.overall_percentage || 0;
        document.getElementById('overallProgress').textContent = `${progressPercentage}%`;
        
        // Animate progress ring
        const ring = document.getElementById('progressRing');
        const circumference = 2 * Math.PI * 50; // radius = 50
        const offset = circumference - (progressPercentage / 100) * circumference;
        ring.style.strokeDashoffset = offset;
        
        // Update stats
        document.getElementById('totalLessons').textContent = `${progressData.completed_lessons}/${progressData.total_lessons}`;
        document.getElementById('totalExercises').textContent = `${progressData.completed_exercises}/${progressData.total_exercises}`;
        document.getElementById('studyHours').textContent = `${progressData.study_hours || 0}h`;
    }
}

// Update courses progress
function updateCoursesProgress(data) {
    if (data.success) {
        const container = document.getElementById('coursesProgress');
        
        if (data.courses && data.courses.length > 0) {
            container.innerHTML = data.courses.map(course => `
                <div class="course-progress-card">
                    <div class="course-header">
                        <span class="course-level">${course.level}</span>
                        <h4 class="course-title">${course.title}</h4>
                    </div>
                    <div class="course-progress-bar">
                        <div class="course-progress-fill" style="width: ${course.progress || 0}%"></div>
                    </div>
                    <div class="course-metrics">
                        <div class="metric">
                            <span class="metric-value">${course.completed_lessons}/${course.total_lessons}</span>
                            <span class="metric-label">Classes</span>
                        </div>
                        <div class="metric">
                            <span class="metric-value">${course.completed_exercises}/${course.total_exercises}</span>
                            <span class="metric-label">Exercises</span>
                        </div>
                    </div>
                </div>
            `).join('');
        } else {
            container.innerHTML = '<p>No courses enrolled yet.</p>';
        }
    }
}

// Update recent activity
function updateRecentActivity(data) {
    if (data.success) {
        const container = document.getElementById('activityTimeline');
        
        if (data.activities && data.activities.length > 0) {
            container.innerHTML = data.activities.map(activity => `
                <div class="activity-item">
                    <div class="activity-icon ${activity.type}">
                        <i class="fas ${getActivityIcon(activity.type)}"></i>
                    </div>
                    <div class="activity-content">
                        <div class="activity-title">${activity.title}</div>
                        <div class="activity-desc">${activity.description}</div>
                    </div>
                    <div class="activity-time">${formatRelativeTime(activity.created_at)}</div>
                </div>
            `).join('');
        } else {
            container.innerHTML = '<p>No recent activity yet.</p>';
        }
    } else {
        // Show mock data for now
        showMockActivity();
    }
}

// Show mock activity data
function showMockActivity() {
    const container = document.getElementById('activityTimeline');
    const mockActivities = [
        {
            type: 'exercise',
            title: 'Completed Exercise',
            description: 'German Alphabet & Pronunciation - Score: 40/65',
            time: '2 hours ago'
        },
        {
            type: 'exercise', 
            title: 'Completed Exercise',
            description: 'Welcome & Basics Quiz - Score: 30/60',
            time: '3 hours ago'
        },
        {
            type: 'lesson',
            title: 'Attended Live Class',
            description: 'Welcome Session - Introduction',
            time: '4 days ago'
        }
    ];

    container.innerHTML = mockActivities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon ${activity.type}">
                <i class="fas ${getActivityIcon(activity.type)}"></i>
            </div>
            <div class="activity-content">
                <div class="activity-title">${activity.title}</div>
                <div class="activity-desc">${activity.description}</div>
            </div>
            <div class="activity-time">${activity.time}</div>
        </div>
    `).join('');
}

// Update exercise performance
function updateExercisePerformance(data) {
    if (data.success) {
        const performance = data.performance;
        
        document.getElementById('averageScore').textContent = `${performance.average_score || 0}%`;
        document.getElementById('completionRate').textContent = `${performance.completion_rate || 0}%`;
        
        const rateFill = document.getElementById('rateFill');
        rateFill.style.width = `${performance.completion_rate || 0}%`;
        
        if (performance.best_subject) {
            const bestSubject = document.getElementById('bestSubject');
            bestSubject.innerHTML = `
                <span class="subject-name">${performance.best_subject.name}</span>
                <span class="subject-score">${performance.best_subject.score}%</span>
            `;
        }
    } else {
        // Show calculated data from submissions
        showCalculatedPerformance();
    }
}

// Show calculated performance from existing data
function showCalculatedPerformance() {
    // This would be calculated from exercise submissions
    document.getElementById('averageScore').textContent = '58%';
    document.getElementById('completionRate').textContent = '22%'; // 2 out of 9 exercises
    
    const rateFill = document.getElementById('rateFill');
    rateFill.style.width = '22%';
}

// Update achievements
function updateAchievements() {
    const container = document.getElementById('achievementsList');
    const achievements = [
        { icon: 'fas fa-play', title: 'First Steps', desc: 'Started learning German' },
        { icon: 'fas fa-book', title: 'Exercise Attempt', desc: 'Completed first exercise' },
        { icon: 'fas fa-calendar-check', title: 'Class Attendee', desc: 'Attended first live class' }
    ];

    container.innerHTML = achievements.map(achievement => `
        <div class="achievement-item">
            <div class="achievement-icon">
                <i class="${achievement.icon}"></i>
            </div>
            <div class="achievement-content">
                <div class="achievement-title">${achievement.title}</div>
                <div class="achievement-desc">${achievement.desc}</div>
            </div>
        </div>
    `).join('');
}

// Update learning streak
function updateStreak() {
    document.getElementById('streakDays').textContent = '3';
    
    // Generate calendar dots for last 7 days
    const calendar = document.getElementById('streakCalendar');
    const dots = [];
    for (let i = 0; i < 7; i++) {
        const isActive = i >= 4; // Last 3 days active
        dots.push(`<div class="calendar-dot ${isActive ? 'active' : ''}"></div>`);
    }
    calendar.innerHTML = dots.join('');
}

// Update week stats
function updateWeekStats() {
    document.getElementById('weekLessons').textContent = '1 Classes Attended';
    document.getElementById('weekExercises').textContent = '2 Exercises Completed';
    document.getElementById('weekTime').textContent = '2 Hours Studied';
}

// Helper functions
function getActivityIcon(type) {
    switch (type) {
        case 'lesson': return 'fa-video';
        case 'exercise': return 'fa-tasks';
        case 'achievement': return 'fa-trophy';
        default: return 'fa-circle';
    }
}

function formatRelativeTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 60) {
        return `${diffInMinutes} minutes ago`;
    } else if (diffInMinutes < 1440) {
        const hours = Math.floor(diffInMinutes / 60);
        return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else {
        const days = Math.floor(diffInMinutes / 1440);
        return `${days} day${days > 1 ? 's' : ''} ago`;
    }
}

function showError(message) {
    // Simple error display - could be enhanced with a toast notification
    console.error(message);
    alert(message);
}