# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview and customizable color palettes.

## Features

- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Color Wheel Picker**: Interactive color wheel for intuitive color selection
- **Free Selection Mode**: Choose any two colors freely from the color wheel
- **Recommended Color Combinations**: Smart color recommendation system using color harmony theory
- **Multiple Harmony Modes**:
  - Complementary (互补色)
  - Analogous (邻近色)
  - Triadic (三角色)
  - Split Complementary (分裂互补)
  - Monochromatic (单色系)
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Color Recommendation Algorithm

The application uses color theory principles to recommend harmonious color combinations:

1. **Complementary Colors**: Colors opposite each other on the color wheel (180° offset)
2. **Analogous Colors**: Colors adjacent to each other on the color wheel (±30° offset)
3. **Triadic Colors**: Three colors equally spaced around the color wheel (120° offsets)
4. **Split Complementary**: A base color plus two colors adjacent to its complement (±150° and ±210°)
5. **Monochromatic**: Variations of a single color with different lightness values

The algorithm automatically adjusts brightness to ensure good contrast and readability.

## Getting Started

Read the documentation at https://opennext.js.org/cloudflare.

## Develop

Run the Next.js development server:

```bash
npm run dev
# or similar package manager command
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Testing

### Run Color Utility Tests

To verify the color conversion and recommendation algorithms:

```bash
node test-color-utils.js
```

This will test:
- Hex to RGB conversion
- RGB to Hex conversion
- HSL color space conversions
- Color harmony recommendation algorithms
- Edge case handling (black, white, grayscale)

### Linting and Type Checking

```bash
npm run lint
```

## Usage

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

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

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!
