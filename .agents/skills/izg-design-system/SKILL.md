---
name: izg-design-system
description: Design and review the Yūkō-Ji institutional website, shop and members/admin interfaces using consistent visual tokens, accessibility, mobile layouts, CMS-owned content and genuine Sangha photos.
---

# Yūkō-Ji design system

- Ink #181818, paper #f8f7f4, soft neutral #ece9e3, primary text #242424, accent #ad2029. Reserve red for official seal and important actions or emphasis.
- Cormorant Garamond for spacious editorial headings, DM Sans for content and controls. Self-host freely licensed fonts with license notices; provide system and CJK fallbacks. Readable body text, minimum 1.6 line height for prose, history paragraphs 65–75 characters wide.
- Let the actual temple symbol, real photographs, confirmed historical content and practice schedule carry the visual identity. No imitation temple imagery, gratuitous decoration, giant gradients, uniform card grids for every section, or numbers without meaning.
- Strong composition: dark institutional opening and paper symbol field; alternating text and visual rhythm; date as an editorial milestone; practical agenda in simple data-led cards. Keep store and Dāna easy to reach.
- Keep text/media and schedule sourced from the CMS and preserve admin authorization, data validation, and payment-disabled safeguards. Never hardcode edits into presentation if already managed in the CMS.
- Use server components by default. Keep reusable components small with explicit variants; interactive elements need real actions, semantic headings and landmarks, accessible names, keyboard focus, sufficient contrast, reduced-motion support and responsive layout.
- Verify at narrow mobile, tablet, and desktop widths, including very long CMS strings, empty gallery/catalog, and keyboard navigation. Run lint, typecheck and production build; inspect actual pages and measure performance with Lighthouse/Core Web Vitals before public launch. Do not claim WCAG compliance or performance scores without tests.
