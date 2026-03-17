import { listenToAlerts, updateAlertStatus } from './firebaseData.js';
import { toastNotifier } from './toast.js';

document.addEventListener('DOMContentLoaded', () => {
  // Session Access Check
  if (sessionStorage.getItem('staffLoggedIn') !== 'true') {
    window.location.href = '/login.html';
    return;
  }

  lucide.createIcons();

  const alertsGrid = document.getElementById('alerts-grid');
  const statusFilter = document.getElementById('filter-status');
  const priorityFilter = document.getElementById('filter-priority');

  let allAlerts = [];
  let isInitialLoad = true;

  // Listen to real-time updates from Firebase
  try {
    listenToAlerts((alerts) => {
      // Find completely new alerts (only pending ones) to trigger a notification
      if (!isInitialLoad) {
        const newAlerts = alerts.filter(a => a.status === 'pending' && !allAlerts.find(oa => oa.id === a.id));
        
        let triggerHighPriority = false;
        let playSound = false;
        
        newAlerts.forEach(alert => {
          // Play a native browser notification if permitted
          if (Notification.permission === 'granted') {
            new Notification('New Emergency Alert', {
              body: `${capitalize(alert.type)} in ${alert.roomNumber}`,
              icon: '/vite.svg'
            });
          }
          // Show on-screen toast
          toastNotifier.show(
            `New ${capitalize(alert.type)} Alert!`, 
            `Room: ${alert.roomNumber} - Priority: ${alert.priority.toUpperCase()}`, 
            alert.priority
          );

          playSound = true;
          if (alert.priority === 'high') {
            triggerHighPriority = true;
          }
        });

        if (playSound) {
          playAlertSound(triggerHighPriority);
        }
      }

      allAlerts = alerts;
      
      // Update stats
      const statTotal = document.getElementById('stat-total');
      if (statTotal) {
        statTotal.textContent = allAlerts.length;
      }
      
      renderAlerts();
      isInitialLoad = false;
    });
  } catch (err) {
    alertsGrid.innerHTML = `<p style="color:red">Error connecting to database. Please check Firebase config.</p>`;
  }

  // Request native notification permissions
  if (Notification.permission !== 'granted' && Notification.permission !== 'denied') {
    document.addEventListener('click', () => {
      Notification.requestPermission();
    }, { once: true }); 
  }

  // Filter event listeners
  statusFilter.addEventListener('change', renderAlerts);
  priorityFilter.addEventListener('change', renderAlerts);

  // CSV Export Event Listener
  const exportBtn = document.getElementById('export-csv-btn');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      exportToCSV();
    });
  }

  // Audio Alert Generator
  function playAlertSound(isHighPriority) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    if (isHighPriority) {
      document.body.classList.add('critical-mode');
      osc.type = 'square';
      osc.frequency.setValueAtTime(800, ctx.currentTime); 
      osc.frequency.setValueAtTime(1200, ctx.currentTime + 0.5); 
      osc.frequency.setValueAtTime(800, ctx.currentTime + 1.0);
      gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
      osc.start();
      osc.stop(ctx.currentTime + 1.5); 
      
      setTimeout(() => {
        document.body.classList.remove('critical-mode');
      }, 4500); 
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime); // A5 note
      gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    }
  }

  function renderAlerts() {
    const sFilter = statusFilter.value;
    const pFilter = priorityFilter.value;

    const filtered = allAlerts.filter(alert => {
      const matchStatus = sFilter === 'all' || alert.status === sFilter;
      const matchPriority = pFilter === 'all' || alert.priority === pFilter;
      return matchStatus && matchPriority;
    });

    alertsGrid.innerHTML = '';

    if (filtered.length === 0) {
      alertsGrid.innerHTML = `<p style="color: var(--text-muted); grid-column: 1/-1;">No alerts found under current filters.</p>`;
      return;
    }

    filtered.forEach((alert, index) => {
      const card = document.createElement('div');
      card.className = 'alert-card';
      
      // Inject inline animation delay for staggered entry effect
      card.style.animation = `slideUpFade 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards`;
      card.style.animationDelay = `${index * 0.08}s`;
      card.style.opacity = '0'; // Start hidden for the animation
      
      const timeStr = alert.timestamp && alert.timestamp.toDate 
        ? alert.timestamp.toDate().toLocaleString() 
        : new Date().toLocaleString(); // Fallback for pending writes
        
      const priorityClass = `priority-${alert.priority}`;
      const typeClass = `type-${alert.type}`;

      let actionButtons = '';
      if (alert.status === 'pending') {
        actionButtons = `<button class="btn btn-progress" data-id="${alert.id}" data-action="in_progress">Acknowledge</button>`;
      } else if (alert.status === 'in_progress') {
        actionButtons = `<button class="btn btn-resolve" data-id="${alert.id}" data-action="resolved">Resolve</button>`;
      } else {
        actionButtons = `<span class="resolved-text"><i data-lucide="check-circle" style="width:16px;height:16px;"></i> Resolved</span>`;
      }

      card.innerHTML = `
        <div class="priority-indicator ${priorityClass}"></div>
        <div class="card-header">
          <div class="type-badge ${typeClass}">
            ${getIconForType(alert.type)}
            <span>${capitalize(alert.type)}</span>
          </div>
          <span class="timestamp">${timeStr}</span>
        </div>
        <div class="card-body">
          <p><span class="label">Location</span> <span class="value">${alert.roomNumber}</span></p>
          <p><span class="label">Priority</span> <span class="value ${priorityClass}" style="background:transparent; padding:0; box-shadow:none;">${alert.priority.toUpperCase()}</span></p>
          <p><span class="label">Status</span> <span class="value">${capitalize(alert.status.replace('_', ' '))}</span></p>
          ${alert.description ? `<p style="margin-top: 0.75rem;"><span class="label">Additional Details</span><span class="value" style="font-size: 0.9rem; opacity: 0.9;">${alert.description}</span></p>` : ''}
          ${alert.location ? `
            <div style="margin-top: 1rem; border-radius: 12px; overflow: hidden; border: 1px solid var(--border-color);">
              <iframe 
                width="100%" 
                height="120" 
                style="border:0;" 
                loading="lazy" 
                allowfullscreen 
                src="https://www.google.com/maps?q=${alert.location.lat},${alert.location.lng}&z=15&output=embed">
              </iframe>
            </div>
          ` : ''}
        </div>
        <div class="card-footer">
          ${actionButtons}
        </div>
      `;
      alertsGrid.appendChild(card);
    });
    
    lucide.createIcons();

    // Attach event listeners to new buttons
    document.querySelectorAll('.btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const id = e.target.getAttribute('data-id');
        const action = e.target.getAttribute('data-action');
        e.target.disabled = true;
        e.target.textContent = "Updating...";
        await updateAlertStatus(id, action);
      });
    });
  }

  function getIconForType(type) {
    if (type === 'critical') return `<i data-lucide="activity" style="width:16px;height:16px;"></i>`;
    if (type === 'fire') return `<i data-lucide="flame" style="width:16px;height:16px;"></i>`;
    if (type === 'staff') return `<i data-lucide="users" style="width:16px;height:16px;"></i>`;
    if (type === 'security') return `<i data-lucide="shield-alert" style="width:16px;height:16px;"></i>`;
    return '';
  }

  function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  // CSV Export Function
  function exportToCSV() {
    if (allAlerts.length === 0) {
      alert("No data to export.");
      return;
    }

    // Prepare headers
    const headers = [
      "ID",
      "Type",
      "Priority",
      "Location",
      "Status",
      "Timestamp",
      "Details",
      "Latitude",
      "Longitude"
    ];

    // Build rows
    const rows = allAlerts.map(alert => {
      const timeStr = alert.timestamp && alert.timestamp.toDate 
        ? alert.timestamp.toDate().toLocaleString() 
        : 'Unknown';
        
      const escapedDescription = alert.description ? `"${alert.description.replace(/"/g, '""')}"` : "";
      const lat = alert.location && alert.location.lat ? alert.location.lat : "";
      const lng = alert.location && alert.location.lng ? alert.location.lng : "";

      return [
        alert.id,
        alert.type,
        alert.priority,
        alert.roomNumber,
        alert.status,
        `"${timeStr}"`,
        escapedDescription,
        lat,
        lng
      ].join(",");
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `emergency_alerts_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    
    link.click();
    
    document.body.removeChild(link);
  }
});
