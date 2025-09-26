(function() {
  function getVisibleTextFromElement(element) {
    if (!element) return "";
    const cloned = element.cloneNode(true);

    // Remove non-content elements
    const selectorsToRemove = [
      'script', 'style', 'noscript', 'iframe', 'svg', 'canvas', 'picture', 'source', 'video', 'audio', 'form', 'input', 'button', 'nav', 'aside', 'footer', 'header'
    ];
    selectorsToRemove.forEach(sel => cloned.querySelectorAll(sel).forEach(n => n.remove()));

    // Remove elements that are hidden or likely boilerplate
    const isHidden = (el) => {
      const style = window.getComputedStyle(el);
      return style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0';
    };

    cloned.querySelectorAll('*').forEach(el => {
      if (isHidden(el)) el.remove();
      const className = (el.className || '').toString().toLowerCase();
      const id = (el.id || '').toString().toLowerCase();
      if (/sidebar|menu|breadcrumb|nav|footer|header|comment|promo|advert|ad-|ad_|banner/.test(className + ' ' + id)) {
        el.remove();
      }
    });

    const text = (cloned.textContent || '').replace(/\s+/g, ' ').trim();
    return text;
  }

  function pickMainContainer() {
    const candidates = [];

    const primary = document.querySelector('main, article, [role="main"], .post, .content, .entry-content');
    if (primary) candidates.push(primary);

    // Collect block elements as candidates
    const blocks = Array.from(document.querySelectorAll('article, section, main, [role="main"], div, p'));
    blocks.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 200 && rect.height > 80) {
        candidates.push(el);
      }
    });

    let best = null;
    let bestScore = 0;
    candidates.forEach(el => {
      const text = getVisibleTextFromElement(el);
      const length = text.split(' ').length;
      // Heuristic score: favor longer blocks and semantic tags
      let score = length;
      const tag = el.tagName.toLowerCase();
      if (tag === 'article' || tag === 'main') score *= 1.2;
      if (el.matches('.post, .content, .entry-content')) score *= 1.1;
      if (length > bestScore) {
        bestScore = length;
        best = el;
      }
    });

    if (best) return best;
    return document.body;
  }

  function extractMainText() {
    const container = pickMainContainer();
    const text = getVisibleTextFromElement(container);
    // Normalize whitespace and collapse multiple blank lines
    return text
      .replace(/\u00a0/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function splitIntoParagraphs(text) {
    // Derive paragraphs from punctuation and existing breaks
    const rough = text
      .replace(/([\.\!\?])\s+(?=[A-Z0-9])/g, '$1\n')
      .split(/\n+/)
      .map(s => s.trim())
      .filter(Boolean);
    return rough;
  }

  function getTextPreview(maxChars = 15000) {
    const text = extractMainText();
    return text.slice(0, maxChars);
  }

  // Expose via window for debugging
  window.__extractTextPreview = getTextPreview;

  // Listen for popup requests
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message && message.type === 'GET_MAIN_TEXT') {
      try {
        const text = getTextPreview();
        const paragraphs = splitIntoParagraphs(text);
        sendResponse({ ok: true, text, paragraphs });
      } catch (err) {
        sendResponse({ ok: false, error: (err && err.message) || String(err) });
      }
      return true; // keep channel open for async
    }
  });
})(); 