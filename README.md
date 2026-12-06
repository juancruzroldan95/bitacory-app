# Bitacory

## Build y publicación

`npm run build` genera la landing, el blog, cada artículo y el sitemap en `build/client`. La lista de artículos sale de `BLOG_POSTS`. Vercel resuelve las rutas de `/app` y `/auth` con el documento de la SPA. El dominio canónico es `https://bitacory.space`.

`npm run test:once` ejecuta Vitest. Para la verificación del build en Chromium y WebKit, instalá los navegadores con `npx playwright install chromium webkit` y corré `npm run test:e2e`. La suite simula Google y Convex y usa un ID ficticio de GA4.

## Medición de campañas

- En Vercel, configurá `VITE_GA4_MEASUREMENT_ID` para Production y `VITE_GA4_PREVIEW_MEASUREMENT_ID` para Preview, con propiedades distintas. El tag se carga después de aceptar la medición. Si falta el ID, toda la medición queda desactivada.
- En cada flujo web de GA4, desactivá Medición mejorada y Google Signals. Usá eventos manuales `page_view` y `login`, y excluí el dominio de inicio de sesión de Google de las referencias de campaña. Dejá desactivada la personalización al vincular Ads.
- En producción, marcá `login` como evento clave, vinculá la cuenta de Google Ads con autoetiquetado e importá ese evento como conversión secundaria. Usá DebugView en la propiedad de prueba para validar una visita con UTM y un login. No hace falta iniciar una campaña para verificar la integración.

## Configuración de React y TypeScript

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
