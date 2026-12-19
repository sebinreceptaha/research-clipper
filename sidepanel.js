const DEFAULT_SETTINGS = {
  fontSize: 14,
  fontFamily: "system-ui, sans-serif",
  theme: "light",
  spellcheck: true,
  viewMode: "cards",
  showSaveButton: true
};

const quoteListEl = document.getElementById("quoteList");
const quoteTemplate = document.getElementById("quoteTemplate");
const infoBtn = document.getElementById("infoBtn");
const backupPanel = document.getElementById("backupPanel");
const backupBtnToggle = document.getElementById("backupBtnToggle");
const themeBtn = document.getElementById("themeBtn");
const exportPanel = document.getElementById("exportPanel");
const exportToggleBtn = document.getElementById("exportToggleBtn");
const exportBtn = document.getElementById("exportBtn");

const fontSizeRange = document.getElementById("fontSizeRange");
const fontSizeValue = document.getElementById("fontSizeValue");
const fontFamilySelect = document.getElementById("fontFamilySelect");
const spellcheckToggle = document.getElementById("spellcheckToggle");
const saveButtonToggle = document.getElementById("saveButtonToggle");

let currentSettings = DEFAULT_SETTINGS;

function enhanceSelect(selectEl) {
  const wrapper = document.createElement("div");
  wrapper.className = "rc-select";

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "rc-select-trigger";

  const label = document.createElement("span");
  label.className = "rc-select-label";

  const arrow = document.createElement("span");
  arrow.className = "rc-select-arrow";
  arrow.textContent = "▾";

  trigger.append(label, arrow);

  const list = document.createElement("div");
  list.className = "rc-select-list hidden";

  selectEl.classList.add("rc-select-native");
  selectEl.parentNode.insertBefore(wrapper, selectEl);
  wrapper.append(trigger, list, selectEl);

  function close() {
    list.classList.add("hidden");
    list.style.display = "none";
  }

  function open() {
    document.querySelectorAll(".rc-select-list").forEach((l) => {
      l.classList.add("hidden");
      l.style.display = "none";
    });
    rebuild();
    list.classList.remove("hidden");
    list.style.display = "block";
  }

  function rebuild() {
    list.innerHTML = "";
    for (const opt of selectEl.options) {
      const item = document.createElement("div");
      item.className = "rc-select-option" + (opt.value === selectEl.value ? " selected" : "");
      item.textContent = opt.textContent;
      item.addEventListener("click", (e) => {
        e.stopPropagation();
        selectEl.value = opt.value;
        close();
        selectEl.dispatchEvent(new Event("input", { bubbles: true }));
        selectEl.dispatchEvent(new Event("change", { bubbles: true }));
      });
      list.appendChild(item);
    }
    const selectedOpt = selectEl.options[selectEl.selectedIndex];
    label.textContent = selectedOpt ? selectedOpt.textContent : "";
  }

  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    if (list.classList.contains("hidden")) {
      open();
    } else {
      close();
    }
  });

  document.addEventListener("click", (e) => {
    if (!wrapper.contains(e.target)) close();
  });

  rebuild();
  selectEl._rcSync = rebuild;
}

function syncCustomSelect(selectEl) {
  if (selectEl._rcSync) selectEl._rcSync();
}

function showToast(message, isWarn = false) {
  const toast = document.createElement("div");
  toast.className = "rc-panel-toast" + (isWarn ? " warn" : "");
  toast.textContent = message;
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("show"));
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 200);
  }, 2500);
}

function showConfirm(message) {
  return new Promise((resolve) => {
    const overlay = document.createElement("div");
    overlay.className = "rc-confirm-overlay";

    const box = document.createElement("div");
    box.className = "rc-confirm-box";

    const p = document.createElement("p");
    p.textContent = message;

    const actions = document.createElement("div");
    actions.className = "rc-confirm-actions";

    const cancelBtn = document.createElement("button");
    cancelBtn.className = "rc-confirm-cancel";
    cancelBtn.textContent = "İptal";

    const okBtn = document.createElement("button");
    okBtn.className = "primary-btn";
    okBtn.textContent = "Sil";

    actions.append(cancelBtn, okBtn);
    box.append(p, actions);
    overlay.appendChild(box);
    document.body.appendChild(overlay);

    function close(result) {
      overlay.remove();
      resolve(result);
    }

    cancelBtn.addEventListener("click", () => close(false));
    okBtn.addEventListener("click", () => close(true));
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) close(false);
    });
  });
}

