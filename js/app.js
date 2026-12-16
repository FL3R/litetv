const PAYPAL_URL = 'https://www.paypal.me/FL3R';
const GITHUB_URL = 'https://github.com/FL3R/litetv';

const state = {
  lang: detectLang(),
  playlistUrl: '',
  epgUrl: '',
  channels: [],
  categories: ['All'],
  selectedCategory: 'All',
  searchQuery: '',
  currentIndex: -1,
  epgData: {},
  sidebarOpen: false,
  guideOpen: false,
  settingsOpen: false,
  settingsTab: 'general',
  osdTimer: null,
  numBuffer: '',
  numTimer: null,
  hls: null,
  lastFocusBeforeModal: null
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
  numPadOverlay: document.getElementById('numPadOverlay'),
  numPadDigits: document.getElementById('numPadDigits'),

  sidebar: document.getElementById('sidebar'),
  brandTitle: document.getElementById('brandTitle'),
  cacheBadge: document.getElementById('cacheBadge'),
  btnOpenGuide: document.getElementById('btnOpenGuide'),
  btnRefresh: document.getElementById('btnRefresh'),
  btnOpenSettings: document.getElementById('btnOpenSettings'),
  searchInput: document.getElementById('searchInput'),
  categoryBar: document.getElementById('categoryBar'),
  channelList: document.getElementById('channelList'),
  footerHint1: document.getElementById('footerHint1'),
  footerHint2: document.getElementById('footerHint2'),
  linkGithub: document.getElementById('linkGithub'),
  linkPaypal: document.getElementById('linkPaypal'),

  guideModal: document.getElementById('guideModal'),
  guideTitle: document.getElementById('guideTitle'),
  guideCategoryLabel: document.getElementById('guideCategoryLabel'),
  guideSubtitle: document.getElementById('guideSubtitle'),
  btnGuideReload: document.getElementById('btnGuideReload'),
  btnGuideClose: document.getElementById('btnGuideClose'),
  guideRows: document.getElementById('guideRows'),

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

  settingsModal: document.getElementById('settingsModal'),
  tabGeneral: document.getElementById('tabGeneral'),
  tabAbout: document.getElementById('tabAbout'),
  generalPanel: document.getElementById('generalPanel'),
  aboutPanel: document.getElementById('aboutPanel'),
  btnCloseSettings: document.getElementById('btnCloseSettings'),
  btnCancelSettings: document.getElementById('btnCancelSettings'),
  btnSaveSettings: document.getElementById('btnSaveSettings'),
  labelPlaylistUrl: document.getElementById('labelPlaylistUrl'),
  playlistUrlInput: document.getElementById('playlistUrlInput'),
  labelEpgUrl: document.getElementById('labelEpgUrl'),
  epgUrlInput: document.getElementById('epgUrlInput'),
  labelLangSelect: document.getElementById('labelLangSelect'),
  langSelect: document.getElementById('langSelect'),
  labelLocalFiles: document.getElementById('labelLocalFiles'),
  btnPickM3u: document.getElementById('btnPickM3u'),
  btnPickEpg: document.getElementById('btnPickEpg'),
  localM3uFile: document.getElementById('localM3uFile'),
  localEpgFile: document.getElementById('localEpgFile'),
  localFileHint: document.getElementById('localFileHint'),
  disclaimerTitle: document.getElementById('disclaimerTitle'),
  disclaimerBody: document.getElementById('disclaimerBody'),
  settingsNote: document.getElementById('settingsNote'),

  aboutName: document.getElementById('aboutName'),
  aboutVersion: document.getElementById('aboutVersion'),
  aboutDesc: document.getElementById('aboutDesc'),
  aboutTechTitle: document.getElementById('aboutTechTitle'),
  aboutTechBody: document.getElementById('aboutTechBody'),
  aboutLegalTitle: document.getElementById('aboutLegalTitle'),
  aboutLegalBody: document.getElementById('aboutLegalBody'),
  aboutRepoLink: document.getElementById('aboutRepoLink'),
  aboutDonateLink: document.getElementById('aboutDonateLink')
};

