import { expect } from '@playwright/test';
import type { DataTable } from 'playwright-bdd';
import { When, Then, type FixtureContext } from '../support/fixtures';
import type { PageManager } from '../../pageobjects/PageManager';
import type { DetailField, PageBookingDetails } from '../../pageobjects/booking/PageBookingDetails';
import type { PageBookingAppointment } from '../../pageobjects/booking/PageBookingAppointment';
import type { PageBookingPayment } from '../../pageobjects/booking/PageBookingPayment';
import { boundaryValue, customerById } from '../../utils/bookingCustomers';

const pageBookingDetails = (pageManager: PageManager): PageBookingDetails =>
    pageManager.getPageBookingDetails();

const pageBookingAppointment = (pageManager: PageManager): PageBookingAppointment =>
    pageManager.getPageBookingAppointment();

const pageBookingPayment = (pageManager: PageManager): PageBookingPayment =>
    pageManager.getPageBookingPayment();

async function expectValidationErrors(details: PageBookingDetails, errors: [DetailField, string][]) {
    await expect(details.validationAlert).toBeVisible();
    await expect(details.validationMessages).toHaveText(errors.map(([, message]) => message));
    await expect(details.invalidFields).toHaveCount(errors.length);

    for (const [field, message] of errors) {
        const input = details.fieldInput(field);
        const error = details.fieldError(field);
        await expect(error).toBeVisible();
        await expect(error).toHaveText(message);
        await expect(input).toHaveAttribute('aria-invalid', 'true');
        await expect(input).toHaveAccessibleDescription(message);
    }
}

Then('the form shows the details for customer {string}', async ({ pageManager }: FixtureContext, id: string) => {
    const customer = customerById(id);
    const dialCode = customer.reviewPhone.split(' ')[0];

    await expect(pageBookingDetails(pageManager).fullNameInput).toHaveValue(customer.fullName);
    await expect(pageBookingDetails(pageManager).emailInput).toHaveValue(customer.email);
    await expect(pageBookingDetails(pageManager).countryButton).toHaveAccessibleName(
        `Phone number country: ${customer.country} (${dialCode})`
    );
    await expect(pageBookingDetails(pageManager).phoneInput).toHaveValue(customer.reviewPhone);
});

Then('the booking consent checkbox is unchecked', async ({ pageManager }: FixtureContext) => {
    await expect(pageBookingDetails(pageManager).consentCheckbox).toBeVisible();
    await expect(pageBookingDetails(pageManager).consentCheckbox).toBeChecked({ checked: false });
    await expect(pageBookingDetails(pageManager).continueButton).toBeEnabled();
});

Then('the only validation error for {word} is {string}',
    async ({ pageManager }: FixtureContext, field: DetailField, message: string) => {
        await expectValidationErrors(pageBookingDetails(pageManager), [[field, message]]);
    }
);

Then('the form shows exactly these validation errors', async ({ pageManager }: FixtureContext, table: DataTable) => {
    const errors = table.raw() as [DetailField, string][];
    await expectValidationErrors(pageBookingDetails(pageManager), errors);
    await expect(pageBookingDetails(pageManager).validationAlert).toContainText('Check these fields:');
    await expect(pageBookingDetails(pageManager).inlineErrors).toHaveCount(errors.length);
});

Then('the full name field has focus', async ({ pageManager }: FixtureContext) => {
    await expect(pageBookingDetails(pageManager).fullNameInput).toBeFocused();
});

When('I clear my full name, email and phone number', async ({ pageManager }: FixtureContext) => {
    await pageBookingDetails(pageManager).fillDetails({ fullName: '', email: '', phone: '' });
    await expect(pageBookingDetails(pageManager).fullNameInput).toHaveValue('');
    await expect(pageBookingDetails(pageManager).emailInput).toHaveValue('');
    await expect(pageBookingDetails(pageManager).phoneInput).toHaveValue('');
});

