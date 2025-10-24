# MealWatch Backend (NestJS)

YouTube öneri servisinin minimal MVP backend'i. Filtre (konu, süre, dil, bölge) alır → YouTube Data API v3 ile sonuçları bulur → skorlar → Redis'te cache'ler.

## Özellikler
- `POST /videos/search` — konular + hedef süre (dakika) + dil + bölge ile 10–20 öneri döner
- Redis cache (6 saat varsayılan)
- YouTube API v3 (sadece API KEY ile)
- CORS açık (mobil istemci için)

## Kurulum
1) Depoyu indirin ya da bu klasörü açın
2) Bağımlılıklar:
```bash
npm i
```
3) `.env` oluşturun:
```
cp .env.example .env
# YOUTUBE_API_KEY değerini girin
```
4) Redis'i docker ile başlatın:
```bash
docker compose up -d
```
5) Geliştirme:
```bash
npm run start:dev
```
6) Test:
```bash
curl -X POST http://localhost:3001/videos/search \
  -H 'Content-Type: application/json' \  -d '{ "topics": ["komedi","gezi"], "minutes": 15, "lang": "tr", "region": "TR" }'
```

## Notlar
- YouTube süre bucket'ları: short(≤4dk), medium(4–20dk), long(≥20dk). Biz ayrıca aldığımız maksimum dakikaya göre ince filtre uyguluyoruz.
- Kota kullanımını azaltmak için popüler kombinasyonları daha sonra cron job ile prefetch edebilirsiniz.
- Postgres/Prisma, kullanıcı/feedback/watchlist için v2'de eklenecek.
