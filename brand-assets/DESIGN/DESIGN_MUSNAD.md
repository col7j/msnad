# Musnad — Design System & Visual Direction

> **Brand direction:** Calm, premium, modern, operational, trustworthy.
>
> **Core principle:** Musnad uses its full approved brand palette confidently, but controls visual intensity through proportion, tint, tone, contrast, and context. Strong colors attract attention; soft tints create comfort and continuity.

---

## 1. Purpose

This document is the single visual source of truth for **Musnad | مُسند**.

It defines how the Musnad brand should appear across:

- Public marketing website
- Authentication
- Organization onboarding
- Customer workspace
- Musnad internal Platform Console
- Procurement application
- Dashboards
- Forms
- Tables
- Timelines
- Notifications
- Calendars
- PDFs and generated business documents
- Future Musnad applications

This file is intended to be consumed by developers, designers, and coding agents such as Antigravity.

### Priority order

1. Official Musnad brand assets and supplied brand palette
2. This design system
3. Product-specific UX requirements
4. Technical framework defaults

If a framework, component library, or generated design conflicts with this document, **Musnad wins**.

---

# 2. Brand Personality

Musnad should feel:

- Calm
- Premium
- Modern
- Clear
- Structured
- Human
- Reliable
- Operational
- Confident

Musnad should NOT feel:

- Like a legacy ERP
- Like a generic admin template
- Like an AI-generated SaaS dashboard
- Like a finance-only product
- Overly colorful
- Visually noisy
- Filled with decorative UI that has no functional purpose

The intended emotional response is:

> **"Everything is clear. Everything has a place. I know what is happening, and I know what I need to do."**

---

# 3. Visual References

The supplied design references establish the desired level of polish and restraint.

The references are inspiration for:

- Soft surfaces
- Controlled color usage
- Rounded UI
- Strong visual hierarchy
- Comfortable density
- Product-led visual storytelling
- Calm interaction feedback
- Clean dashboards
- Useful cards
- Clear statuses
- Purposeful motion

The reference materials must **never** be copied literally.

Do not copy another brand's:

- Logo
- Typography
- Exact color values
- Layouts
- Illustrations
- Components
- Copywriting
- Signature visual patterns

Musnad must remain visually distinct and use its own supplied assets.

---

# 4. Brand Assets

Use the supplied assets exactly as provided.

Expected asset structure:

```text
brand-assets/
│
├── logo/
│   ├── musnad-logo-primary.svg
│   ├── musnad-logo-primary.png
│   ├── musnad-logo-horizontal.svg
│   ├── musnad-logo-horizontal.png
│   ├── musnad-logo-vertical.svg
│   ├── musnad-logo-vertical.png
│   ├── musnad-wordmark.svg
│   ├── musnad-wordmark.png
│   ├── musnad-symbol.svg
│   ├── musnad-symbol.png
│   └── musnad-favicon.svg
│
├── fonts/
│   └── official Musnad font files
│
└── brand-guidelines/
    └── musnad-brand-guide.pdf
```

### Logo immutability

The logo is final artwork.

Never:

- Recreate it using text
- Recreate it using CSS shapes
- Re-type the Arabic wordmark
- Re-type the English wordmark
- Substitute another font for the logo
- Redraw it
- Approximate it
- Distort it
- Rotate it
- Add shadows
- Add gradients
- Add decorative shapes
- Add borders around the logo unless an official asset explicitly contains one
- Invent a new logo treatment
- Combine the symbol with typed text unless the exact official combined asset is unavailable and an explicit design decision authorizes it

Use the supplied SVG logo assets directly whenever possible.

The font files are for **interface typography**, not for reconstructing the logo.

---

# 5. Color System

The supplied Musnad palette is authoritative.

The palette contains:

- Two primary/core brand colors
- Multiple supporting color families
- Multiple shade/tint levels within each family
- A dedicated grayscale range

The values below are digitized from the supplied flat palette artwork and should be treated as the current visual token source. If an official machine-readable brand guide provides different canonical values, that source takes precedence.

## 5.1 Core Brand Colors

### Musnad Blue

```text
#6984ED
```

This is a core brand color.

### Musnad Midnight

```text
#1D1D39
```

This is the core dark brand color.

---

## 5.2 Blue Family

