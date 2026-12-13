/**
  SANNVARA Brand Identity - Under Maintenance Script
  Strategic Minimalism. Built to Endure.
  Responsible for the live WAT timezone clock, date, and micro-interactions.
*/

function init() {
  ensureFavicon();
  initClock();
  initAmbientParallax();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

/**
 * Initializes and updates the Live Digital Clock, Date, and Year in West Africa Time (WAT)
 */
function initClock() {
  const clockEl = document.getElementById('live-clock');
  const dateEl = document.getElementById('live-date');
  const yearEl = document.getElementById('live-year');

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
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  };

  const yearOptions = {
    timeZone: 'Africa/Lagos',
    year: 'numeric'
  };

  const timeFormatter = new Intl.DateTimeFormat('en-GB', timeOptions);
  const dateFormatter = new Intl.DateTimeFormat('en-GB', dateOptions);
  const yearFormatter = new Intl.DateTimeFormat('en-GB', yearOptions);

  function tick() {
    const now = new Date();
    
    try {
      // Format current time, date, and year in Lagos timezone
      const timeStr = timeFormatter.format(now);
      const dateStr = dateFormatter.format(now);
      const yearStr = yearFormatter.format(now);
      
      // Update DOM (e.g., "13 DEC 2026" and "01:43:00 WAT")
      clockEl.textContent = `${timeStr} WAT`;
      dateEl.textContent = dateStr.toUpperCase();
      if (yearEl) {
        yearEl.textContent = yearStr;
      }
    } catch (e) {
      // Fallback in case of parsing/formatting issues
      const fallbackTime = now.toUTCString();
      clockEl.textContent = fallbackTime.split(' ')[4] + ' UTC';
      dateEl.textContent = now.toDateString().toUpperCase();
      if (yearEl) {
        yearEl.textContent = String(now.getFullYear());
      }
    }
  }

  // Run tick immediately, on every second interval (rolls over daily at midnight),
  // and whenever the user returns to the browser tab
  tick();
  setInterval(tick, 1000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tick();
  });
  window.addEventListener('focus', tick);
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

/**
 * Ensures the browser tab favicon updates reliably even when behind auth proxies
 * or aggressive browser favicon caches.
 */
async function ensureFavicon() {
  try {
    const res = await fetch('/assets/aistudio/favicon_b408da3c.png?v=3', {
      credentials: 'same-origin',
    });
    if (!res.ok) return;

    const blob = await res.blob();
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== 'string') return;

      document.querySelectorAll('link[rel*="icon"]').forEach((link) => {
        if (link instanceof HTMLLinkElement && link.rel !== 'apple-touch-icon') {
          link.type = 'image/png';
          link.href = dataUrl;
        }
      });
    };
    reader.readAsDataURL(blob);
  } catch {
    // Keep static <link rel="icon"> fallback
  }
}
