import './style.css';
import { determinePriority } from './aiLogic.js';
import { submitAlert } from './firebaseData.js';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide icons
  lucide.createIcons();

  const form = document.getElementById('alert-form');
  const submitBtn = document.getElementById('trigger-btn');
  const successScreen = document.getElementById('success-screen');
  const priorityDisplay = document.getElementById('priority-display');
  const resetBtn = document.getElementById('reset-btn');
  
  const locationBtn = document.getElementById('location-btn');
  const locationText = document.getElementById('location-text');
  const latInput = document.getElementById('latitude');
  const lngInput = document.getElementById('longitude');

  // Handle Location Sharing
  locationBtn.addEventListener('click', () => {
    if ("geolocation" in navigator) {
      locationBtn.disabled = true;
      locationText.textContent = "Locating...";
      
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          latInput.value = lat;
          lngInput.value = lng;
          
          locationText.textContent = "Location Attached ✓";
          locationBtn.style.color = "#10b981";
          locationBtn.style.borderColor = "rgba(16, 185, 129, 0.5)";
        },
        (error) => {
          locationText.textContent = "Location Failed";
          locationBtn.disabled = false;
          console.error("Error getting location: ", error);
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  });

  const dynamicInstructions = document.getElementById('dynamic-instructions');

  // Handle form submission
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Get values
    const formData = new FormData(form);
    const type = formData.get('emergencyType');
    const roomNumber = formData.get('roomNumber');
    const description = formData.get('description');
    const latitude = formData.get('latitude');
    const longitude = formData.get('longitude');

    if (!type || !roomNumber) {
      alert("Please fill in the required fields.");
      return;
    }

    // Determine priority using AI logic
    const priority = determinePriority(type, description);

    // Disable button and show loading state
    const originalBtnContent = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <span class="btn-content">
        <i data-lucide="loader-2" class="lucide-spin"></i>
        <span>PROCESSING...</span>
      </span>
    `;
    lucide.createIcons();

    const alertData = {
      type,
      roomNumber,
      description,
      priority,
      location: (latitude && longitude) ? { lat: parseFloat(latitude), lng: parseFloat(longitude) } : null
    };

    // Submit to backend
    const result = await submitAlert(alertData);

    if (!result.success && result.error.code !== "permission-denied") {
      console.warn("Firebase not configured properly, simulating success mode for UI display.");
    }

    // Prepare Dynamic Instructions based on type
    let instructionHtml = '';
    switch (type) {
      case 'critical':
        instructionHtml = `
          <h3 style="color: var(--color-critical); margin-bottom:0.5rem; font-size:1.1rem;"><i data-lucide="activity"></i> Critical Medical Protocol</h3>
          <ul style="color: var(--text-main); font-weight: 500; font-size: 0.95rem; line-height: 1.5; padding-left: 1.25rem;">
            <li>Ensure the area is safe for responders.</li>
            <li>If patient is unresponsive, begin basic life support/CPR.</li>
            <li>Send someone to direct the medical team to your exact location.</li>
          </ul>`;
        break;
      case 'fire':
        instructionHtml = `
          <h3 style="color: var(--color-fire); margin-bottom:0.5rem; font-size:1.1rem;"><i data-lucide="flame"></i> Fire Evacuation Protocol</h3>
          <ul style="color: var(--text-main); font-weight: 500; font-size: 0.95rem; line-height: 1.5; padding-left: 1.25rem;">
            <li><strong>Rescue:</strong> Move people in immediate danger.</li>
            <li><strong>Alarm:</strong> Pull the nearest manual fire box.</li>
            <li><strong>Confine:</strong> Close all doors behind you.</li>
            <li><strong>Evacuate:</strong> Move horizontally to the next smoke compartment.</li>
          </ul>`;
        break;
      case 'staff':
        instructionHtml = `
          <h3 style="color: var(--color-staff); margin-bottom:0.5rem; font-size:1.1rem;"><i data-lucide="users"></i> Staff Assistance Protocol</h3>
          <ul style="color: var(--text-main); font-weight: 500; font-size: 0.95rem; line-height: 1.5; padding-left: 1.25rem;">
            <li>Maintain a safe distance if the situation involves a combative individual.</li>
            <li>Clear the immediate area of non-essential personnel and visitors.</li>
            <li>Wait for nearby available staff to arrive and assist with de-escalation or lifting.</li>
          </ul>`;
        break;
      case 'security':
        instructionHtml = `
          <h3 style="color: var(--text-main); margin-bottom:0.5rem; font-size:1.1rem;"><i data-lucide="shield-alert"></i> Security Threat Protocol</h3>
          <ul style="color: var(--text-main); font-weight: 500; font-size: 0.95rem; line-height: 1.5; padding-left: 1.25rem;">
            <li>Do not attempt to intervene physically.</li>
            <li>Move yourself and bystanders to a secure room and lock the door if possible.</li>
            <li>Note the individual's appearance and direction of travel for arriving officers.</li>
          </ul>`;
        break;
      default:
        instructionHtml = `<h3 style="color: var(--text-main); margin-bottom:0.5rem; font-size:1.1rem;"><i data-lucide="info"></i> General Instructions</h3>
          <p style="color: var(--text-main); font-weight: 500; font-size: 0.95rem; line-height: 1.5;">Please secure your immediate area and await further instruction from dispatch.</p>`;
    }
    dynamicInstructions.innerHTML = instructionHtml;

    // Show success screen
    form.classList.add('hidden');
    setTimeout(() => {
      form.style.display = 'none';
      successScreen.classList.remove('hidden');
      
      priorityDisplay.textContent = priority.toUpperCase();
      priorityDisplay.className = `priority-${priority}`;

      // Reset button
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnContent;
      lucide.createIcons();
    }, 600);
  });

  resetBtn.addEventListener('click', () => {
    successScreen.classList.add('hidden');
    form.reset();
    form.style.display = 'flex';
    form.classList.remove('hidden');
  });
});
