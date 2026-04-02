import { GoogleGenAI, Type } from "@google/genai";
import type { Content, FunctionDeclaration, Part } from "@google/genai";
import { getSystemPrompt } from "@/lib/system-prompt";
import {
  searchProducts,
  getProductById,
  getProductsByCategory,
} from "@/lib/product-data";
import {
  getOrderById,
  getAllOrders,
} from "@/lib/order-data";

// Prevent Vercel from caching or statically rendering this route
export const dynamic = "force-dynamic";

// ---------- Shared tool definitions ----------

const toolParams = {
  search_products: {
    description:
      "Search the product catalog. Returns up to 8 products with FULL details (id, name, brand, price, specs, highlights, priceHistory, image). You do NOT need to call get_product after this — search results already contain everything.",
    properties: {
      query: { type: "string" as const, description: "Search keywords" },
      category: { type: "string" as const, description: "Filter by category" },
      max_price: { type: "number" as const, description: "Maximum price" },
      min_rating: {
        type: "number" as const,
        description: "Minimum rating (1-5)",
      },
    },
    required: ["query"],
  },
  get_product: {
    description:
      "Get a single product by ID. Only use this if you already know the exact product ID and did NOT get it from search_products (which already returns full details).",
    properties: {
      id: {
        type: "string" as const,
        description: "The product ID (e.g. 'laptop-001')",
      },
    },
    required: ["id"],
  },
  list_category: {
    description:
      "List ALL products in a category. Returns full details for every product. Use for broad browsing ('show me all TVs'). For targeted searches, prefer search_products.",
    properties: {
      category: {
        type: "string" as const,
        description: "Category name (e.g. 'Laptops')",
      },
    },
    required: ["category"],
  },
  lookup_order: {
    description:
      "Look up an order by its ID to get full tracking details. Use when customer asks about an order, delivery, or tracking. Returns items, status timeline, tracking number, and estimated delivery.",
    properties: {
      order_id: {
        type: "string" as const,
        description: "The order ID (e.g. 'KOG-20260328-001')",
      },
    },
    required: ["order_id"],
  },
  list_orders: {
    description:
      "List all orders. Use when the customer asks to see their orders or check on recent purchases. Returns a summary of each order with current status.",
    properties: {},
    required: [],
  },
};

function executeToolCall(name: string, args: Record<string, unknown>): string {
  switch (name) {
    case "search_products":
      return JSON.stringify(
        searchProducts(
          (args.query as string) ?? "",
          args.category as string | undefined,
          args.max_price as number | undefined,
          args.min_rating as number | undefined,
        ),
      );
    case "get_product": {
      const product = getProductById(args.id as string);
      return product
        ? JSON.stringify(product)
        : JSON.stringify({ error: "Product not found" });
    }
    case "list_category":
      return JSON.stringify(getProductsByCategory(args.category as string));
    case "lookup_order": {
      const order = getOrderById(args.order_id as string);
      return order
        ? JSON.stringify(order)
        : JSON.stringify({ error: "Order not found. Check the order ID and try again." });
    }
    case "list_orders":
      return JSON.stringify(
        getAllOrders().map((o) => ({
          id: o.id,
          orderDate: o.orderDate,
          total: o.total,
          currentStatus: o.currentStatus,
          itemCount: o.items.length,
          itemNames: o.items.map((i) => i.name),
          estimatedDelivery: o.estimatedDelivery,
        })),
      );
    default:
      return JSON.stringify({ error: `Unknown tool: ${name}` });
  }
}

// ---------- SSE helpers ----------

const encoder = new TextEncoder();

function sseChunk(text: string): Uint8Array {
  return encoder.encode(
    `data: ${JSON.stringify({ choices: [{ delta: { content: text }, index: 0 }] })}\n\n`,
  );
}

function sseProgress(message: string): Uint8Array {
  return encoder.encode(`data: ${JSON.stringify({ __progress: message })}\n\n`);
}

function sseClearProgress(): Uint8Array {
  return encoder.encode(`data: ${JSON.stringify({ __progress: null })}\n\n`);
}

function sseError(rawError: string): Uint8Array {
  console.error("User-facing error suppressed:", rawError);
  const errorLang = `root = Root([errMsg])\nerrMsg = InsightCard("Couldn't complete your request", "Our systems are a bit busy right now. Please try again in a moment.", "warning")`;
  return encoder.encode(
    `data: ${JSON.stringify({ choices: [{ delta: { content: errorLang }, index: 0 }] })}\n\ndata: [DONE]\n\n`,
  );
}