function showPrompt(message, defaultValue) {
  return new Promise((resolve) => {
    const overlay = document.createElement("div");
    overlay.className = "rc-confirm-overlay";

    const box = document.createElement("div");
    box.className = "rc-confirm-box";

    const p = document.createElement("p");
    p.textContent = message;

    const input = document.createElement("input");
    input.type = "text";
    input.className = "rc-prompt-input";
    input.value = defaultValue || "";

    const actions = document.createElement("div");
    actions.className = "rc-confirm-actions";

    const cancelBtn = document.createElement("button");
    cancelBtn.className = "rc-confirm-cancel";
    cancelBtn.textContent = "İptal";

    const okBtn = document.createElement("button");
    okBtn.className = "primary-btn";
    okBtn.textContent = "Tamam";

    actions.append(cancelBtn, okBtn);
    box.append(p, input, actions);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    input.focus();
    input.select();

    function close(result) {
      overlay.remove();
      resolve(result);
    }

    cancelBtn.addEventListener("click", () => close(null));
    okBtn.addEventListener("click", () => close(input.value));
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") close(input.value);
      if (e.key === "Escape") close(null);
    });
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) close(null);
    });
  });
}

function showInfoModal() {
  const overlay = document.createElement("div");
  overlay.className = "rc-confirm-overlay";

  const box = document.createElement("div");
  box.className = "rc-confirm-box rc-info-box";

  const sections = [
    ["Research Clipper", "Sayfalarda seçtiğin metinleri kaydeder, kaynağını (site, yazar, tarih) otomatik takip eder ve kaynakçasıyla birlikte dışa aktarır."],
    ["Nasıl kaydedilir", 'Metin seç; beliren "+ Kaydet" butonuna tıkla, sağ tık menüsünü kullan ya da Alt+Shift+S\'e bas. Aynı alıntıyı tekrar kaydetmeye çalışırsan uyarılırsın.'],
    ["İki mod", 'Alıntılar: konu başlıklarına göre gruplanan kartlar. Defter: serbest, zengin metin editörü. İkisi arasında geçiş yapabilirsin, kaydettiğin her şey ilgili moda otomatik eklenir.'],
    ["Dışa aktarma ve yedekleme", "Markdown, düz metin ya da HTML olarak; APA, MLA ya da serbest kaynakça stiliyle indirebilir, ya da tüm verini JSON dosyası olarak yedekleyip geri yükleyebilirsin."],
    ["Verileriniz", "Hiçbir veri dışarıya gönderilmez — her şey tarayıcında (chrome.storage.local) kalır."]
  ];

  sections.forEach(([title, body], i) => {
    const titleEl = document.createElement("p");
    titleEl.className = "panel-section-title";
    titleEl.textContent = title;
    const bodyEl = document.createElement("p");
    bodyEl.className = "hint";
    bodyEl.textContent = body;
    box.append(titleEl, bodyEl);
    if (i < sections.length - 1) box.appendChild(document.createElement("div")).className = "panel-divider";
  });

  const actions = document.createElement("div");
  actions.className = "rc-confirm-actions";

  const githubLink = document.createElement("a");
  githubLink.className = "rc-info-github-link";
  githubLink.href = "";
  githubLink.target = "_blank";
  githubLink.rel = "noopener";
  githubLink.textContent = "Projenin GitHub sayfası";

  const closeBtn = document.createElement("button");
  closeBtn.className = "primary-btn";
  closeBtn.textContent = "Kapat";
  actions.append(githubLink, closeBtn);
  box.appendChild(actions);

  overlay.appendChild(box);
  document.body.appendChild(overlay);

  closeBtn.addEventListener("click", () => overlay.remove());
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) overlay.remove();
  });
}

function applySettings(settings) {
  currentSettings = settings;
  document.documentElement.style.setProperty("--rc-font-size", `${settings.fontSize}px`);
  document.documentElement.style.setProperty("--rc-font-family", settings.fontFamily);
  document.body.setAttribute("data-theme", settings.theme);
  fontSizeRange.value = settings.fontSize;
  fontSizeValue.textContent = `${settings.fontSize}px`;
  fontFamilySelect.value = settings.fontFamily;
  syncCustomSelect(fontFamilySelect);
  spellcheckToggle.checked = settings.spellcheck;
  notebookTextEl.spellcheck = settings.spellcheck;
  saveButtonToggle.checked = settings.showSaveButton !== false;
  themeBtn.textContent = settings.theme === "dark" ? "☀" : "🌙";
  setViewMode(settings.viewMode || "cards");
}

function saveSettings(settings) {
  chrome.storage.local.set({ settings });
}

function loadSettings() {
  chrome.storage.local.get({ settings: DEFAULT_SETTINGS }, (data) => {
    applySettings(data.settings);
  });
}

infoBtn.addEventListener("click", showInfoModal);

backupBtnToggle.addEventListener("click", () => {
  exportPanel.classList.add("hidden");
  backupPanel.classList.toggle("hidden");
});

exportToggleBtn.addEventListener("click", () => {
  backupPanel.classList.add("hidden");
  exportPanel.classList.toggle("hidden");
});

themeBtn.addEventListener("click", () => {
  const settings = { ...currentSettings, theme: currentSettings.theme === "dark" ? "light" : "dark" };
  applySettings(settings);
  saveSettings(settings);
});

