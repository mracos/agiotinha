# Agiotinha

Calculadora didática de empréstimos. Compare Price, SAC, SAM e Juros Simples lado a lado.

## Dev

```bash
npm install
npm run dev       # http://localhost:5173
```

## Test

```bash
npm test          # run once
npm run test:watch # watch mode
```

## Build

```bash
npm run build     # outputs to dist/
npm run preview   # preview production build
```

## Deploy

Push to `main`. GitHub Actions builds and deploys to GitHub Pages automatically.

Manual deploy:

```bash
npm run build
# dist/ is the deployable artifact
```

## Stack

Vite + vanilla TypeScript. No framework, no runtime dependencies.

## License

MIT
