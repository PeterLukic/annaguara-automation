import type { Locator, Page } from '@playwright/test';

export type DetailField = 'name' | 'email' | 'phone' | 'consent';

export class PageBookingDetails {
    readonly title: Locator;
    readonly exampleButton: Locator;
    readonly fullNameInput: Locator;
    readonly emailInput: Locator;
    readonly phoneInput: Locator;
    readonly countryButton: Locator;
    readonly consentCheckbox: Locator;
    readonly increaseButton: Locator;
    readonly decreaseButton: Locator;
    readonly quantity: Locator;
    readonly validationAlert: Locator;
    readonly validationMessages: Locator;
    readonly invalidFields: Locator;
    readonly inlineErrors: Locator;
    readonly backButton: Locator;
    readonly continueButton: Locator;

    constructor(readonly page: Page) {
        const article = page.locator('main article');
        const form = article.locator('form');
        this.title = article.getByRole('heading', {
            name: /^(Enter example details|Vnesite vzorčne podatke)$/
        });
        this.exampleButton = form.getByRole('button', {
            name: /^(Use example details|Uporabi vzorčne podatke)$/
        });
        this.fullNameInput = form.locator('input[type="text"][required]');
        this.emailInput = form.locator('input[type="email"]');
        this.phoneInput = form.locator('#booking-phone');
        this.countryButton = form.locator('button[aria-haspopup="dialog"]');
        this.consentCheckbox = form.getByRole('checkbox');
        this.increaseButton = form.getByRole('button', {
            name: /^(Increase quantity|Povečaj število)$/
        });
        this.decreaseButton = form.getByRole('button', {
            name: /^(Decrease quantity|Zmanjšaj število)$/
        });
        this.quantity = form.locator('output');
        this.validationAlert = form.getByRole('alert');
        this.validationMessages = this.validationAlert.getByRole('listitem');
        this.invalidFields = form.locator('[aria-invalid="true"]');
        this.inlineErrors = form.locator('[id^="booking-"][id$="-error"]');
        this.backButton = form.getByRole('button', { name: /^(Back|Nazaj)$/ });
        this.continueButton = form.locator('button[type="submit"]');
    }

    fieldInput(field: DetailField): Locator {
        return {
            name: this.fullNameInput,
            email: this.emailInput,
            phone: this.phoneInput,
            consent: this.consentCheckbox
        }[field];
    }

    fieldError(field: DetailField): Locator {
        return this.page.locator(`#booking-${field}-error`);
    }

    async useExampleDetails(): Promise<void> {
        await this.exampleButton.click();
    }

    async fillFullName(name: string): Promise<void> {
        await this.fullNameInput.fill(name);
    }

    async fillEmail(email: string): Promise<void> {
        await this.emailInput.fill(email);
    }

    async enterTextWithFinalKeystroke(field: 'name' | 'email', value: string): Promise<void> {
        const input = this.fieldInput(field);
        // Let the browser apply maxlength to the final key at the end of the value.
        await input.fill(value.slice(0, -1));
        await input.press('End');
        await input.press(value.slice(-1));
    }

    async selectPhoneCountry(country: string): Promise<void> {
        await this.countryButton.click();
        const dialog = this.page.getByRole('dialog');
        await dialog.getByRole('searchbox').fill(country);
        await dialog.getByRole('listitem').getByRole('button', { name: country }).click();
    }

    async fillPhone(phone: string): Promise<void> {
        await this.phoneInput.fill(phone);
    }

    async fillDetails(details: { fullName: string; email: string; phone: string }): Promise<void> {
        await this.fillFullName(details.fullName);
        await this.fillEmail(details.email);
        await this.fillPhone(details.phone);
    }

    async setConsent(checked = true): Promise<void> {
        await this.consentCheckbox.setChecked(checked);
    }

    async increaseQuantity(): Promise<void> {
        await this.increaseButton.click();
    }

    async decreaseQuantity(): Promise<void> {
        await this.decreaseButton.click();
    }

    async clickBack(): Promise<void> {
        await this.backButton.click();
    }

    async clickContinue(): Promise<void> {
        await this.continueButton.click();
    }
}
