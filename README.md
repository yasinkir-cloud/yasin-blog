# Yasin Blog

Arama, kategori, etiket, sayfalama ve tema desteğine sahip, bağımlılıksız kişisel blog arayüzü.

> English documentation is available [below](#english).

## Türkçe

### Proje hakkında

Yasin Blog; sade bir teknoloji blogu deneyimini yalnızca HTML, CSS ve JavaScript kullanarak sunan statik bir web uygulamasıdır. Herhangi bir framework veya derleme aracı gerektirmez.

### Öne çıkan özellikler

- Yazı listeleme ve detay görüntüleme
- Başlık ve içerik bazlı arama
- Kategori filtreleme
- Etiket bulutu
- Sayfalama sistemi
- Açık ve koyu tema
- Modal yazı detay görünümü
- Toast bildirimleri
- Responsive iki sütunlu düzen
- Framework ve harici bağımlılık olmadan çalışma

### Proje yapısı

```text
├── index.html
├── style.css
└── app.js
```

Blog yazıları ve arayüz davranışları `app.js` dosyasında yönetilir.

### Yerel çalıştırma

```bash
git clone https://github.com/yasinkir-cloud/yasin-blog.git
cd yasin-blog
python3 -m http.server 8000
```

Tarayıcıdan `http://localhost:8000` adresini açın.

### Geliştirme fikirleri

- Yazıları bir API veya CMS üzerinden alma
- SEO uyumlu ayrı yazı URL'leri
- Markdown desteği
- RSS ve sitemap üretimi
- Yönetim paneli

---

## English

### About

Yasin Blog is a dependency-free personal blog interface built with HTML, CSS, and vanilla JavaScript. It provides a clean technology-blog experience without requiring a framework or build step.

### Highlights

- Post listing and detail view
- Search by title and content
- Category filters
- Tag cloud
- Pagination
- Light and dark themes
- Modal post view
- Toast notifications
- Responsive two-column layout
- No framework or external dependency

### Project structure

```text
├── index.html
├── style.css
└── app.js
```

Post data and UI behavior are managed in `app.js`.

### Run locally

```bash
git clone https://github.com/yasinkir-cloud/yasin-blog.git
cd yasin-blog
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser.

## Author

[Yasin Kır](https://github.com/yasinkir-cloud)
