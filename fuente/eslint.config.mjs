// Solo busca lo que deja la pantalla en blanco: nombres que no existen (un import olvidado).
import react from 'eslint-plugin-react';
import globals from 'globals';
export default [{
  files: ['src/**/*.{js,jsx}'],
  linterOptions: { reportUnusedDisableDirectives: 'off' },
  languageOptions: { ecmaVersion: 'latest', sourceType: 'module', parserOptions: { ecmaFeatures: { jsx: true } }, globals: { ...globals.browser, process: 'readonly', __BUILD__: 'readonly' } },
  plugins: { react },
  rules: { 'no-undef': 'error', 'react/jsx-no-undef': 'error' },
}];
