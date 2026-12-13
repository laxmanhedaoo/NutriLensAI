# Design System — NutriLens AI

## 1. Visual Theme & Atmosphere

NutriLens AI feels like a **warm, calm kitchen companion**: confident about what it knows, honest about what it's estimating, and never preachy about food. The canvas is a warm **Rice Cream** (`#F6F3EC`) with **Chapati** (`#ECE7DD`) section washes, so the app feels like a kitchen rather than a clinic. **Leaf Green** (`#136B3E`) anchors the brand. The greens come in four calibrated shades (Leaf, Fresh, Curry Leaf, Moss), each mapped to a specific surface role. **Turmeric** (`#D99A2B`) appears only when the user hits a goal. It is never a general accent.

Typography carries the voice. **Inter** sits across every surface with a slightly tight `-0.01em` letter-spacing. It reads friendly and clear, not clinical. Numbers (calories, grams, macros) use Inter's tabular figures so values line up and don't jump when corrected.

The surfaces breathe through rounded geometry. Every button is a full pill. Cards take a 12px rounded rectangle. The **Scan button**, a 56px circular camera button in Fresh Green (`#18804A`), is the product's signature element. It sits in the centre of the bottom navigation with a layered shadow stack and compresses with `scale(0.95)` on press. Elevation is otherwise restrained: card shadows stay whisper-soft, and the bottom nav gets a quiet three-layer lift. The whole system should feel like a clean, well-lit kitchen: legible, warm and never shouting.

**Key characteristics:**
- Four-tier green system (Leaf / Fresh / Curry Leaf / Moss), each mapped to a distinct surface role, not a single "brand green"
- Turmeric reserved for goal-achieved moments only
- Warm-neutral canvas (`#F6F3EC` / `#ECE7DD`) instead of cold white
- Inter as the single typeface, with tight `-0.01em` tracking and tabular numbers for nutrition values
- Full-pill buttons universal; `scale(0.95)` on press is the signature micro-interaction
- Floating circular **Scan** button (56px, Fresh Green, layered shadows) as the main entry point
- Dedicated macro colours (protein, carbs, fat, fibre) used consistently in every chart, ring and table
- Every AI estimate is visibly marked as an estimate, with a confidence indicator
- 12px card radius and whisper-soft shadows keep cards flat with a hint of lift
- Mobile-first, single-column layout (`max-w-md`), matching [TechStack.md](TechStack.md)

**Page rhythm:** Cream header → White cards on the cream canvas → Curry Leaf (`#173A2A`) summary band with white text → Cream content → Bottom navigation with the Scan button.

## 2. Color Palette & Roles

### Primary

- **Leaf Green** (`#136B3E`): The brand green. Used on headings, the logo wordmark and wherever a single dominant brand colour is needed. Contrast on white: 6.4:1.
- **Fresh Green** (`#18804A`): A slightly brighter green. The primary filled-button colour ("Scan meal", "Save meal") and the fill of the floating Scan button. White text on it: 5.0:1.
- **Curry Leaf** (`#173A2A`): A deep, near-black green. Daily summary band, dark feature surfaces and the photo-review header.
- **Moss** (`#2F5A45`): A mid-dark green used sparingly for decorative accents and pressed states on dark surfaces.
- **Mint** (`#DDEFE3`): A pale green wash for selected chips, valid-field tints and "on track" highlights.

### Accent

- **Turmeric** (`#D99A2B`): Reserved for goal-achieved moments: "Protein goal reached", a logging streak badge, the completed state of a daily ring. Never a general-purpose accent.
- **Turmeric Light** (`#F1D9A6`): Softer wash behind goal-achieved banners.
- **Turmeric Lightest** (`#FBF5E8`): Cream-gold surface under celebration cards.

### Macro Colours

Use these for protein, carbs, fat and fibre everywhere: rings, bars, legends, table dots. Always pair the colour with a text label so colour is never the only signal.

