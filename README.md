# Science & EVS Playground — Class 4

A playful, interactive, modular **Class 4 CBSE / NCERT Science & EVS** practice web app designed for **Vidvaan** and school-going kids.

## Current Chapters
1. **Force & Its Types** (`chapters/force.js`) — Push/Pull, Muscular, Gravity, Friction, Magnetic (Attract/Repel), Elastic & Buoyant Force (**32 questions** across Easy / Moderate / Hard).
2. **Energy & Its Types** (`chapters/energy.js`) — Solar, Heat, Light, Sound, Wind, Hydro, Chemical/Food, Electrical, Mechanical & Renewable vs. Non-Renewable (**32 questions** across Easy / Moderate / Hard).

## Interactive Science Lab
- **Toy Car Friction Simulator:** Test Ice, Wood, Grass & Sandpaper surfaces with adjustable Push Force!
- **Types of Forces Explorer:** Tap any force to see crisp examples & rules.
- **Energy Chain Builder:** Watch Sun, Wind, Water, Food, Battery & Fuel transform step-by-step.
- **Quick Revision Cards** + **Submit-to-Reveal Printable Worksheet**.

## How to Add a New EVS Chapter (2 Minutes!)
1. Copy `chapters/force.js` → `chapters/<new_chapter>.js` and push your new chapter object into `window.SCIENCE_CHAPTERS`.
2. Add `<script src="chapters/<new_chapter>.js"></script>` right above `app.js` in `index.html`.
Home cards, quizzes, worksheets, and mastery bars update **automatically**!