```text
Blue-100: #C3CFF9
Blue-300: #879DF2
Blue-500: #6984ED
Blue-700: #4461D7
Blue-900: #313E9C
```

Use the lighter shades for:

- backgrounds
- selected states
- soft panels
- feature sections
- subtle emphasis

Use the stronger shades for:

- primary actions
- active navigation
- high-priority interaction
- strong emphasis

---

## 5.3 Midnight / Navy Family

```text
Midnight-200: #737492
Midnight-500: #494E6B
Midnight-700: #373753
Midnight-900: #1D1D39
Midnight-950: #0B0E1F
```

Use the dark family for:

- headings
- navigation text
- high-contrast surfaces
- footer sections
- Platform Console emphasis
- important document text

Never default to pure `#000000` when a Musnad dark token is appropriate.

---

## 5.4 Violet Family

```text
Violet-100: #D5C9FB
Violet-300: #A98DFE
Violet-500: #895EF6
Violet-700: #6338E0
Violet-900: #433278
```

---

## 5.5 Magenta Family

```text
Magenta-100: #F6CBE7
Magenta-300: #FF97DA
Magenta-500: #FD22B0
Magenta-700: #FF60C7
Magenta-900: #88145F
```

Use sparingly. Strong magenta should be an intentional accent, not a default surface color.

---

## 5.6 Sky / Azure Family

```text
Azure-100: #A4E0FC
Azure-300: #63C0F9
Azure-500: #4DA1F7
Azure-700: #3C8AEC
Azure-900: #2B5AAC
```

---

## 5.7 Cyan Family

```text
Cyan-100: #B9F4F2
Cyan-300: #80EBF1
Cyan-500: #20CBDD
Cyan-700: #0292A7
Cyan-900: #025C6E
```

---

## 5.8 Green Family

```text
Green-100: #B9F8DD
Green-300: #85F0B8
Green-500: #7AE3AA
Green-700: #59C895
Green-900: #508D7B
```

Green is the preferred semantic color for successful/completed outcomes where appropriate.

Do not make every success component bright green. Prefer light green surfaces with stronger green reserved for labels, icons, and high-signal actions.

---

## 5.9 Yellow Family

```text
Yellow-100: #FFEAB5
Yellow-300: #FFD569
Yellow-500: #FFC63B
Yellow-700: #FFB520
Yellow-900: #CE8C4F
```

Use for:

- warnings
- pending states
- attention cues
- non-critical exceptions

Do not use yellow as ordinary page decoration.

---

## 5.10 Orange Family

```text
Orange-100: #FFCFB8
Orange-300: #FD9D73
Orange-500: #FF7640
Orange-700: #F45722
Orange-900: #AA251C
```

Use for urgency or attention where semantically appropriate.

---

## 5.11 Rose / Red Family

```text
Red-100: #FBA7BF
Red-300: #FF7F98
Red-500: #F03063
Red-700: #C00839
Red-900: #8D0217
```

Use for destructive actions, rejection, failure, and critical exceptions.

---

## 5.12 Warm Brown / Orange Family

```text
BrownOrange-100: #E8B78C
BrownOrange-300: #D47A3C
BrownOrange-500: #CA6419
BrownOrange-700: #B74D02
BrownOrange-900: #6F3712
```

Use as a supporting accent only where semantically appropriate.

---

# 6. Grayscale System

The grayscale palette is a first-class part of the Musnad identity.

Use the supplied grayscale values rather than inventing neutral grays.

```text
Neutral-50:  #F9FAFC
Neutral-100: #F6F7FB
Neutral-200: #E7EAF1
Neutral-300: #D6DFE8
Neutral-400: #C4CAD8
Neutral-500: #A6ACC4
```

Additional grayscale shades may be formalized from the supplied brand asset when the canonical token set is established.

### Usage

Grayscale should carry most of the interface:

- page background
- text
- borders
- dividers
- table structure
- disabled states
- neutral cards
- metadata
- secondary UI

The system should feel calm even when every brand color is available.

---

# 7. Color Intensity Philosophy

Musnad is **not** a white-only interface.

Musnad is also **not** a bright colorful interface.

The intended approach is:

> **Use the brand palette as an environment, not just as decoration.**

A strong color can be turned into a very light tint for:

- page sections
- feature blocks
- cards
- input backgrounds
- selected rows
- notification backgrounds
- subtle highlight areas

The stronger the color, the smaller its visual footprint should generally be.

