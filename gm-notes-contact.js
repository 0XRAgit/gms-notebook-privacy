(() => {
  const links = document.querySelectorAll('a[href^="mailto:"]');
  if (!links.length || typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;

  const ru = document.documentElement.lang === 'ru';
  const dialog = document.createElement('dialog');
  dialog.className = 'contact';
  dialog.setAttribute('aria-labelledby', 'contact-title');
  dialog.innerHTML = `
    <form method="dialog"><button class="contact-close" aria-label="${ru ? 'Закрыть' : 'Close'}">×</button></form>
    <p class="eyebrow">${ru ? 'Заметки ГМа' : 'GM Notes'} · 0xRa</p>
    <h2 id="contact-title"></h2>
    <p class="contact-help"></p>
    <div class="contact-address">
      <input type="text" readonly aria-label="${ru ? 'Адрес разработчика' : 'Developer email'}">
      <button type="button" class="button">${ru ? 'Копировать' : 'Copy email'}</button>
    </div>
    <p class="contact-status" role="status"></p>
    <div class="contact-actions">
      <a target="_blank" rel="noopener noreferrer">${ru ? 'Написать в Gmail' : 'Compose in Gmail'}</a>
      <a>${ru ? 'Открыть почтовое приложение' : 'Open email app'}</a>
    </div>`;
  document.body.append(dialog);

  const address = dialog.querySelector('input');
  const copy = dialog.querySelector('.contact-address button');
  const status = dialog.querySelector('.contact-status');
  const [gmail, mailApp] = dialog.querySelectorAll('a');
  address.addEventListener('click', () => address.select());
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address.value);
      status.textContent = ru ? 'Адрес скопирован' : 'Email address copied';
    } catch {
      address.focus();
      address.select();
      status.textContent = ru ? 'Скопируйте выделенный адрес вручную.' : 'Copy the selected email address manually.';
    }
  });

  for (const link of links) {
    const email = new URL(link.href);
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'contact-trigger';
    trigger.textContent = link.textContent;
    trigger.setAttribute('aria-haspopup', 'dialog');
    link.replaceWith(trigger);
    trigger.addEventListener('click', () => {
      const subject = email.searchParams.get('subject');
      dialog.querySelector('h2').textContent = subject
        ? (ru ? 'Удаление отзыва' : 'Delete feedback')
        : (ru ? 'Связаться с разработчиком' : 'Contact the developer');
      dialog.querySelector('.contact-help').textContent = subject
        ? (ru ? 'Укажите в письме примерную дату и короткий фрагмент отзыва.' : 'Include the approximate date and a short excerpt of your feedback.')
        : (ru ? 'Выберите почту или скопируйте адрес, чтобы написать нам.' : 'Choose an email app or copy the address to write to us.');
      address.value = email.pathname;
      status.textContent = '';
      mailApp.href = email.href;
      const compose = new URL('https://mail.google.com/mail/');
      compose.search = new URLSearchParams({ view: 'cm', fs: '1', to: email.pathname, su: subject || 'GM Notes' });
      gmail.href = compose.href;
      dialog.showModal();
    });
  }
})();