function t() {
  return I18N[state.lang] || I18N.en;
}

function getLocale() {
  return state.lang === 'it' ? 'it-IT' : 'en-US';
}

function getAllCategoryLabel() {
  return t().allCategory;
}

function formatCategoryLabel(cat) {
  return cat === 'All' ? getAllCategoryLabel() : cat;
}

function applyTranslations() {
  const tr = t();
  document.documentElement.lang = state.lang;
  document.title = tr.appTitle;

  el.brandTitle.innerHTML = 'Lite<span>TV</span>';
  el.btnOpenGuide.textContent = tr.guideBtn;
  el.btnOpenGuide.title = `${tr.guideBtn} (G)`;
  el.btnRefresh.title = `${tr.refreshBtn} (R)`;
  el.btnOpenSettings.title = `${tr.settingsBtn} (S)`;
  el.searchInput.placeholder = tr.searchPlaceholder;
  el.footerHint1.textContent = tr.footerHint1;
  el.footerHint2.textContent = tr.footerHint2;

  el.btnErrorPrevChannel.textContent = tr.prevChannelBtn;
  el.btnErrorChannelList.textContent = tr.channelListBtn;
  el.btnErrorNextChannel.textContent = tr.nextChannelBtn;

  el.linkGithub.href = GITHUB_URL;
  el.linkGithub.title = tr.githubTitle;
  el.linkGithub.setAttribute('aria-label', tr.githubTitle);
  el.linkPaypal.href = PAYPAL_URL;
  el.linkPaypal.title = tr.donateTitle;
  el.linkPaypal.setAttribute('aria-label', tr.donateTitle);

  el.guideTitle.textContent = tr.guideTitle;
  el.guideSubtitle.textContent = tr.guideSubtitle;
  el.btnGuideReload.textContent = tr.guideReload;
  el.btnGuideClose.textContent = tr.closeBtn;

  el.osdNextLabel.textContent = tr.nextLabel;

  el.tabGeneral.textContent = tr.tabGeneral;
  el.tabAbout.textContent = tr.tabAbout;
  el.btnCloseSettings.title = tr.closeBtn;
  el.btnCloseSettings.setAttribute('aria-label', tr.closeBtn);
  el.btnCancelSettings.textContent = tr.cancelBtn;
  el.btnSaveSettings.textContent = tr.saveBtn;
  el.labelPlaylistUrl.textContent = tr.playlistUrlLabel;
  el.playlistUrlInput.placeholder = tr.playlistUrlPlaceholder;
  el.labelEpgUrl.textContent = tr.epgUrlLabel;
  el.epgUrlInput.placeholder = tr.epgUrlPlaceholder;
  el.labelLangSelect.textContent = tr.languageLabel;
  el.labelLocalFiles.textContent = tr.localFilesLabel;
  el.btnPickM3u.textContent = tr.pickM3uBtn;
  el.btnPickEpg.textContent = tr.pickEpgBtn;
  el.localFileHint.textContent = tr.localFileHint;
  el.disclaimerTitle.textContent = tr.disclaimerTitle;
  el.disclaimerBody.textContent = tr.disclaimerBody;
  el.settingsNote.textContent = tr.settingsNote;

  el.aboutName.textContent = tr.appTitle;
  el.aboutVersion.textContent = tr.aboutVersion;
  el.aboutDesc.textContent = tr.aboutDesc;
  el.aboutTechTitle.textContent = tr.aboutTechTitle;
  el.aboutTechBody.textContent = tr.aboutTechBody;
  el.aboutLegalTitle.textContent = tr.aboutLegalTitle;
  el.aboutLegalBody.textContent = tr.aboutLegalBody;
  el.aboutRepoLink.href = GITHUB_URL;
  el.aboutRepoLink.textContent = tr.githubTitle;
  el.aboutDonateLink.href = PAYPAL_URL;
  el.aboutDonateLink.textContent = tr.donateTitle;

  renderCategories();
  renderChannelList();
  if (state.guideOpen) renderGuide();
  if (!el.osdBanner.classList.contains('hidden') && state.currentIndex >= 0) {
    showOsd(state.channels[state.currentIndex], false);
  }
}