When('I restore the {word} for customer {string}',
    async ({ pageManager }: FixtureContext, field: 'name' | 'email' | 'phone', id: string) => {
        const customer = customerById(id);
        switch (field) {
            case 'name':
                await pageBookingDetails(pageManager).fillFullName(customer.fullName);
                break;
            case 'email':
                await pageBookingDetails(pageManager).fillEmail(customer.email);
                break;
            case 'phone':
                await pageBookingDetails(pageManager).fillPhone(customer.phone);
                break;
        }

        // After the first failed submission, each edit revalidates the form immediately.
        await expect(pageBookingDetails(pageManager).fieldError(field)).toHaveCount(0);
        await expect(pageBookingDetails(pageManager).fieldInput(field)).toHaveAttribute('aria-invalid', 'false');
    }
);

Then('I remain on Details without reaching Payment', async ({ pageManager }: FixtureContext) => {
    await expect(pageBookingDetails(pageManager).title).toBeVisible();
    await expect(pageBookingAppointment(pageManager).currentStep).toHaveText(/^2\.\s*Details$/);
    await expect(pageBookingPayment(pageManager).title).toHaveCount(0);
});

Then('the customer details form has no validation errors', async ({ pageManager }: FixtureContext) => {
    await expect(pageBookingDetails(pageManager).title).toBeVisible();
    await expect(pageBookingDetails(pageManager).validationAlert).toHaveCount(0);
    await expect(pageBookingDetails(pageManager).inlineErrors).toHaveCount(0);
    await expect(pageBookingDetails(pageManager).invalidFields).toHaveCount(0);
});

When('I enter a {int}-letter name with {int} spaces on each side',
    async ({ pageManager }: FixtureContext, letters: number, padding: number) => {
        const spaces = ' '.repeat(padding);
        const name = spaces + 'A'.repeat(letters) + spaces;
        await pageBookingDetails(pageManager).fillFullName(name);
        await expect(pageBookingDetails(pageManager).fullNameInput).toHaveValue(name);
    }
);

When('I enter {string} as my email address', async ({ pageManager }: FixtureContext, email: string) => {
    await pageBookingDetails(pageManager).fillEmail(email);
    await expect(pageBookingDetails(pageManager).emailInput).toHaveValue(email);
});

When('I try to enter {int} characters in the {word} field',
    async ({ pageManager }: FixtureContext, length: number, field: 'name' | 'email') => {
        const value = boundaryValue(field, length);
        expect(value).toHaveLength(length);
        await pageBookingDetails(pageManager).enterTextWithFinalKeystroke(field, value);
    }
);

Then('the {word} field keeps exactly the first {int} of the {int} characters',
    async ({ pageManager }: FixtureContext, field: 'name' | 'email', limit: number, attempted: number) => {
        const input = pageBookingDetails(pageManager).fieldInput(field);
        const expected = boundaryValue(field, attempted).slice(0, limit);
        await expect(input).toHaveAttribute('maxlength', String(limit));
        await expect(input).toHaveValue(expected);
    }
);

When('I enter {string} with {string} selected as the phone country',
    async ({ pageManager }: FixtureContext, number: string, country: string) => {
        await pageBookingDetails(pageManager).fillPhone('');
        await pageBookingDetails(pageManager).selectPhoneCountry(country);
        await pageBookingDetails(pageManager).fillPhone(number);
    }
);

Then('the phone field shows {string} for {string}',
    async ({ pageManager }: FixtureContext, digits: string, country: string) => {
        await expect(pageBookingDetails(pageManager).countryButton).toHaveAccessibleName(`Phone number country: ${country}`);
        // Allow visual separators while checking every digit and the international prefix.
        const pattern = [...digits].map(char => char === '+' ? '\\+' : char).join('[\\s()-]*');
        await expect(pageBookingDetails(pageManager).phoneInput).toHaveValue(new RegExp(`^${pattern}$`));
    }
);
