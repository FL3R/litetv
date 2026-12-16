const GITHUB_URL = 'https://github.com/FL3R';
const PAYPAL_URL = 'https://www.paypal.me/FL3R';

const state = {
  lang: detectInitialLang(),
  m3uUrl: sanitizeUrl(localStorage.getItem('litetv_m3u') || ''),
  epgUrl: sanitizeUrl(localStorage.getItem('litetv_epg') || ''),
  startupMode: localStorage.getItem('litetv_startup') || 'last',
  lastChannelUrl: sanitizeUrl(localStorage.getItem('litetv_last_channel') || ''),
  channels: [],
  filteredChannels: [],
  categories: [],
  activeCategory: '',
  searchQuery: '',
  epgMap: {},
  currentChannel: null,
  focusedIndex: 0,
  sidebarOpen: true,
  guideOpen: false,
  osdTimer: null,
  numBuffer: '',
  numTimer: null,
  hls: null
};

const el = {
  video: document.getElementById('videoPlayer'),
  playerStatus: document.getElementById('playerStatus'),
  playerSpinner: document.getElementById('playerSpinner'),
  playerStatusText: document.getElementById('playerStatusText'),
  playerStatusActions: document.getElementById('playerStatusActions'),
  btnErrorPrevChannel: document.getElementById('btnErrorPrevChannel'),
  btnErrorChannelList: document.getElementById('btnErrorChannelList'),
  btnErrorNextChannel: document.getElementById('btnErrorNextChannel'),
  sidebar: document.getElementById('sidebar'),
  categoryBar: document.getElementById('categoryBar'),
  channelList: document.getElementById('channelList'),
  searchInput: document.getElementById('searchInput'),
  sidebarFooter: document.getElementById('sidebarFooter'),
  linkGithub: document.getElementById('linkGithub'),
  linkPaypal: document.getElementById('linkPaypal'),
  cacheBadge: document.getElementById('cacheStatusBadge'),
  btnGuide: document.getElementById('btnGuide'),
  btnRefresh: document.getElementById('btnRefresh'),
  refreshIcon: document.getElementById('refreshIcon'),
  btnSettings: document.getElementById('btnSettings'),
  guideModal: document.getElementById('guideModal'),
  guideTitleText: document.getElementById('guideTitleText'),
  guideCategoryLabel: document.getElementById('guideCategoryLabel'),
  guideSubtitleText: document.getElementById('guideSubtitleText'),
  guideRows: document.getElementById('guideRows'),
  btnGuidePrevCat: document.getElementById('btnGuidePrevCat'),
  btnGuideNextCat: document.getElementById('btnGuideNextCat'),
  btnCloseGuide: document.getElementById('btnCloseGuide'),
  settingsModal: document.getElementById('settingsModal'),
  tabSettings: document.getElementById('tabSettings'),
  tabAbout: document.getElementById('tabAbout'),
  panelSettings: document.getElementById('panelSettings'),
  panelAbout: document.getElementById('panelAbout'),
  btnCloseSettings: document.getElementById('btnCloseSettings'),
  btnClearSources: document.getElementById('btnClearSources'),
  btnSaveSettings: document.getElementById('btnSaveSettings'),
  selectLang: document.getElementById('selectLang'),
  selectStartupMode: document.getElementById('selectStartupMode'),
  optStartupLast: document.getElementById('optStartupLast'),
  optStartupFirst: document.getElementById('optStartupFirst'),
  optStartupGuide: document.getElementById('optStartupGuide'),
  labelLang: document.getElementById('labelLang'),
  labelStartupMode: document.getElementById('labelStartupMode'),
  labelM3uUrl: document.getElementById('labelM3uUrl'),
  labelEpgUrl: document.getElementById('labelEpgUrl'),
  labelLocalFiles: document.getElementById('labelLocalFiles'),
  btnFileM3uText: document.getElementById('btnFileM3uText'),
  btnFileEpgText: document.getElementById('btnFileEpgText'),
  disclaimerTitle: document.getElementById('disclaimerTitle'),
  disclaimerBody: document.getElementById('disclaimerBody'),
  settingsCacheNote: document.getElementById('settingsCacheNote'),
  inputM3uUrl: document.getElementById('inputM3uUrl'),
  inputEpgUrl: document.getElementById('inputEpgUrl'),
  fileM3uInput: document.getElementById('fileM3uInput'),
  fileEpgInput: document.getElementById('fileEpgInput'),
  aboutDesc: document.getElementById('aboutDesc'),
  aboutSourcesTitle: document.getElementById('aboutSourcesTitle'),
  aboutSourcesBody: document.getElementById('aboutSourcesBody'),
  aboutControlsTitle: document.getElementById('aboutControlsTitle'),
  aboutControlsBody: document.getElementById('aboutControlsBody'),
  osdBanner: document.getElementById('osdBanner'),
  osdLogo: document.getElementById('osdLogo'),
  osdLogoFallback: document.getElementById('osdLogoFallback'),
  osdNumber: document.getElementById('osdNumber'),
  osdChannelName: document.getElementById('osdChannelName'),
  osdCategory: document.getElementById('osdCategory'),
  osdNowTitle: document.getElementById('osdNowTitle'),
  osdNowTime: document.getElementById('osdNowTime'),
  osdProgress: document.getElementById('osdProgress'),
  osdNextLabel: document.getElementById('osdNextLabel'),
  osdNextTitle: document.getElementById('osdNextTitle'),
  numPadOverlay: document.getElementById('numPadOverlay'),
  numPadDigits: document.getElementById('numPadDigits')
};

