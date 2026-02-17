// main.js
document.addEventListener("DOMContentLoaded", () => {
  console.log("Vaccination Tracker loaded!");
  // Slot modal logic for centers page
  const modal = document.getElementById('slotsModal');
  const modalCenterName = document.getElementById('modalCenterName');
  const slotsList = document.getElementById('slotsList');
  const slotDateInput = document.getElementById('slotDate');

  function generateSlotsForDate(dateStr) {
    // Simple fixed slots: 09:00, 10:00, 11:00, 14:00, 15:00
    const times = ['09:00', '10:00', '11:00', '14:00', '15:00'];
    return times.map(t => `${dateStr}T${t}:00`);
  }

  function openSlotsModal(centerName) {
    modalCenterName.textContent = centerName + ' - Available Slots';
    // default to today
    const today = new Date().toISOString().slice(0,10);
    slotDateInput.value = today;
    renderSlots(centerName, today);
    modal.setAttribute('aria-hidden', 'false');
    modal.classList.add('open');
  }

  function closeModal() {
    modal.setAttribute('aria-hidden', 'true');
    modal.classList.remove('open');
  }

  function renderSlots(centerName, dateStr) {
    slotsList.innerHTML = '';
    const slots = generateSlotsForDate(dateStr);
    slots.forEach(slotISO => {
      const btn = document.createElement('button');
      btn.className = 'slot-btn';
      const dt = new Date(slotISO);
      btn.textContent = dt.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
      btn.addEventListener('click', () => {
        // If user is not logged in, navigate to login and ask to return
        const isLoggedIn = document.body.dataset.user === 'true';
        const scheduledAt = slotISO;
        const url = `/appointments/new?center=${encodeURIComponent(centerName)}&scheduledAt=${encodeURIComponent(scheduledAt)}`;
        if (!isLoggedIn) {
          // redirect to login with returnTo
          window.location.href = `/login?returnTo=${encodeURIComponent(url)}`;
          return;
        }
        // navigate to appointment form with prefilled params
        window.location.href = url;
      });
      slotsList.appendChild(btn);
    });
  }

  // Attach handlers for center buttons when on centers page
  document.querySelectorAll('.view-slots').forEach(b => {
    b.addEventListener('click', (e) => {
      const center = e.currentTarget.dataset.center || 'Unknown Center';
      openSlotsModal(center);
    });
  });

  // modal close
  const closeBtn = modal && modal.querySelector('.close');
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (slotDateInput) slotDateInput.addEventListener('change', (e) => {
    renderSlots(modalCenterName.textContent.split(' - ')[0], e.target.value);
  });
});