fontSizeRange.addEventListener("input", () => {
  fontSizeValue.textContent = `${fontSizeRange.value}px`;
  if (currentSettings.viewMode === "notebook") {
    applyNotebookStyle({ fontSize: `${fontSizeRange.value}px` });
    return;
  }
  const settings = { ...currentSettings, fontSize: Number(fontSizeRange.value) };
  applySettings(settings);
  saveSettings(settings);
});

fontSizeRange.addEventListener("change", () => {
  if (currentSettings.viewMode === "notebook") endNotebookStyleEdit();
});

fontFamilySelect.addEventListener("input", () => {
  if (currentSettings.viewMode === "notebook") {
    applyNotebookStyle({ fontFamily: fontFamilySelect.value });
    endNotebookStyleEdit();
    return;
  }
  const settings = { ...currentSettings, fontFamily: fontFamilySelect.value };
  applySettings(settings);
  saveSettings(settings);
});

spellcheckToggle.addEventListener("input", () => {
  const settings = { ...currentSettings, spellcheck: spellcheckToggle.checked };
  applySettings(settings);
  saveSettings(settings);
});

saveButtonToggle.addEventListener("input", () => {
  const settings = { ...currentSettings, showSaveButton: saveButtonToggle.checked };
  applySettings(settings);
  saveSettings(settings);
});

const clearAllBtn = document.getElementById("clearAllBtn");
clearAllBtn.addEventListener("click", async () => {
  if (currentSettings.viewMode === "notebook") {
    if (await showConfirm("Defter içeriği ve kaynaklar silinecek. Emin misin?")) {
      chrome.storage.local.set({ notebook: "", sources: [] }, () => {
        showToast("Defter silindi.");
      });
    }
    return;
  }
  if (await showConfirm("Tüm alıntılar silinecek. Emin misin?")) {
    chrome.storage.local.set({ quotes: [] }, () => {
      showToast("Alıntılar silindi.");
    });
  }
});

const notebookTextEl = document.getElementById("notebookText");

let savedNotebookRange = null;
let notebookStyleSpan = null;

notebookTextEl.addEventListener("mouseup", storeNotebookSelection);
notebookTextEl.addEventListener("keyup", storeNotebookSelection);

notebookTextEl.addEventListener("paste", (e) => {
  e.preventDefault();
  const raw = (e.clipboardData || window.clipboardData).getData("text/plain");
  const text = raw
    .replace(/\r\n?/g, "\n")
    .replace(/[\u2028\u2029]/g, "\n")
    .split(/\n{2,}/)
    .map((para) => para.replace(/\n+/g, " ").trim())
    .filter(Boolean)
    .join("\n\n");

  const sel = window.getSelection();
  if (!sel.rangeCount) return;
  const range = sel.getRangeAt(0);
  range.deleteContents();

  const frag = document.createDocumentFragment();
  const lines = text.split("\n");
  let lastNode = null;
  lines.forEach((line, i) => {
    if (i > 0) lastNode = frag.appendChild(document.createElement("br"));
    if (line) lastNode = frag.appendChild(document.createTextNode(line));
  });
  range.insertNode(frag);

  if (lastNode) {
    range.setStartAfter(lastNode);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
  }

  saveNotebook(notebookTextEl.innerHTML);
  pushNotebookHistory();
});

function storeNotebookSelection() {
  const sel = window.getSelection();
  notebookStyleSpan = null;
  if (sel.rangeCount > 0 && !sel.isCollapsed && notebookTextEl.contains(sel.anchorNode)) {
    savedNotebookRange = sel.getRangeAt(0).cloneRange();
  } else {
    savedNotebookRange = null;
  }
}

function endNotebookStyleEdit() {
  notebookStyleSpan = null;
  savedNotebookRange = null;
  pushNotebookHistory();
}

function applyNotebookStyle(styleProps) {
  if (notebookStyleSpan) {
    Object.assign(notebookStyleSpan.style, styleProps);
    saveNotebook(notebookTextEl.innerHTML);
    return;
  }

  if (savedNotebookRange && !savedNotebookRange.collapsed) {
    const span = document.createElement("span");
    Object.assign(span.style, styleProps);
    try {
      savedNotebookRange.surroundContents(span);
    } catch (e) {
      const contents = savedNotebookRange.extractContents();
      span.appendChild(contents);
      savedNotebookRange.insertNode(span);
    }
    notebookStyleSpan = span;
  } else {
    const span = document.createElement("span");
    Object.assign(span.style, styleProps);
    while (notebookTextEl.firstChild) span.appendChild(notebookTextEl.firstChild);
    notebookTextEl.appendChild(span);
    notebookStyleSpan = span;
  }
  saveNotebook(notebookTextEl.innerHTML);
}

const cardsViewEl = document.getElementById("cardsView");
const notebookViewEl = document.getElementById("notebookView");
const modeTabs = document.querySelectorAll(".mode-tab");
const exportTopicLabel = document.getElementById("exportTopicLabel");

