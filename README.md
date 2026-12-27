# Mening uyim

Ijaradagi uylar, kvartirantlar, to'lovlar, qarz/avans va JEK hisobi. Telefonga o'rnatiladigan veb-ilova.

- `server.js`: HTTP server, kirish, eksport
- `db.js`: Postgres (jadvallar o'zi yaratiladi, `history` da har bir o'zgarish saqlanadi)
- `validate.js`: yozuvlar tekshiruvi
- `public/core.js`: hisob-kitob yadrosi, `public/app.js`: ekranlar

## Railway o'zgaruvchilari

| Nomi | Qiymati |
| --- | --- |
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` |
| `SETUP_CODE` | O'zingiz o'ylagan maxfiy kod. Birinchi ochilishda parol qo'yish uchun kerak |

Parolni unutsangiz: bazada `DELETE FROM owner; DELETE FROM sessions;` bajaring va ilovani `SETUP_CODE` bilan qayta oching. Hisoblar o'chmaydi.

## Testlar

`TEST_DATABASE_URL` bo'sh sinov bazasiga qarasin, undagi jadvallar o'chiriladi.

```bash
TEST_DATABASE_URL=postgres://... npm test
```
