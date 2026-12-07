(() => {
  const dialog = document.getElementById('cardAudioDialog');
  const samples = dialog.querySelector('.dealer-samples');
  const buttons = [...samples.querySelectorAll('[data-dealer-sample]')];
  const status = samples.querySelector('[role="status"]');
  const audio = new Audio();
  let playing = null;

  function stop(message = '') {
    audio.pause();
    audio.currentTime = 0;
    playing?.setAttribute('aria-pressed', 'false');
    playing = null;
    status.textContent = message;
  }

  for (const button of buttons) {
    button.addEventListener('click', async () => {
      const wasPlaying = playing === button;
      stop();
      if (wasPlaying) return;
      cardAudio.stopVoice();
      const sample = button.dataset.dealerSample;
      playing = button;
      button.setAttribute('aria-pressed', 'true');
      audio.src = 'audio/blackjack-dealer-' + sample + '.mp3';
      status.textContent = button.textContent.trim() + ' 재생 중';
      try {
        await audio.play();
      } catch (error) {
        if (playing === button && error.name !== 'AbortError') {
          stop('음성을 재생할 수 없습니다. 다시 눌러 주세요.');
        }
      }
    });
  }
  dialog.querySelector('[data-audio-preview]').addEventListener('click', () => stop());
  audio.addEventListener('ended', () => stop('재생 완료'));
  dialog.addEventListener('close', () => stop());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
})();