const SSE_DONE = encoder.encode("data: [DONE]\n\n");

const TOOL_PROGRESS_MESSAGES = [
  "Searching the catalog...",
  "Analyzing products...",
  "Comparing options...",
];

// ---------- Stream helper ----------

type Writer = WritableStreamDefaultWriter<Uint8Array>;

async function runWithErrorHandling(
  writer: Writer,
  label: string,
  work: (w: Writer) => Promise<void>,
): Promise<void> {
  try {
    await work(writer);
    await writer.write(SSE_DONE);
    await writer.close();
  } catch (error) {
    console.error(`${label} error:`, error);
    const msg =
      error instanceof Error ? error.message : `${label} request failed`;
    try {
      await writer.write(sseClearProgress());
      await writer.write(sseError(msg));
      await writer.close();
    } catch {
      // Writer already closed
    }
  }
}

// ---------- Gemini ----------

const GEMINI_MODEL = "gemini-2.5-flash";

function geminiToolDeclarations(): FunctionDeclaration[] {
  const typeMap: Record<string, Type> = {
    string: Type.STRING,
    number: Type.NUMBER,
  };
  return Object.entries(toolParams).map(([name, def]) => ({
    name,
    description: def.description,
    parameters: {
      type: Type.OBJECT,
      properties: Object.fromEntries(
        Object.entries(def.properties).map(([k, v]) => [
          k,
          { type: typeMap[v.type], description: v.description },
        ]),
      ),
      required: def.required,
    },
  }));
}

function extractFunctionCalls(parts: Part[]): Part[] {
  return parts.filter((p) => p.functionCall);
}

function handleGemini(
  userMessages: { role: string; content: string }[],
  systemPrompt: string,
): ReadableStream<Uint8Array> {
  const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();

  const doWork = async () => {
    const writer = writable.getWriter();
    await runWithErrorHandling(writer, "Gemini", async (w) => {
      const genai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

      const contents: Content[] = userMessages.map((m) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.content }],
      }));

      const config = {
        systemInstruction: systemPrompt,
        tools: [{ functionDeclarations: geminiToolDeclarations() }],
      };

      for (let round = 0; round < 2; round++) {
        await w.write(
          sseProgress(TOOL_PROGRESS_MESSAGES[round] ?? "Processing..."),
        );

        const response = await genai.models.generateContent({
          model: GEMINI_MODEL,
          contents,
          config,
        });

        const responseParts = response.candidates?.[0]?.content?.parts ?? [];
        const functionCalls = extractFunctionCalls(responseParts);

        if (functionCalls.length === 0) break;

        contents.push({ role: "model", parts: responseParts });

        const resultParts: Part[] = functionCalls.map((fc) => {
          const raw = JSON.parse(
            executeToolCall(
              fc.functionCall!.name!,
              (fc.functionCall!.args as Record<string, unknown>) ?? {},
            ),
          );
          return {
            functionResponse: {
              name: fc.functionCall!.name!,
              response: Array.isArray(raw) ? { results: raw } : raw,
            },
          };
        });

        contents.push({ role: "user", parts: resultParts });
      }

      await w.write(sseProgress("Preparing your recommendations..."));

      const stream = await genai.models.generateContentStream({
        model: GEMINI_MODEL,
        contents,
        config: { systemInstruction: systemPrompt },
      });

      await w.write(sseClearProgress());

      for await (const chunk of stream) {
        const parts = chunk.candidates?.[0]?.content?.parts ?? [];
        for (const part of parts) {
          if (part.text) await w.write(sseChunk(part.text));
        }
      }
    });
  };

  doWork();

  return readable;
}

// ---------- Route handler ----------

export async function POST(req: Request) {
  const { messages } = await req.json();
  const systemPrompt = getSystemPrompt();

  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured. Set it in .env.local");
  }

  const normalizedMessages = messages.map(
    (msg: { role: string; content: string }) => ({
      role: msg.role,
      content:
        typeof msg.content === "string" ? msg.content : String(msg.content),
    }),
  );

  const sseStream = handleGemini(normalizedMessages, systemPrompt);

  return new Response(sseStream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