A strong saturated color may occupy roughly **10–15% of a surface or visual composition where appropriate**, but this is a design guideline rather than a rigid mathematical rule.

The goal is:

> **Colorful, calm, and intentional.**

Not:

> Bright, noisy, and decorative.

### Example

Instead of:

```text
Full bright green background
+ many strong colored buttons
+ many colored cards
```

Prefer:

```text
Very light green-tinted surface
+ white/neutral card
+ soft green badge
+ strong green only for the important action/state
```

---

# 8. Surfaces

Musnad surfaces should be layered subtly.

Recommended hierarchy:

```text
Level 0 — Brand-tinted page canvas
Level 1 — Soft section wash
Level 2 — Primary card surface
Level 3 — Elevated/active surface
Level 4 — Modal / dialog surface
```

Pure white may be used, but it should not be the only available background treatment.

A very light approved brand tint may be used to create depth.

Never invent a new background hue outside the approved palette.

---

# 9. Gradients

Gradients are allowed, but should remain soft and purposeful.

Use gradients primarily to create:

- atmospheric background washes
- hero depth
- section transitions
- subtle emphasis
- brand moments

Avoid gradients inside ordinary business controls unless there is a clear reason.

### Gradient rules

- Prefer 2 color stops
- Use very light tints for large surfaces
- Avoid saturated gradients across large areas
- Avoid rainbow gradients
- Avoid neon effects
- Never introduce an unapproved color

---

# 10. Typography

Use the official supplied Musnad typeface files for the interface.

The exact family name should be read from the supplied font metadata rather than manually guessed.

### Typeface usage

Use the same official family consistently across:

- Marketing
- Customer workspace
- Platform Console
- Forms
- Tables
- Buttons
- Notifications
- PDFs

Support:

- Arabic
- English
- Mixed Arabic/English content
- Numeric values

### Typography character

Typography should feel:

- confident
- clean
- contemporary
- readable
- slightly compact
- premium

### Weight guidance

Prefer a restrained hierarchy such as:

```text
Regular   — 400
Medium    — 500
Semibold  — 600
Bold      — 700 only where necessary
```

Do not use extreme font weights just for visual effect.

### Display text

Marketing headings may be large and expressive.

Application UI headings should be more restrained and functional.

Do not copy the exact display scale of another brand. Adapt it to the official Musnad typeface and Arabic readability.

### Numbers

Numbers should have strong visual clarity in:

- KPIs
- totals
- quantities
- monetary values
- dates
- request numbers

Never sacrifice readability for decorative typography.

---

# 11. Arabic / RTL

Arabic is a first-class interface language.

The design must support true RTL.

Do not simply flip the page visually.

Validate:

- navigation
- tables
- forms
- icons
- dates
- timelines
- badges
- breadcrumbs
- drawers
- modals
- pagination
- filters
- calendars

English must also remain fully supported through LTR layouts.

Mixed-language interfaces should remain readable and predictable.

---

# 12. Type Scale

Use a controlled responsive type scale.

Suggested starting structure:

```text
Display      64–80px
Heading XL   48–56px
Heading LG   36–40px
Heading MD   28–32px
Heading SM   22–24px
Body LG      18px
Body         16px
Body SM      14px
Caption      12px
```

These are starting ranges, not absolute values.

Marketing pages may use the upper end.

Business application UI should use the lower end for density and readability.

Avoid text smaller than 12px for meaningful interface content.

---

# 13. Spacing

Use a consistent spacing system.

Preferred base scale:

```text
4
8
12
16
20
24
32
40
48
64
80
96
120
```

Use tighter spacing inside operational components and more generous spacing between major marketing sections.

The interface should feel structured rather than extremely sparse.

---

# 14. Density

Musnad has two density modes by context.

### Marketing

Comfortable / spacious.

### Application

Comfortable but operationally efficient.

Do not make dashboards excessively airy if that forces users to scroll unnecessarily.

Do not make tables so dense that information becomes difficult to scan.

---

# 15. Border Radius

Use a soft, consistent radius family.

Suggested system:

```text
sm   8px
md   12px
lg   16px
xl   20px
2xl  24px
3xl  32px
4xl  40px
full 9999px
```

Recommended usage:

```text
Inputs        12px
Cards         16–20px
Large cards   24–32px
Hero panels   32–40px
Pills         9999px
Buttons       9999px or approved button radius
Badges        9999px
```

