/* ===== GLACIOALERT – CONTACT JS ===== */
document.addEventListener('DOMContentLoaded', () => {

  // ── FAQ Accordion ──────────────────────
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const toggle = item.querySelector('.faq-toggle');
    const answer = item.querySelector('.faq-answer');
    if (!toggle || !answer) return;

    // Init: collapse all
    answer.style.maxHeight = '0';
    answer.style.overflow = 'hidden';
    answer.style.transition = 'max-height 0.3s ease, padding 0.3s ease';
    answer.style.padding = '0 0';

    toggle.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      // Close all first
      faqItems.forEach(i => {
        i.classList.remove('open');
        const a = i.querySelector('.faq-answer');
        if (a) { a.style.maxHeight = '0'; a.style.padding = '0'; }
        const icon = i.querySelector('.faq-toggle i');
        if (icon) icon.style.transform = 'rotate(0deg)';
      });

      // Open clicked
      if (!isOpen) {
        item.classList.add('open');
        answer.style.maxHeight = answer.scrollHeight + 40 + 'px';
        answer.style.padding = '12px 0 4px';
        const icon = toggle.querySelector('i');
        if (icon) icon.style.transform = 'rotate(180deg)';
      }
    });
  });

  // ── Contact Form ──────────────────────
  const contactForm = document.getElementById('contact-form');
  const errorDiv = document.getElementById('c-error');
  const submitBtn = document.getElementById('c-submit');

  const showError = (msg) => {
    if (!errorDiv) return;
    errorDiv.textContent = msg;
    errorDiv.style.display = msg ? 'block' : 'none';
  };

  contactForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    showError('');

    const name = document.getElementById('c-name')?.value.trim();
    const email = document.getElementById('c-email')?.value.trim();
    const subject = document.getElementById('c-subject')?.value.trim();
    const message = document.getElementById('c-message')?.value.trim();

    if (!name || !email || !subject || !message) {
      showError('All fields are required.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showError('Please enter a valid email address.');
      return;
    }

    if (message.length < 20) {
      showError('Message must be at least 20 characters.');
      return;
    }

    // Simulate submission (no backend endpoint for contact messages)
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending…';
    }

    await new Promise(r => setTimeout(r, 1200));

    Toast.success('Message Sent', `Thank you, ${name}! We'll get back to you at ${email} soon.`);

    contactForm.reset();
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
    }
  });
});
