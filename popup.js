async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function requestExtraction(tabId) {
  return new Promise((resolve) => {
    chrome.tabs.sendMessage(tabId, { type: 'GET_MAIN_TEXT' }, (response) => {
      if (chrome.runtime.lastError) {
        resolve({ ok: false, error: chrome.runtime.lastError.message });
        return;
      }
      resolve(response || { ok: false, error: 'No response from content script' });
    });
  });
}

function renderParagraphs(container, paragraphs) {
  container.innerHTML = '';
  if (!paragraphs || !paragraphs.length) {
    const empty = document.createElement('div');
    empty.className = 'muted';
    empty.textContent = 'No readable text found on this page.';
    container.appendChild(empty);
    return;
  }

  paragraphs.forEach(p => {
    const el = document.createElement('p');
    el.className = 'paragraph';
    el.textContent = p;
    container.appendChild(el);
  });
}

function setStatus(text, isError = false) {
  const el = document.getElementById('status');
  el.textContent = text || '';
  el.className = isError ? 'error' : 'muted';
}

async function refresh() {
  setStatus('Reading…');
  const tab = await getActiveTab();
  if (!tab || !tab.id) {
    setStatus('No active tab', true);
    return;
  }

  const response = await requestExtraction(tab.id);
  if (!response || !response.ok) {
    setStatus(response && response.error ? response.error : 'Failed to extract', true);
    return;
  }

  const contentContainer = document.getElementById('content');
  renderParagraphs(contentContainer, response.paragraphs);
  setStatus('Done');
}

document.getElementById('refresh').addEventListener('click', refresh);

// Auto-refresh on open
refresh(); 