Do not randomly mix radii.

---

# 16. Borders

Borders should provide structure without becoming visually loud.

Preferred behavior:

- thin
- low contrast
- consistent
- usually grayscale

Use brand color borders only when the element is actively selected, focused, or requires emphasis.

---

# 17. Shadows

Use elevation sparingly.

Preferred order:

1. Flat surface + border
2. Very subtle shadow
3. Stronger shadow only for floating/elevated elements

Do not make every card float.

Do not use heavy generic dashboard shadows.

The intended depth is subtle and controlled.

---

# 18. Icons

Use one consistent icon family throughout the product.

Do not mix multiple icon libraries visually.

Icons should:

- communicate an action or state
- match the stroke/fill style of the system
- have consistent visual weight
- remain secondary to labels

Do not use icons merely to decorate empty space.

The Musnad logo symbol is NOT a generic UI icon and must only be used as the brand mark.

---

# 19. Buttons

Buttons should be calm and confident.

### Primary button

Used for:

- Create Request
- Approve
- Send Purchase Order
- Save
- Close Request
- Start Setup

Use the Musnad primary brand color or an appropriate strong brand token.

### Secondary button

Used for secondary flows.

Prefer neutral or outlined treatment.

### Tertiary / Ghost

Used for low-emphasis actions.

### Destructive

Use the approved red family.

### Button rules

- Consistent height
- Clear text
- Strong focus state
- No unnecessary gradients
- No random colors
- No excessive shadows
- Avoid enormous buttons in application UI

---

# 20. Inputs and Forms

Inputs should feel light, structured, and easy to scan.

Use:

- visible labels
- helpful supporting text
- meaningful placeholders
- clear validation
- strong but restrained focus state

Avoid:

- placeholder-only labeling
- excessive inner decoration
- huge fields
- inconsistent heights

Forms for business workflows should group information logically.

Example Purchase Request grouping:

```text
Request information
Requester / branch / department

Need
Required date / priority / type

Items
Catalog selection / quantity / unit

Supporting information
Notes / justification / attachments
```

---

# 21. Tables

Tables are important in Musnad because procurement is data-heavy.

Tables should prioritize:

- readability
- scanability
- sorting
- filtering
- status visibility
- compact actions

Avoid overly decorative tables.

Use:

- clean column alignment
- consistent row height
- subtle dividers
- strong primary value
- muted metadata

Monetary and quantity fields should align consistently.

---

# 22. Status System

Statuses are a major part of the Musnad experience.

Use semantic tokens.

### Neutral

Draft / not started / informational.

### Primary

Active / in progress / awaiting an operational step.

### Success

Approved / completed / received / paid.

### Warning

Pending / approaching deadline / variance / needs attention.

### Danger

Rejected / failed / cancelled / critical issue.

Prefer soft tinted status pills with stronger text/icon colors.

Do not fill large surfaces with strong status colors.

---

# 23. Timeline

The request timeline is a signature Musnad component.

It must clearly answer:

1. What happened?
2. When did it happen?
3. What is happening now?
4. Who needs to act?

Example:

```text
✓ Request created

✓ Department approved

✓ Approver approved

● Waiting for Procurement Manager

○ Supplier selection
○ Purchase Order
○ Receiving
○ Invoice / payment
```

The timeline must support permission-aware visibility.

Requesters can see operational milestones without seeing hidden supplier or financial details.

Authorized procurement/administrative users can see richer detail.

---

# 24. Action Surface

The primary dashboard pattern is:

> **What needs my attention?**

Every role should receive a focused action surface.

Requester:

- requests needing information
- status updates
- relevant upcoming receiving

Department Manager:

- requests awaiting approval

المعمد:

- approvals
- exceptions
- organizational overview

Procurement Manager:

- requests needing procurement action
- quotation activity
- supplier selection
- purchase orders
- delivery schedule
- receiving variance
- invoice/payment action
- custody

Finance:

- invoices
- payments
- custody settlement

---

# 25. Cards

Cards are allowed and encouraged when they help organize information.

Every card must have a purpose.

Good:

- Pending Approvals
- Today's Deliveries
- Custody Balance
- Procurement Activity
- Request Summary

Bad:

- Card inside card inside card merely for visual decoration
- Ten KPI cards that duplicate each other
- Cards that only contain one sentence with excessive padding

