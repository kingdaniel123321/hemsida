# hemsida

Daniel Petrovs personliga hemsida, på svenska och engelska. Ren HTML, CSS och JavaScript utan byggsteg.

- `public/`: allt som publiceras
- `public/_headers`: säkerhetsinställningar som Cloudflare läser
- `wrangler.jsonc`: inställningar för Cloudflare

## Publicera på Cloudflare

1. Öppna Workers & Pages i Cloudflare och skapa en applikation från ett Git-repo.
2. Välj repot `hemsida`.
3. Lämna byggkommandot tomt och använd `npx wrangler deploy` som deploy-kommando.

Därefter publiceras varje ändring på `main` automatiskt. En egen domän läggs till under projektets inställningar.

## Köra lokalt

`npx wrangler dev`