el.linkGithub.href = GITHUB_URL;
el.linkPaypal.href = PAYPAL_URL;

function t() {
  return I18N[state.lang] || I18N.it;
}

function applyTranslations() {
  const tr = t();
  document.documentElement.lang = state.lang;
  el.searchInput.placeholder = tr.searchPlaceholder;
  el.sidebarFooter.innerHTML = `<span>${escapeHtml(tr.sidebarFooterLeft)}</span><span>${escapeHtml(tr.sidebarFooterRight)}</span>`;
  el.guideTitleText.textContent = tr.guideTitle;
  el.guideSubtitleText.textContent = tr.guideSubtitle;
  el.btnGuidePrevCat.textContent = tr.prevCat;
  el.btnGuideNextCat.textContent = tr.nextCat;
  el.btnCloseGuide.textContent = tr.closeGuide;
  el.osdNextLabel.textContent = tr.nextLabel;
  if (el.btnErrorPrevChannel) el.btnErrorPrevChannel.textContent = tr.prevChannelBtn;
  if (el.btnErrorChannelList) el.btnErrorChannelList.textContent = tr.channelListBtn;
  if (el.btnErrorNextChannel) el.btnErrorNextChannel.textContent = tr.nextChannelBtn;

  el.tabSettings.textContent = tr.tabSettings;
  el.tabAbout.textContent = tr.tabAbout;
  el.labelLang.textContent = tr.labelLang;
  el.labelStartupMode.textContent = tr.labelStartupMode;
  el.optStartupLast.textContent = tr.optStartupLast;
  el.optStartupFirst.textContent = tr.optStartupFirst;
  el.optStartupGuide.textContent = tr.optStartupGuide;
  el.labelM3uUrl.textContent = tr.labelM3uUrl;
  el.inputM3uUrl.placeholder = tr.placeholderM3uUrl;
  el.labelEpgUrl.textContent = tr.labelEpgUrl;
  el.inputEpgUrl.placeholder = tr.placeholderEpgUrl;
  el.labelLocalFiles.textContent = tr.labelLocalFiles;
  el.btnFileM3uText.textContent = tr.btnFileM3u;
  el.btnFileEpgText.textContent = tr.btnFileEpg;
  el.disclaimerTitle.textContent = tr.disclaimerTitle;
  el.disclaimerBody.textContent = tr.disclaimerBody;
  el.settingsCacheNote.textContent = tr.settingsCacheNote;
  el.btnClearSources.textContent = tr.btnClearSources;
  el.btnSaveSettings.textContent = tr.btnSaveSettings;

  el.aboutDesc.textContent = tr.aboutDesc;
  el.aboutSourcesTitle.textContent = tr.aboutSourcesTitle;
  el.aboutSourcesBody.textContent = tr.aboutSourcesBody;
  el.aboutControlsTitle.textContent = tr.aboutControlsTitle;
  el.aboutControlsBody.textContent = tr.aboutControlsBody;

  const prevAll = state.categories[0];
  if (state.categories.length) {
    state.categories[0] = tr.allCategories;
    if (!state.activeCategory || state.activeCategory === prevAll) {
      state.activeCategory = tr.allCategories;
    }
    renderCategories();
    renderChannelList();
    if (state.guideOpen) renderGuide();
    if (state.currentChannel && !el.osdBanner.classList.contains('hidden')) {
      updateOsd(state.currentChannel);
    }
  } else {
    state.activeCategory = tr.allCategories;
  }
}