function setViewMode(mode) {
  cardsViewEl.classList.toggle("hidden", mode !== "cards");
  notebookViewEl.classList.toggle("hidden", mode !== "notebook");
  exportTopicLabel.classList.toggle("hidden", mode !== "cards");
  modeTabs.forEach((btn) => btn.classList.toggle("active", btn.dataset.mode === mode));
}

modeTabs.forEach((btn) => {
  btn.addEventListener("click", () => {
    const settings = { ...currentSettings, viewMode: btn.dataset.mode };
    applySettings(settings);
    saveSettings(settings);
  });
});

const searchInput = document.getElementById("searchInput");
const collapsedTopics = new Set();
let searchQuery = "";

searchInput.addEventListener("input", () => {
  searchQuery = searchInput.value.trim().toLowerCase();
  refresh();
});

function matchesSearch(q) {
  if (!searchQuery) return true;
  const meta = q.meta || {};
  const haystack = [q.text, q.note, q.topic, meta.title, meta.author]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(searchQuery);
}

const sortSelect = document.getElementById("sortSelect");
let sortMode = "newest";

sortSelect.addEventListener("change", () => {
  sortMode = sortSelect.value;
  refresh();
});

function sortQuotes(quotes) {
  const arr = quotes.slice();
  if (sortMode === "newest") {
    arr.sort((a, b) => new Date((b.meta || {}).capturedAt || 0) - new Date((a.meta || {}).capturedAt || 0));
  } else if (sortMode === "oldest") {
    arr.sort((a, b) => new Date((a.meta || {}).capturedAt || 0) - new Date((b.meta || {}).capturedAt || 0));
  } else if (sortMode === "site") {
    arr.sort((a, b) => ((a.meta || {}).url || "").localeCompare((b.meta || {}).url || ""));
  }
  return arr;
}

function groupByTopic(quotes) {
  const groups = {};
  for (const q of quotes) {
    const topic = q.topic || "Genel";
    if (!groups[topic]) groups[topic] = [];
    groups[topic].push(q);
  }
  return groups;
}

function updateQuote(id, fields) {
  chrome.storage.local.get({ quotes: [] }, (data) => {
    const quotes = data.quotes.map((q) => (q.id === id ? { ...q, ...fields } : q));
    chrome.storage.local.set({ quotes });
  });
}

function deleteQuote(id) {
  chrome.storage.local.get({ quotes: [] }, (data) => {
    const quotes = data.quotes.filter((q) => q.id !== id);
    chrome.storage.local.set({ quotes });
  });
}

function renameTopic(oldTopic, newTopic) {
  const trimmed = newTopic.trim() || "Genel";
  if (trimmed === oldTopic) return;
  chrome.storage.local.get({ quotes: [] }, (data) => {
    const quotes = data.quotes.map((q) => (q.topic === oldTopic ? { ...q, topic: trimmed } : q));
    chrome.storage.local.set({ quotes });
  });
}

function moveQuoteToTopic(id, topic) {
  updateQuote(id, { topic });
}

