<img src="docs/portfolio-cover.webp" alt="Concept illustration for Zens Jewelry" width="180" align="right" />

# Zens Jewelry

A multilingual jewelry storefront with product discovery, customer accounts and a configurable jewelry-building experience.

**Next.js · TypeScript · tRPC · MongoDB · Tailwind CSS**

<br clear="all" />

## Experience

- Localized storefront routes and Turkish, English, German and French message catalogues.
- Product variants, categories, materials and a jewelry builder with compatibility rules.
- Customer accounts, addresses, wishlists, carts and order views.
- Typed tRPC routers connecting the storefront and data layer.
- Trendyol marketplace integration code and transactional email services.

## Local development

Install Node.js and npm, and prepare a MongoDB instance.

```sh
git clone https://github.com/cgtygrss/zens-jewelry.git
cd zens-jewelry
npm ci
```

Create a local `.env.local` for your MongoDB connection, authentication and the optional services you intend to use. The connection and authentication modules define the expected configuration. Start the storefront after supplying these values.

```sh
npm run dev
```

Open `http://localhost:3000`. To check the build and lint configuration, use `npm run build` and `npm run lint`.

## Repository guide

| Path | Responsibility |
| --- | --- |
| [src/app/](src/app/) | Localized storefront and account routes |
| [src/lib/trpc/](src/lib/trpc/) | Typed application routers |
| [src/lib/db/](src/lib/db/) | MongoDB models and seed data |
| [src/lib/auth/](src/lib/auth/) | Authentication configuration |
| [src/stores/](src/stores/) | Cart and builder state |
| [messages/](messages/) | Translation catalogues |
| [docs/](docs/) | Architecture and feature design documents |

The design documents cover the wider product direction. The source paths above show the implemented routes, data models and integrations.

## Sample data

`npm run seed` compiles and runs the database seed script. Review [src/lib/db/seed.ts](src/lib/db/seed.ts) and point it at a development database before running it.
