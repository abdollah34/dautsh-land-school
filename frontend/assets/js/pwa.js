// PWA Installation and Service Worker Management
class PWAInstaller {
  constructor() {
    this.deferredPrompt = null;
    this.isInstalled = false;
    this.init();
  }

  init() {
    // Register service worker
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/frontend/sw.js')
          .then((registration) => {
            console.log('SW registered: ', registration);
          })
          .catch((registrationError) => {
            console.log('SW registration failed: ', registrationError);
          });
      });
    }

    // Handle install prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e;
      this.showInstallButton();
    });

    // Handle app installed
    window.addEventListener('appinstalled', () => {
      console.log('PWA was installed');
      this.isInstalled = true;
      this.hideInstallButton();
    });

    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      this.isInstalled = true;
    }

    // Create install UI
    this.createInstallUI();
  }

  createInstallUI() {
    // Create install button
    const installButton = document.createElement('button');
    installButton.id = 'install-button';
    installButton.innerHTML = `
      <i class="fas fa-download"></i>
      Install App
    `;
    installButton.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      padding: 12px 20px;
      border-radius: 50px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 4px 15px rgba(0,0,0,0.2);
      z-index: 1000;
      display: none;
      align-items: center;
      gap: 8px;
      transition: all 0.3s ease;
    `;

    installButton.addEventListener('mouseover', () => {
      installButton.style.transform = 'translateY(-2px)';
      installButton.style.boxShadow = '0 6px 20px rgba(0,0,0,0.3)';
    });

    installButton.addEventListener('mouseout', () => {
      installButton.style.transform = 'translateY(0)';
      installButton.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
    });

    installButton.addEventListener('click', () => {
      this.installPWA();
    });

    document.body.appendChild(installButton);

    // Create install banner for mobile
    const installBanner = document.createElement('div');
    installBanner.id = 'install-banner';
    installBanner.innerHTML = `
      <div class="install-banner-content">
        <div class="install-banner-text">
          <div class="install-banner-title">Install Dautsh Land School</div>
          <div class="install-banner-subtitle">Get the full app experience</div>
        </div>
        <div class="install-banner-actions">
          <button id="install-banner-button" class="install-banner-install">
            <i class="fas fa-plus"></i>
            Install
          </button>
          <button id="install-banner-close" class="install-banner-close">
            <i class="fas fa-times"></i>
          </button>
        </div>
      </div>
    `;
    installBanner.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 12px 16px;
      z-index: 1001;
      display: none;
      box-shadow: 0 2px 10px rgba(0,0,0,0.2);
    `;

    const bannerStyle = document.createElement('style');
    bannerStyle.textContent = `
      .install-banner-content {
        display: flex;
        align-items: center;
        justify-content: space-between;
        max-width: 1200px;
        margin: 0 auto;
      }
      .install-banner-title {
        font-weight: 600;
        font-size: 14px;
      }
      .install-banner-subtitle {
        font-size: 12px;
        opacity: 0.9;
      }
      .install-banner-actions {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .install-banner-install, .install-banner-close {
        background: rgba(255,255,255,0.2);
        border: 1px solid rgba(255,255,255,0.3);
        color: white;
        padding: 8px 12px;
        border-radius: 20px;
        font-size: 12px;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 4px;
      }
      .install-banner-install:hover, .install-banner-close:hover {
        background: rgba(255,255,255,0.3);
      }
    `;
    document.head.appendChild(bannerStyle);

    document.body.appendChild(installBanner);

    // Event listeners for banner
    document.getElementById('install-banner-button').addEventListener('click', () => {
      this.installPWA();
    });

    document.getElementById('install-banner-close').addEventListener('click', () => {
      this.hideInstallBanner();
    });
  }

  showInstallButton() {
    const installButton = document.getElementById('install-button');
    if (installButton && !this.isInstalled) {
      installButton.style.display = 'flex';
    }
  }

  hideInstallButton() {
    const installButton = document.getElementById('install-button');
    if (installButton) {
      installButton.style.display = 'none';
    }
  }

  showInstallBanner() {
    const installBanner = document.getElementById('install-banner');
    if (installBanner && !this.isInstalled && this.isMobile()) {
      installBanner.style.display = 'block';
      // Add padding to body to account for banner
      document.body.style.paddingTop = '60px';
    }
  }

  hideInstallBanner() {
    const installBanner = document.getElementById('install-banner');
    if (installBanner) {
      installBanner.style.display = 'none';
      document.body.style.paddingTop = '0';
    }
  }

  async installPWA() {
    if (this.deferredPrompt) {
      this.deferredPrompt.prompt();
      const { outcome } = await this.deferredPrompt.userChoice;
      
      if (outcome === 'accepted') {
        console.log('User accepted the install prompt');
      } else {
        console.log('User dismissed the install prompt');
      }
      
      this.deferredPrompt = null;
      this.hideInstallButton();
      this.hideInstallBanner();
    }
  }

  isMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }

  // Check for updates
  checkForUpdates() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then((registration) => {
        registration.update();
      });
    }
  }
}

// Initialize PWA when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  const pwaInstaller = new PWAInstaller();
  
  // Show install prompt after a delay
  setTimeout(() => {
    if (!pwaInstaller.isInstalled) {
      pwaInstaller.showInstallBanner();
    }
  }, 5000);
  
  // Check for updates every 30 minutes
  setInterval(() => {
    pwaInstaller.checkForUpdates();
  }, 30 * 60 * 1000);
});

// Export for use in other scripts
window.PWAInstaller = PWAInstaller;