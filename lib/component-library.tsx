import { defineComponent, createLibrary } from "@openuidev/react-lang";
import { z } from "zod";
import { ComparisonBoard } from "@/components/generative/ComparisonBoard";
import { WhyThisPick } from "@/components/generative/WhyThisPick";
import { QuickFilters } from "@/components/generative/QuickFilters";
import { BudgetMeter } from "@/components/generative/BudgetMeter";
import { ShoppingCart } from "@/components/generative/ShoppingCart";
import { ConciergeMessage } from "@/components/generative/ConciergeMessage";
import { ClarifyingQuestion } from "@/components/generative/ClarifyingQuestion";
import { StatusIndicator } from "@/components/generative/StatusIndicator";
import { InsightCard } from "@/components/generative/InsightCard";
import { ProductGrid } from "@/components/generative/ProductGrid";
import { OrderTracker } from "@/components/generative/OrderTracker";
import { GrievanceForm } from "@/components/generative/GrievanceForm";

const RootComponent = defineComponent({
  name: "Root",
  description: "Root container that renders all child components in sequence.",
  props: z.object({
    children: z.array(z.unknown()),
  }),
  component: ({ props, renderNode }) => (
    <div className="space-y-4">
      {Array.isArray(props.children) &&
        props.children.map((child, i) => (
          <div key={i}>{renderNode(child)}</div>
        ))}
    </div>
  ),
});

const ConciergeMessageComponent = defineComponent({
  name: "ConciergeMessage",
  description: `ALL text communication MUST use this component. Never output plain text.
  Tones: "greeting" for hellos/openers, "recommendation" when giving advice or explaining
  a product choice, "clarification" when asking the user something, "insight" for useful
  context or tips, "followup" for continuing after user responds. Use 'emphasis' to
  highlight a key phrase (e.g. the product name or the price difference).`,
  props: z.object({
    text: z.string(),
    tone: z.enum(["greeting", "recommendation", "clarification", "insight", "followup"]),
    emphasis: z.string().optional(),
  }),
  component: ({ props }) => <ConciergeMessage {...props} />,
});

const ClarifyingQuestionComponent = defineComponent({
  name: "ClarifyingQuestion",
  description: `Use when you need more information from the user. Renders the question as a
  card with tappable option buttons. Always provide 2-4 options that cover the most likely
  answers. Set allowCustom=true if the user might want to type something not in the options.
  The 'value' field of each option is the message sent when the user taps it — write it as
  a natural sentence the user would say, e.g. "My budget is around $500".`,
  props: z.object({
    question: z.string(),
    options: z.array(z.object({
      label: z.string(),
      description: z.string().optional(),
      value: z.string(),
    })).min(2).max(4),
    allowCustom: z.boolean(),
  }),
  component: ({ props }) => <ClarifyingQuestion {...props} />,
});

const StatusIndicatorComponent = defineComponent({
  name: "StatusIndicator",
  description: `Show this BEFORE rendering product results to indicate what you're doing.
  Creates a brief moment of anticipation. Use "searching" when looking for products,
  "comparing" when evaluating options, "analyzing" when processing requirements,
  "personalizing" when tailoring results to the user's needs.`,
  props: z.object({
    status: z.enum(["searching", "comparing", "analyzing", "personalizing"]),
    detail: z.string().optional(),
  }),
  component: ({ props }) => <StatusIndicator {...props} />,
});

const InsightCardComponent = defineComponent({
  name: "InsightCard",
  description: `Use for helpful context, tips, or warnings that aren't product recommendations.
  Types: "tip" for shopping advice, "context" for market/brand context, "warning" for things
  to watch out for, "savings" for money-saving opportunities or price drop alerts.`,
  props: z.object({
    title: z.string(),
    body: z.string(),
    type: z.enum(["tip", "context", "warning", "savings"]),
  }),
  component: ({ props }) => <InsightCard {...props} />,
});

const ComparisonBoardComponent = defineComponent({
  name: "ComparisonBoard",
  description: `Displays 2-4 products as an interactive comparison board. Use whenever you
  have enough info to recommend products. Always search the catalog first. The 'requirements'
  array should contain the customer's specific needs. Set 'topPickId' to your strongest rec.
  Highlight specs relevant to THIS customer — not generic specs.`,
  props: z.object({
    products: z.array(z.object({
      id: z.string(),
      name: z.string(),
      brand: z.string(),
      price: z.number(),
      originalPrice: z.number().optional(),
      rating: z.number().min(1).max(5),
      reviewCount: z.number(),
      image: z.string(),
      specs: z.record(z.string(), z.string()),
      highlights: z.array(z.string()),
      priceHistory: z.array(z.number()),
    })).min(2).max(4),
    requirements: z.array(z.string()),
    budget: z.number().optional(),
    topPickId: z.string(),
  }),
  component: ({ props }) => <ComparisonBoard {...props} />,
});

