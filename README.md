# TaskFlow — Görev ve Proje Yönetim Sistemi API

Node.js + Express ile geliştirilen REST API. Ekip görevlerini oluşturma, çalışan ve projeye atama, durum ve öncelik yönetimi.

## Kurulum

Node.js 20+ gerekir. Proje klasöründe:

```bash
npm ci
npm start
```

API: http://127.0.0.1:3001 — tarayıcıda JSON yanıt verir; arayüz değildir.
Windows: TaskFlow_Baslat.cmd dosyasını da kullanabilirsiniz.

## Temel endpointler

| Method | Endpoint | Başarılı HTTP |
|---|---|---|
| POST | /tasks | 201 |
| GET | /tasks | 200 |
| GET | /tasks/:id | 200 |
| PUT | /tasks/:id | 200 |
| DELETE | /tasks/:id | 204 |

POST ve PUT JSON gövde örneği:

```json
{"title":"API geliştir","description":"Görev uçlarını tamamla","assignee":"Fatih","project":"TaskFlow","priority":"high","status":"pending"}
```

priority: low, medium, high. status: pending, in_progress, completed. PUT tüm görev alanlarını gönderir. project varsayılanı Genel, status varsayılanı pending. Hatalı veri 400, bulunmayan kayıt 404.

## Ek pratikler

- GET /tasks?status=completed&priority=high
- GET /tasks/search?keyword=backend
- GET /tasks/assignee/Musa
- GET /tasks?page=1&limit=10&sort=createdAt
- GET /reports/completed, /reports/pending, /reports/summary

## Test

```bash
npm test
```

Birim/entegrasyon testleri ayrı geçici veri dosyasında çalışır.
Sunucu açıkken Postman'a postman/TaskFlow.postman_collection.json dosyasını Import ile ekleyin. Koleksiyonu 01–08 sırasıyla çalıştırın. İlk istek kimliği otomatik kaydeder; silme test kaydını kaldırır.

Komut satırında aynı Postman koleksiyonunu çalıştırmak için:
```bash
npm run test:postman
```

Newman sonuçları gerçek Postman masaüstü ekran görüntülerinin yerine geçmez.

## Mimari

src/server.js → src/app.js → middleware/logger.js → routes/tasks.js ve routes/reports.js → services/taskStore.js → data/tasks.json.
Logger konsola method, endpoint ve ISO zaman damgası yazar. Validation middleware ek pratiktir. Veriler ilk çalıştırmada seed.json dosyasından oluşturulur, sonraki çalıştırmalarda korunur. Test verileri kurgusaldır.

## Sınırlar ve teslim

Tek sunucu süreci için JSON dosyası kullanılır. Kimlik doğrulama, çok sunuculu eşzamanlı yazma ve ayrı çalışan/proje CRUD modülleri yoktur; proje ve çalışan görev alanlarıdır. Yerel adres dış ağdan erişilemez. Public GitHub deposuna kaynak kod, package-lock.json, tanıtım belgesi, README ve gerçek Postman ekran görüntüleri eklenmelidir. node_modules ve çalışma verisi tasks.json yüklenmez.

Hazırlayan: Mehmet Fatih Anar
