# Type Hint

Type Hint is a copybook desk. A word sits between two ruled lines, navy ink on cream paper. The learner types the stored respelling. queue is stored as KYOO. Match trims spaces and ignores case. There is no microphone and no speech model.

TYPE_MATCH counts those attempts and files a line in the form `3 of 4.` The switch for that job is `typeEnabled`.

Website: https://imrandev.bd

## Features

- **Ruled slip.** The spelling sits between two navy rules on cream. Dark and light change the desk around the slip. The slip keeps the house palette.
- **Typed attempt.** The learner types the stored respelling. The desk stores the trimmed line and whether it matched. There is no second button that stands in for the answer.
- **TYPE_MATCH.** A job writes matched of attempts. The seeded queue word files 3 of 4. The flag that allows the write is typeEnabled.
- **Roles.** Admin, staff, and learner. Staff may add words. Staff cannot edit roles or delete users, and the server actions refuse those requests.
- **CSV.** Download words, attempts, or filing lines. A learner receives their own rows. A person with export access receives the install.
- **Journal and pages.** A real journal, a contact form that stores the message on the desk, listed prices with no checkout, and a register of local mark files.

## What you can do

- Keep a spelling between two navy rules and a respelling such as `KYOO` or `KER-nl`.
- Type the respelling. The desk stores a match or a miss.
- Run TYPE_MATCH from the admin jobs button or with `npm run jobs`.
- Turn filing on or off with `typeEnabled` in admin settings.
- Sign in as admin, staff, or learner. Staff may add words. Staff cannot edit roles or delete users; those server actions refuse the request.
- Read the journal, download CSV, and switch the desk between dark and light. The slip stays cream and the rules stay navy.

## Seed

This install ships eight words for the learner account. `queue` / `KYOO` has four attempts: three exact matches and one miss (`CUE`). After the seed job, that word’s filing line is `3 of 4.` The other seven words have no attempts and file `0 of 0.` `typeEnabled` is true.

## Run

```bash
npm install
npx prisma migrate deploy
npx prisma db seed
npm run jobs
npm run build
npm run dev
```

The database is SQLite at `prisma/dev.db`. Sessions are HS256 JWTs in an httpOnly cookie. There is no Redis, email delivery, checkout, file upload, or live model.

## Demo accounts

- Admin: `admin@typehint.test` / `Admin12345!`
- Staff: `staff@typehint.test` / `Staff12345!`
- Learner: `user@typehint.test` / `User12345!`

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