| Macro | Name | Hex |
|---|---|---|
| Protein | Dal Blue | `#2F6DB5` |
| Carbohydrates | Masala Orange | `#E07B39` |
| Fat | Plum | `#8E5FA8` |
| Fibre | Olive | `#6B8E3A` |
| Calories (total) | Leaf Green | `#136B3E` |

### Surface & Background

- **White** (`#FFFFFF`): Card, sheet and modal surface.
- **Neutral Cool** (`#F9F9F9`): Quiet utility containers, input groups and dropdowns.
- **Rice Cream** (`#F6F3EC`): The primary **page canvas**.
- **Chapati** (`#ECE7DD`): Slightly darker cream for section washes, skeleton loaders and dividing zones.
- **Ink** (`#111111`): High-contrast surfaces such as the camera viewfinder background.

### Text

- **Text Primary** (`rgba(0, 0, 0, 0.87)`): Headings and body text on light surfaces. Not pure black; it matches the warm canvas.
- **Text Secondary** (`rgba(0, 0, 0, 0.58)`): Metadata, units ("g", "kcal"), captions.
- **Text White** (`#FFFFFF`): Headings and body text on Curry Leaf surfaces.
- **Text White Soft** (`rgba(255, 255, 255, 0.70)`): Secondary text on dark surfaces.

### Semantic

- **Error** (`#C62F22`): Errors and destructive actions only (delete meal, failed upload).
- **Warning** (`#E5A100`): Low confidence and "please check this" states.
- **Success**: Fresh Green (`#18804A`) on Mint (`#DDEFE3`).
- **Error Tint** (`rgba(198, 47, 34, 0.05)`): Invalid-field background.

> Never use red to label a food as "bad". Red means something went wrong in the app, not that the user ate the wrong thing.

### Confidence Levels

| Level | Threshold (default) | Treatment |
|---|---|---|
| High | ≥ 0.80 | No badge; item shown normally |
| Medium | 0.50–0.79 | Warning-coloured "Check this" chip |
| Low / unrecognised | < 0.50 | Item not auto-added; shown in an "Unrecognised" card asking the user to pick or add manually |

Thresholds come from [GuardRails.md](GuardRails.md) if it defines them; GuardRails.md wins on any conflict.

### Alpha Ladders

- `rgba(0,0,0,0.06)` to `rgba(0,0,0,0.90)` in 10% steps, for overlays on light surfaces
- `rgba(255,255,255,0.10)` to `rgba(255,255,255,0.90)` in 10% steps, for overlays on dark surfaces and the camera viewfinder

### Gradients

None. Surfaces are solid colour blocks. The only exception is a bottom-to-top `rgba(0,0,0,0.55) → transparent` scrim on meal photos so overlaid labels stay readable.

## 3. Typography Rules

### Font Family

- **Primary:** `Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`, loaded with `next/font/google`
- **Numbers:** Inter with `font-variant-numeric: tabular-nums` for every calorie, gram and macro value
- No serif or script faces. One typeface keeps the app calm and fast to load.

### Hierarchy

Sizes use the Tailwind default (`1rem = 16px`).

| Role | Size | Weight | Line height | Letter spacing | Notes |
|---|---|---|---|---|---|
| Display | 40px | 700 | 1.15 | -0.02em | Big calorie number on the daily summary |
| H1 | 24px | 600 | 32px | -0.01em | Screen title, in Leaf Green |
| H2 | 20px | 600 | 28px | -0.01em | Section title, in Text Primary |
| H3 | 17px | 600 | 24px | -0.01em | Card title (meal name, dish name) |
| Body | 16px | 400 | 24px | -0.01em | Default body copy |
| Small | 14px | 400–600 | 20px | -0.01em | Labels, metadata, button labels |
| Micro | 12px | 500 | 16px | 0 | Units, captions, confidence chips |
| Overline | 12px | 600 | 16px | 0.08em | Uppercase section labels ("BREAKFAST", "LUNCH") |

### Principles

