/**
  SANNVARA Brand Identity - Under Maintenance Script
  Strategic Minimalism. Built to Endure.
  Responsible for the live WAT timezone clock, date, and micro-interactions.
*/

document.addEventListener('DOMContentLoaded', () => {
  initClock();
  initAmbientParallax();
});

/**
 * Initializes and updates the Live Digital Clock and Date in West Africa Time (WAT)
 */
function initClock() {
  const clockEl = document.getElementById('live-clock');
  const dateEl = document.getElementById('live-date');

  if (!clockEl || !dateEl) return;

  // Options for West Africa Time (Lagos, Nigeria is UTC+1)
  const timeOptions = {
    timeZone: 'Africa/Lagos',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  };

  const dateOptions = {
    timeZone: 'Africa/Lagos',
    weekday: 'short',
    month: 'short',
    day: '2-digit',
    year: 'numeric'
  };

  const timeFormatter = new Intl.DateTimeFormat('en-US', timeOptions);
  const dateFormatter = new Intl.DateTimeFormat('en-US', dateOptions);

  function tick() {
    const now = new Date();
    
    try {
      // Format current time and date in Lagos timezone
      const timeStr = timeFormatter.format(now);
      const dateStr = dateFormatter.format(now);
      
      // Update DOM
      clockEl.textContent = `${timeStr} WAT`;
      
      // Format date beautifully: e.g., "MON, JUL 06, 2026"
      // Intl formatter returns "Mon, Jul 06, 2026"
      dateEl.textContent = dateStr.toUpperCase();
    } catch (e) {
      // Fallback in case of parsing/formatting issues
      const fallbackTime = now.toUTCString();
      clockEl.textContent = fallbackTime.split(' ')[4] + ' UTC';
      dateEl.textContent = now.toDateString().toUpperCase();
    }
  }

  // Run tick immediately and then on every second interval
  tick();
  setInterval(tick, 1000);
}

/**
 * Handles subtle ambient parallax light response to cursor movement
 * and soft self-drifting fallback for touch/idle clients.
 */
function initAmbientParallax() {
  const glowEl = document.getElementById('ambient-glow');
  if (!glowEl) return;

  let currentX = 0;
  let currentY = 0;
  let targetX = 0;
  let targetY = 0;
  let autoDriftAngle = 0;

  // Track mouse coordinates on desktop
  window.addEventListener('mousemove', (e) => {
    // Translate coordinates to range [-25, 25] pixels
    const widthFactor = (e.clientX / window.innerWidth) - 0.5;
    const heightFactor = (e.clientY / window.innerHeight) - 0.5;
    
    targetX = widthFactor * 50; 
    targetY = heightFactor * 50;
  });

  // Smooth animation frame loop for high-fidelity inertia
  function animate() {
    // If no mouse interaction is happening (or on touch screens), apply microscopic passive drift
    if (Math.abs(targetX) < 0.1 && Math.abs(targetY) < 0.1) {
      autoDriftAngle += 0.005;
      // Soft drift of 1-2 pixels
      currentX += (Math.cos(autoDriftAngle) * 2 - currentX) * 0.05;
      currentY += (Math.sin(autoDriftAngle) * 2 - currentY) * 0.05;
    } else {
      // Linear interpolation (lerp) towards mouse target
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
    }

    // Apply the translation
    glowEl.style.transform = `translate(calc(-50% + ${currentX}px), calc(-50% + ${currentY}px))`;

    requestAnimationFrame(animate);
  }

  // Start the frame updates
  requestAnimationFrame(animate);
}