---

# 26. Dashboard Pattern

Dashboards should combine:

```text
1. Greeting / context
2. Action surface
3. Key metrics
4. Operational overview
5. Calendar / upcoming events
6. Recent activity
7. Deeper reports when relevant
```

Do not optimize dashboards for visual spectacle.

Optimize them for decision-making.

---

# 27. Marketing Website

The public website should feel like the same brand as the product.

### Visual approach

- large but controlled typography
- soft brand-tinted backgrounds
- strong product UI previews
- subtle rounded surfaces
- premium spacing
- simple navigation
- clear CTA hierarchy
- restrained motion

### Product-led storytelling

Prefer actual Musnad product screens as visual evidence.

For example:

```text
Create Request
→ Approval
→ Procurement
→ Supplier
→ Purchase Order
→ Receiving
→ Payment
```

The product interface itself should help explain the product.

Avoid generic office stock photography whenever a real product UI demonstration communicates the value better.

---

# 28. Marketing Hero

Hero should communicate three things immediately:

1. What Musnad is
2. Who it is for
3. Why it matters

Recommended structure:

```text
Small brand/value cue

Large headline

Supporting statement

Primary CTA + secondary CTA

Product UI preview
```

Do not overload the hero with many floating UI objects.

One strong composition is preferable to many disconnected decorations.

---

# 29. Platform Console

The internal Musnad console is an operational product, not a marketing dashboard.

It should use the same visual system but may be denser.

Recommended navigation:

```text
Overview
Organizations
Applications
Plans
Subscriptions
Platform Users
Features
Support
Analytics
Security / Audit
Settings
```

The console should prioritize:

- organization health
- tasks requiring action
- system visibility
- subscriptions
- customer support
- platform usage
- security

It should not expose procurement functionality unless a platform user explicitly enters an authorized customer support context.

---

# 30. Customer Workspace

The customer workspace is the operational heart of Musnad.

Navigation should change based on role.

Possible sections:

```text
Dashboard

Procurement
  Requests
  Approvals
  Procurement
  Quotations
  Purchase Orders

Receiving
  Receiving
  Transfers
  Calendar

Financial
  Invoices
  Payments
  Custody

Catalog
  Items
  Suppliers

Reports

Settings
```

Users should not see irrelevant navigation areas.

---

# 31. Request Details Page

The request details view is a signature page.

Recommended structure:

```text
Request header
  Request number
  Status
  Current action
  Requester
  Branch
  Department
  Dates

Items

Operational timeline

Documents

Activity

Financial section — authorized roles only

Supplier/quotation section — authorized roles only
```

The user should understand the complete current state without opening multiple unrelated pages.

---

# 32. Notifications

Notifications should be concise and action-oriented.

Examples:

```text
تم اعتماد طلب الشراء PR-2026-000123.

لديك طلب يحتاج اعتمادك.

موعد الاستلام غدًا الساعة 10:00.

تم تسجيل نقص في الكمية ويحتاج إلى مراجعة مدير المشتريات.

تم تسجيل الدفع بنجاح.
```

Notifications should visually distinguish:

- success
- attention
- warning
- error
- information

Do not spam users with every internal activity.

---

# 33. Toasts / Feedback

Use compact feedback for immediate confirmation.

Examples:

- Request submitted
- Request approved
- Purchase Order sent
- Receiving saved
- Invoice uploaded
- Payment recorded
- Custody settlement created

Feedback should be short, readable, and dismissible where appropriate.

---

# 34. File Uploads

File upload components should be visually calm and informative.

Show:

- file name
- upload progress
- success state
- failure state
- retry/cancel where appropriate
- file type / size when useful

Do not overwhelm the user with technical upload metadata.

Business documents should feel like part of the workflow, not an external utility.

---

# 35. Calendar

Calendar should remain visually calm.

Use brand colors to distinguish categories, but prefer light tints with stronger dots/labels.

Examples:

- delivery
- receiving
- transfer
- important due date

Avoid highly saturated blocks covering the entire calendar.

---

# 36. Documents and PDFs

Generated customer-facing business documents should use the organization's branding where appropriate.

For customer documents:

- Customer logo
- Customer organization name
- Customer-approved colors where relevant
- Clear document title
- Document number
- Date
- Related entity references

