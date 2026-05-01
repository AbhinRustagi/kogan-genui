# kogan-genui

A generative UI shopping concierge demo. The model doesn't return chat text — it returns a tree of UI components (product comparisons, clarifying questions, order trackers, etc.) that the app renders. Conversation as interface, not bubbles.

Built as a playground to explore [OpenUI Lang](https://github.com/openuidev) — a token-efficient DSL that lets an LLM emit structured component trees instead of JSON or markdown.

> **Note:** This is an unaffiliated experiment. Kogan is a trademark of Kogan Australia Pty Ltd; this project is not endorsed by or associated with them. Product data is mocked.

## Stack

- **Next.js 15** (App Router, Turbopack) + **React 19**
- **OpenUI Lang** (`@openuidev/react-headless`, `@openuidev/react-lang`) — component DSL + streaming renderer
- **Google Gemini** (`@google/genai`) — `gemini-2.5-flash` as the model
- **Zustand** for client state, **Zod** for component prop schemas
- **Tailwind v4**, **Framer Motion**, **Recharts**

## Getting started

```bash
pnpm install
echo "GEMINI_API_KEY=your-key-here" > .env.local
pnpm dev
```

Open <http://localhost:3000>. Get a Gemini API key at <https://aistudio.google.com/apikey>.

## How it works

1. User message → `app/api/chat/route.ts` (Next.js route handler).
2. Route streams to Gemini with a system prompt that includes the OpenUI Lang grammar (auto-generated from `lib/component-library.tsx`) and the product/order catalogues.
3. Model emits OpenUI Lang source — e.g. `Root([ComparisonBoard(...), WhyThisPick(...)])`.
4. `@openuidev/react-headless` parses the stream and renders the components defined in `lib/component-library.tsx`.
5. Tool calls (`lookup_order`, `list_orders`) are handled server-side and the result is streamed back as further component trees.

## Layout

```
app/                    Next.js routes (page + /api/chat)
components/
  generative/           Components the model can emit (ComparisonBoard, OrderTracker, ...)
  layout/                App shell, panels, header
  ui/                   Plain UI primitives (toasts, etc.)
lib/
  component-library.tsx Registry binding OpenUI Lang names → React components + Zod schemas
  system-prompt.ts      Persona + rules + injected catalogue/grammar
  generated-prompt.txt  Grammar generated from component-library.tsx
  product-data.ts       Mock product catalogue
  order-data.ts         Mock order data
stores/                 Zustand stores
```

To regenerate the grammar after editing the component library:

```bash
npx @openuidev/cli generate lib/component-library.tsx -o lib/generated-prompt.txt
```

## License

MIT — see [LICENSE](./LICENSE).