const WhyThisPickComponent = defineComponent({
  name: "WhyThisPick",
  description: `Personalized explanation for why a product is the top recommendation.
  Render AFTER ComparisonBoard. Map customer needs to product features. Be opinionated
  and honest about tradeoffs.`,
  props: z.object({
    productName: z.string(),
    productImage: z.string(),
    standoutReason: z.string(),
    needsMatch: z.array(z.object({
      need: z.string(),
      feature: z.string(),
      strength: z.enum(["strong", "moderate", "weak"]),
    })),
    tradeoffs: z.array(z.string()),
  }),
  component: ({ props }) => <WhyThisPick {...props} />,
});

const QuickFiltersComponent = defineComponent({
  name: "QuickFilters",
  description: `Contextual filter chips the customer can click to refine search.
  Use when results could be narrowed. Each filter has a label and a query string
  that gets sent as a follow-up message.`,
  props: z.object({
    filters: z.array(z.object({
      label: z.string(),
      query: z.string(),
    })).min(3).max(6),
  }),
  component: ({ props }) => <QuickFilters {...props} />,
});

const BudgetMeterComponent = defineComponent({
  name: "BudgetMeter",
  description: `Visual budget indicator. Use whenever the customer mentions a budget or price range.`,
  props: z.object({
    budget: z.number(),
    products: z.array(z.object({
      name: z.string(),
      price: z.number(),
    })),
  }),
  component: ({ props }) => <BudgetMeter {...props} />,
});

const ShoppingCartComponent = defineComponent({
  name: "ShoppingCart",
  description: `Persistent shopping cart. Add items when the customer says "add that one",
  "I'll take it", or similar. Always update the total when adding items.`,
  props: z.object({
    items: z.array(z.object({
      id: z.string(),
      name: z.string(),
      price: z.number(),
    })),
    total: z.number(),
  }),
  component: ({ props }) => <ShoppingCart {...props} />,
});

const ProductGridComponent = defineComponent({
  name: "ProductGrid",
  description: `Grid layout for browsing larger sets of products (5+). Use instead of
  ComparisonBoard when showing more than 4 products — e.g. when browsing a category or
  showing search results. Collapses after initialVisible items with a "Show more" button.
  ComparisonBoard is for curated 2-4 product comparisons; ProductGrid is for broader browsing.`,
  props: z.object({
    products: z.array(z.object({
      id: z.string(),
      name: z.string(),
      brand: z.string(),
      price: z.number(),
      originalPrice: z.number().optional(),
      rating: z.number(),
      reviewCount: z.number(),
      image: z.string(),
      specs: z.record(z.string(), z.string()),
      highlights: z.array(z.string()),
      priceHistory: z.array(z.number()),
    })),
    title: z.string(),
    initialVisible: z.number().optional(),
    topPickId: z.string().optional(),
  }),
  component: ({ props }) => <ProductGrid {...props} />,
});

const OrderTrackerComponent = defineComponent({
  name: "OrderTracker",
  description: `Displays order tracking with a visual timeline of status progression.
  Use when the customer asks about an order status, tracking, or delivery. Shows order items,
  current status badge, step-by-step timeline with timestamps, tracking number, and estimated
  delivery date. Always look up the order first with the lookup_order tool before rendering.`,
  props: z.object({
    orderId: z.string(),
    items: z.array(z.object({
      name: z.string(),
      quantity: z.number(),
      price: z.number(),
      image: z.string(),
    })),
    total: z.number(),
    currentStatus: z.enum(["placed", "confirmed", "processing", "shipped", "out_for_delivery", "delivered"]),
    statusHistory: z.array(z.object({
      status: z.enum(["placed", "confirmed", "processing", "shipped", "out_for_delivery", "delivered"]),
      timestamp: z.string(),
      description: z.string(),
    })),
    estimatedDelivery: z.string(),
    trackingNumber: z.string().optional(),
  }),
  component: ({ props }) => <OrderTracker {...props} />,
});

const GrievanceFormComponent = defineComponent({
  name: "GrievanceForm",
  description: `Issue / complaint submission form. Use when the customer wants to raise an issue,
  file a complaint, report a problem with an order, or request a refund. Pre-fill fields with
  context from the conversation — orderId if they mentioned one, issueType based on their complaint,
  subject as a brief summary, and description with details they've shared. All fields are editable.
  The submit button is functional and shows a confirmation toast.`,
  props: z.object({
    orderId: z.string().optional(),
    issueType: z.string().optional(),
    subject: z.string().optional(),
    description: z.string().optional(),
    customerName: z.string().optional(),
    customerEmail: z.string().optional(),
  }),
  component: ({ props }) => <GrievanceForm {...props} />,
});

export const koganLibrary = createLibrary({
  components: [
    RootComponent,
    ConciergeMessageComponent,
    ClarifyingQuestionComponent,
    StatusIndicatorComponent,
    InsightCardComponent,
    ComparisonBoardComponent,
    ProductGridComponent,
    WhyThisPickComponent,
    QuickFiltersComponent,
    BudgetMeterComponent,
    ShoppingCartComponent,
    OrderTrackerComponent,
    GrievanceFormComponent,
  ],
});
