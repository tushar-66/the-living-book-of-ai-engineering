import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import mdx from '@mdx-js/rollup';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import tailwind from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [
    { ...mdx({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }), enforce: 'pre' },
    react(),
    tailwind(),
  ],
});
