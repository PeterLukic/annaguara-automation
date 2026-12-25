import type { Locator, Page } from '@playwright/test';

export class PageServices {
    constructor(readonly page: Page) {}

    async goto(homeUrl: string): Promise<void> {
        await this.page.goto(`${homeUrl}/services`);
    }

    serviceHeading(service: string): Locator {
        return this.page.getByRole('main').getByRole('heading', { name: service, exact: true });
    }

    async bookService(service: string): Promise<void> {
        const card = this.page.getByRole('article').filter({
            has: this.page.getByRole('heading', { name: service, exact: true })
        });
        await card.getByRole('link', { name: `Book an appointment — ${service}`, exact: true }).click();
    }
}
