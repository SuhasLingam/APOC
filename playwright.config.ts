import { defineConfig } from '@playwright/test';

export default defineConfig({

  reporter: [

    ['html', { open: 'always' }],
    ['json', { outputFile: 'test-results.json' }]

  ],

  use: {

    baseURL: 'https://your-api-url.com'

  }

});