function setSettingsTab(tab) {
  state.settingsTab = tab;
  const isGeneral = tab === 'general';
  el.tabGeneral.classList.toggle('active', isGeneral);
  el.tabAbout.classList.toggle('active', !isGeneral);
  el.generalPanel.classList.toggle('hidden', !isGeneral);
  el.aboutPanel.classList.toggle('hidden', isGeneral);
  el.btnSaveSettings.classList.toggle('hidden', !isGeneral);
}

function updateCacheBadge(labelText) {
  if (labelText) {
    el.cacheBadge.textContent = labelText;
    el.cacheBadge.classList.remove('hidden');
  } else {
    el.cacheBadge.classList.add('hidden');
  }
}

function getFilteredChannels() {
  const q = state.searchQuery.trim().toLowerCase();
  return state.channels.filter((ch) => {
    const matchesCat = state.selectedCategory === 'All' || ch.group === state.selectedCategory;
    const matchesSearch = !q ||
      ch.name.toLowerCase().includes(q) ||
      ch.group.toLowerCase().includes(q) ||
      String(ch.number).includes(q);
    return matchesCat && matchesSearch;
  });
}

function renderCategories() {
  el.categoryBar.innerHTML = '';
  state.categories.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cat-btn tv-focus ${state.selectedCategory === cat ? 'active' : ''}`;
    btn.textContent = formatCategoryLabel(cat);
    btn.addEventListener('click', () => {
      state.selectedCategory = cat;
      renderCategories();
      renderChannelList();
      if (state.guideOpen) renderGuide();
    });
    el.categoryBar.appendChild(btn);
  });
}

function renderChannelList() {
  const list = getFilteredChannels();
  el.channelList.innerHTML = '';

  if (state.channels.length === 0) {
    const card = document.createElement('div');
    card.className = 'empty-card';
    card.innerHTML = `
      <p class="empty-card-title">${escapeHtml(t().noPlaylistTitle)}</p>
      <p class="empty-card-body">${escapeHtml(t().noPlaylistBody)}</p>
    `;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-primary-sm tv-focus';
    btn.textContent = t().openSettingsBtn;
    btn.addEventListener('click', () => openSettings('general'));
    card.appendChild(btn);
    el.channelList.appendChild(card);
    return;
  }

  if (list.length === 0) {
    const p = document.createElement('p');
    p.className = 'empty-msg';
    p.textContent = t().noChannelsFound;
    el.channelList.appendChild(p);
    return;
  }

  list.forEach((ch) => {
    const isPlaying = state.channels[state.currentIndex]?.id === ch.id;
    const { current, progress } = getChannelPrograms(ch);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `channel-item tv-focus ${isPlaying ? 'playing' : ''}`;

    const safeLogo = sanitizeUrl(ch.logo);
    const logoHtml = safeLogo
      ? `<img src="${escapeHtml(safeLogo)}" alt="" width="32" height="32" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';" /><span class="ch-logo-fallback" style="display:none">${escapeHtml(ch.name.slice(0, 2).toUpperCase())}</span>`
      : `<span class="ch-logo-fallback">${escapeHtml(ch.name.slice(0, 2).toUpperCase())}</span>`;

    const progHtml = current
      ? `<p class="ch-prog">${escapeHtml(current.title)}</p><div class="progress-track"><div class="progress-fill" style="width:${progress}%"></div></div>`
      : `<p class="ch-prog">${escapeHtml(ch.group)}</p>`;

    btn.innerHTML = `
      <span class="ch-num">${ch.number}</span>
      <div class="ch-logo-box">${logoHtml}</div>
      <div class="ch-info">
        <div class="ch-top-row">
          <span class="ch-name">${escapeHtml(ch.name)}</span>
          ${isPlaying ? '<span class="playing-dot"></span>' : ''}
        </div>
        ${progHtml}
      </div>
    `;

    btn.addEventListener('click', () => {
      const idx = state.channels.findIndex((item) => item.id === ch.id);
      if (idx !== -1) playChannel(idx);
    });

    el.channelList.appendChild(btn);
  });
}