function getCacheKey() {
  return `bundle_${state.m3uUrl || 'local'}_${state.epgUrl || 'local'}`;
}

function formatCacheAge(timestamp) {
  const tr = t();
  if (!timestamp) return tr.init;
  const diffMs = Date.now() - timestamp;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return tr.cacheNow;
  if (mins < 60) return tr.cacheMins(mins);
  const hours = Math.floor(mins / 60);
  return tr.cacheHours(hours);
}

async function smartFetch(url, asArrayBuffer = false) {
  const safeUrl = sanitizeUrl(url);
  if (!safeUrl) throw new Error('Invalid URL');

  const isTauri = Boolean(window.__TAURI_INTERNALS__);

  if (isTauri) {
    const { fetch: tauriFetch } = await import('@tauri-apps/plugin-http');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);

    try {
      const res = await tauriFetch(safeUrl, {
        method: 'GET',
        signal: controller.signal
      });
      clearTimeout(timeout);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} su ${safeUrl}`);
      }
      return asArrayBuffer ? await res.arrayBuffer() : await res.text();
    } catch (err) {
      clearTimeout(timeout);
      throw err;
    }
  }

  const isLocalHost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
  const candidates = isLocalHost
    ? [safeUrl, `/proxy?url=${encodeURIComponent(safeUrl)}`]
    : [safeUrl];

  let lastErr = null;
  for (const target of candidates) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      const res = await fetch(target, { signal: controller.signal, credentials: 'omit' });
      clearTimeout(timeout);
      if (!res.ok) continue;
      return asArrayBuffer ? await res.arrayBuffer() : await res.text();
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Fetch failed');
}

function renderEmptySetupPrompt() {
  const tr = t();
  el.cacheBadge.textContent = tr.noSourcesTitle;
  el.channelList.innerHTML = `
    <div class="empty-card">
      <p class="empty-card-title">${escapeHtml(tr.noSourcesTitle)}</p>
      <p class="empty-card-body">${escapeHtml(tr.noSourcesBody)}</p>
      <button id="btnEmptyOpenSettings" type="button" class="btn-primary-sm tv-focus">
        ${escapeHtml(tr.openSettings)}
      </button>
    </div>
  `;
  const btn = document.getElementById('btnEmptyOpenSettings');
  if (btn) btn.onclick = () => openSettings('settings');
}

function applyStartupBehavior() {
  if (!state.channels.length) return;

  if (state.startupMode === 'guide') {
    openGuide(true);
    if (!state.currentChannel) {
      const target = state.channels.find(c => c.url === state.lastChannelUrl) || state.channels[0];
      playChannel(target, false);
    }
    return;
  }

  if (!state.currentChannel) {
    const target = state.startupMode === 'last'
      ? (state.channels.find(c => c.url === state.lastChannelUrl) || state.channels[0])
      : state.channels[0];
    playChannel(target, true);
  }
}

async function loadData(forceRefresh = false) {
  const tr = t();
  el.refreshIcon.classList.add('spin');

  const cacheKey = getCacheKey();
  const cached = await getCache(cacheKey);
  const isCacheValid = cached && (Date.now() - cached.timestamp < CACHE_TTL_MS);

  if (cached && cached.channels && cached.channels.length) {
    state.channels = cached.channels;
    state.epgMap = cached.epgMap || {};
    el.cacheBadge.textContent = formatCacheAge(cached.timestamp);
    setupCategories();
    renderChannelList();
    applyStartupBehavior();
  } else if (!state.m3uUrl) {
    el.refreshIcon.classList.remove('spin');
    renderEmptySetupPrompt();
    openSettings('settings');
    return;
  }

  if (!forceRefresh && isCacheValid) {
    el.refreshIcon.classList.remove('spin');
    return;
  }

  if (!state.m3uUrl) {
    el.refreshIcon.classList.remove('spin');
    renderEmptySetupPrompt();
    return;
  }

  try {
    el.cacheBadge.textContent = tr.updatingM3u;
    const m3uText = await smartFetch(state.m3uUrl, false);
    const channels = parseM3U(m3uText, tr.allCategories);
    if (!channels.length) throw new Error('Empty M3U');

    state.channels = channels;
    setupCategories();
    renderChannelList();
    applyStartupBehavior();

    if (state.epgUrl) {
      el.cacheBadge.textContent = tr.downloadingEpg;
      try {
        const epgBuffer = await smartFetch(state.epgUrl, true);
        el.cacheBadge.textContent = tr.parsingEpg;
        const xmlText = await decodeGzipOrText(epgBuffer);
        state.epgMap = parseEPG(xmlText);
        renderChannelList();
        if (state.currentChannel) updateOsd(state.currentChannel);
        if (state.guideOpen) renderGuide();
      } catch (epgErr) {
        console.warn('EPG update skipped:', epgErr);
      }
    }

    const nowTs = Date.now();
    await setCache(cacheKey, {
      timestamp: nowTs,
      channels: state.channels,
      epgMap: state.epgMap
    });
    el.cacheBadge.textContent = formatCacheAge(nowTs);
  } catch {
    if (cached && cached.channels && cached.channels.length) {
      el.cacheBadge.textContent = tr.offlineCache(formatCacheAge(cached.timestamp));
      applyStartupBehavior();
    } else {
      el.cacheBadge.textContent = tr.networkError;
      renderEmptySetupPrompt();
    }
  } finally {
    el.refreshIcon.classList.remove('spin');
  }
}

function setupCategories() {
  const allLabel = t().allCategories;
  const groups = new Set([allLabel]);
  state.channels.forEach(ch => {
    if (ch.group) groups.add(ch.group);
  });
  state.categories = Array.from(groups);
  if (!state.categories.includes(state.activeCategory)) {
    state.activeCategory = allLabel;
  }
  renderCategories();
}

function renderCategories() {
  el.categoryBar.innerHTML = '';
  state.categories.forEach(cat => {
    const isActive = cat === state.activeCategory;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = cat;
    btn.className = `cat-btn tv-focus${isActive ? ' active' : ''}`;
    btn.onclick = () => {
      state.activeCategory = cat;
      state.focusedIndex = 0;
      renderCategories();
      renderChannelList();
    };
    el.categoryBar.appendChild(btn);
  });
}

function getChannelsByActiveCategory(includeSearch = true) {
  const q = includeSearch ? state.searchQuery.toLowerCase() : '';
  const allLabel = t().allCategories;
  return state.channels.filter(ch => {
    const matchCat = state.activeCategory === allLabel || ch.group === state.activeCategory;
    const matchQuery = !q || ch.name.toLowerCase().includes(q) || String(ch.number).includes(q);
    return matchCat && matchQuery;
  });
}

function renderChannelList() {
  const tr = t();
  state.filteredChannels = getChannelsByActiveCategory(true);
  el.channelList.innerHTML = '';

  if (!state.filteredChannels.length) {
    if (!state.channels.length) {
      renderEmptySetupPrompt();
      return;
    }
    el.channelList.innerHTML = `<p class="empty-msg">${escapeHtml(tr.noChannelsFound)}</p>`;
    return;
  }

  const nowMs = Date.now();
  state.filteredChannels.forEach((ch, idx) => {
    const isPlaying = state.currentChannel && state.currentChannel.url === ch.url;
    const { now } = getChannelEpg(ch);
    let progressPct = 0;
    if (now && now.stop > now.start) {
      progressPct = Math.min(100, Math.max(0, ((nowMs - now.start) / (now.stop - now.start)) * 100));
    }

    const safeName = escapeHtml(ch.name);
    const safeShort = escapeHtml(ch.name.slice(0, 3).toUpperCase());
    const safeGroup = escapeHtml(ch.group);
    const safeNowTitle = now ? escapeHtml(now.title) : safeGroup;
    const safeLogo = sanitizeUrl(ch.logo);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.index = idx;
    btn.className = `channel-item tv-focus${isPlaying ? ' playing' : ''}`;

    btn.innerHTML = `
      <span class="ch-num">${Number(ch.number)}</span>
      <div class="ch-logo-box">
        ${
          safeLogo
            ? `<img src="${escapeHtml(safeLogo)}" alt="" width="32" height="32" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';" />
               <span class="ch-logo-fallback" style="display:none">${safeShort}</span>`
            : `<span class="ch-logo-fallback">${safeShort}</span>`
        }
      </div>
      <div class="ch-info">
        <div class="ch-top-row">
          <span class="ch-name">${safeName}</span>
          ${isPlaying ? '<span class="playing-dot"></span>' : ''}
        </div>
        <p class="ch-prog">${safeNowTitle}</p>
        ${
          now
            ? `<div class="progress-track">
                 <div class="progress-fill" style="width: ${progressPct}%"></div>
               </div>`
            : ''
        }
      </div>
    `;

    btn.onclick = () => {
      state.focusedIndex = idx;
      playChannel(ch, true);
    };

    btn.addEventListener('mouseenter', () => {
      state.focusedIndex = idx;
      btn.focus({ preventScroll: true });
    });

    el.channelList.appendChild(btn);
  });
}

function switchModalTab(tab) {
  const isAbout = tab === 'about';
  el.panelSettings.classList.toggle('hidden', isAbout);
  el.panelAbout.classList.toggle('hidden', !isAbout);
  el.tabSettings.classList.toggle('active', !isAbout);
  el.tabAbout.classList.toggle('active', isAbout);
}

function openSettings(tab = 'settings') {
  el.inputM3uUrl.value = state.m3uUrl;
  el.inputEpgUrl.value = state.epgUrl;
  el.selectStartupMode.value = state.startupMode;
  el.selectLang.value = state.lang;
  switchModalTab(tab);
  el.settingsModal.classList.remove('hidden');
  (tab === 'about' ? el.tabAbout : el.inputM3uUrl).focus();
}

function closeSettings() {
  el.settingsModal.classList.add('hidden');
}

function toggleSidebar(forceState) {
  state.sidebarOpen = typeof forceState === 'boolean' ? forceState : !state.sidebarOpen;
  if (state.sidebarOpen) {
    el.sidebar.classList.remove('closed');
    focusChannelAt(state.focusedIndex);
  } else {
    el.sidebar.classList.add('closed');
    if (state.currentChannel && !state.guideOpen) updateOsd(state.currentChannel);
  }
}

function focusChannelAt(index) {
  const buttons = el.channelList.querySelectorAll('button[data-index]');
  if (!buttons.length) return;
  const clamped = (index + buttons.length) % buttons.length;
  state.focusedIndex = clamped;
  buttons[clamped].focus({ preventScroll: false });
  buttons[clamped].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function cycleCategory(delta) {
  if (!state.categories.length) return;
  const catIdx = state.categories.indexOf(state.activeCategory);
  state.activeCategory = state.categories[(catIdx + delta + state.categories.length) % state.categories.length];
  state.focusedIndex = 0;
  renderCategories();
  renderChannelList();
  if (state.guideOpen) renderGuide();
}

function handleNumericKey(digit) {
  state.numBuffer += digit;
  el.numPadDigits.textContent = state.numBuffer;
  el.numPadOverlay.classList.remove('hidden');

  clearTimeout(state.numTimer);
  state.numTimer = setTimeout(() => {
    const targetNum = parseInt(state.numBuffer, 10);
    state.numBuffer = '';
    el.numPadOverlay.classList.add('hidden');
    const found = state.channels.find(c => c.number === targetNum);
    if (found) playChannel(found, true);
  }, 1100);
}

document.addEventListener('keydown', (e) => {
  if (!el.settingsModal.classList.contains('hidden')) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeSettings();
    }
    return;
  }

  if (state.guideOpen) {
    if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'g' || e.key === 'G') {
      e.preventDefault();
      closeGuide();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      cycleCategory(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      cycleCategory(-1);
    }
    return;
  }

  if (document.activeElement === el.searchInput) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      focusChannelAt(0);
    } else if (e.key === 'Escape') {
      el.searchInput.blur();
    }
    return;
  }

  if (/^[0-9]$/.test(e.key)) {
    e.preventDefault();
    handleNumericKey(e.key);
    return;
  }

  switch (e.key) {
    case 'ArrowDown':
      e.preventDefault();
      if (state.sidebarOpen) {
        focusChannelAt(state.focusedIndex + 1);
      } else {
        stepChannel(1);
      }
      break;

    case 'ArrowUp':
      e.preventDefault();
      if (state.sidebarOpen) {
        focusChannelAt(state.focusedIndex - 1);
      } else {
        stepChannel(-1);
      }
      break;

    case 'ArrowRight':
    case 'ArrowLeft':
      e.preventDefault();
      if (state.sidebarOpen) {
        cycleCategory(e.key === 'ArrowRight' ? 1 : -1);
        focusChannelAt(0);
      } else {
        toggleSidebar(true);
      }
      break;

    case 'Enter':
      if (!state.sidebarOpen) {
        e.preventDefault();
        toggleSidebar(true);
      } else if (document.activeElement === document.body) {
        e.preventDefault();
        toggleSidebar(false);
      }
      break;

    case 'Escape':
    case 'Backspace':
      e.preventDefault();
      toggleSidebar(!state.sidebarOpen);
      break;

    case 'g':
    case 'G':
      e.preventDefault();
      openGuide(false);
      break;

    case 'r':
    case 'R':
      loadData(true);
      break;
  }
});

el.video.addEventListener('playing', hidePlayerStatus);
el.video.addEventListener('waiting', () => showPlayerStatus(t().buffering, true, false));
el.video.addEventListener('error', () => showPlayerStatus(t().streamError, false, true));

if (el.btnErrorPrevChannel) {
  el.btnErrorPrevChannel.addEventListener('click', () => {
    hidePlayerStatus();
    stepChannel(-1);
  });
}

if (el.btnErrorChannelList) {
  el.btnErrorChannelList.addEventListener('click', () => {
    hidePlayerStatus();
    toggleSidebar(true);
  });
}

if (el.btnErrorNextChannel) {
  el.btnErrorNextChannel.addEventListener('click', () => {
    hidePlayerStatus();
    stepChannel(1);
  });
}

el.searchInput.addEventListener('input', (e) => {
  state.searchQuery = e.target.value;
  state.focusedIndex = 0;
  renderChannelList();
});

el.btnGuide.addEventListener('click', () => openGuide(false));
el.btnCloseGuide.addEventListener('click', closeGuide);
el.btnGuidePrevCat.addEventListener('click', () => cycleCategory(-1));
el.btnGuideNextCat.addEventListener('click', () => cycleCategory(1));

el.btnRefresh.addEventListener('click', () => loadData(true));

el.btnSettings.addEventListener('click', () => openSettings('settings'));
el.tabSettings.addEventListener('click', () => switchModalTab('settings'));
el.tabAbout.addEventListener('click', () => switchModalTab('about'));
el.btnCloseSettings.addEventListener('click', closeSettings);

el.selectLang.addEventListener('change', (e) => {
  state.lang = e.target.value === 'en' ? 'en' : 'it';
  localStorage.setItem('litetv_lang', state.lang);
  applyTranslations();
});

el.btnClearSources.addEventListener('click', () => {
  el.inputM3uUrl.value = '';
  el.inputEpgUrl.value = '';
});

el.btnSaveSettings.addEventListener('click', () => {
  const rawM3u = el.inputM3uUrl.value.trim();
  const rawEpg = el.inputEpgUrl.value.trim();
  const cleanM3u = rawM3u ? sanitizeUrl(rawM3u) : '';
  const cleanEpg = rawEpg ? sanitizeUrl(rawEpg) : '';

  if ((rawM3u && !cleanM3u) || (rawEpg && !cleanEpg)) {
    alert(t().invalidUrlAlert);
    return;
  }

  state.m3uUrl = cleanM3u;
  state.epgUrl = cleanEpg;
  state.startupMode = el.selectStartupMode.value;
  state.lang = el.selectLang.value === 'en' ? 'en' : 'it';

  localStorage.setItem('litetv_m3u', state.m3uUrl);
  localStorage.setItem('litetv_epg', state.epgUrl);
  localStorage.setItem('litetv_startup', state.startupMode);
  localStorage.setItem('litetv_lang', state.lang);

  applyTranslations();
  closeSettings();
  loadData(true);
});

el.fileM3uInput.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const text = await file.text();
  const channels = parseM3U(text, t().allCategories);
  if (channels.length) {
    state.channels = channels;
    setupCategories();
    renderChannelList();
    const nowTs = Date.now();
    await setCache(getCacheKey(), {
      timestamp: nowTs,
      channels: state.channels,
      epgMap: state.epgMap
    });
    el.cacheBadge.textContent = formatCacheAge(nowTs);
    closeSettings();
    playChannel(state.channels[0], true);
  }
  e.target.value = '';
});

el.fileEpgInput.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const buf = await file.arrayBuffer();
  const xmlText = await decodeGzipOrText(buf);
  state.epgMap = parseEPG(xmlText);
  renderChannelList();
  if (state.currentChannel) updateOsd(state.currentChannel);
  if (state.guideOpen) renderGuide();
  const nowTs = Date.now();
  await setCache(getCacheKey(), {
    timestamp: nowTs,
    channels: state.channels,
    epgMap: state.epgMap
  });
  el.cacheBadge.textContent = formatCacheAge(nowTs);
  closeSettings();
});

el.video.addEventListener('click', () => {
  if (!state.guideOpen) toggleSidebar(!state.sidebarOpen);
});

applyTranslations();
loadData(false);
