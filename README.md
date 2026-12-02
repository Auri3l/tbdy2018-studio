# TBDY 2018 Stüdyosu

**Canlı Uygulama:** https://auri3l.github.io/tbdy2018-studio/

Türkiye Bina Deprem Yönetmeliği (**TBDY 2018**), **TS 500**, **TS EN 206**, **TS EN 13670** ve **TS EN 1995** esaslarına göre betonarme, çelik ve ahşap yapıların deprem hesabını, tasarımını, şantiye uygulamasını, bakımını ve hasar tespitini adım adım öğreten etkileşimli mühendislik uygulaması.

## Öne Çıkan Eğitim Özellikleri

- **El Hesabı Modülü & Sınav Defteri (`El Hesabı`):** Tüm 16 adım için kağıt-kalem ve hesap makinesiyle takip edilebilen ara adım türetmeleri, **Çözümü Gizle** modu, ±%3 toleranslı **Kendin Hesapla** doğrulama kutuları ve yazdırılabilir **16 Adımlık Sınav Kağıdı / El Hesabı Defteri**.
- **Video Gibi Anlatım (`Ders Modu`):** Seçili binanın canlı hesaplanan değerlerini okuyan sesli (Web Speech API `tr-TR` / `en-US`) ve altyazılı 19 sahnelik adım adım ders oynatıcısı; aktif görsel/formül üzerinde otomatik kaydırma ve vurgulama.

## Kapsam (5 Faz · 16 Adım)

- **Faz I — Sismik Analiz (Adım 1–6):** AFAD TDTH konum & yerel zemin sınıfı (`Tablo 2.1–2.2`), yatay/düşey elastik ve azaltılmış spektrumlar (`Ek 4A`), BKS/DTS/BYS sınıflandırma (`Tablo 3.1–3.4`, `Tablo 4.1`), deprem kütlesi & çatlamış kesit rijitlikleri (`Tablo 4.2–4.3`), Rayleigh periyodu & mod şekilleri (`Denk. 4.26`), eşdeğer taban kesme kuvveti `VtE` ve perde devrilme momenti paylaşımı (`§4.3.4.5`).
- **Faz II — Tasarım & Temel (Adım 7–10):** Planda ve düşeyde düzensizlikler (`A1–B3`), üst sınırsız `§4.9.1.1` göreli kat ötelemesi & P-Delta & deprem derzi, Bölüm 7 betonarme sünek eleman detaylandırması (`§7.3–§7.6`) ve Bölüm 16 radye temel geoteknik tasarımı (`§16.6–§16.8`).
- **Faz III — Şantiye, Döküm & Bakım (Adım 11–13):** `§7.2.8` 135° özel deprem etriyesi / şantiye kalıp-donatı kontrol listesi, Menzel buharlaşma hızı, vibratör yerleşimi, TS EN 13670 kür/kalıp söküm süreleri, TS EN 206 / EBİS 28 günlük numune kabul laboratuvarı ve `XC1–XS3` durabilite/korozyon ömrü projeksiyonu.
- **Faz IV — Hasar Tespiti & Bölüm 15 (Adım 14):** Bilgi düzeyi ve `%75` sapan numune elemeli karot istatistik hesaplayıcısı (`§15.2`), deprem sonrası hasar anatomisi atlası, `§15.8` performans düzeyi simülatörü ve güçlendirme yöntemleri (`§15.10`, `Ek 15B`).
- **Faz V — Çelik & Ahşap Yapılar (Adım 15–16):** Bölüm 9 çelik taşıyıcı sistemler, yerel burkulma (`Tablo 9.3`), yanal destek `Lb` (`§9.2.8`) ve olası dayanımlı Güçlü Kolon/Zayıf Kiriş (`§9.3.2`); Bölüm 12 kaplamalı ahşap perde paneller (`Denk. 12.1–12.4`), çivi sınırları (`§12.2.2.4`) ve `D·T` hold-down ankrajları.

## Kurulum ve Çalıştırma

```bash
npm install
npm run dev
```

Testleri ve üretim derlemesini çalıştırmak için:

```bash
npm test
npm run build
```