function toggleSidebar(force) {
  state.sidebarOpen = typeof force === 'boolean' ? force : !state.sidebarOpen;
  el.sidebar.classList.toggle('closed', !state.sidebarOpen);
  if (state.sidebarOpen) {
    renderChannelList();
    setTimeout(() => {
      const active = el.channelList.querySelector('.channel-item.playing') || el.channelList.querySelector('button');
      if (active) active.focus();
    }, 60);
  }
}

function openSettings(tab = 'general') {
  state.lastFocusBeforeModal = document.activeElement;
  state.settingsOpen = true;
  state.settingsTab = tab;
  el.playlistUrlInput.value = state.playlistUrl;
  el.epgUrlInput.value = state.epgUrl;
  el.langSelect.value = state.lang;
  setSettingsTab(tab);
  el.settingsModal.classList.remove('hidden');
  setTimeout(() => {
    if (tab === 'general') el.playlistUrlInput.focus();
    else el.tabAbout.focus();
  }, 50);
}

function closeSettings() {
  state.settingsOpen = false;
  el.settingsModal.classList.add('hidden');
  if (state.lastFocusBeforeModal && typeof state.lastFocusBeforeModal.focus === 'function') {
    setTimeout(() => state.lastFocusBeforeModal.focus(), 50);
  }
}

async function handleLocalPlaylistFile(file) {
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = parseM3U(text);
    if (!parsed.length) {
      showPlayerStatus(t().noValidChannels, false, true);
      return;
    }
    state.channels = parsed;
    const groups = Array.from(new Set(parsed.map((c) => c.group))).sort();
    state.categories = ['All', ...groups];
    state.selectedCategory = 'All';
    updateCacheBadge(`${t().localBadgePrefix}: ${file.name}`);
    renderCategories();
    renderChannelList();
    closeSettings();
    playChannel(0);
  } catch (err) {
    console.error(err);
    showPlayerStatus(t().localFileError, false, true);
  }
}

async function handleLocalEpgFile(file) {
  if (!file) return;
  try {
    const buf = await file.arrayBuffer();
    const xmlText = await decodeGzipOrText(buf);
    state.epgData = parseEPG(xmlText);
    renderChannelList();
    if (state.guideOpen) renderGuide();
    if (!el.osdBanner.classList.contains('hidden') && state.currentIndex >= 0) {
      showOsd(state.channels[state.currentIndex], false);
    }
    closeSettings();
  } catch (err) {
    console.error(err);
    showPlayerStatus(t().localEpgError, false, true);
  }
}

async function loadData(forceRefresh = false) {
  const tr = t();

  if (!state.playlistUrl && !state.epgUrl) {
    hidePlayerStatus();
    renderCategories();
    renderChannelList();
    return;
  }

  if (forceRefresh) {
    el.btnRefresh.querySelector('svg')?.classList.add('spin');
  }

  if (state.playlistUrl) {
    showPlayerStatus(forceRefresh ? tr.refreshingPlaylist : tr.loadingPlaylist, true, false);
  }

  try {
    if (state.playlistUrl) {
      let m3uText = null;
      let fromCache = false;

      if (!forceRefresh) {
        const cached = await getCached(state.playlistUrl);
        if (cached) {
          m3uText = cached;
          fromCache = true;
        }
      }

      if (!m3uText) {
        const res = await smartFetch(state.playlistUrl);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        m3uText = await res.text();
        await setCache(state.playlistUrl, m3uText);
      }

      const parsed = parseM3U(m3uText);
      state.channels = parsed;
      const groups = Array.from(new Set(parsed.map((c) => c.group))).sort();
      state.categories = ['All', ...groups];
      if (!state.categories.includes(state.selectedCategory)) {
        state.selectedCategory = 'All';
      }
      updateCacheBadge(fromCache ? tr.cachedBadge : tr.liveBadge);
      renderCategories();
      renderChannelList();

      if (parsed.length > 0) {
        if (state.currentIndex < 0 || state.currentIndex >= parsed.length) {
          playChannel(0);
        } else {
          hidePlayerStatus();
        }
      } else {
        showPlayerStatus(tr.noValidChannels, false, true);
      }
    } else {
      updateCacheBadge('');
      renderCategories();
      renderChannelList();
      hidePlayerStatus();
    }

    if (state.epgUrl) {
      let xmlText = null;
      if (!forceRefresh) {
        xmlText = await getCached(state.epgUrl);
      }
      if (!xmlText) {
        const res = await smartFetch(state.epgUrl);
        if (res.ok) {
          const buf = await res.arrayBuffer();
          xmlText = await decodeGzipOrText(buf);
          await setCache(state.epgUrl, xmlText);
        }
      }
      if (xmlText) {
        state.epgData = parseEPG(xmlText);
        renderChannelList();
        if (state.guideOpen) renderGuide();
        if (!el.osdBanner.classList.contains('hidden') && state.currentIndex >= 0) {
          showOsd(state.channels[state.currentIndex], false);
        }
      }
    } else {
      state.epgData = {};
    }
  } catch (err) {
    console.error('Load error:', err);
    if (state.channels.length === 0) {
      showPlayerStatus(tr.loadError, false, true);
    } else {
      hidePlayerStatus();
    }
  } finally {
    el.btnRefresh.querySelector('svg')?.classList.remove('spin');
  }
}

