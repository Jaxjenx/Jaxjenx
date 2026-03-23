# Oyunbul.com — Sosyal Aktivite Eşleştirme Platformu

> Okey, halısaha, çay buluşması ve daha fazlası için yakınındaki insanları bul!

---

## Proje Mimarisi

```
Oyunbul/
├── backend/            # Node.js + Express.js REST API
│   ├── src/
│   │   ├── config/     # Veritabanı, JWT, Socket.IO yapılandırması
│   │   ├── controllers/# İş mantığı katmanı
│   │   ├── db/         # Migration ve seed dosyaları
│   │   ├── middleware/ # Auth, rateLimit, upload, validate
│   │   ├── models/     # Veritabanı modelleri
│   │   ├── routes/     # API endpoint tanımları
│   │   ├── services/   # Email, Socket, WebRTC servisleri
│   │   └── app.js      # Express uygulaması
│   └── server.js       # Giriş noktası
├── frontend/           # React + TailwindCSS
│   ├── src/
│   │   ├── components/ # Yeniden kullanılabilir bileşenler
│   │   ├── context/    # Auth, Theme, Notification context
│   │   ├── pages/      # Sayfa bileşenleri
│   │   └── services/   # API ve Socket servisleri
├── docker-compose.yml  # Üretim ortamı
└── README.md
```

---

## Teknoloji Yığını

| Katman | Teknoloji |
|--------|-----------|
| Frontend | React 18, TailwindCSS, React Router v6 |
| Backend | Node.js, Express.js |
| Veritabanı | PostgreSQL 16 |
| Gerçek Zamanlı | Socket.IO |
| Sesli Arama | WebRTC |
| Kimlik Doğrulama | JWT (access + refresh token) |
| Şifreleme | bcryptjs |
| Dosya Yükleme | Multer (local storage, cloud uyumlu) |
| Konteyner | Docker + Docker Compose |

---

## Hızlı Kurulum (Docker ile)

### Gereksinimler
- Docker Engine 24+
- Docker Compose v2

### Adımlar

```bash
# 1. Depoyu klonla
git clone https://github.com/Jaxjenx/Jaxjenx.git
cd Jaxjenx

# 2. Environment değişkenlerini ayarla
cp .env.example .env
# .env dosyasını düzenle (DB şifresi, JWT secret, vb.)

# 3. Başlat
docker compose up -d

# 4. Veritabanı migration
docker compose exec backend npm run migrate

# 5. (Opsiyonel) Örnek veri yükle
docker compose exec backend npm run seed
```

Uygulama: http://localhost

---

## Manuel Kurulum (Geliştirme)

### Gereksinimler
- Node.js 20+
- PostgreSQL 14+

### Backend

```bash
cd backend
npm install

# Environment değişkenlerini ayarla
cp .env.example .env
# .env dosyasını düzenle

# Veritabanını oluştur
createdb oyunbul

# Migration çalıştır
npm run migrate

# (Opsiyonel) Örnek veri
npm run seed

# Geliştirme sunucusunu başlat
npm run dev
```

### Frontend

```bash
cd frontend
npm install

# .env.local oluştur (opsiyonel)
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env.local
echo "REACT_APP_SOCKET_URL=http://localhost:5000" >> .env.local

# Geliştirme sunucusunu başlat
npm start
```

---

## API Dokümantasyonu

### Kimlik Doğrulama (`/api/auth`)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| POST | `/register` | Yeni hesap oluştur |
| POST | `/login` | Giriş yap |
| POST | `/logout` | Çıkış yap |
| POST | `/refresh` | Token yenile |
| GET | `/me` | Mevcut kullanıcı bilgisi |
| GET | `/verify/:token` | Email doğrula |
| POST | `/forgot-password` | Şifre sıfırlama isteği |
| POST | `/reset-password/:token` | Şifre sıfırla |

**Register - Request:**
```json
{
  "email": "ahmet@example.com",
  "password": "Test1234!",
  "username": "ahmet_yilmaz"
}
```

**Register - Response (201):**
```json
{
  "message": "Kayıt başarılı",
  "user": { "id": "uuid", "email": "ahmet@example.com", "username": "ahmet_yilmaz" },
  "accessToken": "eyJ...",
  "refreshToken": "eyJ..."
}
```

---

### Profil (`/api/profiles`)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/:userId` | Profil görüntüle |
| PUT | `/me` | Profil güncelle |
| POST | `/me/avatar` | Fotoğraf yükle |
| POST | `/:userId/rate` | Kullanıcıyı değerlendir |
| GET | `/:userId/listings` | Kullanıcının ilanları |

---

