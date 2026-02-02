// Schedule Page JavaScript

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

// Week navigation
let currentWeekOffset = 0;

document.getElementById('prevWeek').addEventListener('click', () => {
    currentWeekOffset--;
    loadSchedule();
});

document.getElementById('nextWeek').addEventListener('click', () => {
    currentWeekOffset++;
    loadSchedule();
});

// Modal handlers
const modal = document.getElementById('joinModal');
const closeModal = document.getElementById('closeModal');
const cancelJoin = document.getElementById('cancelJoin');

closeModal.addEventListener('click', () => {
    modal.classList.remove('active');
});

cancelJoin.addEventListener('click', () => {
    modal.classList.remove('active');
});

modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.remove('active');
    }
});

// Get week dates (Monday to Friday, 4 class days)
function getWeekDates(offset = 0) {
    const today = new Date();
    const currentDay = today.getDay();
    
    // If Saturday (6) or Sunday (0), show next week's Monday
    // Otherwise show current week's Monday
    let diff;
    if (currentDay === 0) {
        diff = 1; // Sunday -> next Monday
    } else if (currentDay === 6) {
        diff = 2; // Saturday -> next Monday
    } else {
        diff = 1 - currentDay; // Get this week's Monday
    }
    
    const monday = new Date(today);
    monday.setDate(today.getDate() + diff + (offset * 7));
    
    const classDays = ['Monday', 'Tuesday', 'Thursday', 'Friday'];
    const dates = [];
    
    classDays.forEach((dayName, index) => {
        const date = new Date(monday);
        let daysToAdd = 0;
        
        switch(dayName) {
            case 'Monday': daysToAdd = 0; break;
            case 'Tuesday': daysToAdd = 1; break;
            case 'Thursday': daysToAdd = 3; break;
            case 'Friday': daysToAdd = 4; break;
        }
        
        date.setDate(monday.getDate() + daysToAdd);
        dates.push({
            dayName,
            date,
            dateString: date.toISOString().split('T')[0]
        });
    });
    
    return dates;
}

// Format week range
function formatWeekRange(dates) {
    const firstDate = dates[0].date;
    const lastDate = dates[dates.length - 1].date;
    
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    return `${firstDate.toLocaleDateString('en-US', options)} - ${lastDate.toLocaleDateString('en-US', options)}`;
}

// Check if date is today
function isToday(date) {
    const today = new Date();
    return date.toDateString() === today.toDateString();
}

