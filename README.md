# 🎵 Yerel Müzik & Otopilot Botu

Yerel olarak müzik indirmek, önbelleğe almak ve çalmak için yerel `@discordjs/voice` ve `yt-dlp` kullanan güçlü bir Discord müzik botu. Güçlü sıra yönetimi, çalma listesi desteği ve gelişmiş yetkilendirme sistemi içerir.

## 📖 Genel Bakış

**Müzik Botu**, yüksek performans ve sıfır arabelleğe alma için tasarlanmıştır. Doğrudan yayın akışı yapmak yerine şarkıları yerel bir `muzikler/` klasörüne indirerek takılmasız oynatma ve sık çalınan parçalar için çevrimdışı önbellekleme sağlar. Yerleşik Otopilot sistemi ve beyaz liste yetkileri ile özel sunucular veya kontrollü topluluk ortamları için idealdir.

## ✨ Özellikler

- **Yerel Önbellekleme:** Kesintisiz oynatma için müzikleri `yt-dlp` aracılığıyla yerel bir klasöre indirir.
- **Çalma Listesi Yönetimi:** `playlistler/` dizininden özel çalma listelerini kaydedin ve yükleyin.
- **Gelişmiş Sıralama:** Döngü modlarıyla (şarkı, sıra, yok) tam sıra yönetimi.
- **Sıkı Yetkiler:** Sıkı erişim kontrolü için Beyaz Liste (Kullanıcı Kimliği) ve Rol tabanlı yetkilendirme.
- **Dinamik Durum:** Bir Twitch yayınına bağlı dönülen bot durumu.

## 🛠️ Komutlar & Kullanım

*Tüm komutlar `!` ön ekini kullanır.*

| Komut | Açıklama |
|---|---|
| `!play <sorgu/bağlantı>` / `!p` | Bir parçayı arar, indirir ve çalar ya da sıraya ekler. |
| `!ekle <sorgu/bağlantı>` | Sıraya parça eklemek için alternatif komut. |
| `!skip` | Çalmakta olan parçayı atlar. |
| `!stop` | Oynatmayı durdurur ve mevcut sırayı temizler. |
| `!queue` | Mevcut müzik sırasını görüntüler. |
| `!loop <mod>` | Döngü modunu değiştirir (`song`, `queue` veya `none`). |

## 🚀 Kurulum & Ayarlar

1. **Depoyu klonlayın ve proje dizinine gidin:**
   ```bash
   cd "music"
   ```

2. **Bağımlılıkları yükleyin:**
   *(Sisteminizde Node.js ve FFmpeg yüklü olduğundan emin olun)*
   ```bash
   npm install
   ```

3. **Yetkileri ve Ayarları Yapılandırın:**
   `music.js` dosyasını açın ve dosyanın üst kısmındaki aşağıdaki sabitleri değiştirin:
   ```javascript
   const BEYAZ_LISTE = ["KULLANICI_ID_NIZ"]; // Rol kontrollerini atlayan kullanıcılar
   const YETKILI_ROL_ID = "ROL_ID_NIZ"; // Komutları kullanmak için gerekli rol
   ```
   *(Ayrıca Bot Token'ınızı kod içinde veya `.env` aracılığıyla güvenli bir şekilde sağlamanız gerekecektir)*

4. **`yt-dlp`'nin kullanılabilir olduğundan emin olun:**
   `yt-dlp`'nin sisteminizde yüklü olduğundan veya `distube` entegrasyonu tarafından yönetildiğinden emin olun.

5. **Botu çalıştırın:**
   ```bash
   node music.js
   ```

---
z3itt tarafından geliştirilmiştir