function handleDigitInput(digit) {
  if (state.sidebarOpen || state.settingsOpen || state.guideOpen || state.channels.length === 0) return;
  state.numBuffer += digit;
  el.numPadDigits.textContent = state.numBuffer;
  el.numPadOverlay.classList.remove('hidden');

  clearTimeout(state.numTimer);
  state.numTimer = setTimeout(() => {
    const targetNum = parseInt(state.numBuffer, 10);
    state.numBuffer = '';
    el.numPadOverlay.classList.add('hidden');

    const idx = state.channels.findIndex((c) => c.number === targetNum);
    if (idx !== -1) {
      playChannel(idx);
    } else if (targetNum >= 1 && targetNum <= state.channels.length) {
      playChannel(targetNum - 1);
    }
  }, 1100);
}

function handleKeyDown(e) {
  if (state.settingsOpen) {
    if (e.key === 'Escape' || e.key === 'Backspace') {
      e.preventDefault();
      closeSettings();
    }
    return;
  }

  if (state.guideOpen) {
    if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'g' || e.key === 'G') {
      e.preventDefault();
      closeGuide();
    }
    return;
  }

  if (document.activeElement === el.searchInput) {
    if (e.key === 'Escape') {
      el.searchInput.value = '';
      state.searchQuery = '';
      renderChannelList();
      el.searchInput.blur();
    }
    return;
  }

  if (/^[0-9]$/.test(e.key)) {
    e.preventDefault();
    handleDigitInput(e.key);
    return;
  }

  switch (e.key) {
    case 'ArrowLeft':
      if (!state.sidebarOpen) {
        e.preventDefault();
        toggleSidebar(true);
      }
      break;
    case 'ArrowRight':
      if (state.sidebarOpen && document.activeElement?.closest('#channelList')) {
        e.preventDefault();
        toggleSidebar(false);
      }
      break;
    case 'ArrowUp':
      if (!state.sidebarOpen) {
        e.preventDefault();
        stepChannel(1);
      }
      break;
    case 'ArrowDown':
      if (!state.sidebarOpen) {
        e.preventDefault();
        stepChannel(-1);
      }
      break;
    case 'ChannelUp':
    case 'PageUp':
      e.preventDefault();
      stepChannel(1);
      break;
    case 'ChannelDown':
    case 'PageDown':
      e.preventDefault();
      stepChannel(-1);
      break;
    case 'Enter':
      if (!state.sidebarOpen) {
        e.preventDefault();
        if (state.currentIndex >= 0) showOsd(state.channels[state.currentIndex]);
        else toggleSidebar(true);
      }
      break;
    case 'Escape':
    case 'Backspace':
      if (state.sidebarOpen) {
        e.preventDefault();
        toggleSidebar(false);
      } else if (!el.osdBanner.classList.contains('hidden')) {
        e.preventDefault();
        hideOsd();
      }
      break;
    case 'g':
    case 'G':
    case 'Guide':
      e.preventDefault();
      openGuide();
      break;
    case 's':
    case 'S':
      e.preventDefault();
      openSettings('general');
      break;
    case 'r':
    case 'R':
      e.preventDefault();
      loadData(true);
      break;
    case 'm':
    case 'M':
      e.preventDefault();
      toggleSidebar();
      break;
  }
}

