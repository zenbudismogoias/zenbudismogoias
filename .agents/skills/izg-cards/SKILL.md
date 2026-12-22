---
name: izg-cards
description: Design and implement accessible, responsive reusable cards for the IZG website, shop and member portal.
---
# IZG visual components
Use src/components/ui/card.tsx with Card, CardHeader, CardTitle, CardContent and CardFooter. Prefer meaningful content hierarchy before decoration. Cards use semantic article elements and heading levels appropriate to context. Keep calls to action specific, keyboard focus visible, mobile tap targets at least 44px and honor reduced motion. Never make an entire card interactive when it includes competing controls. Product cards should use verified product photos, names, prices and availability; do not invent the catalogue. For the administrative portal, prefer a compact card/table structure. Use the design tokens in globals.css; avoid importing unrelated design systems or moving confidential data into the browser.

## Upstream reference skills
- Anthropic frontend-design: https://github.com/anthropics/skills/tree/main/skills/frontend-design
- Vercel React best practices: https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices
- Vercel Web Design Guidelines: https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines
- shadcn/ui Card: https://ui.shadcn.com/docs/components/base/card

The original local component follows the compositional approach, without a new runtime dependency.
