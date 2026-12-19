chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

function updateBadge() {
  chrome.storage.local.get({ quotes: [], sources: [], settings: {} }, (data) => {
    const mode = data.settings.viewMode || "cards";
    const count = mode === "notebook" ? data.sources.length : data.quotes.length;
    chrome.action.setBadgeText({ text: count > 0 ? String(count) : "" });
    chrome.action.setBadgeBackgroundColor({ color: "#2563eb" });
  });
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "save-to-research-clipper",
    title: "Research Clipper'a kaydet",
    contexts: ["selection"]
  });
  updateBadge();
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && (changes.quotes || changes.sources || changes.settings)) {
    updateBadge();
  }
});

chrome.runtime.onStartup.addListener(updateBadge);
updateBadge();

function escapeHtmlText(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function saveQuoteToStorage(text, meta) {
  return new Promise((resolve) => {
    chrome.storage.local.get({ quotes: [], notebook: "", sources: [], settings: {} }, (data) => {
      const mode = data.settings.viewMode || "cards";

      if (mode === "notebook") {
        const paragraph = `<p>${escapeHtmlText(text)}</p>`;
        if (data.notebook.includes(paragraph)) {
          resolve({ status: "duplicate" });
          return;
        }
        const notebook = data.notebook ? `${data.notebook}${paragraph}` : paragraph;
        const sources = data.sources;
        if (!sources.some((s) => s.url === meta.url)) {
          sources.push(meta);
        }
        chrome.storage.local.set({ notebook, sources }, () => {
          resolve({ status: "saved" });
        });
        return;
      }

      const quotes = data.quotes;
      const isDuplicate = quotes.some((q) => q.text === text && q.meta && q.meta.url === meta.url);
      if (isDuplicate) {
        resolve({ status: "duplicate" });
        return;
      }
      quotes.push({
        id: crypto.randomUUID(),
        text,
        meta,
        topic: "Genel",
        note: ""
      });

      chrome.storage.local.set({ quotes }, () => {
        resolve({ status: "saved" });
      });
    });
  });
}

function extractPageMeta() {
  const getMeta = (names) => {
    for (const name of names) {
      const el = document.querySelector(`meta[name="${name}"], meta[property="${name}"]`);
      if (el && el.content) return el.content;
    }
    return null;
  };
  return {
    title: document.title,
    url: location.href,
    author: getMeta(["author", "article:author", "og:author"]),
    publishedDate: getMeta(["article:published_time", "date", "og:updated_time"]),
    capturedAt: new Date().toISOString()
  };
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "SAVE_QUOTE") {
    saveQuoteToStorage(message.payload.text, message.payload.meta).then(sendResponse);
    return true;
  }
});

async function saveCurrentSelection(tab) {
  if (!tab || !tab.id) return;

  let selectionText = "";
  let meta;
  try {
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const getMeta = (names) => {
          for (const name of names) {
            const el = document.querySelector(`meta[name="${name}"], meta[property="${name}"]`);
            if (el && el.content) return el.content;
          }
          return null;
        };
        return {
          text: window.getSelection().toString(),
          meta: {
            title: document.title,
            url: location.href,
            author: getMeta(["author", "article:author", "og:author"]),
            publishedDate: getMeta(["article:published_time", "date", "og:updated_time"]),
            capturedAt: new Date().toISOString()
          }
        };
      }
    });
    selectionText = (result && result.text) || "";
    meta = (result && result.meta) || { title: tab.title, url: tab.url, capturedAt: new Date().toISOString() };
  } catch (e) {
    return;
  }

  if (!selectionText.trim()) {
    chrome.tabs.sendMessage(tab.id, { type: "TOAST", status: "empty" }).catch(() => {});
    return;
  }

  const result = await saveQuoteToStorage(selectionText, meta);
  chrome.tabs.sendMessage(tab.id, { type: "TOAST", status: result.status }).catch(() => {});
}

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== "save-to-research-clipper" || !info.selectionText || !tab.id) return;

  let meta;
  try {
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: extractPageMeta
    });
    meta = result;
  } catch (e) {
    meta = { title: tab.title, url: tab.url, capturedAt: new Date().toISOString() };
  }

  const result = await saveQuoteToStorage(info.selectionText, meta);
  chrome.tabs.sendMessage(tab.id, { type: "TOAST", status: result.status }).catch(() => {});
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "save-selection") return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  saveCurrentSelection(tab);
});