- **Tight tracking (`-0.01em`)** on almost everything gives Inter a confident presence.
- **Weight and colour carry hierarchy** more than size. H1 is Leaf Green at 600; H2 is Text Primary at 600.
- **Numbers are the hero.** Nutrition values are larger and heavier than their labels: "**420** kcal", "**18** g protein".
- **Always show units**, in Text Secondary next to the number.
- **Estimates are labelled.** Prefix estimated values with "≈" or follow them with "(est.)".
- **Use Indian food names as users know them**, with an alternative in Text Secondary where helpful: "Bhindi sabzi · okra".
- Body text never goes pure black.

## 4. Component Stylings

### Buttons

All buttons: full pill (`9999px` radius), minimum height **44px**, `transform: scale(0.95)` on press, `transition: all 0.2s ease`, Inter 16px weight 600.

**1. Primary filled: "Scan meal", "Save meal"**
- Background and border: Fresh Green (`#18804A`)
- Text: White
- Padding: `12px 20px`

**2. Primary outlined: "Add item", "Edit portions"**
- Background: transparent
- Text and border: Fresh Green (`1px solid #18804A`)

**3. Ghost / text: "Cancel", "Skip"**
- No background or border; Text Secondary, 14px weight 600

**4. Inverted on dark: on Curry Leaf bands**
- Background: White; text: Fresh Green

**5. Outlined on dark**
- Transparent background, white text, `1px solid #FFFFFF` border

**6. Destructive: "Delete meal"**
- Transparent background, Error (`#C62F22`) text and border. Always behind a confirmation.

**7. Scan — floating circular camera button (signature)**
- Background: Fresh Green (`#18804A`); white camera icon (24px)
- Size: 56px circle; mini variant 40px
- Position: centred in the bottom navigation, raised 16px above it
- Shadow: base `0 0 6px rgba(0,0,0,0.24)` + ambient `0 8px 12px rgba(0,0,0,0.14)`
- Press: ambient shadow fades to transparent with `scale(0.95)`
- Tap area extends 8px beyond the visible edge
- Accessible label: "Scan a meal"

### Cards & Containers

**Content card (default)**
- Background: White; radius `12px`
- Shadow: `0 0 0.5px rgba(0,0,0,0.14), 0 1px 1px rgba(0,0,0,0.24)`
- Padding: `16px`

**Meal card** (one per meal on the Today screen)
- Overline meal label ("LUNCH") and time in Text Secondary
- Square meal photo thumbnail (64px, 8px radius) on the left
- Dish names (H3, comma-separated, truncate after 2 lines)
- Right: calories in 20px weight 700 tabular, "kcal" in Text Secondary
- Bottom: a thin four-segment macro bar using the macro colours
- Tap opens the meal detail

**Food item row** (inside a meal)
- Left: dish name (16/600) and portion ("2 rotis · ≈ 80 g") in Text Secondary
- Right: calories (16/700 tabular) and a chevron
- Medium confidence: Warning "Check this" chip under the name
- Swipe left or tap the overflow menu to remove

**Daily summary band**
- Full-width Curry Leaf (`#173A2A`) surface, 16px radius at the bottom corners
- Display-size calorie total in white with "of 1,900 kcal goal" in Text White Soft
- Calorie ring (see below) on the right
- Four macro bars underneath with white labels and values

**Goal-achieved card**
- Turmeric Lightest (`#FBF5E8`) background, `1px solid #F1D9A6` border
- Turmeric icon and short, warm copy: "Protein goal reached today."

**Unrecognised food card**
- White card with a dashed `1.5px` border in Text Secondary
- Copy: "We couldn't recognise this item." plus two buttons: "Search dishes" (primary outlined) and "Remove" (ghost)
- Never shows a guessed dish name

**Estimate note**
- Small Neutral Cool strip with an info icon: "Nutrition values are estimates based on standard Indian recipes."
- Shown once per meal detail screen, not on every row

### Nutrition Displays

