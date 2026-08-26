---
name: VitalFlow Design System
colors:
  surface: '#f9f9f9'
  surface-dim: '#dadada'
  surface-bright: '#f9f9f9'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3f3'
  surface-container: '#eeeeee'
  surface-container-high: '#e8e8e8'
  surface-container-highest: '#e2e2e2'
  on-surface: '#1a1c1c'
  on-surface-variant: '#5b403d'
  inverse-surface: '#2f3131'
  inverse-on-surface: '#f1f1f1'
  outline: '#8f6f6c'
  outline-variant: '#e4beba'
  surface-tint: '#ba1a20'
  primary: '#af101a'
  on-primary: '#ffffff'
  primary-container: '#d32f2f'
  on-primary-container: '#fff2f0'
  inverse-primary: '#ffb3ac'
  secondary: '#5d5f5f'
  on-secondary: '#ffffff'
  secondary-container: '#dfe0e0'
  on-secondary-container: '#616363'
  tertiary: '#0058a2'
  on-tertiary: '#ffffff'
  tertiary-container: '#0770cc'
  on-tertiary-container: '#f0f4ff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdad6'
  primary-fixed-dim: '#ffb3ac'
  on-primary-fixed: '#410003'
  on-primary-fixed-variant: '#930010'
  secondary-fixed: '#e2e2e2'
  secondary-fixed-dim: '#c6c6c7'
  on-secondary-fixed: '#1a1c1c'
  on-secondary-fixed-variant: '#454747'
  tertiary-fixed: '#d4e3ff'
  tertiary-fixed-dim: '#a5c8ff'
  on-tertiary-fixed: '#001c3a'
  on-tertiary-fixed-variant: '#004786'
  background: '#f9f9f9'
  on-background: '#1a1c1c'
  surface-variant: '#e2e2e2'
typography:
  headline-xl:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 14px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 12px
  md: 24px
  lg: 48px
  xl: 80px
  container-max: 1200px
  gutter: 24px
  margin-mobile: 16px
---

## Brand & Style
The design system is centered on the intersection of medical urgency and human compassion. It prioritizes a **Corporate / Modern** aesthetic with a strong emphasis on accessibility and trust. The UI must feel authoritative yet approachable, ensuring that donors feel safe and informed while recognizing the critical nature of blood donation.

The visual narrative uses generous whitespace to reduce cognitive load, allowing users to focus on life-saving actions without distraction. The style avoids "clinical coldness" by employing soft edges and a vibrant primary palette, creating a digital environment that feels responsive, efficient, and life-affirming.

## Colors
The color palette is anchored by **Deep Medical Red**, used strategically for primary calls-to-action and branding to signify the essence of the platform. **Trustworthy Blue** serves as the secondary functional color, used for links, informational icons, and progress tracking to instill a sense of calm and reliability.

**Emergency Orange** is reserved for urgent notifications or low-stock alerts at specific blood banks. Backgrounds should rely heavily on the **Clean White** and **Light Gray** tokens to maintain a sterile, organized feel that adheres to high readability standards for healthcare applications.

## Typography
This design system utilizes **Inter** across all levels to ensure maximum legibility and a systematic, utilitarian feel. The hierarchy is designed to guide users through complex medical data quickly.

- **Headlines:** Use heavy weights (700) and slight negative letter-spacing for a modern, impactful look.
- **Body:** Standardized at 16px for optimal readability across age groups. 18px is used for lead paragraphs in donor education sections.
- **Labels:** Small caps or bold weights are used for data categorization (e.g., Blood Type, Location, Status) to distinguish them from interactive text.

## Layout & Spacing
The layout follows a **Fixed Grid** model on desktop (1200px max-width) and a **Fluid Grid** on mobile devices. A strict 8px spacing system ensures vertical rhythm and consistent alignment of medical data points.

- **Desktop:** 12-column grid with 24px gutters.
- **Mobile:** 4-column grid with 16px side margins. 
- **Rhythm:** Use `lg` (48px) spacing between major sections and `md` (24px) spacing for internal card components. This "roomy" layout prevents the interface from feeling cluttered or stressful.

## Elevation & Depth
The design system employs **Tonal Layers** combined with **Ambient Shadows** to create a clear sense of hierarchy. 

- **Surface 0 (Background):** Solid White or Light Gray.
- **Surface 1 (Cards/Containers):** White background with a very soft, diffused shadow (Blur: 12px, Y: 4px, Opacity: 4% Black).
- **Surface 2 (Interactive/Floating):** Used for modals or active states, with a more pronounced shadow (Blur: 24px, Y: 8px, Opacity: 8% Black).

Outlines are used sparingly, primarily in a low-contrast gray (#E0E0E0) to define input fields and list item separators without adding visual noise.

## Shapes
Following the **Rounded** (Level 2) configuration, UI elements feature an 8px (0.5rem) base radius. This softens the "clinical" look of the medical data and makes the platform feel more welcoming and modern.

- **Standard Buttons/Inputs:** 8px radius.
- **Cards/Modals:** 16px (1rem) radius.
- **Badges/Chips:** Pill-shaped (fully rounded) to differentiate them from interactive buttons.

## Components

### Buttons
- **Primary:** Deep Medical Red background with White text. Bold weight.
- **Secondary:** Trustworthy Blue border and text for information-seeking actions.
- **Tertiary:** Ghost style for "Cancel" or "Go Back" actions to minimize distraction.

### Cards
Donor information and clinic locations are housed in cards with a 16px radius and Surface 1 elevation. Headers within cards use the Primary Red color for the Blood Type icon/badge.

### Input Fields
Inputs use a 1px border (#E0E0E0) and 8px radius. On focus, the border transitions to Trustworthy Blue with a soft 2px outer glow.

### Chips & Badges
Used for status indicators (e.g., "Urgent Need," "Appointment Confirmed"). "Urgent Need" chips use Emergency Orange backgrounds with white text. Blood Type badges are distinctively styled with Primary Red.

### Lists
Search results for donors/clinics use clean list items with 24px padding and thin horizontal dividers. Icons for "Distance," "Time," and "Contact" use Trustworthy Blue to maintain visual consistency.

### Navigation
A clean, top-anchored white navigation bar with a subtle bottom shadow. The "Donate Now" primary button is highlighted in Red on the far right.