function renderQuotes(allQuotes, spellcheckEnabled) {
  quoteListEl.innerHTML = "";
  populateExportTopics(allQuotes);
  const quotes = sortQuotes(allQuotes.filter(matchesSearch));
  const groups = groupByTopic(quotes);
  const topics = Object.keys(groups).sort();

  if (allQuotes.length === 0) {
    quoteListEl.innerHTML = "<p>Henüz kayıtlı alıntı yok. Bir sayfada metin seçip 'Kaydet' butonuna tıkla.</p>";
    return;
  }

  if (topics.length === 0) {
    quoteListEl.innerHTML = "<p>Aramayla eşleşen alıntı yok.</p>";
    return;
  }

  for (const topic of topics) {
    const isCollapsed = collapsedTopics.has(topic);

    const titleEl = document.createElement("div");
    titleEl.className = "topic-group-title" + (isCollapsed ? " collapsed" : "");

    const caretEl = document.createElement("span");
    caretEl.className = "caret";
    caretEl.textContent = "▾";

    const labelEl = document.createElement("span");
    labelEl.className = "topic-label";
    labelEl.textContent = topic;

    const countEl = document.createElement("span");
    countEl.className = "count";
    countEl.textContent = `(${groups[topic].length})`;

    const renameBtn = document.createElement("button");
    renameBtn.className = "renameTopicBtn";
    renameBtn.title = "Konuyu yeniden adlandır";
    renameBtn.textContent = "✎";

    titleEl.append(caretEl, " ", labelEl, " ", countEl, " ", renameBtn);

    labelEl.addEventListener("click", () => {
      if (collapsedTopics.has(topic)) {
        collapsedTopics.delete(topic);
      } else {
        collapsedTopics.add(topic);
      }
      refresh();
    });
    renameBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      const newName = await showPrompt("Yeni konu adı:", topic);
      if (newName !== null) renameTopic(topic, newName);
    });
    titleEl.addEventListener("dragover", (e) => {
      e.preventDefault();
      titleEl.classList.add("drop-target");
    });
    titleEl.addEventListener("dragleave", () => {
      titleEl.classList.remove("drop-target");
    });
    titleEl.addEventListener("drop", (e) => {
      e.preventDefault();
      titleEl.classList.remove("drop-target");
      const id = e.dataTransfer.getData("text/plain");
      if (id) moveQuoteToTopic(id, topic);
    });
    quoteListEl.appendChild(titleEl);

    const bodyEl = document.createElement("div");
    bodyEl.className = "topic-group-body" + (isCollapsed ? " collapsed" : "");
    bodyEl.addEventListener("dragover", (e) => {
      e.preventDefault();
      bodyEl.classList.add("drop-target");
    });
    bodyEl.addEventListener("dragleave", () => {
      bodyEl.classList.remove("drop-target");
    });
    bodyEl.addEventListener("drop", (e) => {
      e.preventDefault();
      bodyEl.classList.remove("drop-target");
      const id = e.dataTransfer.getData("text/plain");
      if (id) moveQuoteToTopic(id, topic);
    });
    quoteListEl.appendChild(bodyEl);

    for (const q of groups[topic]) {
      const node = quoteTemplate.content.cloneNode(true);
      const card = node.querySelector(".quote-card");
      card.draggable = true;
      card.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", q.id);
        card.classList.add("dragging");
      });
      card.addEventListener("dragend", () => {
        card.classList.remove("dragging");
      });
      const quoteTextEl = node.querySelector(".quote-text");
      quoteTextEl.value = q.text;
      quoteTextEl.spellcheck = spellcheckEnabled;
      quoteTextEl.addEventListener("change", () => {
        updateQuote(q.id, { text: quoteTextEl.value });
      });
      const meta = q.meta || {};
      const metaParts = [meta.title, meta.author, meta.publishedDate].filter(Boolean);
      node.querySelector(".quote-meta").textContent = metaParts.join(" · ") || meta.url || "";

      const topicInput = node.querySelector(".topic-input");
      topicInput.value = q.topic || "Genel";
      topicInput.addEventListener("change", () => {
        updateQuote(q.id, { topic: topicInput.value.trim() || "Genel" });
      });

      const noteInput = node.querySelector(".note-input");
      noteInput.value = q.note || "";
      noteInput.spellcheck = spellcheckEnabled;
      noteInput.addEventListener("change", () => {
        updateQuote(q.id, { note: noteInput.value });
      });

      node.querySelector(".deleteBtn").addEventListener("click", async () => {
        if (await showConfirm("Bu alıntıyı silmek istediğine emin misin?")) {
          deleteQuote(q.id);
        }
      });

      bodyEl.appendChild(card);
    }
  }
}

function refresh() {
  chrome.storage.local.get({ quotes: [], settings: DEFAULT_SETTINGS }, (data) => {
    renderQuotes(data.quotes, data.settings.spellcheck);
    renderSourceList(cardsSourcesListEl, cardsSourceCountEl, uniqueSources(data.quotes), false);
  });
}

const sourcesListEl = document.getElementById("sourcesList");
const sourceCountEl = document.getElementById("sourceCount");
const cardsSourcesListEl = document.getElementById("cardsSourcesList");
const cardsSourceCountEl = document.getElementById("cardsSourceCount");
const notebookSearchInput = document.getElementById("notebookSearchInput");
const notebookSearchCount = document.getElementById("notebookSearchCount");
const notebookUndoBtn = document.getElementById("notebookUndoBtn");
const notebookRedoBtn = document.getElementById("notebookRedoBtn");
let notebookSaveTimer = null;
let lastSources = [];

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function countNotebookMatches(query) {
  if (!query) return 0;
  const text = notebookTextEl.innerText || "";
  const matches = text.match(new RegExp(escapeRegex(query), "gi"));
  return matches ? matches.length : 0;
}

function applySourcesFilter() {
  const q = notebookSearchInput.value.trim().toLowerCase();
  const filtered = q
    ? lastSources.filter(
        (s) =>
          (s.title || "").toLowerCase().includes(q) ||
          (s.url || "").toLowerCase().includes(q) ||
          (s.author || "").toLowerCase().includes(q)
      )
    : lastSources;
  renderSources(filtered);
}

notebookSearchInput.addEventListener("input", () => {
  const q = notebookSearchInput.value.trim();
  notebookSearchCount.textContent = q ? `${countNotebookMatches(q)} eşleşme` : "";
  applySourcesFilter();
});

notebookSearchInput.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  e.preventDefault();
  const q = notebookSearchInput.value.trim();
  if (q) window.find(q, false, e.shiftKey, true);
});

let notebookHistory = [];
let notebookHistoryIndex = -1;
let suppressNotebookHistory = false;

