/**
 * Settings Page JavaScript
 * Handles tab switching, form submissions, and user preferences
 */

class SettingsManager {
    constructor() {
        this.currentTab = 'profile';
        this.userData = {};
        
        this.init();
    }

    init() {
        this.setupTabSwitching();
        this.loadUserData();
        this.setupFormHandlers();
        this.setupToggleSwitches();
        this.setupMobileSidebar();
    }

    setupTabSwitching() {
        const navItems = document.querySelectorAll('.settings-nav-item');
        const tabs = document.querySelectorAll('.settings-tab');

        navItems.forEach(item => {
            item.addEventListener('click', () => {
                const tabId = item.getAttribute('data-tab');
                this.switchTab(tabId);
            });
        });
    }

    switchTab(tabId) {
        // Remove active class from all nav items and tabs
        document.querySelectorAll('.settings-nav-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelectorAll('.settings-tab').forEach(tab => {
            tab.classList.remove('active');
        });

        // Add active class to selected nav item and tab
        document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
        document.getElementById(`${tabId}-tab`).classList.add('active');

        this.currentTab = tabId;
    }

    async loadUserData() {
        try {
            // Get user data from localStorage or API
            const storedUser = localStorage.getItem('user') || sessionStorage.getItem('user');
            if (storedUser) {
                this.userData = JSON.parse(storedUser);
                this.populateUserForm();
            }

            // Update user name in header
            const userName = document.getElementById('userName');
            if (userName && this.userData.full_name) {
                userName.textContent = this.userData.full_name;
            }

            // Update profile picture
            const profilePicture = document.getElementById('profilePicture');
            if (profilePicture && this.userData.full_name) {
                profilePicture.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(this.userData.full_name)}&background=FF6B35&color=fff`;
            }
        } catch (error) {
            console.error('Error loading user data:', error);
        }
    }

    populateUserForm() {
        if (this.userData.full_name) {
            const nameParts = this.userData.full_name.split(' ');
            const firstNameInput = document.getElementById('firstName');
            const lastNameInput = document.getElementById('lastName');
            
            if (firstNameInput && nameParts[0]) {
                firstNameInput.value = nameParts[0];
            }
            if (lastNameInput && nameParts[1]) {
                lastNameInput.value = nameParts.slice(1).join(' ');
            }
        }

        if (this.userData.email) {
            const emailInput = document.getElementById('email');
            if (emailInput) {
                emailInput.value = this.userData.email;
            }
        }
    }

    setupFormHandlers() {
        // Profile form handler
        const profileForm = document.getElementById('profileForm');
        if (profileForm) {
            profileForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveProfile();
            });
        }

        // Logout handler
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.logout();
            });
        }
    }

    setupToggleSwitches() {
        const toggles = document.querySelectorAll('.toggle-switch input');
        toggles.forEach(toggle => {
            toggle.addEventListener('change', (e) => {
                this.handleToggleChange(e.target);
            });
        });
    }

    setupMobileSidebar() {
        const menuToggle = document.getElementById('menuToggle');
        const sidebar = document.querySelector('.sidebar');
        
        if (menuToggle && sidebar) {
            menuToggle.addEventListener('click', () => {
                sidebar.classList.toggle('active');
            });
        }
    }

    async saveProfile() {
        try {
            const formData = new FormData(document.getElementById('profileForm'));
            const profileData = Object.fromEntries(formData.entries());

            // Show loading state
            const submitBtn = document.querySelector('#profileForm button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
            submitBtn.disabled = true;

            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));

            // Update userData
            this.userData = { ...this.userData, ...profileData };
            this.userData.full_name = `${profileData.firstName} ${profileData.lastName}`.trim();

            // Save to localStorage
            localStorage.setItem('user', JSON.stringify(this.userData));

            // Update UI
            this.loadUserData();

            // Show success message
            this.showNotification('Profile updated successfully!', 'success');

            // Reset button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;

        } catch (error) {
            console.error('Error saving profile:', error);
            this.showNotification('Failed to update profile. Please try again.', 'error');
        }
    }

    handleToggleChange(toggle) {
        const setting = toggle.closest('.notification-setting') || toggle.closest('.privacy-setting');
        if (setting) {
            const settingName = setting.querySelector('.setting-info span')?.textContent || 'Setting';
            const isEnabled = toggle.checked;
            
            console.log(`${settingName} ${isEnabled ? 'enabled' : 'disabled'}`);
            
            // Here you would typically save this preference to a backend
            this.showNotification(
                `${settingName} ${isEnabled ? 'enabled' : 'disabled'}`, 
                'info'
            );
        }
    }

    logout() {
        if (confirm('Are you sure you want to logout?')) {
            // Clear stored data
            localStorage.removeItem('authToken');
            localStorage.removeItem('user');
            sessionStorage.removeItem('authToken');
            sessionStorage.removeItem('user');

            // Redirect to login page
            window.location.href = 'auth/login.html';
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `settings-notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close">
                <i class="fas fa-times"></i>
            </button>
        `;

        // Add to page
        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            notification.remove();
        }, 5000);

        // Close button handler
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.remove();
        });
    }

    // Public methods for external access
    changePassword() {
        // Implementation for password change
        console.log('Change password functionality');
        this.showNotification('Password change feature coming soon!', 'info');
    }

    enable2FA() {
        // Implementation for 2FA setup
        console.log('2FA setup functionality');
        this.showNotification('2FA setup feature coming soon!', 'info');
    }

    downloadData() {
        // Implementation for data download
        console.log('Download data functionality');
        this.showNotification('Data download started!', 'success');
    }

    deleteAccount() {
        if (confirm('Are you sure you want to permanently delete your account? This action cannot be undone.')) {
            console.log('Delete account functionality');
            this.showNotification('Account deletion feature coming soon!', 'info');
        }
    }
}

// Initialize settings manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.settingsManager = new SettingsManager();

    // Add event listeners for buttons that need special handling
    document.addEventListener('click', (e) => {
        if (e.target.matches('.btn-outline') || e.target.closest('.btn-outline')) {
            const btn = e.target.matches('.btn-outline') ? e.target : e.target.closest('.btn-outline');
            const text = btn.textContent.trim();
            
            switch (text) {
                case 'Change Password':
                    window.settingsManager.changePassword();
                    break;
                case 'Download':
                case 'Download My Data':
                    window.settingsManager.downloadData();
                    break;
                case 'Generate Avatar':
                    const profilePic = document.getElementById('profilePicture');
                    if (profilePic) {
                        const randomBg = ['FF6B35', '4ECDC4', '45B7D1', 'F9CA24', 'F0932B', 'EB4D4B'][Math.floor(Math.random() * 6)];
                        profilePic.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(window.settingsManager.userData.full_name || 'User')}&background=${randomBg}&color=fff`;
                        window.settingsManager.showNotification('Avatar updated!', 'success');
                    }
                    break;
            }
        }
        
        if (e.target.matches('.btn-primary') || e.target.closest('.btn-primary')) {
            const btn = e.target.matches('.btn-primary') ? e.target : e.target.closest('.btn-primary');
            const text = btn.textContent.trim();
            
            switch (text) {
                case 'Enable 2FA':
                    window.settingsManager.enable2FA();
                    break;
            }
        }
        
        if (e.target.matches('.btn-danger') || e.target.closest('.btn-danger')) {
            const btn = e.target.matches('.btn-danger') ? e.target : e.target.closest('.btn-danger');
            const text = btn.textContent.trim();
            
            switch (text) {
                case 'Delete Account':
                    window.settingsManager.deleteAccount();
                    break;
            }
        }
    });
});

// Add notification styles dynamically
const style = document.createElement('style');
style.textContent = `
    .settings-notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--white);
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        padding: 1rem;
        display: flex;
        align-items: center;
        gap: 1rem;
        z-index: 1000;
        min-width: 300px;
        border-left: 4px solid;
        animation: slideInRight 0.3s ease;
    }
    
    .settings-notification.success { border-left-color: #10b981; }
    .settings-notification.error { border-left-color: #ef4444; }
    .settings-notification.info { border-left-color: #3b82f6; }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        flex: 1;
    }
    
    .notification-content i {
        color: inherit;
    }
    
    .settings-notification.success .notification-content i { color: #10b981; }
    .settings-notification.error .notification-content i { color: #ef4444; }
    .settings-notification.info .notification-content i { color: #3b82f6; }
    
    .notification-close {
        background: none;
        border: none;
        color: var(--text-muted);
        cursor: pointer;
        padding: 0.25rem;
    }
    
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);