Musnad remains the platform brand inside the application, while generated business documents can use customer branding.

---

# 37. Customer Branding

Customer branding must be isolated from Musnad branding.

Customer configuration may include:

- organization name
- logo
- brand colors
- document identity

Use customer branding in:

- Purchase Orders
- Settlement PDFs
- Reports
- Exported documents

Do not allow customer settings to accidentally overwrite the global Musnad design system.

---

# 38. Motion

Motion should be restrained and functional.

Use motion for:

- opening/closing
- navigation
- state transitions
- progress
- success confirmation
- hover/focus

Avoid:

- constant animated dashboards
- excessive bouncing
- exaggerated spring effects
- parallax everywhere
- scroll choreography that slows users down

The product should communicate confidence through stillness.

---

# 39. Accessibility

Accessibility is part of the visual system.

Prioritize:

- readable contrast
- visible focus states
- sufficient touch targets
- keyboard support
- clear labels
- meaningful error states
- non-color-only status communication
- RTL/LTR correctness

Never rely on color alone to communicate success, error, warning, or selection.

---

# 40. Responsive Design

The product must behave intentionally at different sizes.

### Desktop

Primary application experience.

### Tablet

Reduce columns, simplify sidebars, adapt forms.

### Mobile

Prioritize actions, stack content, simplify tables, convert dense data to cards/details where necessary.

Do not simply shrink desktop layouts.

---

# 41. Component Governance

Before creating a new component:

1. Check whether an existing Musnad component can be reused.
2. Check whether the new need is a variant of an existing component.
3. Prefer a controlled variant over a brand-new visual pattern.
4. Add new components only when the interaction genuinely requires one.

A component should have:

- consistent spacing
- consistent typography
- defined states
- defined variants
- RTL behavior
- responsive behavior
- accessibility behavior

---

# 42. Do Not Use Generic AI UI Patterns

Never output:

- generic purple SaaS dashboards
- random gradients
- random glassmorphism
- random floating cards
- random neon highlights
- arbitrary color combinations
- inconsistent rounded corners
- mixed icon libraries
- decorative blobs everywhere
- meaningless charts
- excessive KPI cards
- generic template layouts

The design should look intentionally designed for Musnad.

---

# 43. Do / Don't

## Do

- Use Musnad's actual colors.
- Use lighter approved tints for comfortable large surfaces.
- Reserve strong saturated colors for emphasis.
- Use the supplied logo files directly.
- Use the official supplied font.
- Keep surfaces soft and organized.
- Use semantic status colors.
- Keep components consistent.
- Let the product UI explain the product.
- Prioritize actionable information.
- Design Arabic and English together.

## Don't

- Invent random colors.
- Default to purple because it is common in SaaS products.
- Recreate the logo with text.
- Mix arbitrary UI libraries visually.
- Add colors not present in the approved palette.
- Use strong brand colors across whole screens without a reason.
- Turn every piece of data into a card.
- Make every component heavily shadowed.
- Use decoration that competes with the task.
- Copy another product's visual identity.

---

# 44. Design Token Philosophy

All values should be centralized.

Use tokens such as:

```text
color.brand.blue.500
color.brand.midnight.900
color.brand.green.500
color.surface.canvas
color.surface.soft
color.text.primary
color.text.secondary
color.border.default
color.status.success
color.status.warning
color.status.error
radius.card
radius.input
radius.button
space.1
space.2
...
```

Never hardcode random visual values throughout the application.

---

# 45. Suggested CSS Token Foundation