**Calorie ring**
- 120px diameter, 10px stroke, rounded line caps
- Track: Chapati (`#ECE7DD`); progress: Leaf Green
- At 100% of goal, the ring turns Turmeric; above 110%, it stays Leaf Green with an "over goal" caption in Text Secondary (no red)
- Centre: remaining kcal in 24/700 tabular

**Macro bar**
- 8px tall, fully rounded, Chapati track, filled with the macro colour
- Label left ("Protein"), value right ("42 / 60 g")

**Nutrition facts table**
- Inside a White card
- Rows: nutrient label (14/400 Text Primary) left, value (14/700 tabular) right
- `1px solid #E7E7E7` hairline between rows
- A small coloured dot before each macro label
- Footer: data source in 12/400 Text Secondary, e.g. "Source: IFCT 2017 (ICMR–NIN)"

### Correction Controls

Corrections open in a **bottom sheet** (shadcn `Sheet`, `side="bottom"`, 16px top radius, drag handle).

**Portion selector** (signature)
- Horizontal row of unit chips suited to the dish:
  - Count dishes: "1 roti", "2 rotis", "3 rotis", "4 rotis"
  - Bowl dishes: "½ katori", "1 katori", "1½ katori", "2 katori"
  - Drinks: "½ glass", "1 glass", "2 glasses"
- Each chip: pill, 44px tall, 14/600 label, approximate grams in 12/400 Text Secondary underneath
- Selected: Mint background with a `2px solid #18804A` border
- "Custom" chip opens the numeric stepper

**Numeric stepper**
- `−` value `+`, with 40px circular outlined buttons (`1px solid #D6DBDE`)
- Value 18/700 tabular, unit in Text Secondary
- Steps in halves for katori and whole numbers for counts

**Oil / ghee level** (segmented control)
- Three segments: "Less", "Normal", "Extra"
- Pill container in Chapati, selected segment White with a card shadow
- Caption under it: "Normal assumes about 1 tsp oil per katori."

**Dish search**
- Full-width search input with a magnifier icon, placeholder "Search Indian dishes, e.g. poha"
- Results as list rows: dish name, regional or alternative name in Text Secondary

### Inputs & Forms

**Floating label input**
- White background, `1px solid #D6DBDE`, 8px radius, 12px padding, 48px height
- Label floats above the border when focused or filled (16px → 12px)
- Focus: border Fresh Green with a `0 0 0 3px rgba(24,128,74,0.15)` ring
- Valid: Mint tint; invalid: Error Tint with an error message in 12/500 Error below

**Choice chips** (onboarding: diet type, region, goal)
- Pills, 44px tall; selected state matches the portion selector

### Photo Capture & Upload

**Camera screen**
- Ink (`#111111`) background, full-bleed viewfinder
- A rounded 12px framing guide in `rgba(255,255,255,0.7)` with the tip "Fit the whole plate in the frame"
- Large white shutter button (72px) at the bottom; gallery button bottom-left

**Upload zone** (desktop / gallery)
- Dashed `1.5px` Leaf Green border on Mint, 12px radius
- Icon, "Add a meal photo", and "JPG or PNG · top-down photos work best" in Text Secondary

**Analysing state**
- The photo stays visible with a soft scrim and a progress label: "Finding dishes…" → "Estimating portions…" → "Calculating nutrition…"
- Skeleton rows in Chapati below the photo

**Detection overlay**
- Numbered markers (24px circles, white with Leaf Green text) placed on each detected item
- Markers match the numbered rows in the item list underneath

### Navigation

**Top app bar**
- 56px tall, Rice Cream background, H1 title left, profile avatar right
- Gains the nav shadow only after the page scrolls

**Bottom navigation**
- 64px tall plus the device safe area, White background
- Tabs: Today · History · **Scan** (raised centre button) · Insights · Profile
- Icons 24px; active tab in Leaf Green with a 12/600 label; inactive in Text Secondary
- Shadow: `0 -1px 3px rgba(0,0,0,0.08), 0 -2px 2px rgba(0,0,0,0.04)`

