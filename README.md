# Threshold

A sensory accessibility platform for arts and cultural events in Scotland. Helps neurodivergent and disabled people find and attend events safely.

## Run locally

1. Install dependencies (already done if you cloned):

   ```bash
   npm install
   ```

2. Set your Anthropic API key (required for passport generation and access-needs verdicts):

   ```bash
   cp .env.example .env.local
   # Edit .env.local and add ANTHROPIC_API_KEY=your_key_here
   ```

   Get a key at [console.anthropic.com](https://console.anthropic.com/).

3. Start the dev server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

## What’s included

- **Discover** (home) — Grid of events with sensory indicators; filter by type, sensory level, accessibility.
- **Passport** (`/passport/[id]`) — Full sensory profile and “Is this right for me?” AI verdict (Anthropic).
- **Captions** (`/captions`) — Live speech-to-text via the browser (Web Speech API); best in Chrome.
- **Safe Route** (`/route`) — Enter start and venue; open Google Maps with the route.
- **Submit Your Show** (`/submit`) — Organisers add title, venue, script/description; AI generates a sensory passport and shareable link.

Sample data: three Scottish events (The Crossing, Still Life, Northern Soul) are pre-loaded.