```css
:root {
  /* Core Brand */
  --musnad-blue-500: #6984ED;
  --musnad-midnight-900: #1D1D39;
  --musnad-midnight-950: #0B0E1F;

  /* Blue */
  --musnad-blue-100: #C3CFF9;
  --musnad-blue-300: #879DF2;
  --musnad-blue-700: #4461D7;
  --musnad-blue-900: #313E9C;

  /* Violet */
  --musnad-violet-100: #D5C9FB;
  --musnad-violet-300: #A98DFE;
  --musnad-violet-500: #895EF6;
  --musnad-violet-700: #6338E0;
  --musnad-violet-900: #433278;

  /* Magenta */
  --musnad-magenta-100: #F6CBE7;
  --musnad-magenta-300: #FF97DA;
  --musnad-magenta-500: #FD22B0;
  --musnad-magenta-700: #FF60C7;
  --musnad-magenta-900: #88145F;

  /* Azure */
  --musnad-azure-100: #A4E0FC;
  --musnad-azure-300: #63C0F9;
  --musnad-azure-500: #4DA1F7;
  --musnad-azure-700: #3C8AEC;
  --musnad-azure-900: #2B5AAC;

  /* Cyan */
  --musnad-cyan-100: #B9F4F2;
  --musnad-cyan-300: #80EBF1;
  --musnad-cyan-500: #20CBDD;
  --musnad-cyan-700: #0292A7;
  --musnad-cyan-900: #025C6E;

  /* Green */
  --musnad-green-100: #B9F8DD;
  --musnad-green-300: #85F0B8;
  --musnad-green-500: #7AE3AA;
  --musnad-green-700: #59C895;
  --musnad-green-900: #508D7B;

  /* Yellow */
  --musnad-yellow-100: #FFEAB5;
  --musnad-yellow-300: #FFD569;
  --musnad-yellow-500: #FFC63B;
  --musnad-yellow-700: #FFB520;
  --musnad-yellow-900: #CE8C4F;

  /* Orange */
  --musnad-orange-100: #FFCFB8;
  --musnad-orange-300: #FD9D73;
  --musnad-orange-500: #FF7640;
  --musnad-orange-700: #F45722;
  --musnad-orange-900: #AA251C;

  /* Red */
  --musnad-red-100: #FBA7BF;
  --musnad-red-300: #FF7F98;
  --musnad-red-500: #F03063;
  --musnad-red-700: #C00839;
  --musnad-red-900: #8D0217;

  /* Brown/Orange */
  --musnad-brown-orange-100: #E8B78C;
  --musnad-brown-orange-300: #D47A3C;
  --musnad-brown-orange-500: #CA6419;
  --musnad-brown-orange-700: #B74D02;
  --musnad-brown-orange-900: #6F3712;

  /* Grayscale */
  --musnad-neutral-50: #F9FAFC;
  --musnad-neutral-100: #F6F7FB;
  --musnad-neutral-200: #E7EAF1;
  --musnad-neutral-300: #D6DFE8;
  --musnad-neutral-400: #C4CAD8;
  --musnad-neutral-500: #A6ACC4;

  /* Semantic */
  --color-success: var(--musnad-green-500);
  --color-warning: var(--musnad-yellow-500);
  --color-danger: var(--musnad-red-500);
  --color-info: var(--musnad-azure-500);

  /* Surfaces */
  --surface-canvas: var(--musnad-neutral-50);
  --surface-card: #FFFFFF;
  --surface-soft-blue: var(--musnad-blue-100);
  --surface-soft-green: var(--musnad-green-100);
  --surface-soft-yellow: var(--musnad-yellow-100);

  /* Typography */
  --text-primary: var(--musnad-midnight-900);
  --text-secondary: #494E6B;
  --text-muted: #737492;

  /* Radius */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 20px;
  --radius-2xl: 24px;
  --radius-3xl: 32px;
  --radius-4xl: 40px;
  --radius-full: 9999px;

  /* Spacing */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;
  --space-20: 80px;
  --space-24: 96px;
}
```

These tokens are a foundation. The implementation should maintain one authoritative theme/token source rather than duplicating values across components.

---

# 46. Visual Hierarchy Rules

When a screen feels too busy, do not solve the problem by shrinking everything.

Instead:

1. Remove unnecessary elements.
2. Reduce color intensity.
3. Reduce visual weight of secondary elements.
4. Increase hierarchy between primary and secondary content.
5. Use soft tints instead of stronger fills.
6. Introduce more meaningful spacing only where required.

The product should become clearer, not merely smaller.

---

# 47. Data Visualization

Charts should support decisions.

Use:

- simple bars
- lines
- compact donut charts
- progress indicators
- trend indicators

Prefer the Musnad palette with restrained saturation.

Do not use a rainbow chart when 1–3 colors can communicate the information.

Do not use charts merely because an empty dashboard area exists.

---

# 48. Photography and Illustration

Photography should be secondary to the product itself.

Prefer:

- product UI
- real workflows
- clean mockups
- subtle editorial imagery where it adds real value

Avoid:

- generic corporate stock imagery
- random 3D objects
- unnecessary abstract blobs
- decorative illustrations competing with the product