### Feedback

**Toast**
- Curry Leaf background, white 14/500 text, 12px radius, bottom-centre above the nav
- Includes "Undo" after removing an item

**Accordion** (FAQ, "How we estimate")
- 300ms, `cubic-bezier(0.25, 0.46, 0.45, 0.94)`

### Image Treatment

- **Meal photos** are the user's own. Show them square (1:1) in lists and 4:3 in meal detail, 12px radius, with `object-fit: cover`.
- **Empty states** use simple line illustrations in Leaf Green and Chapati (a thali, a katori, a plate). No stock photos.
- **Image fade-in:** `opacity 0.3s ease-in` on load.

## 5. Layout Principles

### Spacing System

Tailwind's 4px scale.

| Token | Tailwind | Pixels | Typical use |
|---|---|---|---|
| `space-1` | `1` | 4px | Tightest inline gaps |
| `space-2` | `2` | 8px | Icon to label, chip gaps |
| `space-3` | `4` | 16px | Default: card padding, screen gutter |
| `space-4` | `6` | 24px | Between groups inside a screen |
| `space-5` | `8` | 32px | Between major sections |
| `space-6` | `10` | 40px | Large gaps |
| `space-7` | `12` | 48px | Top of screen to first section |
| `space-8` | `14` | 56px | Scan button size |

**Rhythm constant:** 16px is the screen gutter, card padding and body size.

### Container

- Mobile-first single column: `max-w-md mx-auto px-4` (448px max)
- On tablets and desktops, the column stays centred on the Rice Cream canvas; the bottom nav stays inside the column
- Leave `env(safe-area-inset-bottom)` padding for the bottom nav on iOS

### Whitespace

Generous but not empty: 24px between groups, 32px between sections. Separate cards with space, not dividers. Hairlines are only for table rows.

### Border Radius Scale

| Value | Use |
|---|---|
| `8px` | Inputs, thumbnails |
| `12px` | Cards, photos, dialogs |
| `16px` | Bottom sheets (top corners), summary band |
| `9999px` | Buttons, chips, bars |
| `50%` | Scan button, avatars, detection markers |

## 6. Depth & Elevation

| Level | Shadow | Use |
|---|---|---|
| Card | `0 0 0.5px rgba(0,0,0,0.14), 0 1px 1px rgba(0,0,0,0.24)` | Default cards |
| Top bar (scrolled) | `0 1px 3px rgba(0,0,0,0.1), 0 2px 2px rgba(0,0,0,0.06), 0 0 2px rgba(0,0,0,0.07)` | Top app bar after scrolling |
| Bottom nav | `0 -1px 3px rgba(0,0,0,0.08), 0 -2px 2px rgba(0,0,0,0.04)` | Bottom navigation |
| Sheet | `0 -8px 24px rgba(0,0,0,0.12)` | Bottom sheets |
| Scan base | `0 0 6px rgba(0,0,0,0.24)` | Halo around the Scan button |
| Scan ambient | `0 8px 12px rgba(0,0,0,0.14)` | Lifts the Scan button above the nav |

**Shadow philosophy:** layer 2–3 low-alpha shadows instead of one heavy drop shadow. The Scan button is always the most elevated element on screen. The Curry Leaf summary band carries depth through colour, not shadow.

## 7. Do's and Don'ts

### Do
- Use Rice Cream (`#F6F3EC`) as the page canvas, with White cards on top
- Map each green to its role: Leaf for headings, Fresh for buttons, Curry Leaf for dark bands, Moss for decoration
- Use the same macro colours everywhere, always with a text label
- Mark every AI estimate with "≈" or "(est.)" and show confidence when it's not high
- Show portions in Indian units first (rotis, katoris, pieces, glasses), with grams second
- Keep buttons as full pills, at least 44px tall, with `scale(0.95)` on press
- Keep the Scan button reachable from every main screen
- Reserve Turmeric for goal-achieved moments
- Use tabular numbers for all nutrition values
- Use encouraging, neutral copy: "Add some protein at dinner?" rather than "You failed your protein goal"

