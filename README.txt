Yuvamız (FİTİKİLİ + Market) - Vercel kurulumu
1) Zip içindeki tüm dosyaları (api klasörü dahil) GitHub deposuna yükleyin; Vercel kendiliğinden yayınlar.
2) Vercel > Storage > Upstash (Redis) bağlı olmalı.
3) İkiniz de uygulamayı açın, aynı "Ortak kod"u yazıp kendi profilinizi seçin.

index.html        -> Yuvamız ana ekranı (FİTİKİLİ, Market, yakında: Vizyon Panosu)
fitikili.html     -> FİTİKİLİ spor ve ölçüm uygulaması (eski index.html)
api/sync.js       -> eşitleme (market parçası eklendi, mutlaka güncelleyin)
Yılbaşı teması: 03.12.2026 - 15.01.2027 arasında kendiliğinden açılır, sonra kapanır.

Hedeflerimiz (Kitap / Sinema / Dizi): api/books.js (anahtarsız), api/tmdb.js (Vercel ortam değişkeni TMDB_API_KEY gerekir).
Film/dizi verisi TMDB'den gelir; "bu ürün TMDB API'sini kullanır ancak TMDB tarafından onaylanmamıştır" notu uygulamada yer alır.

--- SEYAHAT (Hedeflerimiz > Seyahat) ---
Yeni dosyalar: seyahat.html ve api/geo.js (yer arama + hava durumu, anahtar gerekmez).
api/sync.js guncellendi ("trips" parcasi eklendi). Hepsini GitHub'a yukleyin.
Harita: OpenStreetMap, yer/hava verisi: Open-Meteo. Ek bir ayar yok.
