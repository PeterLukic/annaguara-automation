import { expect } from '@playwright/test';
import { Then } from '../support/fixtures';
import type { DetailField } from '../../pageobjects/booking/PageBookingDetails';
import { customerById } from '../../utils/bookingCustomers';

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
