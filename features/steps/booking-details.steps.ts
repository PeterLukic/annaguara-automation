import { expect } from '@playwright/test';
import type { DataTable } from 'playwright-bdd';
import { When, Then, type FixtureContext } from '../support/fixtures';
import type { DetailField, PageBookingDetails } from '../../pageobjects/booking/PageBookingDetails';
import { boundaryValue, customerById } from '../../utils/bookingCustomers';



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

    await expect(pageManager.bookingDetails.fullNameInput).toHaveValue(customer.fullName);
    await expect(pageManager.bookingDetails.emailInput).toHaveValue(customer.email);
    await expect(pageManager.bookingDetails.countryButton).toHaveAccessibleName(
        `Phone number country: ${customer.country} (${dialCode})`
    );
    await expect(pageManager.bookingDetails.phoneInput).toHaveValue(customer.reviewPhone);
});

Then('the booking consent checkbox is unchecked', async ({ pageManager }: FixtureContext) => {
    await expect(pageManager.bookingDetails.consentCheckbox).toBeVisible();
    await expect(pageManager.bookingDetails.consentCheckbox).toBeChecked({ checked: false });
    await expect(pageManager.bookingDetails.continueButton).toBeEnabled();
});

Then('the only validation error for {word} is {string}',
    async ({ pageManager }: FixtureContext, field: DetailField, message: string) => {
        await expectValidationErrors(pageManager.bookingDetails, [[field, message]]);
    }
);

Then('the form shows exactly these validation errors', async ({ pageManager }: FixtureContext, table: DataTable) => {
    const errors = table.raw() as [DetailField, string][];
    await expectValidationErrors(pageManager.bookingDetails, errors);
    await expect(pageManager.bookingDetails.validationAlert).toContainText('Check these fields:');
    await expect(pageManager.bookingDetails.inlineErrors).toHaveCount(errors.length);
});

Then('the full name field has focus', async ({ pageManager }: FixtureContext) => {
    await expect(pageManager.bookingDetails.fullNameInput).toBeFocused();
});

When('I clear my full name, email and phone number', async ({ pageManager }: FixtureContext) => {
    await pageManager.bookingDetails.fillDetails({ fullName: '', email: '', phone: '' });
    await expect(pageManager.bookingDetails.fullNameInput).toHaveValue('');
    await expect(pageManager.bookingDetails.emailInput).toHaveValue('');
    await expect(pageManager.bookingDetails.phoneInput).toHaveValue('');
});

When('I restore the {word} for customer {string}',
    async ({ pageManager }: FixtureContext, field: 'name' | 'email' | 'phone', id: string) => {
        const customer = customerById(id);
        switch (field) {
            case 'name':
                await pageManager.bookingDetails.fillFullName(customer.fullName);
                break;
            case 'email':
                await pageManager.bookingDetails.fillEmail(customer.email);
                break;
            case 'phone':
                await pageManager.bookingDetails.fillPhone(customer.phone);
                break;
        }

        // After the first failed submission, each edit revalidates the form immediately.
        await expect(pageManager.bookingDetails.fieldError(field)).toHaveCount(0);
        await expect(pageManager.bookingDetails.fieldInput(field)).toHaveAttribute('aria-invalid', 'false');
    }
);

Then('I remain on Details without reaching Payment', async ({ pageManager }: FixtureContext) => {
    await expect(pageManager.bookingDetails.title).toBeVisible();
    await expect(pageManager.bookingAppointment.currentStep).toHaveText(/^2\.\s*Details$/);
    await expect(pageManager.bookingReview.title).toHaveCount(0);
});

Then('the customer details form has no validation errors', async ({ pageManager }: FixtureContext) => {
    await expect(pageManager.bookingDetails.title).toBeVisible();
    await expect(pageManager.bookingDetails.validationAlert).toHaveCount(0);
    await expect(pageManager.bookingDetails.inlineErrors).toHaveCount(0);
    await expect(pageManager.bookingDetails.invalidFields).toHaveCount(0);
});

When('I enter a {int}-letter name with {int} spaces on each side',
    async ({ pageManager }: FixtureContext, letters: number, padding: number) => {
        const spaces = ' '.repeat(padding);
        const name = spaces + 'A'.repeat(letters) + spaces;
        await pageManager.bookingDetails.fillFullName(name);
        await expect(pageManager.bookingDetails.fullNameInput).toHaveValue(name);
    }
);

When('I enter {string} as my email address', async ({ pageManager }: FixtureContext, email: string) => {
    await pageManager.bookingDetails.fillEmail(email);
    await expect(pageManager.bookingDetails.emailInput).toHaveValue(email);
});

When('I try to enter {int} characters in the {word} field',
    async ({ pageManager }: FixtureContext, length: number, field: 'name' | 'email') => {
        const value = boundaryValue(field, length);
        expect(value).toHaveLength(length);
        await pageManager.bookingDetails.enterTextWithFinalKeystroke(field, value);
    }
);

Then('the {word} field keeps exactly the first {int} of the {int} characters',
    async ({ pageManager }: FixtureContext, field: 'name' | 'email', limit: number, attempted: number) => {
        const input = pageManager.bookingDetails.fieldInput(field);
        const expected = boundaryValue(field, attempted).slice(0, limit);
        await expect(input).toHaveAttribute('maxlength', String(limit));
        await expect(input).toHaveValue(expected);
    }
);

When('I enter {string} with {string} selected as the phone country',
    async ({ pageManager }: FixtureContext, number: string, country: string) => {
        await pageManager.bookingDetails.fillPhone('');
        await pageManager.bookingDetails.selectPhoneCountry(country);
        await pageManager.bookingDetails.fillPhone(number);
    }
);

Then('the phone field shows {string} for {string}',
    async ({ pageManager }: FixtureContext, digits: string, country: string) => {
        await expect(pageManager.bookingDetails.countryButton).toHaveAccessibleName(`Phone number country: ${country}`);
        // Allow visual separators while checking every digit and the international prefix.
        const pattern = [...digits].map(char => char === '+' ? '\\+' : char).join('[\\s()-]*');
        await expect(pageManager.bookingDetails.phoneInput).toHaveValue(new RegExp(`^${pattern}$`));
    }
);
