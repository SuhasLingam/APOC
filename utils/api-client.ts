import { request } from '@playwright/test';

export async function getApiContext() {

    return await request.newContext({
        baseURL: 'https://your-api-url.com',
        extraHTTPHeaders: {
            'Content-Type': 'application/json'
        }

    });

}