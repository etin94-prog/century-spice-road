(() => {
  const key = 'blackjack-dealer-voice-v1';
  const root = document.documentElement;
  const dialog = document.getElementById('cardAudioDialog');
  const samples = dialog.querySelector('.dealer-samples');
  const buttons = [...samples.querySelectorAll('[data-dealer-sample]')];
  const status = samples.querySelector('[role="status"]');

  function select(style) {
    const selected = buttons.find(button => button.dataset.dealerSample === style) ?? buttons[0];
    root.dataset.dealerVoice = selected.dataset.dealerSample;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button === selected));
    }
    return selected;
  }

  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  select(saved);

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const selected = select(button.dataset.dealerSample);
      try { localStorage.setItem(key, selected.dataset.dealerSample); } catch {}
      status.textContent = '선택한 음성 · ' + selected.innerText.replace(/\s+/g, ' ').trim();
      cardAudio.result('win');
    });
  }

  dialog.addEventListener('close', () => {
    cardAudio.stopVoice();
    status.textContent = '';
  });
})();