---

# 49. Empty States

Empty states should be useful and reassuring.

Example:

```text
لا توجد طلبات تحتاج إلى إجراء الآن.
```

If an action is appropriate, offer it.

Do not overdecorate empty states.

---

# 50. Error States

Errors should be human and actionable.

Bad:

```text
INVALID_STATE_TRANSITION
```

Good:

```text
لا يمكن تنفيذ هذه الخطوة الآن لأن الطلب بانتظار اعتماد المعتمد.
```

Always prefer explaining:

- what happened
- why
- what the user can do next

---

# 51. Loading States

Use skeletons and progressive loading where appropriate.

Avoid displaying large blank white areas with no explanation.

Loading indicators should match Musnad visual language and use approved colors.

---

# 52. Focus and Selection

Interactive focus should be visible without being aggressive.

Use an approved brand blue/azure glow or border according to context.

Do not use browser-default purple or arbitrary blue.

Selected rows and cards should use a soft approved tint rather than a strong solid fill.

---

# 53. Search and Global Navigation

Search should feel lightweight and fast.

Where useful, support contextual/global search across:

- request numbers
- PO numbers
- invoice numbers
- item codes
- suppliers
- users
- branches
- departments

The search UI must obey permissions.

---

# 54. Product Consistency

The same action must look and behave the same everywhere.

Examples:

- Approve
- Reject
- Save
- Cancel
- Upload
- Send
- Close
- Reopen

Do not create a visually different button for the same action on another screen.

---

# 55. Musnad Design Laws

These rules are intentionally strict.

### Law 1
**No arbitrary colors.**

### Law 2
**The official Musnad logo is immutable artwork.**

### Law 3
**Do not recreate the logo using text.**

### Law 4
**Soft color surfaces are preferred over large saturated fills.**

### Law 5
**Strong color is a signal of importance.**

### Law 6
**One visual language across Marketing, Platform Console, and Customer Workspace.**

### Law 7
**Consistency beats novelty.**

### Law 8
**Every component must have a functional reason to exist.**

### Law 9
**Operational clarity beats decorative beauty.**

### Law 10
**Arabic and English are both first-class experiences.**

---

# 56. Antigravity Instructions

Antigravity must treat this file as a binding visual specification.

Before generating any UI:

1. Inspect the available Musnad assets.
2. Use the supplied logos instead of recreating them.
3. Use the official supplied fonts.
4. Build the design tokens first.
5. Use only approved Musnad colors.
6. Use soft tints for large surfaces where appropriate.
7. Use strong colors only when they communicate hierarchy or action.
8. Reuse components instead of creating visually unrelated variants.
9. Support Arabic RTL and English LTR.
10. Validate every new page against this document.

### Antigravity must NOT:

- invent a new brand color
- introduce generic SaaS purple
- redesign the logo
- type the logo as a substitute for the asset
- choose unrelated fonts
- mix random icon libraries
- use random radius values
- use heavy decorative gradients
- turn every metric into a card
- create excessive glassmorphism
- create unrelated page-specific aesthetics
- copy the supplied reference brands

### Before finishing a page

Ask:

```text
Does this look like Musnad?
Is the hierarchy obvious?
Is the strong color doing a job?
Could a softer tint communicate the same thing better?
Are the approved assets being used directly?
Is anything visually invented that should be standardized?
Would this still look correct in Arabic RTL?
```

---

# 57. Definition of Done — Visual Quality

A page is visually complete only when:

- official Musnad assets are used
- colors come from Musnad tokens
- typography uses official fonts
- spacing follows the system
- radius is consistent
- shadows are restrained
- statuses use semantic tokens
- interactive states exist
- empty/error/loading states exist
- RTL has been considered
- mobile behavior has been considered
- the page does not look like a generic template
- the page is consistent with the rest of Musnad

---

# 58. Final Design Direction

Musnad should occupy the visual space between:

**premium SaaS**

and

**calm operational software**.

It should not be:

- sterile
- overly minimal
- aggressively colorful
- visually experimental for its own sake

The best Musnad screen should make the user feel:

> **"This is clean, modern, professional, and I instantly understand what is going on."**

The interface should use Musnad's distinctive blue, deep midnight, supporting colors, and soft tints as one coherent family.

The brand should feel present everywhere without shouting.

**Musnad is a visual system, not a collection of screens.**
