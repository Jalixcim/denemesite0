// --- AYARLAR VE DEĞİŞKENLER ---
const API_KEY = "58e425a0abdf00df4b5c4bd2f5b7cd80"; // OpenWeatherMap API anahtarını buraya ekle
let gorevler = JSON.parse(localStorage.getItem("yapilacaklar")) || [];

// --- SAYFA YÜKLENDİĞİNDE ÇALIŞACAKLAR ---
document.addEventListener("DOMContentLoaded", () => {
    zamaniguncelle();
    setInterval(zamaniguncelle, 1000); // Saati her saniye güncelle
    listeyiGoster(); // Kayıtlı görevleri getir
    favorileriGoster(); // Şehir butonlarını oluştur
    temaKontrol(); // Kayıtlı temayı (karanlık/aydınlık) kontrol et
    
    // Hafızada son bakılan şehir varsa onu getir
    const sonSehir = localStorage.getItem("sonSehir");
    if (sonSehir) {
        document.getElementById("sehirSecimi").value = sonSehir;
        havaDurumuGetir();
    }
});

// --- SAAT VE SELAMLAMA SİSTEMİ ---
function zamaniguncelle() {
    const simdi = new Date();
    const saat = simdi.getHours();
    const dakika = simdi.getMinutes().toString().padStart(2, '0');
    
    // Büyük Saati Güncelle
    document.getElementById("saat").innerText = `${saat}:${dakika}`;
    
    // Tarihi Güncelle
    const secenekler = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById("tarih").innerText = simdi.toLocaleDateString('tr-TR', secenekler);

    // Selamlama Mesajını Güncelle
    let mesaj = (saat >= 5 && saat < 12) ? "☀️ Günaydın," : 
                (saat >= 12 && saat < 18) ? "🌤️ Tünaydın," : 
                (saat >= 18 && saat < 23) ? "🌇 İyi Akşamlar," : "🌙 İyi Geceler,";
    
    document.getElementById("karsilama").innerText = `${mesaj} Hoş Geldin!`;
}

// --- HAVA DURUMU SİSTEMİ ---
async function havaDurumuGetir() {
    const secilenSehir = document.getElementById("sehirSecimi").value;
    if (!secilenSehir) return;

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${secilenSehir}&appid=${API_KEY}&units=metric&lang=tr`;
    
    try {
        const cevap = await fetch(url);
        if (!cevap.ok) throw new Error("Şehir bulunamadı");
        const veri = await cevap.json();

        // Ekrana Yazdır
        document.getElementById("sehirAdi").innerText = veri.name;
        document.getElementById("sicaklik").innerText = `${Math.round(veri.main.temp)}°C`;
        document.getElementById("durum").innerText = veri.weather[0].description;
        
        // Tercihi Kaydet
        localStorage.setItem("sonSehir", secilenSehir);
        
        // Arka planı güncelle
        arkaPlanGuncelle();

    } catch (e) {
        console.error("Hata:", e);
        alert("Hava durumu bilgisi alınamadı. Lütfen API anahtarınızı kontrol edin.");
    }
}

// --- FAVORİ ŞEHİR BUTONLARI (Kısaltmalar) ---
function favorileriGoster() {
    const favoriler = ["Antalya", "Istanbul", "Ankara", "Izmir"];
    const container = document.getElementById("favoriSehirler");
    container.innerHTML = ""; 

    favoriler.forEach(sehir => {
        const btn = document.createElement("button");
        btn.innerText = sehir;
        btn.className = "favori-btn";
        btn.onclick = () => {
            document.getElementById("sehirSecimi").value = sehir;
            havaDurumuGetir();
        };
        container.appendChild(btn);
    });
}

// --- YAPILACAKLAR LİSTESİ ---
function gorevEkle() {
    const input = document.getElementById("gorevInput");
    if (input.value.trim() !== "") {
        gorevler.push(input.value);
        localStorage.setItem("yapilacaklar", JSON.stringify(gorevler));
        input.value = "";
        listeyiGoster();
    }
}

function listeyiGoster() {
    const liste = document.getElementById("gorevListesi");
    liste.innerHTML = "";
    gorevler.forEach((g, i) => {
        liste.innerHTML += `<li><span>${g}</span><button onclick="gorevSil(${i})" style="background:#ff4757; border:none; color:white; padding:5px 10px; border-radius:8px; cursor:pointer;">Sil</button></li>`;
    });
}

function gorevSil(i) {
    gorevler.splice(i, 1);
    localStorage.setItem("yapilacaklar", JSON.stringify(gorevler));
    listeyiGoster();
}

// --- TEMA VE ARKA PLAN ---
const modeBtn = document.getElementById("mode-toggle");
modeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    const isDark = document.body.classList.contains("dark-mode");
    localStorage.setItem("tema", isDark ? "karanlik" : "aydinlik");
    modeBtn.innerText = isDark ? "☀️" : "🌙";
});

function temaKontrol() {
    if (localStorage.getItem("tema") === "karanlik") {
        document.body.classList.add("dark-mode");
        modeBtn.innerText = "☀️";
    }
}

function arkaPlanGuncelle() {
    const saat = new Date().getHours();
    // Gece için farklı, gündüz için farklı yüksek kaliteli Unsplash görseli
    let imgId = (saat >= 19 || saat < 5) ? "1477959858617-67f85cf4f1df" : "1501785888041-af3ef285b470";
    const url = `https://images.unsplash.com/photo-${imgId}?q=80&w=1600&auto=format&fit=crop`;
    document.body.style.background = `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url('${url}')`;
    document.body.style.backgroundSize = "cover";
    document.body.style.backgroundPosition = "center";
}