function pushNotebookHistory() {
  if (suppressNotebookHistory) return;
  const html = notebookTextEl.innerHTML;
  if (notebookHistory[notebookHistoryIndex] === html) return;
  notebookHistory = notebookHistory.slice(0, notebookHistoryIndex + 1);
  notebookHistory.push(html);
  notebookHistoryIndex = notebookHistory.length - 1;
}

function notebookUndo() {
  if (notebookHistoryIndex <= 0) return;
  notebookHistoryIndex--;
  suppressNotebookHistory = true;
  notebookTextEl.innerHTML = notebookHistory[notebookHistoryIndex];
  suppressNotebookHistory = false;
  saveNotebook(notebookTextEl.innerHTML);
}

function notebookRedo() {
  if (notebookHistoryIndex >= notebookHistory.length - 1) return;
  notebookHistoryIndex++;
  suppressNotebookHistory = true;
  notebookTextEl.innerHTML = notebookHistory[notebookHistoryIndex];
  suppressNotebookHistory = false;
  saveNotebook(notebookTextEl.innerHTML);
}

notebookUndoBtn.addEventListener("click", notebookUndo);
notebookRedoBtn.addEventListener("click", notebookRedo);

notebookTextEl.addEventListener("keydown", (e) => {
  if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "z") return;
  e.preventDefault();
  if (e.shiftKey) {
    notebookRedo();
  } else {
    notebookUndo();
  }
});

function saveNotebook(value) {
  clearTimeout(notebookSaveTimer);
  notebookSaveTimer = setTimeout(() => {
    chrome.storage.local.set({ notebook: value });
  }, 500);
}

notebookTextEl.addEventListener("input", () => {
  saveNotebook(notebookTextEl.innerHTML);
  pushNotebookHistory();
});

function removeSource(url) {
  chrome.storage.local.get({ sources: [] }, (data) => {
    const sources = data.sources.filter((s) => s.url !== url);
    chrome.storage.local.set({ sources });
  });
}

function renderSourceList(listEl, countEl, sources, removable) {
  listEl.innerHTML = "";
  countEl.textContent = sources.length;
  for (const meta of sources) {
    const li = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = meta.title || meta.url;
    li.append(label);
    if (removable) {
      const removeBtn = document.createElement("button");
      removeBtn.className = "removeSourceBtn";
      removeBtn.textContent = "×";
      removeBtn.title = "Kaynağı kaldır";
      removeBtn.addEventListener("click", () => removeSource(meta.url));
      li.append(removeBtn);
    }
    listEl.appendChild(li);
  }
}

function renderSources(sources) {
  renderSourceList(sourcesListEl, sourceCountEl, sources, true);
}

function refreshNotebook() {
  chrome.storage.local.get({ notebook: "", sources: [] }, (data) => {
    if (document.activeElement !== notebookTextEl && !notebookStyleSpan) {
      notebookTextEl.innerHTML = data.notebook;
      pushNotebookHistory();
    }
    lastSources = data.sources;
    applySourcesFilter();
  });
}

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && (changes.quotes || changes.settings)) {
    refresh();
  }
  if (area === "local" && (changes.notebook || changes.sources)) {
    refreshNotebook();
  }
});

function escapeMd(text) {
  return text.replace(/\r?\n/g, " ").trim();
}

function getYear(dateStr) {
  if (!dateStr) return "t.y.";
  const match = String(dateStr).match(/\d{4}/);
  return match ? match[0] : "t.y.";
}

function buildCitation(meta, format) {
  const title = meta.title || meta.url || "Başlıksız";
  const author = meta.author;
  const year = getYear(meta.publishedDate);

  if (format === "apa") {
    return author
      ? `${author} (${year}). ${title}. ${meta.url}`
      : `${title}. (${year}). ${meta.url}`;
  }
  if (format === "mla") {
    const datePart = meta.publishedDate ? `${meta.publishedDate}, ` : "";
    return author
      ? `${author}. "${title}." ${datePart}${meta.url}.`
      : `"${title}." ${datePart}${meta.url}.`;
  }
  const parts = [title, author, meta.publishedDate, meta.url].filter(Boolean);
  return parts.join(" — ");
}

function uniqueSources(quotes) {
  const seen = new Map();
  for (const q of quotes) {
    const meta = q.meta || {};
    const key = meta.url || meta.title || "";
    if (!seen.has(key)) seen.set(key, meta);
  }
  return [...seen.values()];
}

function buildMarkdown(quotes, format) {
  const groups = groupByTopic(quotes);
  const topics = Object.keys(groups).sort();
  let md = "# Araştırma Notları\n\n";

  for (const topic of topics) {
    md += `## ${topic}\n\n`;
    for (const q of groups[topic]) {
      md += `> ${escapeMd(q.text)}\n\n`;
      if (q.note) md += `**Not:** ${escapeMd(q.note)}\n\n`;
    }
  }

  md += "## Kaynakça\n\n";
  uniqueSources(quotes).forEach((meta, i) => {
    md += `${i + 1}. ${buildCitation(meta, format)}\n`;
  });

  return md;
}