### Don't
- Don't use pure white as the page canvas
- Don't use one green for everything; the four-green system is intentional
- Don't use Turmeric as a general accent
- Don't use red for food or for going over a goal; red is for app errors only
- Don't label foods as "good", "bad", "junk" or "cheat"
- Don't show a guessed dish when confidence is low; show the Unrecognised card
- Don't present estimates as exact ("420 kcal" without "≈")
- Don't add gradients, except the photo scrim
- Don't use pure black for body text
- Don't put more than one primary filled button on a screen

## 8. Responsive Behavior & Accessibility

### Breakpoints

The app is a mobile-first PWA. Larger screens keep the phone layout centred.

| Name | Width | Behaviour |
|---|---|---|
| Small phone | < 375px | Portion chips scroll horizontally; summary ring shrinks to 96px |
| Phone | 375–767px | Default layout |
| Tablet / desktop | ≥ 768px | Single column stays at `max-w-md`, centred; bottom sheets become centred dialogs (max 480px) |

### Touch Targets
- Minimum **44 × 44px** for every tappable element, including chips and stepper buttons
- The Scan button's tap area extends 8px past its visible edge
- Keep primary actions in the bottom half of the screen, within thumb reach

### Accessibility
- Text contrast at least 4.5:1 (all text colours above pass on White and Rice Cream)
- Never rely on colour alone: macros always have labels; confidence chips always have text
- Rings and bars expose their values to screen readers (`aria-valuenow`, `aria-valuemax`, `aria-label`)
- Respect `prefers-reduced-motion`: disable the press scale and ring animations
- All icons in buttons have accessible labels

### Collapsing Strategy
- Summary band: ring moves under the calorie total on small phones
- Meal cards: thumbnail hides below 340px
- Tables: stay two-column; long nutrient names wrap

## 9. Agent Prompt Guide

### Quick Colour Reference

- Primary button: Fresh Green `#18804A`, white text
- Brand heading: Leaf Green `#136B3E`
- Dark band: Curry Leaf `#173A2A`
- Page canvas: Rice Cream `#F6F3EC`
- Card: White `#FFFFFF`
- Text: `rgba(0,0,0,0.87)`; secondary `rgba(0,0,0,0.58)`
- Goal achieved: Turmeric `#D99A2B`
- Macros: Protein `#2F6DB5`, Carbs `#E07B39`, Fat `#8E5FA8`, Fibre `#6B8E3A`
- Error: `#C62F22`; Warning: `#E5A100`

### Tailwind / shadcn Tokens

Define these as CSS variables in `globals.css` and map them in `tailwind.config`:

```css
:root {
  --background: #F6F3EC;      /* Rice Cream */
  --surface: #FFFFFF;
  --surface-muted: #ECE7DD;   /* Chapati */
  --primary: #18804A;         /* Fresh Green */
  --primary-foreground: #FFFFFF;
  --brand: #136B3E;           /* Leaf Green */
  --brand-dark: #173A2A;      /* Curry Leaf */
  --brand-moss: #2F5A45;
  --mint: #DDEFE3;
  --accent-goal: #D99A2B;     /* Turmeric */
  --macro-protein: #2F6DB5;
  --macro-carbs: #E07B39;
  --macro-fat: #8E5FA8;
  --macro-fibre: #6B8E3A;
  --destructive: #C62F22;
  --warning: #E5A100;
  --border: #D6DBDE;
  --radius: 12px;
}
```

### Example Component Prompts

1. "Create a primary pill button with Fresh Green (`#18804A`) background, white Inter 16px weight 600 text 'Scan meal', `-0.01em` tracking, full-pill radius, `12px 20px` padding, min height 44px. On press, `scale(0.95)` with a `0.2s ease` transition."

