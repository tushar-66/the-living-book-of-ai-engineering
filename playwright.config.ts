import { defineConfig } from '@playwright/test';

const port = 4174;
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL,
    colorScheme: 'light',
    launchOptions: { executablePath: process.env.BOOK_BROWSER_PATH },
  },
  webServer: {
    command: `npm run preview -- --base /course/ --host 127.0.0.1 --port ${port} --strictPort --bypass-lock --bypass-lock`,
    url: `${baseURL}/course/`,
  },
});
