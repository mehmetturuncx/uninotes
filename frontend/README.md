# UniNotes — Web Arayüzü (`frontend/`)

UniNotes ortak ders notu arşivi için arama odaklı, panoramik kütüphane karolarıyla tasarlanmış web istemcisi (`React 19 + Vite 8 + TypeScript + Tailwind CSS v4`). Tasarım kuralları ve token tanımları kök dizindeki [`../DESIGN.md`](../DESIGN.md) dosyasında yer alır.

## Yerel Geliştirme

```bash
cd frontend
cp .env.example .env   # Varsayılan: VITE_API_URL=http://localhost:3000
npm install
npm run dev            # http://localhost:5173
```

## Üretim Derlemesi

```bash
npm run build          # TypeScript kontrolü + Vite üretim çıktısı (dist/)
```

## Vercel Dağıtımı

1. GitHub reposunu Vercel'e bağlayın ve **Root Directory** olarak `frontend` seçin.
2. **Environment Variables** bölümüne canlı backend adresini ekleyin:
   - `VITE_API_URL=https://<senin-render-servisin>.onrender.com` (sonda `/` olmadan)
3. Backend tarafındaki `CORS_ORIGIN` ortam değişkenine Vercel domainini ekleyin.
