let saveBtn = null;
let lastSelectionText = "";
let justSaved = false;
let saveButtonEnabled = true;

chrome.storage.local.get({ settings: {} }, (data) => {
  saveButtonEnabled = data.settings.showSaveButton !== false;
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.settings) {
    saveButtonEnabled = changes.settings.newValue.showSaveButton !== false;
    if (!saveButtonEnabled) removeSaveBtn();
  }
});

function getPageMeta() {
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

function removeSaveBtn() {
  if (saveBtn) {
    saveBtn.remove();
    saveBtn = null;
  }
}

function showSaveBtn(rect) {
  removeSaveBtn();
  saveBtn = document.createElement("button");
  saveBtn.textContent = "+ Kaydet";
  saveBtn.className = "rc-save-btn";
  saveBtn.style.top = `${window.scrollY + rect.top - 36}px`;
  saveBtn.style.left = `${window.scrollX + rect.left}px`;
  saveBtn.addEventListener("mousedown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    justSaved = true;
    chrome.runtime.sendMessage(
      {
        type: "SAVE_QUOTE",
        payload: {
          text: lastSelectionText,
          meta: getPageMeta()
        }
      },
      (response) => {
        showToast(response && response.status);
      }
    );
    removeSaveBtn();
  });
  document.body.appendChild(saveBtn);
}

function showToast(status) {
  const messages = {
    duplicate: "Bu alıntı zaten kaydedilmiş",
    saved: "Kaydedildi",
    empty: "Önce bir metin seç"
  };
  const message = messages[status] || "Kaydedilemedi";
  const toast = document.createElement("div");
  toast.className = "rc-toast" + (status === "duplicate" || status === "empty" ? " rc-toast-warn" : "");
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 1800);
}

chrome.runtime.onMessage.addListener((message) => {
  if (message.type === "TOAST") {
    showToast(message.status);
  }
});

document.addEventListener("mouseup", (e) => {
  if (justSaved) {
    justSaved = false;
    return;
  }
  if (saveBtn && e.target === saveBtn) return;
  const selection = window.getSelection();
  const text = selection ? selection.toString().trim() : "";
  if (text.length > 0 && saveButtonEnabled) {
    lastSelectionText = text;
    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    showSaveBtn(rect);
  } else {
    removeSaveBtn();
  }
});

document.addEventListener("mousedown", (e) => {
  if (saveBtn && e.target !== saveBtn) {
    removeSaveBtn();
  }
});