function initEvents() {
  el.btnOpenGuide.addEventListener('click', openGuide);
  el.btnGuideReload.addEventListener('click', () => loadData(true));
  el.btnGuideClose.addEventListener('click', closeGuide);

  el.btnOpenSettings.addEventListener('click', () => openSettings('general'));
  el.btnCloseSettings.addEventListener('click', closeSettings);
  el.btnCancelSettings.addEventListener('click', closeSettings);
  el.tabGeneral.addEventListener('click', () => setSettingsTab('general'));
  el.tabAbout.addEventListener('click', () => setSettingsTab('about'));

  el.btnPickM3u.addEventListener('click', () => el.localM3uFile.click());
  el.btnPickEpg.addEventListener('click', () => el.localEpgFile.click());
  el.localM3uFile.addEventListener('change', (e) => handleLocalPlaylistFile(e.target.files?.[0]));
  el.localEpgFile.addEventListener('change', (e) => handleLocalEpgFile(e.target.files?.[0]));

  el.btnSaveSettings.addEventListener('click', () => {
    const newPl = el.playlistUrlInput.value.trim();
    const newEpg = el.epgUrlInput.value.trim();
    const newLang = el.langSelect.value === 'it' ? 'it' : 'en';

    if (newPl && !isValidHttpUrl(newPl)) {
      alert(t().invalidPlaylistUrl);
      return;
    }
    if (newEpg && !isValidHttpUrl(newEpg)) {
      alert(t().invalidEpgUrl);
      return;
    }

    state.playlistUrl = newPl;
    state.epgUrl = newEpg;
    state.lang = newLang;

    localStorage.setItem('iptv_playlist_url', state.playlistUrl);
    localStorage.setItem('iptv_epg_url', state.epgUrl);
    localStorage.setItem('iptv_lang', state.lang);

    applyTranslations();
    closeSettings();
    loadData(true);
  });

  el.btnRefresh.addEventListener('click', () => loadData(true));

  el.btnErrorPrevChannel.addEventListener('click', () => {
    hidePlayerStatus();
    stepChannel(-1);
  });

  el.btnErrorChannelList.addEventListener('click', () => {
    hidePlayerStatus();
    toggleSidebar(true);
  });

  el.btnErrorNextChannel.addEventListener('click', () => {
    hidePlayerStatus();
    stepChannel(1);
  });

  el.searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderChannelList();
  });

  el.video.addEventListener('click', () => {
    if (state.sidebarOpen) {
      toggleSidebar(false);
    } else if (state.currentIndex >= 0) {
      if (el.osdBanner.classList.contains('hidden')) showOsd(state.channels[state.currentIndex]);
      else hideOsd();
    }
  });

  window.addEventListener('keydown', handleKeyDown);

  setInterval(() => {
    if (!el.osdBanner.classList.contains('hidden') && state.currentIndex >= 0) {
      showOsd(state.channels[state.currentIndex], false);
    }
    if (state.guideOpen) {
      renderGuide();
    }
  }, 30000);
}

(function init() {
  const savedPl = localStorage.getItem('iptv_playlist_url') || '';
  const savedEpg = localStorage.getItem('iptv_epg_url') || '';
  state.playlistUrl = isValidHttpUrl(savedPl) ? savedPl : '';
  state.epgUrl = isValidHttpUrl(savedEpg) ? savedEpg : '';

  applyTranslations();
  initEvents();
  initPlayerEvents();

  if (!state.playlistUrl && !state.epgUrl) {
    openSettings('general');
  } else {
    loadData(false);
  }
})();
