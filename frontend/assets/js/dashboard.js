// API Configuration
const API_URL = window.location.origin + '/backend/api';

// Check authentication
function checkAuth() {
    const authToken = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    if (!authToken || !user.id) {
        window.location.href = '../auth/login.html';
        return null;
    }
    
    return user;
}

// Load user data
function loadUserData() {
    const user = checkAuth();
    if (!user) return;
    
    // Update user name in header and welcome
    const userName = document.getElementById('userName');
    const welcomeName = document.getElementById('welcomeName');
    
    if (userName) userName.textContent = user.full_name;
    if (welcomeName) welcomeName.textContent = user.full_name.split(' ')[0];
    
    // Update profile image
    const userProfile = document.querySelector('.user-profile img');
    if (userProfile) {
        userProfile.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.full_name)}&background=FF6B35&color=fff`;
    }
}

// Load courses
async function loadCourses() {
    const coursesGrid = document.getElementById('coursesGrid');
    const user = checkAuth();
    
    if (!user) return;
    
    try {
        console.log('Fetching courses for user:', user.id);
        const response = await fetch(`${API_URL}/courses/my-courses.php?user_id=${user.id}`);
        const data = await response.json();
        console.log('Courses response:', data);
        
        console.log('API Response:', data);
        
        if (data.success && data.courses) {
            if (data.courses.length > 0) {
                displayCourses(data.courses);
                updateStats(data.courses);
            } else {
                coursesGrid.innerHTML = `
                    <div class="loading-state">
                        <i class="fas fa-book"></i>
                        <p>No courses available for your level. Contact support.</p>
                    </div>
                `;
                updateStats([]);
            }
        } else {
            coursesGrid.innerHTML = `
                <div class="loading-state">
                    <i class="fas fa-exclamation-circle"></i>
                    <p>Error: ${data.message || 'Failed to load courses'}</p>
                    <p style="color: red; font-size: 0.9rem;">Check browser console for details</p>
                </div>
            `;
            updateStats([]);
        }
    } catch (error) {
        console.error('Error loading courses:', error);
        coursesGrid.innerHTML = `
            <div class="loading-state">
                <i class="fas fa-exclamation-circle"></i>
                <p>No courses enrolled yet. Start learning today!</p>
                <button class="btn-primary" onclick="window.location.href='../courses/browse.html'">
                    Browse Courses
                </button>
            </div>
        `;
        updateStats([]);
    }
}

// Display courses
function displayCourses(courses) {
    const coursesGrid = document.getElementById('coursesGrid');
    
    if (courses.length === 0) {
        coursesGrid.innerHTML = `
            <div class="loading-state">
                <i class="fas fa-book"></i>
                <p>No courses enrolled yet. Browse courses to get started!</p>
            </div>
        `;
        return;
    }
    
    coursesGrid.innerHTML = courses.map(course => {
        const liveClassesCount = course.live_classes ? course.live_classes.length : 0;
        const exercisesCount = course.exercises ? course.exercises.length : 0;
        const completedClasses = course.live_classes ? course.live_classes.filter(l => l.is_completed).length : 0;
        const submittedExercises = course.exercises ? course.exercises.filter(e => e.is_submitted).length : 0;
        
        return `
        <div class="course-card">
            <div class="course-thumbnail">
                <i class="fas fa-language"></i>
                <span class="course-level">${course.level || 'A1'}</span>
            </div>
            <div class="course-content">
                <h3>${course.title}</h3>
                <p>${course.description || 'Learn German language effectively'}</p>
                <div class="course-meta">
                    <span><i class="fas fa-video"></i> ${liveClassesCount} Live Classes</span>
                    <span><i class="fas fa-tasks"></i> ${exercisesCount} Exercises</span>
                </div>
                <div class="course-details">
                    <div class="detail-item">
                        <i class="fas fa-check-circle"></i>
                        <span>${completedClasses}/${liveClassesCount} Classes Completed</span>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-clipboard-check"></i>
                        <span>${submittedExercises}/${exercisesCount} Exercises Submitted</span>
                    </div>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${course.progress || 0}%"></div>
                </div>
                <div class="progress-text">${course.progress || 0}% Complete</div>
            </div>
        </div>
    `;
    }).join('');
}

// Update stats
function updateStats(courses) {
    const totalCourses = courses.length;
    const completedLessons = courses.reduce((sum, course) => sum + (parseInt(course.completed_lessons) || 0), 0);
    const studyHours = courses.reduce((sum, course) => sum + (parseFloat(course.study_hours) || 0), 0);
    const certificates = courses.filter(course => course.progress >= 100).length;
    
    document.getElementById('totalCourses').textContent = totalCourses;
    document.getElementById('completedLessons').textContent = completedLessons;
    document.getElementById('studyHours').textContent = Math.round(studyHours);
    document.getElementById('certificates').textContent = certificates;
}

// Load recent activity
async function loadActivity() {
    const user = checkAuth();
    if (!user) return;
    
    try {
        const response = await fetch(`${API_URL}/activity/recent.php?user_id=${user.id}`);
        const data = await response.json();
        
        if (data.success && data.activities && data.activities.length > 0) {
            displayActivity(data.activities);
        } else {
            document.querySelector('.activity-list').innerHTML = `
                <div class="no-activity">
                    <i class="fas fa-inbox"></i>
                    <p>No recent activity. Start learning to see your progress here!</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading activity:', error);
    }
}

