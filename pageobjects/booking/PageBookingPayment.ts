import type { Locator, Page } from '@playwright/test';

export class PageBookingPayment {
    readonly title: Locator;
    readonly cardOption: Locator;
    readonly appointmentOption: Locator;
    readonly selectedMethod: Locator;
    readonly backButton: Locator;
    readonly continueButton: Locator;

    constructor(readonly page: Page) {
        const article = page.locator('main article');
        this.title = article.getByRole('heading', {
            name: /^(Choose how to pay|Izberite način plačila)$/
        });
        const methods = article.locator('input[name="demo-payment-method"]');
        this.cardOption = article.locator('label:has(input[name="demo-payment-method"][value="card"])');
        this.appointmentOption = article.locator('label:has(input[name="demo-payment-method"][value="appointment"])');
        this.selectedMethod = methods.and(article.locator(':checked'));
        this.backButton = article.getByRole('button', { name: /^(Back|Nazaj)$/ });
        this.continueButton = article.getByRole('button', { name: /^(Continue|Nadaljuj)$/ });
    }

    async selectPayByCard(): Promise<void> {
        await this.cardOption.click();
    }

    async selectPayAtAppointment(): Promise<void> {
        await this.appointmentOption.click();
    }

    async clickBack(): Promise<void> {
        await this.backButton.click();
    }

    async clickContinue(): Promise<void> {
        await this.continueButton.click();
    }
}