function buildPlainText(quotes, format) {
  const groups = groupByTopic(quotes);
  const topics = Object.keys(groups).sort();
  let txt = "ARAŞTIRMA NOTLARI\n\n";

  for (const topic of topics) {
    txt += `${topic.toUpperCase()}\n${"-".repeat(topic.length)}\n\n`;
    for (const q of groups[topic]) {
      txt += `"${escapeMd(q.text)}"\n`;
      if (q.note) txt += `Not: ${escapeMd(q.note)}\n`;
      txt += "\n";
    }
  }

  txt += "KAYNAKÇA\n--------\n\n";
  uniqueSources(quotes).forEach((meta, i) => {
    txt += `${i + 1}. ${buildCitation(meta, format)}\n`;
  });

  return txt;
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildHtmlDoc(quotes, format) {
  const groups = groupByTopic(quotes);
  const topics = Object.keys(groups).sort();
  let body = "<h1>Araştırma Notları</h1>";

  for (const topic of topics) {
    body += `<h2>${escapeHtml(topic)}</h2>`;
    for (const q of groups[topic]) {
      body += `<blockquote>${escapeHtml(q.text)}</blockquote>`;
      if (q.note) body += `<p><strong>Not:</strong> ${escapeHtml(q.note)}</p>`;
    }
  }

  body += "<h2>Kaynakça</h2><ol>";
  uniqueSources(quotes).forEach((meta) => {
    body += `<li>${escapeHtml(buildCitation(meta, format))}</li>`;
  });
  body += "</ol>";

  return `<!DOCTYPE html>\n<html lang="tr"><head><meta charset="UTF-8"><title>Araştırma Notları</title></head><body>${body}</body></html>`;
}

const exportFormatSelect = document.getElementById("exportFormat");
const exportFileTypeSelect = document.getElementById("exportFileType");
const exportTopicSelect = document.getElementById("exportTopic");

function populateExportTopics(quotes) {
  const topics = [...new Set(quotes.map((q) => q.topic || "Genel"))].sort();
  const current = exportTopicSelect.value;
  exportTopicSelect.innerHTML = '<option value="__all__">Tüm konular</option>';
  for (const topic of topics) {
    const opt = document.createElement("option");
    opt.value = topic;
    opt.textContent = topic;
    exportTopicSelect.appendChild(opt);
  }
  if ([...exportTopicSelect.options].some((o) => o.value === current)) {
    exportTopicSelect.value = current;
  }
  syncCustomSelect(exportTopicSelect);
}

const EXPORT_BUILDERS = {
  markdown: { build: buildMarkdown, mime: "text/markdown", ext: "md" },
  txt: { build: buildPlainText, mime: "text/plain", ext: "txt" },
  html: { build: buildHtmlDoc, mime: "text/html", ext: "html" }
};

function htmlToPlainText(html) {
  const container = document.createElement("div");
  container.innerHTML = html;
  container.querySelectorAll("br").forEach((br) => br.replaceWith("\n"));
  const blocks = container.querySelectorAll("p, div, li");
  const text = blocks.length > 0 ? [...blocks].map((el) => el.textContent).join("\n\n") : container.textContent;
  return text.trim();
}

function buildNotebookMarkdown(notebook, sources, format) {
  let md = `# Araştırma Notları\n\n${htmlToPlainText(notebook)}\n\n## Kaynakça\n\n`;
  sources.forEach((meta, i) => {
    md += `${i + 1}. ${buildCitation(meta, format)}\n`;
  });
  return md;
}

function buildNotebookPlainText(notebook, sources, format) {
  let txt = `ARAŞTIRMA NOTLARI\n\n${htmlToPlainText(notebook)}\n\nKAYNAKÇA\n--------\n\n`;
  sources.forEach((meta, i) => {
    txt += `${i + 1}. ${buildCitation(meta, format)}\n`;
  });
  return txt;
}

function buildNotebookHtml(notebook, sources, format) {
  let body = `<h1>Araştırma Notları</h1>${notebook}<h2>Kaynakça</h2><ol>`;
  sources.forEach((meta) => {
    body += `<li>${escapeHtml(buildCitation(meta, format))}</li>`;
  });
  body += "</ol>";
  return `<!DOCTYPE html>\n<html lang="tr"><head><meta charset="UTF-8"><title>Araştırma Notları</title></head><body>${body}</body></html>`;
}

const NOTEBOOK_EXPORT_BUILDERS = {
  markdown: { build: buildNotebookMarkdown, mime: "text/markdown", ext: "md" },
  txt: { build: buildNotebookPlainText, mime: "text/plain", ext: "txt" },
  html: { build: buildNotebookHtml, mime: "text/html", ext: "html" }
};

exportBtn.addEventListener("click", () => {
  const citationFormat = exportFormatSelect.value;
  const fileType = exportFileTypeSelect.value;
  exportPanel.classList.add("hidden");

  if (currentSettings.viewMode === "notebook") {
    chrome.storage.local.get({ notebook: "", sources: [] }, (data) => {
      const builder = NOTEBOOK_EXPORT_BUILDERS[fileType];
      const content = builder.build(data.notebook, data.sources, citationFormat);
      const blob = new Blob([content], { type: builder.mime });
      const url = URL.createObjectURL(blob);
      chrome.downloads.download({
        url,
        filename: `arastirma-notlari-${citationFormat}-${Date.now()}.${builder.ext}`,
        saveAs: true
      });
    });
    return;
  }

  chrome.storage.local.get({ quotes: [] }, (data) => {
    const selectedTopic = exportTopicSelect.value;
    const quotesToExport =
      selectedTopic === "__all__" ? data.quotes : data.quotes.filter((q) => (q.topic || "Genel") === selectedTopic);

    const builder = EXPORT_BUILDERS[fileType];
    const content = builder.build(quotesToExport, citationFormat);
    const blob = new Blob([content], { type: builder.mime });
    const url = URL.createObjectURL(blob);
    chrome.downloads.download({
      url,
      filename: `arastirma-notlari-${citationFormat}-${Date.now()}.${builder.ext}`,
      saveAs: true
    });
  });
});

function copyCitations(sources) {
  if (sources.length === 0) {
    showToast("Kaynakça boş.", true);
    return;
  }
  const format = exportFormatSelect.value;
  const text = sources.map((meta, i) => `${i + 1}. ${buildCitation(meta, format)}`).join("\n");
  navigator.clipboard.writeText(text).then(() => showToast("Kaynakça kopyalandı."));
}

const cardsCopySourcesBtn = document.getElementById("cardsCopySourcesBtn");
cardsCopySourcesBtn.addEventListener("click", () => {
  chrome.storage.local.get({ quotes: [] }, (data) => {
    copyCitations(uniqueSources(data.quotes));
  });
});

const copySourcesBtn = document.getElementById("copySourcesBtn");
copySourcesBtn.addEventListener("click", () => {
  copyCitations(lastSources);
});

const backupBtn = document.getElementById("backupBtn");
const importInput = document.getElementById("importInput");

backupBtn.addEventListener("click", () => {
  chrome.storage.local.get({ quotes: [], notebook: "", sources: [], settings: DEFAULT_SETTINGS }, (data) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    chrome.downloads.download({
      url,
      filename: `research-clipper-yedek-${Date.now()}.json`,
      saveAs: true
    });
  });
});

