/**
 * Notification System JavaScript
 * Handles real-time notifications for exercise results, class reminders, etc.
 */

class NotificationSystem {
    constructor() {
        this.notifications = [];
        this.isDropdownOpen = false;
        this.userId = this.getUserId();
        this.pollInterval = 30000; // 30 seconds
        this.pollTimer = null;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadNotifications();
        this.startPolling();
    }

    getUserId() {
        // Get user ID from localStorage or token
        const token = localStorage.getItem('authToken');
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                return payload.user_id || 1;
            } catch (e) {
                console.log('Error parsing token, using default user ID');
            }
        }
        return 1; // Default user ID for testing
    }

    setupEventListeners() {
        const notificationBtn = document.querySelector('.notification-btn');
        if (!notificationBtn) {
            console.error('Cannot setup notification event listeners: button not found');
            return;
        }

        console.log('Setting up notification event listeners');

        // Toggle dropdown
        notificationBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            console.log('Notification button clicked');
            this.toggleDropdown();
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.notification-dropdown') && !e.target.closest('.notification-btn')) {
                this.closeDropdown();
            }
        });

        // Clear all notifications
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('notification-clear')) {
                this.clearAllNotifications();
            }
        });
    }

    async loadNotifications() {
        try {
            console.log('Loading notifications for user:', this.userId);
            const response = await fetch(`http://localhost:8000/backend/api/notifications/get.php?user_id=${this.userId}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log('Notification data received:', data);
            
            if (data.success) {
                this.notifications = data.notifications || [];
                this.updateNotificationBadge(data.unread_count || 0);
                this.renderNotifications();
                console.log('Notifications loaded successfully:', this.notifications.length);
            } else {
                console.error('Failed to load notifications:', data.message);
            }
        } catch (error) {
            console.error('Error loading notifications:', error);
            this.showOfflineNotifications();
        }
    }

    updateNotificationBadge(count) {
        console.log('Updating badge with count:', count);
        const badge = document.querySelector('.notification-btn .badge');
        if (badge) {
            badge.textContent = count;
            if (count === 0) {
                badge.classList.add('zero');
            } else {
                badge.classList.remove('zero');
            }
            console.log('Badge updated successfully');
        } else {
            console.error('Badge element not found');
        }
    }

    toggleDropdown() {
        if (!this.isDropdownOpen) {
            this.showDropdown();
        } else {
            this.closeDropdown();
        }
    }

    showDropdown() {
        console.log('Showing notification dropdown');
        this.createDropdownIfNotExists();
        const dropdown = document.querySelector('.notification-dropdown');
        if (dropdown) {
            dropdown.classList.add('show');
            this.isDropdownOpen = true;
            console.log('Dropdown shown successfully');
        } else {
            console.error('Failed to create or find dropdown element');
        }
    }

    closeDropdown() {
        const dropdown = document.querySelector('.notification-dropdown');
        if (dropdown) {
            dropdown.classList.remove('show');
            this.isDropdownOpen = false;
        }
    }

    createDropdownIfNotExists() {
        let dropdown = document.querySelector('.notification-dropdown');
        if (!dropdown) {
            console.log('Creating notification dropdown');
            const notificationBtn = document.querySelector('.notification-btn');
            if (!notificationBtn) {
                console.error('Cannot create dropdown: notification button not found');
                return;
            }
            
            const container = notificationBtn.parentElement;
            
            dropdown = document.createElement('div');
            dropdown.className = 'notification-dropdown';
            container.style.position = 'relative';
            container.appendChild(dropdown);
            console.log('Dropdown created and appended');
            
            // Render notifications immediately after creating dropdown
            this.renderNotifications();
        } else {
            console.log('Dropdown already exists');
        }
    }

    renderNotifications() {
        const dropdown = document.querySelector('.notification-dropdown');
        if (!dropdown) {
            console.log('No dropdown found, cannot render notifications');
            return;
        }

        const hasNotifications = this.notifications.length > 0;
        console.log('Rendering notifications:', hasNotifications ? this.notifications.length : 'none');
        
        dropdown.innerHTML = `
            <div class="notification-header">
                <h3>Notifications</h3>
                ${hasNotifications ? '<button class="notification-clear">Clear All</button>' : ''}
            </div>
            <div class="notification-list">
                ${hasNotifications ? this.renderNotificationItems() : this.renderEmptyState()}
            </div>
        `;

        // Add click handlers for notification items
        dropdown.querySelectorAll('.notification-item').forEach(item => {
            item.addEventListener('click', () => {
                const notificationId = item.dataset.id;
                this.markAsRead(notificationId);
            });
        });
    }

    renderNotificationItems() {
        return this.notifications.map(notification => `
            <div class="notification-item ${notification.is_read ? '' : 'unread'}" data-id="${notification.id}">
                <div class="notification-content">
                    <div class="notification-icon ${notification.type}">
                        ${this.getNotificationIcon(notification.type)}
                    </div>
                    <div class="notification-text">
                        <p class="notification-title">${notification.title}</p>
                        <p class="notification-message">${notification.message}</p>
                        <span class="notification-time">${notification.time_ago}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    renderEmptyState() {
        return `
            <div class="notification-empty">
                <i class="fas fa-bell-slash"></i>
                <p>No notifications yet</p>
                <small>Complete exercises and attend classes to receive updates!</small>
            </div>
        `;
    }

    getNotificationIcon(type) {
        const icons = {
            'exercise_result': 'fas fa-check-circle',
            'class_reminder': 'fas fa-clock',
            'achievement': 'fas fa-trophy',
            'system': 'fas fa-info-circle'
        };
        return `<i class="${icons[type] || icons.system}"></i>`;
    }

    async markAsRead(notificationId) {
        try {
            const response = await fetch('http://localhost:8000/backend/api/notifications/mark-read.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    notification_id: parseInt(notificationId),
                    user_id: this.userId
                })
            });

            if (response.ok) {
                // Update local notification state
                const notification = this.notifications.find(n => n.id == notificationId);
                if (notification && !notification.is_read) {
                    notification.is_read = true;
                    const unreadCount = this.notifications.filter(n => !n.is_read).length;
                    this.updateNotificationBadge(unreadCount);
                    this.renderNotifications();
                }
            }
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    }

    async clearAllNotifications() {
        // Mark all unread notifications as read
        const unreadNotifications = this.notifications.filter(n => !n.is_read);
        
        for (const notification of unreadNotifications) {
            await this.markAsRead(notification.id);
        }
        
        this.updateNotificationBadge(0);
        this.renderNotifications();
    }

    startPolling() {
        // Poll for new notifications every 30 seconds
        this.pollTimer = setInterval(() => {
            this.loadNotifications();
        }, this.pollInterval);
    }

    stopPolling() {
        if (this.pollTimer) {
            clearInterval(this.pollTimer);
            this.pollTimer = null;
        }
    }

    showOfflineNotifications() {
        // Show a simple offline message
        this.notifications = [
            {
                id: 1,
                type: 'system',
                title: 'Offline Mode',
                message: 'You are currently offline. Notifications will update when you reconnect.',
                time_ago: 'now',
                is_read: false
            }
        ];
        
        this.updateNotificationBadge(1);
        this.renderNotifications();
    }

    // Public method to manually refresh notifications (called after exercise completion)
    async refreshNotifications() {
        console.log('Manually refreshing notifications...');
        await this.loadNotifications();
        
        // Show brief visual feedback
        const badge = document.querySelector('.notification-btn .badge');
        if (badge) {
            badge.style.animation = 'pulse 0.5s ease-in-out';
            setTimeout(() => {
                badge.style.animation = '';
            }, 500);
        }
    }

    // Public method to add a new notification (for when exercise is completed)
    addExerciseResultNotification(exerciseTitle, score, totalPoints, passed) {
        const percentage = Math.round((score / totalPoints) * 100);
        const message = passed 
            ? `Congratulations! You scored ${score}/${totalPoints} points (${percentage}%) and passed the exercise!`
            : `You scored ${score}/${totalPoints} points (${percentage}%). Keep practicing to improve!`;

        const notification = {
            id: Date.now(), // Temporary ID
            type: 'exercise_result',
            title: `Exercise Completed: ${exerciseTitle}`,
            message: message,
            time_ago: 'just now',
            is_read: false
        };

        this.notifications.unshift(notification);
        const unreadCount = this.notifications.filter(n => !n.is_read).length;
        this.updateNotificationBadge(unreadCount);
        this.renderNotifications();

        // Show a brief success animation on the notification button
        const badge = document.querySelector('.notification-btn .badge');
        if (badge) {
            badge.style.animation = 'pulse 0.5s ease-in-out';
            setTimeout(() => {
                badge.style.animation = 'pulse 2s infinite';
            }, 500);
        }
    }

    destroy() {
        this.stopPolling();
        const dropdown = document.querySelector('.notification-dropdown');
        if (dropdown) {
            dropdown.remove();
        }
    }
}

// Initialize notification system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, checking for notification button...');
    
    // Check if notification button exists
    const notificationBtn = document.querySelector('.notification-btn');
    if (!notificationBtn) {
        console.error('Notification button not found on this page');
        return;
    }
    
    console.log('Notification button found, initializing system...');
    
    // Initialize after a brief delay to ensure all elements are ready
    setTimeout(() => {
        try {
            if (typeof window.notificationSystem === 'undefined') {
                console.log('Creating new notification system instance');
                window.notificationSystem = new NotificationSystem();
            } else {
                console.log('Notification system already exists');
            }
        } catch (error) {
            console.error('Error initializing notification system:', error);
        }
    }, 100);
});

// Clean up when page unloads
window.addEventListener('beforeunload', () => {
    if (window.notificationSystem) {
        window.notificationSystem.destroy();
    }
});