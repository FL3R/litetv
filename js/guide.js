function getChannelProgramList(channel) {
  if (!channel) return [];
  const idKey = (channel.tvgId || '').toLowerCase();
  const nameKey = (channel.name || '').toLowerCase();
  return state.epgMap[idKey] || state.epgMap[nameKey] || [];
}

function getChannelEpg(channel) {
  const list = getChannelProgramList(channel);
  const nowMs = Date.now();

  for (let i = 0; i < list.length; i++) {
    if (list[i].start <= nowMs && list[i].stop > nowMs) {
      return {
        prev: list[i - 1] || null,
        now: list[i],
        next: list[i + 1] || null,
        upcoming: list.slice(i + 1, i + 4)
      };
    }
  }

  const nextIdx = list.findIndex(p => p.start > nowMs);
  if (nextIdx !== -1) {
    return {
      prev: list[nextIdx - 1] || null,
      now: null,
      next: list[nextIdx] || null,
      upcoming: list.slice(nextIdx, nextIdx + 3)
    };
  }

  return {
    prev: list[list.length - 1] || null,
    now: null,
    next: null,
    upcoming: []
  };
}

function renderProgSlot(prog, kind, nowMs) {
  const tr = t();
  const safeTitle = escapeHtml(prog.title);
  const safeIcon = sanitizeUrl(prog.icon);
  const timeRange = `${formatTime(prog.start)} - ${formatTime(prog.stop)}`;
  const tag = kind === 'now' ? tr.nowTag : (kind === 'past' ? tr.pastTag : tr.nextTag);
  const pct = kind === 'now' && prog.stop > prog.start
    ? Math.min(100, Math.max(0, ((nowMs - prog.start) / (prog.stop - prog.start)) * 100))
    : 0;

  return `
    <div class="prog-slot ${kind}">
      ${
        safeIcon
          ? `<img src="${escapeHtml(safeIcon)}" alt="" width="56" height="42" loading="lazy" class="prog-thumb" onerror="this.remove()" />`
          : ''
      }
      <div class="prog-slot-body">
        <div class="prog-slot-badge">
          <span>${escapeHtml(tag)}</span>
          <span>${escapeHtml(timeRange)}</span>
        </div>
        <div class="prog-slot-title" title="${safeTitle}">${safeTitle}</div>
        ${
          kind === 'now'
            ? `<div class="progress-track"><div class="progress-fill" style="width: ${pct}%"></div></div>`
            : ''
        }
      </div>
    </div>
  `;
}

function renderGuide() {
  const tr = t();
  el.guideCategoryLabel.textContent = `• ${state.activeCategory}`;
  const list = getChannelsByActiveCategory(false);
  el.guideRows.innerHTML = '';

  if (!list.length) {
    el.guideRows.innerHTML = `<p class="empty-msg">${escapeHtml(tr.noChannelsInCat)}</p>`;
    return;
  }

  const nowMs = Date.now();
  list.forEach((ch, idx) => {
    const isPlaying = state.currentChannel && state.currentChannel.url === ch.url;
    const { prev, now, upcoming } = getChannelEpg(ch);
    const safeName = escapeHtml(ch.name);
    const safeShort = escapeHtml(ch.name.slice(0, 3).toUpperCase());
    const safeGroup = escapeHtml(ch.group);
    const safeLogo = sanitizeUrl(ch.logo);

    const slots = [];
    if (prev) slots.push(renderProgSlot(prev, 'past', nowMs));
    if (now) slots.push(renderProgSlot(now, 'now', nowMs));
    upcoming.forEach(p => slots.push(renderProgSlot(p, 'next', nowMs)));

    const row = document.createElement('button');
    row.type = 'button';
    row.className = `guide-row tv-focus${isPlaying ? ' playing' : ''}`;
    row.innerHTML = `
      <div class="guide-ch-col">
        <div class="guide-ch-logo">
          ${
            safeLogo
              ? `<img src="${escapeHtml(safeLogo)}" alt="" width="32" height="32" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';" />
                 <span class="ch-logo-fallback" style="display:none">${safeShort}</span>`
              : `<span class="ch-logo-fallback">${safeShort}</span>`
          }
        </div>
        <div class="guide-ch-meta">
          <div class="guide-ch-top">
            <span class="guide-num">#${Number(ch.number)}</span>
            <span class="guide-group">${safeGroup}</span>
          </div>
          <div class="guide-ch-name">${safeName}</div>
        </div>
      </div>
      <div class="guide-timeline no-scrollbar">
        ${
          slots.length
            ? slots.join('')
            : `<div class="guide-empty-epg">${escapeHtml(tr.noEpgRow)}</div>`
        }
      </div>
    `;

    row.onclick = () => {
      closeGuide();
      playChannel(ch, true);
      toggleSidebar(false);
    };

    if (idx === 0) setTimeout(() => row.focus({ preventScroll: true }), 20);
    el.guideRows.appendChild(row);
  });
}

function openGuide(keepSidebar = false) {
  state.guideOpen = true;
  if (!keepSidebar) toggleSidebar(false);
  el.guideModal.classList.remove('hidden');
  renderGuide();
}

function closeGuide() {
  state.guideOpen = false;
  el.guideModal.classList.add('hidden');
}
