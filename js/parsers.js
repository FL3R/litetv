function parseM3U(text, defaultGroup = 'All') {
  const lines = text.split(/\r?\n/);
  const channels = [];
  let currentMeta = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    if (line.startsWith('#EXTINF:')) {
      const tvgIdMatch = line.match(/tvg-id="([^"]*)"/i);
      const tvgLogoMatch = line.match(/tvg-logo="([^"]*)"/i);
      const groupMatch = line.match(/group-title="([^"]*)"/i);
      const commaIdx = line.lastIndexOf(',');
      const name = commaIdx !== -1 ? line.slice(commaIdx + 1).trim() : 'TV';

      currentMeta = {
        number: channels.length + 1,
        name: name || 'TV',
        tvgId: tvgIdMatch ? tvgIdMatch[1].trim() : '',
        logo: tvgLogoMatch ? sanitizeUrl(tvgLogoMatch[1]) : '',
        group: groupMatch && groupMatch[1].trim() ? groupMatch[1].trim() : defaultGroup
      };
    } else if (!line.startsWith('#') && currentMeta) {
      const streamUrl = sanitizeUrl(line);
      if (streamUrl) {
        channels.push({ ...currentMeta, url: streamUrl });
      }
      currentMeta = null;
    }
  }
  return channels;
}

async function decodeGzipOrText(buffer) {
  const bytes = new Uint8Array(buffer);
  if (bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b) {
    if ('DecompressionStream' in window) {
      const ds = new DecompressionStream('gzip');
      const stream = new Response(buffer).body.pipeThrough(ds);
      return await new Response(stream).text();
    }
    throw new Error('DecompressionStream unavailable');
  }
  return new TextDecoder('utf-8').decode(bytes);
}

function parseXmltvDate(str) {
  if (!str || str.length < 14) return 0;
  const y = parseInt(str.slice(0, 4), 10);
  const m = parseInt(str.slice(4, 6), 10) - 1;
  const d = parseInt(str.slice(6, 8), 10);
  const H = parseInt(str.slice(8, 10), 10);
  const M = parseInt(str.slice(10, 12), 10);
  const S = parseInt(str.slice(12, 14), 10);

  let utcMs = Date.UTC(y, m, d, H, M, S);
  const tzMatch = str.match(/([+-])(\d{2})(\d{2})/);
  if (tzMatch) {
    const sign = tzMatch[1] === '+' ? 1 : -1;
    const offsetMins = parseInt(tzMatch[2], 10) * 60 + parseInt(tzMatch[3], 10);
    utcMs -= sign * offsetMins * 60000;
  }
  return utcMs;
}

function parseEPG(xmlText) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, 'text/xml');
  const programmes = doc.getElementsByTagName('programme');
  const map = {};
  const now = Date.now();
  const minTime = now - 6 * 3600 * 1000;
  const maxTime = now + 36 * 3600 * 1000;

  for (let i = 0; i < programmes.length; i++) {
    const p = programmes[i];
    const chId = (p.getAttribute('channel') || '').trim().toLowerCase();
    if (!chId) continue;

    const start = parseXmltvDate(p.getAttribute('start'));
    const stop = parseXmltvDate(p.getAttribute('stop'));
    if (stop < minTime || start > maxTime) continue;

    const titleEl = p.getElementsByTagName('title')[0];
    const title = titleEl ? titleEl.textContent.trim() : '';
    if (!title) continue;

    const iconEl = p.getElementsByTagName('icon')[0];
    const icon = iconEl ? sanitizeUrl(iconEl.getAttribute('src') || '') : '';

    if (!map[chId]) map[chId] = [];
    map[chId].push({ start, stop, title, icon });
  }

  for (const key in map) {
    map[key].sort((a, b) => a.start - b.start);
  }
  return map;
}