2. "Build the bottom navigation: White, 64px plus safe area, tabs Today · History · Scan · Insights · Profile. Scan is a raised 56px Fresh Green circle with a white camera icon, shadow `0 0 6px rgba(0,0,0,0.24), 0 8px 12px rgba(0,0,0,0.14)`. Active tab in Leaf Green, inactive in `rgba(0,0,0,0.58)`."

3. "Create a daily summary band: full-width Curry Leaf (`#173A2A`), 16px bottom radius. Left: '≈ 1,240' in Inter 40/700 tabular white and 'of 1,900 kcal' in `rgba(255,255,255,0.7)`. Right: a 120px calorie ring with a Chapati track and Leaf Green progress. Below: four macro bars (Protein `#2F6DB5`, Carbs `#E07B39`, Fat `#8E5FA8`, Fibre `#6B8E3A`) with white labels and 'value / goal g' on the right."

4. "Create a meal card on Rice Cream: White, 12px radius, card shadow, 16px padding. Overline 'LUNCH · 1:30 PM' in 12/600 uppercase Text Secondary. 64px square photo left. Dish names 'Roti, dal tadka, bhindi sabzi, salad' in 17/600. Right: '≈ 520 kcal' with 520 in 20/700 tabular. Bottom: an 8px four-segment macro bar."

5. "Build the portion selector bottom sheet for 'Dal tadka': 16px top radius with a drag handle. Title in H3. A row of pill chips '½ katori', '1 katori', '1½ katori', '2 katori', each 44px tall with approximate grams underneath in 12/400 Text Secondary. Selected chip: Mint background, `2px solid #18804A` border. Below: a 'Less / Normal / Extra' oil segmented control with the caption 'Normal assumes about 1 tsp oil per katori.' Footer: full-width 'Update' primary button."

6. "Create a food item row: dish name 'Aloo paratha' 16/600, portion '2 pieces · ≈ 220 g' in 14/400 Text Secondary, calories '≈ 460 kcal' right-aligned in 16/700 tabular, chevron after it. For medium confidence, add a 'Check this' chip in Warning (`#E5A100`) text on a 10% Warning background."

7. "Create the unrecognised food card: White, 12px radius, dashed 1.5px border in `rgba(0,0,0,0.58)`. Copy 'We couldn't recognise this item.' in 16/600 and 'Search for the dish or remove it.' in 14/400 Text Secondary. Buttons: 'Search dishes' (outlined Fresh Green) and 'Remove' (ghost). Don't show any guessed name."

8. "Create a nutrition facts table inside a White card: rows for Calories, Protein, Carbohydrates, Fat and Fibre. Label left in 14/400 with a coloured macro dot; value right in 14/700 tabular with units; `1px solid #E7E7E7` hairlines. Footer in 12/400 Text Secondary: 'Estimates · Source: IFCT 2017 (ICMR–NIN)'."

9. "Create a goal-achieved card: Turmeric Lightest (`#FBF5E8`) background, `1px solid #F1D9A6` border, 12px radius. Turmeric star icon and 'Protein goal reached today.' in 16/600 Text Primary."

10. "Build the analysing screen: the meal photo at 4:3 with 12px radius and a soft dark scrim; centred white progress text cycling 'Finding dishes…', 'Estimating portions…', 'Calculating nutrition…'. Below, three Chapati skeleton rows with a gentle shimmer (disabled under reduced motion)."

### Iteration Guide

When refining screens:
1. Work on one component at a time
2. Use the colour names and hex values from this document
3. Keep the pill buttons, 44px targets and `scale(0.95)` press state
4. Check each green is used for its role
5. Check every nutrition value is marked as an estimate and uses tabular numbers
6. Check portions show Indian units first
7. No gradients except the photo scrim; no red for food

### Open Items

- Final logo and wordmark for NutriLens AI
- Dark mode palette (not in the MVP)
- Illustration set for empty states
- Confirm confidence thresholds with [GuardRails.md](GuardRails.md)
