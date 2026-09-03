# Yerel Müzik Botu

`yt-dlp` ile parçaları indirip yerelde saklayan, `@discordjs/voice` ile çalan Discord müzik botu. Sıra yönetimi, çalma listeleri ve yetki kontrolü içerir.

| | |
|---|---|
| **Dil** | JavaScript (Node.js) |
| **Giriş** | `music.js` |

## Öne çıkanlar

- `muzikler/` klasöründe yerel önbellek
- `playlistler/` içinden özel listeler
- Şarkı, sıra ve kapalı döngü modları
- Beyaz liste ve rol tabanlı komut erişimi
- İsteğe bağlı Twitch bağlantılı durum mesajı

## Kurulum

### Gereksinimler

- Node.js 18+
- FFmpeg
- Sistemde `yt-dlp`

### Kurulum adımları

```bash
git clone https://github.com/z3itt/discord-local-music-bot-turkish.git
cd discord-local-music-bot-turkish
npm install
```

`music.js` üst kısmı:

```javascript
const BEYAZ_LISTE = ["KULLANICI_ID"];
const YETKILI_ROL_ID = "ROL_ID";
```

Bot token'ını ekleyip çalıştırın:

```bash
node music.js
```

## Komutlar

Ön ek: `!`

| Komut | Açıklama |
|-------|----------|
| `!play <sorgu>` / `!p` | Ara, indir, çal veya sıraya ekle |
| `!ekle <sorgu>` | Sıraya ekle |
| `!skip` | Parçayı atla |
| `!stop` | Durdur ve sırayı temizle |
| `!queue` | Sırayı göster |
| `!loop <mod>` | `song`, `queue` veya `none` |

## İletişim

- **Geliştirici:** [z3itt](https://github.com/z3itt)
- **E-posta:** info@z3itt.com
