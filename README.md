# 🎓 GAIA - Sınav Hazırlık ve Soru Çözüm Platformu

![React](https://img.shields.io/badge/React-18-blue?logo=react)
![Vite](https://img.shields.io/badge/Vite-Ready-646CFF?logo=vite)
![Chart.js](https://img.shields.io/badge/Chart.js-4-FF6384?logo=chartdotjs)
![PWA](https://img.shields.io/badge/PWA-Supported-success?logo=pwa)
![License](https://img.shields.io/badge/License-MIT-green)

**GAIA**, üniversite ve akademik sınavlara hazırlanan öğrenciler için geliştirilmiş modern, hızlı ve interaktif bir sınav hazırlık ve soru çözüm platformudur. PDF formatındaki çıkmış sınav sorularının yapay zeka destekli OCR (EasyOCR) yöntemleriyle ayrıştırılıp, modern bir web arayüzünde çözülebilmesini sağlar.

---

## ✨ Özellikler

- 🎨 **Glassmorphism UI/UX:** Şık cam efektli tasarım, akıcı animasyonlar ve %100 mobil uyumlu (responsive) arayüz.
- 🌙 **Karanlık / Aydınlık Mod (Dark & Light Mode):** Göz yormayan, cihaz seçimine göre otomatik uyum sağlayan tema desteği.
- ⏱️ **Gelişmiş Pomodoro Sayacı:** Çalışma seanslarınızı yönetmek için entegre zamanlayıcı:
  - Otomatik döngü takibi (4 seanstan sonra büyük mola).
  - Özelleştirilebilir süreler (25/5, 40/10, 90/30).
  - Sesli bildirim ve alarm sekansı.
- 📝 **İnteraktif Sınav Deneyimi:** Soruları boş bırakma, anında açıklama görüntüleme ve test tamamlama seçenekleri.
- 📊 **Detaylı İstatistik ve Grafik:** Chart.js pasta grafikleri ve başarı yüzdesi göstergeleri.
- 💾 **Geçmiş Yönetimi:** Çözülen tüm testler yerel olarak saklanır; geçmiş başarı istatistikleri incelenebilir.
- 📱 **PWA Desteği:** Masaüstü veya mobil cihazlara uygulama olarak yüklenebilir, offline çalışır.

---

## ⚡ Kolay Kurulum

### Ön koşullar

- **Node.js 20.19+ veya 22.12+** ve npm (Node.js ile birlikte gelir). Bu sürümler, projedeki Vite 8 sürümünün gereksinimidir. [Node.js'i indirin](https://nodejs.org/).
- Depoyu klonlamak için **Git**. [Git'i indirin](https://git-scm.com/).

### Kurulum ve geliştirme sunucusu

Terminalde aşağıdaki komutları sırasıyla çalıştırın:

```bash
git clone https://github.com/an1lbayram/GAIA.git
cd GAIA
npm install --prefix quiz-app
npm run dev
```

Uygulamayı `http://localhost:5173` adresinde açın. Bağımlılıklar `quiz-app` içinde kurulur; kök dizindeki `npm run dev`, uygulamanın geliştirme betiğini çalıştırır. Alternatif olarak doğrudan uygulama dizininden:

```bash
cd quiz-app
npm install
npm run dev
```

### Derleme ve diğer betikler

Kök dizinden `npm run build` üretim derlemesini oluşturur (`quiz-app/dist`); ardından `npm run preview` ile derlemeyi yerel olarak önizleyebilirsiniz. Uygulama dizininde de `npm run build`, `npm run preview` ve `npm run lint` betikleri bulunur. Kök dizindeki `npm run lint` ise uygulamanın lint betiğini çalıştırır.

---

## 📂 Proje Yapısı

```text
GAIA/
├── GAIA_Baslat.bat           # Windows tek tıkla başlatıcı
├── launcher.js               # Node.js otomatik kurucu ve başlatıcı
├── ocr_pdfs.py               # PDF sorularını okuyan Python EasyOCR betiği
├── parse_ocr.py              # OCR çıktısını JSON soru formatına dönüştürücü
└── quiz-app/                 # React + Vite ana uygulama
    ├── src/                  # Bileşenler, Pomodoro, Grafikler, Soru bankası
    └── package.json          # Uygulama bağımlılıkları
```

---

## 📄 Lisans

Bu proje [MIT Lisansı](LICENSE) ile lisanslanmıştır.

**Geliştirici:** [Anıl Bayram](https://an1lbayram.vercel.app/) | [GitHub](https://github.com/an1lbayram)
