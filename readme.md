# NAALL Backend (naal-backend)

API server for [NAALL Travels & Tours](https://github.com/abdulsalam8/naaltravel). Started from [node-express-boilerplate](https://github.com/emaitee/node-express-boilerplate).

## Included

- Authentication (passport & JWT)
- Validation
- Password encryption (bcryptjs)
- Authorization and access levels
- Sequelize ORM
- CORS

## Get started

```bash
cd naal-backend
yarn install
cp .env.example .env
```

Fill in your MySQL credentials in `.env`.

```bash
yarn run dev
```

Default port is `34567`. Without nodemon, run:

```bash
npx babel-node src/index.js
```

## Production

```bash
yarn run build
yarn start
```
