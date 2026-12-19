# Research Clipper

Web sayfalarında seçtiğin metinleri tek tıkla kaydeden, kaynağını (site, yazar, tarih) otomatik
takip eden, tamamen yerel çalışan bir Chrome uzantısı. Onlarca sekmede dağılan alıntıları,
notları ve kaynakları tek bir yerde, kaynakçasıyla birlikte toplamak için.

## Nasıl kullanılır

1. Herhangi bir sayfada metin seçin; beliren "+ Kaydet" butonuyla, sağ tık menüsünden ya da
   Alt+Shift+S ile kaydedin. Aynı alıntıyı tekrar kaydetmeye çalışırsanız uyarılırsınız.
2. Kaynak bilgisi (başlık, yazar, tarih, URL) otomatik çıkarılır.
3. Alıntılar (kart bazlı) ya da Defter (serbest metin) görünümünde düzenleyin.
4. Markdown, düz metin, HTML olarak ya da kaynakçayla (APA/MLA) dışa aktarın.

## Nasıl çalışır

Bir içerik betiği (content script) sayfadaki seçimi ve meta verisini okur; arka plandaki servis
çalışanı bunu kaydeder. Her şey uzantının kendi deposunda tutulur.

## Verileriniz

Hiçbir veri dışarıya gönderilmez — her şey `chrome.storage.local` üzerinde, kendi
tarayıcınızda kalır. Yedekleme isterseniz JSON dosyası olarak indirilip geri yüklenebilir.

## Özellikler

- İki çalışma modu: Alıntılar (kart, konu başlıklarına göre gruplu) ve Defter
- Konulara göre gruplama, sürükle-bırak ile yeniden düzenleme
- Geri al / ileri al, arama, açık/koyu tema
- Yazı tipi/boyutu ve yazım denetimi ayarları
- Sayfada metin seçince beliren "+ Kaydet" butonunu açıp kapatabilme

## Kurulum

`chrome://extensions` sayfasından "Geliştirici modu"nu açıp "Paketlenmemiş öğe yükle" ile
klasörü seçin.


# Research Clipper

A privacy-focused, fully local Chrome extension that saves selected text from any web page
with one click, automatically tracking its source (title, author, date). Built to collect
quotes, notes and sources scattered across dozens of research tabs in one place.

## How to use it

1. Select text on any page; save it with the "+ Save" button that appears, via the
   right-click menu, or with Alt+Shift+S. You'll be warned if you try to save the same
   quote twice.
2. Source metadata (title, author, date, URL) is extracted automatically.
3. Edit in Cards (topic-grouped) or Notebook (free-form) view.
4. Export as Markdown, plain text, HTML, or with a citation (APA/MLA).

## How it works

A content script reads the selection and the page's metadata; a background service worker
saves it. Everything is kept in the extension's own storage.

## Your data

No data ever leaves your machine — everything stays in `chrome.storage.local`, in your own
browser. You can back up to a JSON file and restore it later if you want.

## Features

- Two modes: Cards (topic-grouped) and Notebook
- Topic grouping with drag-and-drop reordering
- Undo/redo, search, light/dark theme
- Font size/family and spellcheck settings
- Toggle to show/hide the "+ Save" button that appears on text selection

## Install

Enable "Developer mode" on `chrome://extensions`, then click "Load unpacked" and select the
folder.
