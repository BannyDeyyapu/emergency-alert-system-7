// Custom Toast Notification System
class ToastNotification {
  constructor() {
    this.container = document.createElement('div');
    this.container.className = 'toast-container';
    
    // Add toast container styles dynamically
    const style = document.createElement('style');
    style.textContent = `
      .toast-container {
        position: fixed;
        bottom: 2rem;
        right: 2rem;
        display: flex;
        flex-direction: column;
        gap: 1rem;
        z-index: 9999;
      }
      .toast {
        background: var(--bg-card);
        border-left: 4px solid var(--primary);
        border-radius: var(--radius-sm);
        padding: 1rem 1.5rem;
        min-width: 300px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.5);
        color: white;
        backdrop-filter: blur(10px);
        animation: slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        display: flex;
        align-items: flex-start;
        gap: 1rem;
      }
      .toast.hiding {
        animation: slideOutRight 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      .toast-icon { margin-top: 0.2rem; }
      .toast-content h4 { margin: 0 0 0.25rem 0; font-size: 1rem; display: flex; align-items: center; gap: 0.5rem; }
      .toast-content p { margin: 0; font-size: 0.875rem; color: var(--text-muted); }
      .toast-close {
        background: none;
        border: none;
        color: var(--text-muted);
        cursor: pointer;
        padding: 0;
        margin-left: auto;
      }
      .toast-close:hover { color: white; }
      
      @keyframes slideInRight {
        from { transform: translateX(120%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
      @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(120%); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
    document.body.appendChild(this.container);
  }

  show(title, message, type = 'info', duration = 8000) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    
    let color = 'var(--primary)';
    let icon = 'info';
    
    if (type === 'high') { color = '#ef4444'; icon = 'alert-triangle'; }
    if (type === 'medium') { color = '#f59e0b'; icon = 'alert-circle'; }
    if (type === 'low') { color = '#3b82f6'; icon = 'info'; }
    
    toast.style.borderLeftColor = color;

    toast.innerHTML = `
      <div class="toast-icon" style="color: ${color}">
        <i data-lucide="${icon}"></i>
      </div>
      <div class="toast-content">
        <h4>${title}</h4>
        <p>${message}</p>
      </div>
      <button class="toast-close"><i data-lucide="x" style="width: 16px; height: 16px;"></i></button>
    `;

    this.container.appendChild(toast);
    
    // Re-init lucide for this toast
    if (window.lucide) {
      window.lucide.createIcons();
    }

    const closeBtn = toast.querySelector('.toast-close');
    
    const removeToast = () => {
      toast.classList.add('hiding');
      toast.addEventListener('animationend', () => {
        toast.remove();
      });
    };

    closeBtn.addEventListener('click', removeToast);

    if (duration > 0) {
      setTimeout(removeToast, duration);
    }
  }
}

export const toastNotifier = new ToastNotification();