const importFileNameEl = document.getElementById("importFileName");

importInput.addEventListener("change", () => {
  const file = importInput.files[0];
  if (!file) return;
  importFileNameEl.textContent = file.name;
  const reader = new FileReader();
  reader.onload = () => {
    let imported;
    try {
      imported = JSON.parse(reader.result);
    } catch (e) {
      showToast("Geçersiz JSON dosyası.", true);
      importInput.value = "";
      importFileNameEl.textContent = "Dosya seçilmedi";
      return;
    }
    const importedQuotes = Array.isArray(imported.quotes) ? imported.quotes : [];
    const importedNotebook = typeof imported.notebook === "string" ? imported.notebook : "";
    const importedSources = Array.isArray(imported.sources) ? imported.sources : [];

    chrome.storage.local.get({ quotes: [], notebook: "", sources: [] }, (data) => {
      const existing = data.quotes;
      const existingKeys = new Set(existing.map((q) => `${q.text}|${(q.meta || {}).url}`));
      const merged = existing.slice();
      for (const q of importedQuotes) {
        const key = `${q.text}|${(q.meta || {}).url}`;
        if (!existingKeys.has(key)) {
          merged.push(q);
          existingKeys.add(key);
        }
      }

      const notebook = importedNotebook
        ? data.notebook
          ? `${data.notebook}<hr>${importedNotebook}`
          : importedNotebook
        : data.notebook;

      const sourceUrls = new Set(data.sources.map((s) => s.url));
      const sources = data.sources.slice();
      for (const s of importedSources) {
        if (!sourceUrls.has(s.url)) {
          sources.push(s);
          sourceUrls.add(s.url);
        }
      }

      chrome.storage.local.set({ quotes: merged, notebook, sources }, () => {
        importInput.value = "";
        importFileNameEl.textContent = "Dosya seçilmedi";
        showToast(`${merged.length - existing.length} yeni alıntı içe aktarıldı.`);
      });
    });
  };
  reader.readAsText(file);
});

[fontFamilySelect, sortSelect, exportTopicSelect, exportFormatSelect, exportFileTypeSelect].forEach(enhanceSelect);

loadSettings();
refresh();
refreshNotebook();