// Load schedule
async function loadSchedule() {
    const weekDates = getWeekDates(currentWeekOffset);
    
    // Update week display
    document.getElementById('currentWeek').textContent = formatWeekRange(weekDates);
    
    try {
        const response = await fetch(`${API_URL}/courses/my-courses.php?user_id=${userId}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();
        
        if (data.success) {
            const courses = data.courses || [];
            displaySchedule(weekDates, courses);
            updateStats(weekDates, courses);
        } else {
            showError('Failed to load schedule');
        }
    } catch (error) {
        console.error('Error loading schedule:', error);
        showError('Failed to load schedule');
    }
}

// Display schedule
function displaySchedule(weekDates, courses) {
    const container = document.getElementById('scheduleGrid');
    
    // Collect all live classes from all courses
    const allClasses = [];
    courses.forEach(course => {
        if (course.live_classes) {
            course.live_classes.forEach(cls => {
                allClasses.push({
                    ...cls,
                    course_title: course.title,
                    course_level: course.level
                });
            });
        }
    });
    
    container.innerHTML = weekDates.map(({ dayName, date, dateString }) => {
        const today = isToday(date);
        
        // Filter classes for this day
        const dayClasses = allClasses.filter(cls => {
            const classDate = new Date(cls.scheduled_time);
            return classDate.toDateString() === date.toDateString();
        });
        
        // Sort by time
        dayClasses.sort((a, b) => new Date(a.scheduled_time) - new Date(b.scheduled_time));
        
        return `
            <div class="day-card ${today ? 'today' : ''}">
                <div class="day-header">
                    <div class="day-name">${dayName}</div>
                    <div class="day-date">${formatDate(date)}</div>
                </div>
                <div class="day-content">
                    ${dayClasses.length > 0 ? 
                        dayClasses.map(cls => renderClassItem(cls, date)).join('') :
                        `<div class="no-classes">
                            <i class="fas fa-calendar-times"></i>
                            <p>No classes scheduled</p>
                        </div>`
                    }
                </div>
            </div>
        `;
    }).join('');
}

// Render class item
function renderClassItem(cls, dayDate) {
    const classDate = new Date(cls.scheduled_time);
    const now = new Date();
    const timeDiff = classDate - now;
    const minutesUntil = Math.floor(timeDiff / 60000);
    
    let status = 'upcoming';
    let statusText = 'Upcoming';
    let canJoin = false;
    
    if (minutesUntil <= 0 && minutesUntil > -cls.duration) {
        status = 'live';
        statusText = 'Live Now';
        canJoin = true;
    } else if (minutesUntil > 0 && minutesUntil <= 15) {
        status = 'starting-soon';
        statusText = `Starts in ${minutesUntil} min`;
        canJoin = true;
    }
    
    const time = classDate.toLocaleTimeString('en-GB', { 
        hour: '2-digit', 
        minute: '2-digit',
        timeZone: 'Europe/Berlin', // GMT+1
        hour12: false // Use 24-hour format
    });
    
    return `
        <div class="class-item">
            <div class="class-time">
                <i class="fas fa-clock"></i>
                ${time}
            </div>
            <div class="class-name">${cls.title}</div>
            <div class="class-course">
                <span style="background: linear-gradient(135deg, #FF6B35 0%, #F7931E 100%); color: white; padding: 2px 8px; border-radius: 10px; font-size: 11px; font-weight: 600;">
                    ${cls.course_level.toUpperCase()}
                </span>
                ${cls.course_title}
            </div>
            <div class="class-status ${status}">
                ${status === 'live' ? '<span class="pulse"></span>' : ''}
                ${statusText}
            </div>
            <div class="class-meta">
                <span><i class="fas fa-hourglass-half"></i>${cls.duration} min</span>
            </div>
            <div class="class-actions">
                ${canJoin && cls.meeting_link ? 
                    `<button class="btn-small btn-join" onclick="showJoinModal(${cls.id}, '${cls.title}', '${cls.course_title}', '${classDate.toISOString()}', '${time}', ${cls.duration}, '${cls.meeting_link}')">
                        <i class="fas fa-video"></i> Join
                    </button>` :
                    `<button class="btn-small btn-disabled" disabled>
                        <i class="fas fa-lock"></i> Not Available
                    </button>`
                }
            </div>
        </div>
    `;
}

// Show join modal
window.showJoinModal = function(classId, className, courseName, classDate, classTime, duration, meetingLink) {
    document.getElementById('modalClassName').textContent = className;
    document.getElementById('modalCourseName').textContent = courseName;
    document.getElementById('modalClassDate').textContent = formatDate(new Date(classDate));
    document.getElementById('modalClassTime').textContent = classTime;
    document.getElementById('modalClassDuration').textContent = `${duration} minutes`;
    document.getElementById('confirmJoin').href = meetingLink;
    
    modal.classList.add('active');
};

// Update stats
function updateStats(weekDates, courses) {
    // Count classes this week
    let totalClasses = 0;
    let nextClass = null;
    const now = new Date();
    
    courses.forEach(course => {
        if (course.live_classes) {
            course.live_classes.forEach(cls => {
                const classDate = new Date(cls.scheduled_time);
                const isThisWeek = weekDates.some(d => 
                    d.date.toDateString() === classDate.toDateString()
                );
                
                if (isThisWeek) {
                    totalClasses++;
                }
                
                // Find next upcoming class
                if (classDate > now) {
                    if (!nextClass || classDate < new Date(nextClass.scheduled_time)) {
                        nextClass = {
                            ...cls,
                            course_title: course.title
                        };
                    }
                }
            });
        }
    });
    
    document.getElementById('weekClassCount').textContent = 
        totalClasses === 0 ? 'No classes scheduled' :
        totalClasses === 1 ? '1 class scheduled' :
        `${totalClasses} classes scheduled`;
    
    if (nextClass) {
        const nextDate = new Date(nextClass.scheduled_time);
        const options = { 
            weekday: 'short', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'Europe/Berlin', // GMT+1
            hour12: false // 24-hour format
        };
        document.getElementById('nextClassInfo').textContent = 
            `${nextClass.title} - ${nextDate.toLocaleDateString('en-US', options)}`;
    } else {
        document.getElementById('nextClassInfo').textContent = 'No upcoming classes';
    }
}

// Format date
function formatDate(date) {
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

// Show error
function showError(message) {
    const container = document.getElementById('scheduleGrid');
    container.innerHTML = `
        <div class="loading-state">
            <i class="fas fa-exclamation-triangle" style="color: #dc3545;"></i>
            <p>${message}</p>
            <button onclick="loadSchedule()" class="btn btn-primary" style="margin-top: 16px;">
                <i class="fas fa-redo"></i> Retry
            </button>
        </div>
    `;
}

// Initialize
loadSchedule();

// Refresh every minute to update "starting soon" status
setInterval(() => {
    if (currentWeekOffset === 0) {
        loadSchedule();
    }
}, 60000);
