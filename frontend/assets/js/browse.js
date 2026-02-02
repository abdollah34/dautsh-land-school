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
    
    const userName = document.getElementById('userName');
    if (userName) userName.textContent = user.full_name;
    
    const userProfile = document.querySelector('.user-profile img');
    if (userProfile) {
        userProfile.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.full_name)}&background=FF6B35&color=fff`;
    }
}

// Load available courses
async function loadCourses() {
    const coursesGrid = document.getElementById('coursesGrid');
    const user = checkAuth();
    
    if (!user) return;
    
    try {
        const response = await fetch(`${API_URL}/courses/available.php?user_id=${user.id}`);
        const data = await response.json();
        
        if (data.success && data.courses && data.courses.length > 0) {
            updateLevelBanner(data.current_level, data.subscription_status, data.next_payment_date, data.monthly_fee);
            displayCourses(data.courses, data.subscription_status);
        } else {
            coursesGrid.innerHTML = `
                <div class="loading-state">
                    <i class="fas fa-book"></i>
                    <p>No courses available at the moment.</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading courses:', error);
        coursesGrid.innerHTML = `
            <div class="loading-state">
                <i class="fas fa-exclamation-circle"></i>
                <p>Failed to load courses. Please try again.</p>
            </div>
        `;
    }
}

// Update level banner
function updateLevelBanner(currentLevel, subscriptionStatus, nextPaymentDate, monthlyFee) {
    const levelDisplay = document.getElementById('currentLevel');
    if (levelDisplay) levelDisplay.textContent = currentLevel;
    
    // Update subscription info in banner
    const levelContent = document.querySelector('.level-content');
    if (levelContent && subscriptionStatus) {
        const statusBadge = subscriptionStatus === 'active' ? 
            '<span style="background: #10B981; padding: 5px 15px; border-radius: 20px; font-size: 0.9rem;">✓ Active</span>' :
            '<span style="background: #EF4444; padding: 5px 15px; border-radius: 20px; font-size: 0.9rem;">⚠ ' + subscriptionStatus + '</span>';
        
        const paymentInfo = nextPaymentDate ? 
            `<p style="margin-top: 10px; font-size: 0.9rem;">Next payment: ${new Date(nextPaymentDate).toLocaleDateString()} - $${monthlyFee}/month</p>` : '';
        
        const levelInfo = levelContent.querySelector('.level-info');
        if (levelInfo) {
            levelInfo.innerHTML = `
                <h2>Your Current Level: <span id="currentLevel">${currentLevel}</span> ${statusBadge}</h2>
                <p>All courses included in your monthly platform subscription. Access any course based on your level!</p>
                ${paymentInfo}
            `;
        }
    }
    
    const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const currentIndex = levels.indexOf(currentLevel);
    
    const levelSteps = document.querySelectorAll('.level-step');
    levelSteps.forEach((step, index) => {
        step.classList.remove('completed', 'current', 'locked');
        if (index < currentIndex) {
            step.classList.add('completed');
        } else if (index === currentIndex) {
            step.classList.add('current');
        } else {
            step.classList.add('locked');
        }
    });
}

// Display courses
function displayCourses(courses, subscriptionStatus) {
    const coursesGrid = document.getElementById('coursesGrid');
    
    coursesGrid.innerHTML = courses.map(course => {
        const isLocked = !course.is_unlocked;
        const canAccess = subscriptionStatus === 'active';
        
        return `
        <div class="browse-course-card ${isLocked ? 'locked' : ''}">
            <div class="course-header">
                <i class="fas fa-language"></i>
                <span class="course-level-badge">${course.level}</span>
                ${isLocked ? '<div class="locked-overlay"><i class="fas fa-lock"></i> Complete previous level first</div>' : ''}
            </div>
            <div class="course-body">
                <h3>${course.title}</h3>
                <p>${course.description}</p>
                
                <div class="course-stats">
                    <div class="stat-item">
                        <i class="fas fa-clock"></i>
                        <span>${course.duration_hours} hours</span>
                    </div>
                    <div class="stat-item">
                        <i class="fas fa-signal"></i>
                        <span>Level ${course.level}</span>
                    </div>
                    ${course.prerequisite_level ? `
                    <div class="stat-item">
                        <i class="fas fa-check-circle"></i>
                        <span>Requires ${course.prerequisite_level}</span>
                    </div>
                    ` : ''}
                    <div class="stat-item">
                        <i class="fas fa-infinity"></i>
                        <span>Included in subscription</span>
                    </div>
                </div>
                
                <div class="course-price">
                    <span class="price-label">Access Level:</span>
                    <span class="price-value" style="font-size: 1.3rem; color: #10B981;">
                        ${isLocked ? '🔒 Locked' : '✓ Available'}
                    </span>
                </div>
                
                <div class="course-actions">
                    ${canAccess && !isLocked ? `
                        <button class="btn-enroll btn-enrolled" onclick="viewCourse(${course.id})">
                            <i class="fas fa-play-circle"></i> Start Learning
                        </button>
                    ` : isLocked ? `
                        <button class="btn-enroll" disabled>
                            <i class="fas fa-lock"></i> Complete ${course.prerequisite_level} First
                        </button>
                    ` : `
                        <button class="btn-enroll" disabled style="background: #EF4444;">
                            <i class="fas fa-exclamation-circle"></i> Subscription ${subscriptionStatus}
                        </button>
                    `}
                </div>
            </div>
        </div>
        `;
    }).join('');
}

// Remove subscribe function - no enrollment needed
// View course (redirect to dashboard)
function viewCourse(courseId) {
    window.location.href = '../dashboard/index.html';
}

// Search functionality
function initSearch() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', function(e) {
            const searchTerm = e.target.value.toLowerCase();
            const courseCards = document.querySelectorAll('.browse-course-card');
            
            courseCards.forEach(card => {
                const title = card.querySelector('h3').textContent.toLowerCase();
                const description = card.querySelector('p').textContent.toLowerCase();
                
                if (title.includes(searchTerm) || description.includes(searchTerm)) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    }
}

// Mobile menu toggle
function initMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.querySelector('.sidebar');
    
    if (menuToggle) {
        menuToggle.addEventListener('click', function() {
            sidebar.classList.toggle('active');
        });
    }
    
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
            
            localStorage.removeItem('authToken');
            sessionStorage.removeItem('authToken');
            localStorage.removeItem('user');
            
            window.location.href = '../auth/login.html';
        });
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    loadUserData();
    loadCourses();
    initSearch();
    initMobileMenu();
    initLogout();
});