// Display activity
function displayActivity(activities) {
    const activityList = document.querySelector('.activity-list');
    
    const activityHTML = activities.map(activity => {
        let icon, color, title, description;
        
        switch(activity.activity_type) {
            case 'joined_live':
                icon = 'fa-video';
                color = 'blue';
                title = 'Joined Live Class';
                description = activity.lesson_title;
                break;
            case 'watched_recording':
                icon = 'fa-play-circle';
                color = 'purple';
                title = 'Watched Recording';
                description = `${activity.lesson_title} (${activity.recording_watch_progress}%)`;
                break;
            case 'completed_lesson':
                icon = 'fa-check-circle';
                color = 'green';
                title = 'Completed Lesson';
                description = activity.lesson_title;
                break;
            case 'submitted_exercise':
                icon = 'fa-clipboard-check';
                color = 'orange';
                title = 'Submitted Exercise';
                description = `${activity.exercise_title} - Score: ${activity.score || 'Pending'}%`;
                break;
            case 'completed_course':
                icon = 'fa-trophy';
                color = 'gold';
                title = 'Completed Course';
                description = `${activity.course_title} (${activity.level})`;
                break;
            default:
                icon = 'fa-bell';
                color = 'gray';
                title = 'Activity';
                description = 'New activity';
        }
        
        const timeAgo = getTimeAgo(activity.activity_date);
        
        return `
            <div class="activity-item">
                <div class="activity-icon ${color}">
                    <i class="fas ${icon}"></i>
                </div>
                <div class="activity-content">
                    <h4>${title}</h4>
                    <p>${description}</p>
                    <span class="activity-time">${timeAgo}</span>
                </div>
            </div>
        `;
    }).join('');
    
    activityList.innerHTML = activityHTML;
}

// Get time ago format
function getTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
    if (seconds < 172800) return 'Yesterday';
    if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
    return date.toLocaleDateString();
}

// Remove the displaySampleCourses function as we don't need demo data anymore

// Mobile menu toggle
function initMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.querySelector('.sidebar');
    
    if (menuToggle) {
        menuToggle.addEventListener('click', function() {
            sidebar.classList.toggle('active');
        });
    }
    
    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', function(e) {
        if (window.innerWidth <= 968) {
            if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        }
    });
}

// Logout
function initLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Clear auth data
            localStorage.removeItem('authToken');
            sessionStorage.removeItem('authToken');
            localStorage.removeItem('user');
            
            // Redirect to login
            window.location.href = '../auth/login.html';
        });
    }
}

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    loadUserData();
    loadCourses();
    loadActivity();
    initMobileMenu();
    initLogout();
    
    // Add smooth scroll behavior
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
});