### İlanlar (`/api/listings`)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/` | İlan listesi (filtreleme destekli) |
| GET | `/:id` | İlan detayı |
| POST | `/` | İlan oluştur |
| PUT | `/:id` | İlan güncelle |
| DELETE | `/:id` | İlan sil |

**Query params:** `category`, `city`, `gender`, `age_min`, `age_max`, `smoking`, `latitude`, `longitude`, `distance`, `page`, `limit`, `sort`

**Create Listing - Request:**
```json
{
  "category": "okey",
  "title": "4. Okey Oyuncusu Aranıyor!",
  "description": "Kadıköy'de okey oynayacağız.",
  "gender_preference": null,
  "age_min": 20,
  "age_max": 50,
  "smoking_allowed": false,
  "city": "Istanbul",
  "address": "Kadıköy Çarşı",
  "event_date": "2026-03-30T14:00:00Z",
  "max_participants": 4
}
```

---

### İstekler (`/api/requests`)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| POST | `/listing/:listingId` | Katılım isteği gönder |
| GET | `/listing/:listingId` | İlanın isteklerini listele |
| PUT | `/:requestId/respond` | İsteği kabul/reddet |
| GET | `/my` | Kendi isteklerim |

---

### Mesajlar (`/api/messages`)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/rooms` | Sohbet odaları |
| GET | `/rooms/:roomId` | Mesajları getir |
| POST | `/rooms/:roomId` | Mesaj gönder |
| GET | `/rooms/:roomId/members` | Oda üyeleri |

---

### Admin (`/api/admin`) - Sadece admin yetkisi

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/stats` | Platform istatistikleri |
| GET | `/users` | Kullanıcı listesi |
| POST | `/users/:id/ban` | Kullanıcı yasakla |
| POST | `/users/:id/unban` | Yasağı kaldır |
| POST | `/users/:id/suspend` | Askıya al |
| POST | `/users/:id/verify` | Doğrulanmış rozeti ver |
| GET | `/listings` | Tüm ilanlar |
| DELETE | `/listings/:id` | İlan sil |
| GET | `/reports` | Şikayetler |
| PUT | `/reports/:id` | Şikayet güncelle |

---

## Socket.IO Eventleri

### İstemci → Sunucu
| Event | Açıklama |
|-------|----------|
| `join_room` | Sohbet odasına katıl |
| `leave_room` | Odadan ayrıl |
| `typing_start` | Yazıyor durumu |
| `typing_stop` | Yazma bitti |
| `call_offer` | Sesli arama başlat |
| `call_answer` | Aramayı yanıtla |
| `call_reject` | Aramayı reddet |
| `call_end` | Aramayı bitir |
| `ice_candidate` | WebRTC ICE adayı |

### Sunucu → İstemci
| Event | Açıklama |
|-------|----------|
| `new_message` | Yeni mesaj |
| `user_typing` | Kullanıcı yazıyor |
| `user_stopped_typing` | Yazma bitti |
| `new_notification` | Yeni bildirim |
| `incoming_call` | Gelen arama |
| `call_answered` | Arama yanıtlandı |
| `call_rejected` | Arama reddedildi |
| `call_ended` | Arama bitti |
| `user_online` | Kullanıcı çevrimiçi oldu |
| `user_offline` | Kullanıcı çevrimdışı oldu |

---

## Örnek Kullanıcılar (Seed Data)

| Email | Şifre | Rol |
|-------|-------|-----|
| ahmet@example.com | Test1234! | user |
| ayse@example.com | Test1234! | user |
| mehmet@example.com | Test1234! | user |
| fatma@example.com | Test1234! | user |
| admin@oyunbul.com | Test1234! | admin |

---

## Güvenlik Özellikleri

- JWT access token (15 dakika) + refresh token (7 gün)
- bcrypt şifre hashleme (salt rounds: 10)
- Rate limiting (genel: 100 req/15dk, auth: 10 req/15dk)
- Helmet.js HTTP güvenlik başlıkları
- CORS koruması
- Input validation (express-validator)
- SQL injection koruması (parametrik sorgular)
- XSS koruması
- Dosya yükleme tipi/boyut kontrolü

---

## Mobil Uygulama Geçişi

Backend tamamen REST API tabanlı olduğundan React Native veya Flutter ile mobil uygulama geliştirmek için:

1. Aynı API endpoint'lerini kullanın
2. `REACT_APP_API_URL` yerine mobil cihazın API URL'ini ayarlayın
3. Socket.IO client kütüphanelerini kullanın
4. WebRTC için `react-native-webrtc` veya benzeri kullanın
5. JWT token'ları güvenli depolamada saklayın (Keychain/Keystore)

---

## Lisans

MIT © 2026 Oyunbul.com
