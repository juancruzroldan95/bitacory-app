# React + TypeScript + Vite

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

## Usar Bitacory desde Codex

1. Iniciá sesión en Bitacory y entrá en **Configuración → Conexiones**.
2. Copiá la URL del servidor y generá una clave. Guardala en la variable de entorno
   BITACORY_MCP_TOKEN del proceso que inicia Codex.
3. Agregá esta entrada a tu configuración de Codex y reiniciá el cliente.

```toml
[mcp_servers.bitacory]
url = "https://TU-DEPLOYMENT.convex.site/mcp"
bearer_token_env_var = "BITACORY_MCP_TOKEN"
```

Probalo con «Guardá una nota de prueba en Bitacory con el título “Reflexión semanal”»
o «Creá un objetivo en Bitacory para retomar mi rutina de lectura con dos pasos,
elegir un libro y reservar diez minutos el sábado».

La clave vence a los 90 días. Reemplazarla o revocarla desde Conexiones corta el
acceso de la anterior. Las herramientas crean notas en Markdown y objetivos con
pasos y fecha opcionales. El MCP solo devuelve la confirmación y el ID del registro creado.

El endpoint vive en Convex. Para habilitar una conexión directa desde ChatGPT
queda pendiente vincular la cuenta de Bitacory mediante OAuth en un espacio de
trabajo compatible con MCP personalizados.
