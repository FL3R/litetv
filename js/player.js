function showPlayerStatus(msg, spinning = true, showActions = false) {
  if (el.playerStatusText) el.playerStatusText.textContent = msg;
  el.playerSpinner?.classList.toggle('hidden', !spinning);

  const canAct = showActions && state.channels.length > 0;
  if (el.playerStatusActions) {
    el.playerStatusActions.classList.toggle('hidden', !canAct);
  } else {
    el.btnErrorNextChannel?.classList.toggle('hidden', !canAct);
  }

  el.playerStatus?.classList.remove('hidden');
  el.playerStatus?.classList.toggle('passthrough', !canAct);
}

function hidePlayerStatus() {
  el.playerStatus?.classList.add('hidden');
  el.playerStatus?.classList.add('passthrough');
  el.playerStatusActions?.classList.add('hidden');
}


function hidePlayerStatus() {
  el.playerStatus.classList.add('hidden');
  el.playerStatus.classList.add('passthrough');
}

function stepChannel(delta) {
  if (!state.channels.length) return;
  const idx = state.channels.findIndex(c => c.url === state.currentChannel?.url);
  const base = idx === -1 ? 0 : idx;
  const next = state.channels[(base + delta + state.channels.length) % state.channels.length];
  playChannel(next, true);
}

function playChannel(channel, showBanner = true) {
  if (!channel) return;
  const safeStreamUrl = sanitizeUrl(channel.url);
  if (!safeStreamUrl) return;

  const tr = t();
  state.currentChannel = channel;
  state.lastChannelUrl = safeStreamUrl;
  localStorage.setItem('litetv_last_channel', safeStreamUrl);

  renderChannelList();
  if (showBanner) updateOsd(channel);
  showPlayerStatus(tr.tuningChannel(channel.name), true, false);

  if (state.hls) {
    state.hls.destroy();
    state.hls = null;
  }

  if (typeof Hls !== 'undefined' && Hls.isSupported() && (safeStreamUrl.includes('.m3u8') || !el.video.canPlayType('application/vnd.apple.mpegurl'))) {
    const hls = new Hls({
      enableWorker: true,
      lowLatencyMode: true,
      backBufferLength: 30
    });
    state.hls = hls;
    hls.loadSource(safeStreamUrl);
    hls.attachMedia(el.video);

    hls.on(Hls.Events.MANIFEST_PARSED, () => {
      el.video.play().catch(() => {});
    });

    hls.on(Hls.Events.ERROR, (_, data) => {
      if (data.fatal) {
        if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
          showPlayerStatus(tr.reconnecting, true, true);
          hls.startLoad();
        } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
          hls.recoverMediaError();
        } else {
          showPlayerStatus(tr.streamError, false, true);
        }
      }
    });
  } else {
    el.video.src = safeStreamUrl;
    el.video.play().catch(() => {});
  }
}

function formatTime(ms) {
  return new Date(ms).toLocaleTimeString(state.lang === 'en' ? 'en-US' : 'it-IT', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

function updateOsd(channel) {
  const tr = t();
  el.osdNumber.textContent = channel.number;
  el.osdChannelName.textContent = channel.name;
  el.osdCategory.textContent = channel.group;

  const safeLogo = sanitizeUrl(channel.logo);
  if (safeLogo) {
    el.osdLogo.src = safeLogo;
    el.osdLogo.classList.remove('hidden');
    el.osdLogoFallback.classList.add('hidden');
    el.osdLogo.onerror = () => {
      el.osdLogo.classList.add('hidden');
      el.osdLogoFallback.textContent = channel.name.slice(0, 3).toUpperCase();
      el.osdLogoFallback.classList.remove('hidden');
    };
  } else {
    el.osdLogo.classList.add('hidden');
    el.osdLogoFallback.textContent = channel.name.slice(0, 3).toUpperCase();
    el.osdLogoFallback.classList.remove('hidden');
  }

  const { now, next } = getChannelEpg(channel);
  if (now) {
    el.osdNowTitle.textContent = now.title;
    el.osdNowTime.textContent = `${formatTime(now.start)} - ${formatTime(now.stop)}`;
    const pct = Math.min(100, Math.max(0, ((Date.now() - now.start) / (now.stop - now.start)) * 100));
    el.osdProgress.style.width = `${pct}%`;
  } else {
    el.osdNowTitle.textContent = tr.noEpgInfo;
    el.osdNowTime.textContent = '';
    el.osdProgress.style.width = '0%';
  }

  el.osdNextTitle.textContent = next ? `${formatTime(next.start)} ${next.title}` : '—';

  el.osdBanner.classList.remove('hidden');
  clearTimeout(state.osdTimer);
  state.osdTimer = setTimeout(() => {
    el.osdBanner.classList.add('hidden');
  }, 4500);
}
