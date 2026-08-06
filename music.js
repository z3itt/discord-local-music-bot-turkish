const { Client, GatewayIntentBits, ActivityType, PresenceUpdateStatus, EmbedBuilder } = require("discord.js");
const { joinVoiceChannel, createAudioPlayer, createAudioResource, AudioPlayerStatus, getVoiceConnection } = require('@discordjs/voice');
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");
const PLAYLIST_KLASORU = path.join(__dirname, "playlistler");
    if (!fs.existsSync(PLAYLIST_KLASORU)) fs.mkdirSync(PLAYLIST_KLASORU);
const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent],
});

const MUZIK_KLASORU = path.join(__dirname, "muzikler");
const player = createAudioPlayer();
// --- YETKİ AYARLARI ---
const BEYAZ_LISTE = ["111111111111", "000000000000"]; // Buraya tırnak içinde ID'leri yaz
const YETKILI_ROL_ID = "roleid"; // Bu komutları kullanabilecek rolün ID'si
// --- SIRA VE DÖNGÜ YÖNETİMİ ---
let sira = [];
let suAnCalanIndex = 0;
let loopModu = "none"; // "none", "song", "queue"
let textChannel = null;
const durumlar = [
    "made by z3itt 🔥",
    "z3itt ♡ Github 😆",
    "@z3itt 😁",
    "!yardım"
];

client.on("ready", () => {
    console.log("----------------------------");
    console.log(`Bot Aktif: ${client.user.tag}`);
    console.log("Sistem: Yerel Dosya + Otopilot");
    console.log("----------------------------");
    
    let index = 0;
    setInterval(() => {
        client.user.setActivity(durumlar[index], {
            type: ActivityType.Streaming,
            url: "https://www.twitch.tv/z3ittsistem2"
        });
        index = (index + 1) % durumlar.length;
    }, 15000);
});


// Otomatik sonraki şarkıya geçme
player.on(AudioPlayerStatus.Idle, () => {
    if (loopModu === "song") {
        cal(sira[suAnCalanIndex]);
    } else {
        if (suAnCalanIndex < sira.length - 1) {
            suAnCalanIndex++;
            cal(sira[suAnCalanIndex]);
        } else if (loopModu === "queue" && sira.length > 0) {
            suAnCalanIndex = 0;
            cal(sira[suAnCalanIndex]);
        } else {
            if (textChannel) textChannel.send("🎵 Sıra bitti.");
        }
    }
});

function cal(dosyaYolu) {
    if (!fs.existsSync(dosyaYolu)) return; // Dosya inmemişse veya silinmişse çalma
    const resource = createAudioResource(dosyaYolu);
    player.play(resource);
    if (textChannel) textChannel.send(`🎶 Şu an çalıyor: **${path.basename(dosyaYolu).replace('.mp3', '')}**`);
}

