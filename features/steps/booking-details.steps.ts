import { expect } from '@playwright/test';
import type { DataTable } from 'playwright-bdd';
import { Then, When } from '../support/fixtures';
import type { DetailField, PageBookingDetails } from '../../pageobjects/booking/PageBookingDetails';
import { boundaryValue, customerById } from '../../utils/bookingCustomers';
import { PageManager } from '../../pageobjects/PageManager';

type FixtureContext = {
    pageManager: PageManager;
};

const pageBookingDetails = (pageManager: PageManager): PageBookingDetails => pageManager.getPageBookingDetails();

Then('the form shows the details for customer {string}', async ({ pageManager }, id: string) => {
    const customer = customerById(id);
    const dialCode = customer.reviewPhone.split(' ')[0];

    await expect(pageBookingDetails(pageManager).fullNameInput).toHaveValue(customer.fullName);
    await expect(pageBookingDetails(pageManager).emailInput).toHaveValue(customer.email);
    await expect(pageBookingDetails(pageManager).countryButton).toHaveAccessibleName(
        `Phone number country: ${customer.country} (${dialCode})`
    );
    await expect(pageBookingDetails(pageManager).phoneInput).toHaveValue(customer.reviewPhone);
});

Then('the booking consent checkbox is unchecked', async ({ pageManager }) => {
    await expect(pageBookingDetails(pageManager).consentCheckbox).toBeVisible();
    await expect(pageBookingDetails(pageManager).consentCheckbox).toBeChecked({ checked: false });
    await expect(pageBookingDetails(pageManager).continueButton).toBeEnabled();
});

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

Then('the only validation error for {word} is {string}',
    async ({ pageManager }, field: DetailField, message: string) => {
        await expectValidationErrors(pageManager.getPageBookingDetails(), [[field, message]]);
    }
);

Then('the form shows exactly these validation errors', async ({ pageManager }, table: DataTable) => {
    const errors = table.raw() as [DetailField, string][];
    await expectValidationErrors(pageManager.getPageBookingDetails(), errors);
    await expect(pageBookingDetails(pageManager).validationAlert).toContainText('Check these fields:');
    await expect(pageBookingDetails(pageManager).inlineErrors).toHaveCount(errors.length);
});

Then('the full name field has focus', async ({ pageManager }) => {
    await expect(pageBookingDetails(pageManager).fullNameInput).toBeFocused();
});

When('I clear my full name, email and phone number', async ({ pageManager }) => {
    const details = pageManager.getPageBookingDetails();
    await details.fillDetails({ fullName: '', email: '', phone: '' });
    await expect(pageBookingDetails(pageManager).fullNameInput).toHaveValue('');
    await expect(pageBookingDetails(pageManager).emailInput).toHaveValue('');
    await expect(pageBookingDetails(pageManager).phoneInput).toHaveValue('');
});

When('I restore the {word} for customer {string}',
    async ({ pageManager }, field: 'name' | 'email' | 'phone', id: string) => {
        const details = pageManager.getPageBookingDetails();
        const customer = customerById(id);
        switch (field) {
            case 'name': await details.fillFullName(customer.fullName); break;
            case 'email': await details.fillEmail(customer.email); break;
            case 'phone': await details.fillPhone(customer.phone); break;
        }

        // After the first failed submission, each edit revalidates the form immediately.
        await expect(details.fieldError(field)).toHaveCount(0);
        await expect(details.fieldInput(field)).toHaveAttribute('aria-invalid', 'false');
    }
);

Then('I remain on Details without reaching Payment', async ({ pageManager }) => {
    await expect(pageManager.getPageBookingDetails().title).toBeVisible();
    await expect(pageManager.getPageBookingAppointment().currentStep).toHaveText(/^2\.\s*Details$/);
    await expect(pageManager.getPageBookingPayment().title).toHaveCount(0);
});

Then('the customer details form has no validation errors', async ({ pageManager }) => {
    await expect(pageBookingDetails(pageManager).title).toBeVisible();
    await expect(pageBookingDetails(pageManager).validationAlert).toHaveCount(0);
    await expect(pageBookingDetails(pageManager).inlineErrors).toHaveCount(0);
    await expect(pageBookingDetails(pageManager).invalidFields).toHaveCount(0);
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
    await pageBookingDetails(pageManager).fillEmail(email);
    await expect(pageBookingDetails(pageManager).emailInput).toHaveValue(email);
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
        //const details = pageManager.getPageBookingDetails();
        await expect(pageBookingDetails(pageManager).countryButton).toHaveAccessibleName(`Phone number country: ${country}`);
        // Allow visual separators while checking every digit and the international prefix.
        const pattern = [...digits].map(char => char === '+' ? '\\+' : char).join('[\\s()-]*');
        await expect(pageBookingDetails(pageManager).phoneInput).toHaveValue(new RegExp(`^${pattern}$`));
    }
);
