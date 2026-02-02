# STK Web - Kart Racing Project

This project is a web-native kart racing game built with Three.js and Cannon-es.

## Features
- **Raycast Physics**: Realistic kart handling with suspension and drifting potential.
- **Dynamic Camera**: Smooth follow-camera that tracks the kart.
- **Real-time UI**: Speedometer and lap timer.
- **Vite Powered**: Fast development server and easy builds.

## Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Locally**:
   ```bash
   npm run dev
   ```

3. **Build for Production**:
   ```bash
   npm run build
   ```

## Deployment

### Deploy to Vercel (Recommended)
1. Install vercel CLI: `npm install -g vercel`
2. Run `vercel` in the project root.
3. Follow the prompts. It will automatically detect the Vite build settings.

### Deploy to GitHub Pages
1. Use the `vite-plugin-gh-pages` or follow the [Vite Guide for GitHub Pages](https://vitejs.dev/guide/static-deploy.html#github-pages).

## Controls
- **W / Up Arrow**: Accelerate
- **S / Down Arrow**: Reverse
- **A / Left Arrow**: Turn Left
- **D / Right Arrow**: Turn Right
- **Space**: Brake
- **R**: Reset Kart position
