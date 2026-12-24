import { expect } from '@playwright/test';
import { Then, When } from '../support/fixtures';
import type { DetailField } from '../../pageobjects/booking/PageBookingDetails';
import { boundaryValue, customerById } from '../../utils/bookingCustomers';

Then('the form shows the details for customer {string}', async ({ pageManager }, id: string) => {
    const details = pageManager.getPageBookingDetails();
    const customer = customerById(id);
    const dialCode = customer.reviewPhone.split(' ')[0];

    await expect(details.fullNameInput).toHaveValue(customer.fullName);
    await expect(details.emailInput).toHaveValue(customer.email);
    await expect(details.countryButton).toHaveAccessibleName(
        `Phone number country: ${customer.country} (${dialCode})`
    );
    await expect(details.phoneInput).toHaveValue(customer.reviewPhone);
});

Then('the booking consent checkbox is unchecked', async ({ pageManager }) => {
    const details = pageManager.getPageBookingDetails();
    await expect(details.consentCheckbox).toBeVisible();
    await expect(details.consentCheckbox).toBeChecked({ checked: false });
    await expect(details.continueButton).toBeEnabled();
});

Then('the only validation error for {word} is {string}',
    async ({ pageManager }, field: DetailField, message: string) => {
        const details = pageManager.getPageBookingDetails();
        const input = details.fieldInput(field);
        const error = details.fieldError(field);

        await expect(details.validationAlert).toBeVisible();
        await expect(details.validationMessages).toHaveText([message]);
        await expect(error).toBeVisible();
        await expect(error).toHaveText(message);
        await expect(details.invalidFields).toHaveCount(1);
        await expect(input).toHaveAttribute('aria-invalid', 'true');
        await expect(input).toHaveAccessibleDescription(message);
    }
);

Then('I remain on Details without reaching Payment', async ({ pageManager }) => {
    await expect(pageManager.getPageBookingDetails().title).toBeVisible();
    await expect(pageManager.getPageBookingAppointment().currentStep).toHaveText(/^2\.\s*Details$/);
    await expect(pageManager.getPageBookingPayment().title).toHaveCount(0);
});

Then('the customer details form has no validation errors', async ({ pageManager }) => {
    const details = pageManager.getPageBookingDetails();
    await expect(details.title).toBeVisible();
    await expect(details.validationAlert).toHaveCount(0);
    await expect(details.inlineErrors).toHaveCount(0);
    await expect(details.invalidFields).toHaveCount(0);
});

When('I enter a {int}-letter name with {int} spaces on each side',
    async ({ pageManager }, letters: number, padding: number) => {
        const details = pageManager.getPageBookingDetails();
        const spaces = ' '.repeat(padding);
        const name = spaces + 'A'.repeat(letters) + spaces;
        await details.fillFullName(name);
        await expect(details.fullNameInput).toHaveValue(name);
    }
);

When('I enter {string} as my email address', async ({ pageManager }, email: string) => {
    const details = pageManager.getPageBookingDetails();
    await details.fillEmail(email);
    await expect(details.emailInput).toHaveValue(email);
});

When('I try to enter {int} characters in the {word} field',
    async ({ pageManager }, length: number, field: 'name' | 'email') => {
        const value = boundaryValue(field, length);
        expect(value).toHaveLength(length);
        await pageManager.getPageBookingDetails().enterTextWithFinalKeystroke(field, value);
    }
);

Then('the {word} field keeps exactly the first {int} of the {int} characters',
    async ({ pageManager }, field: 'name' | 'email', limit: number, attempted: number) => {
        const input = pageManager.getPageBookingDetails().fieldInput(field);
        const expected = boundaryValue(field, attempted).slice(0, limit);
        await expect(input).toHaveAttribute('maxlength', String(limit));
        await expect(input).toHaveValue(expected);
    }
);

When('I enter {string} with {string} selected as the phone country',
    async ({ pageManager }, number: string, country: string) => {
        const details = pageManager.getPageBookingDetails();
        await details.fillPhone('');
        await details.selectPhoneCountry(country);
        await details.fillPhone(number);
    }
);

Then('the phone field shows {string} for {string}',
    async ({ pageManager }, digits: string, country: string) => {
        const details = pageManager.getPageBookingDetails();
        await expect(details.countryButton).toHaveAccessibleName(`Phone number country: ${country}`);
        // Allow visual separators while checking every digit and the international prefix.
        const pattern = [...digits].map(char => char === '+' ? '\\+' : char).join('[\\s()-]*');
        await expect(details.phoneInput).toHaveValue(new RegExp(`^${pattern}$`));
    }
);