client.on("messageCreate", async (message) => {
    if (message.author.bot || !message.content.startsWith("!")) return;
    textChannel = message.channel;

    const args = message.content.slice(1).trim().split(/ +/g);
    const command = args.shift().toLowerCase();
    const query = args.join(" ");
    
    // --- YETKİ KONTROLÜ (GENEL) ---
    const beyazListedeMi = BEYAZ_LISTE.includes(message.author.id);
    const roleSahipMi = message.member.roles.cache.has(YETKILI_ROL_ID);

    if (!beyazListedeMi && !roleSahipMi) {
        return message.reply("🚫 Bu botu kullanmaya yetkin yok!");
    }

    // --- OYNAT / EKLE (ARKAPLANDA İNDİRMELİ) ---
    if (command === "p" || command === "play" || command === "ekle") {
        if (!query) return message.reply("İsim veya link yaz.");
        const voiceChannel = message.member.voice.channel;
        if (!voiceChannel) return message.reply("Ses kanalına gir!");

        const baglan = () => {
            if (!getVoiceConnection(message.guild.id)) {
                const connection = joinVoiceChannel({
                    channelId: voiceChannel.id,
                    guildId: message.guild.id,
                    adapterCreator: message.guild.voiceAdapterCreator,
                });
                connection.subscribe(player);
            }
        };

        const dosyalar = fs.readdirSync(MUZIK_KLASORU).filter(f => f.endsWith('.mp3'));
        const bulunan = dosyalar.find(f => f.toLowerCase().includes(query.toLowerCase()));

        if (bulunan) {
            const tamYol = path.resolve(MUZIK_KLASORU, bulunan);
            sira.push(tamYol);
            baglan();
            if (player.state.status !== AudioPlayerStatus.Playing) {
                suAnCalanIndex = sira.length - 1;
                cal(tamYol);
            } else {
                message.channel.send(`✅ Arşivden sıraya eklendi: **${bulunan.replace('.mp3', '')}**`);
            }
        } else if (query.includes("youtube.com") || query.includes("youtu.be")) {
            message.channel.send("📥 Şarkı arkaplanda indiriliyor ve sıraya eklenecek...");
            
            const cikis = path.join(MUZIK_KLASORU, "%(title)s.%(ext)s");
            const komut = `yt-dlp -x --audio-format mp3 --no-playlist --restrict-filenames -o "${cikis}" "${query}"`;

            // exec arkaplanda çalışır, bot kilitlenmez
            exec(komut, (err) => {
                if (err) return message.channel.send("❌ İndirme sırasında hata oluştu.");
                
                // En son inen dosyayı bul (en güncel olan)
                const taze = fs.readdirSync(MUZIK_KLASORU)
                    .filter(f => f.endsWith('.mp3'))
                    .map(f => ({ n: f, t: fs.statSync(path.join(MUZIK_KLASORU, f)).mtime }))
                    .sort((a, b) => b.t - a.t)[0].n;

                const yeniYol = path.resolve(MUZIK_KLASORU, taze);
                sira.push(yeniYol);
                baglan();

                if (player.state.status !== AudioPlayerStatus.Playing) {
                    suAnCalanIndex = sira.length - 1;
                    cal(yeniYol);
                } else {
                    message.channel.send(`📥 İndirme bitti, sıraya girdi: **${taze.replace('.mp3', '')}**`);
                }
            });
        }
    }
    // --- PLAYLIST SİSTEMİ ---

    // !plolustur <isim>
    if (command === "plolustur") {
        if (!query) return message.reply("Playlist ismi yaz.");
        const plYolu = path.join(PLAYLIST_KLASORU, `${query.toLowerCase()}.json`);
        if (fs.existsSync(plYolu)) return message.reply("Bu isimde bir playlist zaten var.");
        
        fs.writeFileSync(plYolu, JSON.stringify([], null, 2));
        message.reply(`✅ **${query}** playlisti oluşturuldu!`);
    }

    // !plekle <playlist_ismi> <şarkı_adı_veya_link>
    if (command === "plekle") {
        const plIsmi = args[0];
        const sarkiSorgu = args.slice(1).join(" ");
        if (!plIsmi || !sarkiSorgu) return message.reply("Kullanım: `!plekle <playlist> <şarkı/link>`");

        const plYolu = path.join(PLAYLIST_KLASORU, `${plIsmi.toLowerCase()}.json`);
        if (!fs.existsSync(plYolu)) return message.reply("Böyle bir playlist bulamadım.");

        // Şarkı klasörde var mı?
        const dosyalar = fs.readdirSync(MUZIK_KLASORU).filter(f => f.endsWith('.mp3'));
        const bulunan = dosyalar.find(f => f.toLowerCase().includes(sarkiSorgu.toLowerCase()));

        if (bulunan) {
            let data = JSON.parse(fs.readFileSync(plYolu));
            if (data.includes(bulunan)) return message.reply("Bu şarkı zaten playlistte var.");
            data.push(bulunan);
            fs.writeFileSync(plYolu, JSON.stringify(data, null, 2));
            message.reply(`✅ **${bulunan}**, **${plIsmi}** playlistine eklendi.`);
        } else {
            message.reply("❌ Önce şarkıyı `!p` ile indirmelisin ki playliste ekleyebileyim.");
        }
    }

    // !play <playlist_ismi> (Mevcut !play komutuna playlist desteği ekliyoruz)
    if (command === "playlist" || command === "pl") {
        const plYolu = path.join(PLAYLIST_KLASORU, `${query.toLowerCase()}.json`);
        if (fs.existsSync(plYolu)) {
            const plSarkilari = JSON.parse(fs.readFileSync(plYolu));
            if (plSarkilari.length === 0) return message.reply("Bu playlist boş.");
            
            sira = plSarkilari.map(s => path.resolve(MUZIK_KLASORU, s));
            suAnCalanIndex = 0;
            
            // Kanala bağlan ve ilk şarkıyı çal
            const voiceChannel = message.member.voice.channel;
            if (!voiceChannel) return message.reply("Ses kanalına gir!");
            
            const connection = joinVoiceChannel({
                channelId: voiceChannel.id,
                guildId: message.guild.id,
                adapterCreator: message.guild.voiceAdapterCreator,
            });
            connection.subscribe(player);
            
            cal(sira[0]);
            return message.channel.send(`🚀 **${query}** playlisti başlatıldı! (${sira.length} şarkı)`);
        }
    }

    // !plsil <isim>
    if (command === "plsil") {
        const plYolu = path.join(PLAYLIST_KLASORU, `${query.toLowerCase()}.json`);
        if (!fs.existsSync(plYolu)) return message.reply("Playlist bulunamadı.");
        fs.unlinkSync(plYolu);
        message.reply(`🗑️ **${query}** playlisti imha edildi.`);
    }
    // !playlistler - Varolan tüm playlistleri listeler
    if (command === "playlistler") {
        try {
            const listeler = fs.readdirSync(PLAYLIST_KLASORU).filter(f => f.endsWith('.json'));
            
            if (listeler.length === 0) {
                return message.reply("📂 Henüz hiç playlist oluşturulmamış. `!plolustur` ile ilkini yapabilirsin!");
            }

            const isimler = listeler.map((l, i) => `${i + 1}. 📁 ${l.replace('.json', '')}`).join("\n");
            
            message.channel.send(`📜 **Kayıtlı Playlistler:**\n\`\`\`${isimler}\`\`\`\n*Çalmak için:* \`!p playlist_ismi\``);
        } catch (error) {
            console.error("Playlist listeleme hatası:", error);
            message.reply("❌ Playlistler listelenirken bir hata oluştu.");
        }
    }
    // !plçıkar <playlist_ismi> <şarkı_ismi>
    if (command === "plçıkar" || command === "plcikar") {
        const plIsmi = args[0];
        const sarkiSorgu = args.slice(1).join(" ");

        if (!plIsmi || !sarkiSorgu) {
            return message.reply("Kullanım: `!plçıkar <playlist> <şarkı_adı>`.");
        }

        const plYolu = path.join(PLAYLIST_KLASORU, `${plIsmi.toLowerCase()}.json`);
        
        if (!fs.existsSync(plYolu)) {
            return message.reply("Böyle bir playlist bulamadım.");
        }

        // Playlist verisini oku
        let plData = JSON.parse(fs.readFileSync(plYolu));

        // Şarkıyı listede bul (küçük/büyük harf duyarsız)
        const silinecekIndex = plData.findIndex(f => f.toLowerCase().includes(sarkiSorgu.toLowerCase()));

        if (silinecekIndex !== -1) {
            const silinenSarki = plData[silinecekIndex];
            // Şarkıyı diziden çıkart
            plData.splice(silinecekIndex, 1);
            
            // Güncel listeyi dosyaya geri yaz
            fs.writeFileSync(plYolu, JSON.stringify(plData, null, 2));
            
            message.reply(`🗑️ **${silinenSarki.replace('.mp3', '')}** şarkısı **${plIsmi}** playlistinden başarıyla çıkarıldı.`);
        } else {
            message.reply(`❌ **${plIsmi}** playlistinde bu isimle eşleşen bir şarkı bulamadım.`);
        }
    }
    // --- LİSTE TEMİZLEME (DOSYALARI SİLER) ---
    if (command === "listetemizle") {
        // Rolü olsa bile beyaz listede değilse kullanamaz
        if (!beyazListedeMi) {
            return message.reply("⛔ Hop! Bu komut çok tehlikeli. Sadece beyaz listedeki asıl yetkililer kullanabilir!");
        }

        const dosyalar = fs.readdirSync(MUZIK_KLASORU).filter(f => f.endsWith('.mp3'));
        if (dosyalar.length === 0) return message.reply("Zaten klasör boş.");

        try {
            dosyalar.forEach(f => fs.unlinkSync(path.join(MUZIK_KLASORU, f)));
            sira = []; // Sırayı da sıfırla
            player.stop();
            message.reply("🧹 Klasördeki tüm şarkılar silindi ve liste temizlendi.");
        } catch (e) {
            message.reply("❌ Dosyalar silinirken bir hata oluştu.");
        }
    }
    if (command === "liste") {
        const dosyalar = fs.readdirSync(MUZIK_KLASORU).filter(file => file.endsWith('.mp3'));
        if (dosyalar.length === 0) return message.reply("Arşiv bomboş.");
        const liste = dosyalar.map((f, i) => `${i + 1}. ${f.replace('.mp3', '')}`).join('\n');
        message.channel.send(`📁 **Arşivdeki Şarkılar:**\n\`\`\`${liste.slice(0, 1900)}\`\`\``);
    }


    // --- DİĞER KOMUTLAR (Sıra, Loop, Skip, Stop) ---
    if (command === "sıra" || command === "queue") {
        if (sira.length === 0) return message.reply("Sıra boş.");
        const liste = sira.map((yol, i) => `${i === suAnCalanIndex ? "▶️" : i + 1 + "."} ${path.basename(yol).replace('.mp3', '')}`).join("\n");
        message.channel.send(`📜 **Sıra (Mod: ${loopModu}):**\n\`\`\`${liste}\`\`\``);
    }

    if (command === "loop") {
        loopModu = loopModu === "song" ? "none" : "song";
        message.reply(`🔂 Tek şarkı döngüsü: **${loopModu === "song" ? "AÇIK" : "KAPALI"}**`);
    }

    if (command === "sıraloop") {
        loopModu = loopModu === "queue" ? "none" : "queue";
        message.reply(`🔁 Sıra döngüsü: **${loopModu === "queue" ? "AÇIK" : "KAPALI"}**`);
    }

    if (command === "skip") {
        try {
            // Sırada başka şarkı var mı kontrol et
            if (sira.length === 0 || suAnCalanIndex >= sira.length - 1) {
                // Eğer döngü (queue loop) açık değilse ve şarkı bittiyse
                if (loopModu !== "queue") {
                    return message.reply("⏭️ Sırada başka şarkı yok, liste bitti.");
                }
            }

            // Player'ı durduruyoruz, bu işlem otomatik olarak 'Idle' durumunu tetikler
            // ve Idle içindeki mantığımız sıradaki şarkıyı başlatır.
            player.stop(); 
            
            message.reply("⏭️ Şarkı geçildi, sıradaki yükleniyor...");
        } catch (error) {
            console.error("Skip hatası:", error);
            message.reply("❌ Şarkı geçilirken bir sorun oluştu.");
        }
    }
    if (command === "stop") {
        try {
            sira = []; // Sırayı sıfırla
            suAnCalanIndex = 0; // İndeksi başa sar
            
            // Player'ı güvenli durdur
            if (player) {
                player.stop(true); // 'true' parametresi her şeyi zorla durdurur
            }

            // Ses bağlantısını güvenli kopar
            const connection = getVoiceConnection(message.guild.id);
            if (connection) {
                connection.destroy();
                message.reply("⏹️ Müzik durduruldu, sıra temizlendi ve kanaldan çıkıldı.");
            } else {
                message.reply("⏹️ Zaten bir kanalda değilim.");
            }
        } catch (error) {
            console.error("Stop komutunda hata oluştu:", error);
            message.reply("❌ Durdururken bir sorun çıktı ama bot hâlâ ayakta.");
        }
    }
    if (command === "yardım" || command === "yardim") {
        const yardımEmbed = new EmbedBuilder()
            .setColor("#5865F2")
            .setTitle("🤖 z3itt Müzik - Gelişmiş Yardım Menüsü")
            .setAuthor({ name: "z3itt Müzik Sistemi", iconURL: client.user.displayAvatarURL() })
            .setDescription(`Botun tüm müzik ve playlist yetenekleri aşağıdadır. Kullanım <@&${YETKILI_ROL_ID}> rolüne özeldir.`)
            .setThumbnail(client.user.displayAvatarURL())
            .addFields(
                { name: "🎵 z3itt Müzik Bot Menü", value: 
                    "`!p <isim>` - Klasörde arar, bulursa çalar.\n" +
                    "`!p <link>` - Şarkıyı indirir ve sıraya ekler.\n" +
                    "`!pl <playlist>` - Kayıtlı playlisti komple başlatır.\n" +
                    "`!skip` - Çalan şarkıyı atlar.\n" +
                    "`!stop` - Müziği durdurur ve sırayı temizler."
                },
                { name: "📜 Sıra & Döngü Kontrol", value: 
                    "`!sıra` - Güncel müzik sırasını listeler.\n" +
                    "`!loop` - Çalan şarkıyı sürekli tekrarlar.\n" +
                    "`!sıraloop` - Tüm listeyi başa sararak döngüye alır."
                },
                { name: "📂 Playlist Sistemi", value: 
                    "`!plolustur <isim>` - Yeni bir playlist dosyası açar.\n" +
                    "`!playlistler` - Mevcut tüm playlistleri gösterir.\n" +
                    "`!plekle <pl> <isim>` - Arşivdeki şarkıyı playliste ekler.\n" +
                    "`!plçıkar <pl> <isim>` - Yazılan şarkıyı playlistten çıkarır.\n" +
                    "`!plsil <isim>` - Belirtilen playlisti siler."
                },
                { name: "🛠️ Bakım ve Arşiv", value: 
                    "`!listetemizle` - VDS'deki tüm şarkıları siler (Dikkat!)."
                }
            )
            .setFooter({ text: `Sorgulayan: ${message.author.tag} | z3itt Müzik Sistemi`, iconURL: message.author.displayAvatarURL() })
            .setTimestamp();

        message.channel.send({ embeds: [yardımEmbed] });
    }
});

client.login("token");