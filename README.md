<div align="center">

<img src="docs/images/banner.png" alt="Rantang: a home meal helper for a family with a toddler" width="860">

**English** · [Bahasa Indonesia](README.id.md)

</div>

Rantang answers one daily question, *"masak apa sekarang?"* (what do we cook now?). It looks at what is in the
kitchen, who still needs to eat and how much time there is, then suggests Indonesian home dishes that adults and a
toddler can share. It runs on a computer at home and opens on any phone on the same Wi-Fi. The interface is in
Indonesian.

<div align="center">
<img src="docs/images/phones.webp" alt="Phone screens: today's meals, cooking suggestions and the shopping list, filled with sample data" width="860">
</div>

## What it does

- **Hari ini** (today): one tap marks a meal as cooked, bought, leftovers or skipped.
- **Masak apa sekarang?**: dishes ranked by what is at home and the time you have, with missing items named.
- **Toddler-aware recipes**: where a dish needs it, the recipe names the step where the little one's portion is set aside, for example before chili goes in.
- **Kitchen memory**: tick once; fresh items ask *"masih ada?"* (still there?) after a few days.
- **Recipes**: 80 built-in dishes, a prep checklist, cook mode with timers, and pasted text turned into a recipe.
- **Shopping list**: grouped by store, ready to copy to WhatsApp.

Suggestions come from plain scoring rules. No AI and no external service is used while the app runs.

## Run it

With Docker:

```bash
git clone https://github.com/gungtra/rantang-app.git && cd rantang-app
cp .env.example .env          # port and optional PIN
docker compose up -d --build  # http://<server-ip>:3030
```

For development (Node.js 22):

```bash
npm install
npm run dev                                      # empty start, with the setup questions
npm run db:demo                                  # writes sample data to data/demo.db
DATABASE_PATH=data/demo.db npm run dev           # the app with that sample data
npx next typegen                                 # once, before typecheck
npm test && npm run lint && npm run typecheck
npm run test:e2e                                 # needs: npx playwright install chromium
```

PIN, backups and firewall tips: [server guide](docs/panduan-server.md) (Indonesian). The PIN is a light lock for a home
network. Do not put the app on the open internet.

## How it is built

- Next.js 16 (App Router, Server Actions, Cache Components), React 19, TypeScript, Tailwind CSS 4.
- SQLite with Drizzle; migrations run on start. Zod checks every input.
- `src/lib` holds the pure rules (suggestions, toddler rules, portions, recipe parser), `src/server` the data services, `src/components` the interface.
- Vitest for units, Playwright for whole flows, GitHub Actions for both.

Choices worth knowing:

- **A daily question, not a weekly plan.** The first version planned a week. In use, the decision was made on the spot, so the planner was removed.
- **Ticks, not grams.** Counting stock is a chore nobody keeps up.
- **Paste, don't scrape.** Recipe text is parsed locally; nothing is fetched.

## Written with Claude Code

The code in this repository was written by AI, mostly by [Claude Code](https://claude.com/claude-code), Anthropic's
coding agent. Google's Gemini (through Antigravity) drafted much of the visual design and its component code, and wrote
one round of app code that Claude Code reviewed. I decided what to build, set the direction, tried it at home and
approved the changes; I did not type the code by hand. Automated tests cover the main rules and flows.

## Good to know

- This is a separate copy of an app used privately at home. It has its own start, sample data only, and no photos: dishes show illustrations and ingredients show line icons. You can add your own dish photos in the app.
- The built-in recipes were written by AI from general cooking knowledge. They are not kitchen-tested, so use your own judgement.
- Prices (Bali, late 2026) and nutrition are estimates.
- Toddler notes are general guidance, not medical advice. Follow your paediatrician.
- Fonts: Alegreya, Nunito and Caprasimo (SIL Open Font License), downloaded by `next/font` at build time.

## License

There is no license. The code is public to read; all rights are reserved.
