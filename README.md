# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview and intelligent color harmony recommendations.

## Features

- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Interactive Color Wheel**: Visual color selection with dual-color support
- **Intelligent Color Harmony**: Choose between free selection or AI-recommended color combinations
  - **Free Mode**: Manually select any two colors on the color wheel
  - **Recommend Mode**: System automatically suggests harmonious color combinations based on color theory
- **Color Harmony Algorithms**:
  - **Complementary**: Colors opposite on the color wheel (180° apart)
  - **Analogous**: Adjacent colors on the wheel (30° apart)
  - **Triadic**: Equally spaced colors (120° apart)
  - **Split Complementary**: One color plus two adjacent to its complement
  - **Tetradic**: Four colors forming a rectangle on the wheel
  - **Monochromatic**: Variations of a single hue
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Getting Started

Read the documentation at https://opennext.js.org/cloudflare.

## Develop

Run the Next.js development server:

```bash
npm run dev
# or similar package manager command
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Testing

Run the test suite to verify color harmony algorithms:

```bash
npm test
```

Or visit the test page in your browser:

```
http://localhost:3000/test
```

## Preview

Preview the application locally on the Cloudflare runtime:

```bash
npm run preview
# or similar package manager command
```

## Deploy

Deploy the application to Cloudflare:

```bash
npm run deploy
# or similar package manager command
```

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly (add the appropriate CNAME/A records and route the domain to your Cloudflare deployment).

## API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

## Color Harmony Theory

This application implements classical color theory algorithms:

### Complementary Colors
Colors that are opposite each other on the color wheel. They create high contrast and vibrant looks.
- Example: Red (#FF0000) + Cyan (#00FFFF)

### Analogous Colors
Colors that are next to each other on the color wheel. They create serene and comfortable designs.
- Example: Red (#FF0000) + Red-Orange (#FF3300) + Red-Violet (#FF0066)

### Triadic Colors
Colors that are evenly spaced around the color wheel. They offer strong visual contrast while maintaining harmony.
- Example: Red (#FF0000) + Green (#00FF00) + Blue (#0000FF)

### Split Complementary
A variation of complementary color scheme. Instead of using the opposite color, it uses the two colors adjacent to the opposite.
- Example: Red (#FF0000) + Yellow-Green (#99FF00) + Blue-Green (#00FF99)

### Monochromatic
Variations in lightness and saturation of a single hue.
- Example: Light Blue (#E6F3FF) + Blue (#0066FF) + Dark Blue (#003D99)

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── route.ts          # API endpoint for gradient generation
│   ├── test/
│   │   └── page.tsx          # Test page for color harmony algorithms
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx              # Main application page
├── components/
│   ├── ui/                   # UI components (Button, Card, Input)
│   └── ColorWheel.tsx        # Interactive color wheel component
├── hooks/
│   └── useGradientGenerator.tsx
├── lib/
│   ├── colorHarmony.ts       # Color harmony algorithms and utilities
│   ├── constants.ts
│   ├── utils.ts
│   └── services/
│       └── gradientGenerator.ts
```

## Technologies Used

- **Next.js 15**: React framework with App Router
- **React 19**: UI library
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **Lucide React**: Icon library
- **Cloudflare**: Edge deployment platform

## Color Wheel Component

The `ColorWheel` component provides an intuitive interface for color selection:

```tsx
import { ColorWheel } from '@/components/ColorWheel';

<ColorWheel
  colors={['#5135FF', '#FF5828']}
  onColorsChange={(colors) => console.log(colors)}
  mode="recommend"
  onModeChange={(mode) => console.log(mode)}
/>
```

### Props:
- `colors`: Array of two hex color strings
- `onColorsChange`: Callback when colors change
- `mode`: 'free' | 'recommend' - Selection mode
- `onModeChange`: Callback when mode changes
- `className`: Optional CSS class

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!
