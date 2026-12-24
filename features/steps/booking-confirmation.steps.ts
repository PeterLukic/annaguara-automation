import { expect } from '@playwright/test';
import { When, Then } from '../support/fixtures';
import customers from '../../testData/booking-customers.json';

function customerById(id: string) {
    const customer = customers.find(customer => customer.id === id);
    if (!customer) {
        throw new Error(`Missing fictional booking customer "${id}" in testData/booking-customers.json`);
    }
    return customer;
}

When('I enter the details for customer {string}', async ({ pageManager }, id: string) => {
    const details = pageManager.getPageBookingDetails();
    const customer = customerById(id);
    await details.selectPhoneCountry(customer.country);
    await details.fillDetails(customer);
});

When('I accept the booking consent', async ({ pageManager }) => {
    const details = pageManager.getPageBookingDetails();
    await details.setConsent();
    await expect(details.consentCheckbox).toBeChecked();
});

When('I continue from customer details', async ({ pageManager }) => {
    await pageManager.getPageBookingDetails().clickContinue();
});

Then('the payment step opens', async ({ pageManager }) => {
    await expect(pageManager.getPageBookingPayment().title).toBeVisible();
});

function paymentValue(method: string) {
    if (method === 'Pay by card') return 'card';
    if (method === 'Pay at appointment') return 'appointment';
    throw new Error(`Unknown booking payment method "${method}"`);
}

When('I choose {string} as the payment method', async ({ pageManager }, method: string) => {
    const payment = pageManager.getPageBookingPayment();
    const byCard = paymentValue(method) === 'card';
    const option = byCard ? payment.cardOption : payment.appointmentOption;
    await expect(option, `This booking requires the "${method}" option`).toBeVisible();
    await expect(option).toContainText(method);
    if (byCard) {
        await payment.selectPayByCard();
    } else {
        await payment.selectPayAtAppointment();
    }
});

Then('{string} is the selected payment method', async ({ pageManager }, method: string) => {
    const payment = pageManager.getPageBookingPayment();
    await expect(payment.selectedMethod).toHaveValue(paymentValue(method));
    await expect(payment.continueButton).toBeEnabled();
});

When('I continue to review', async ({ pageManager }) => {
    await pageManager.getPageBookingPayment().clickContinue();
});

Then('the review shows the selected appointment and total price', async ({ pageManager, bookingState }) => {
    const { service, appointment } = bookingState;
    if (!service || !appointment) {
        throw new Error('Verify the selected service and appointment summary before reviewing the booking.');
    }

    const review = pageManager.getPageBookingReview();
    await expect(review.title).toBeVisible();
    await expect(review.serviceName).toHaveText(service.name);
    await expect(review.serviceDuration).toHaveText(`${service.minutes} min`);
    await expect(review.appointmentDateTime).toHaveText(appointment.dateTime, { useInnerText: true });
    await expect(review.totalPrice).toHaveText(appointment.price);
});

Then('the review shows the details for customer {string}', async ({ pageManager }, id: string) => {
    const review = pageManager.getPageBookingReview();
    const customer = customerById(id);
    await expect(review.fullName).toHaveText(customer.fullName);
    await expect(review.email).toHaveText(customer.email);
    await expect(review.phone).toHaveText(customer.reviewPhone);
});

Then('the review shows {string} as the payment method', async ({ pageManager }, method: string) => {
    await expect(pageManager.getPageBookingReview().paymentMethod).toHaveText(method);
});

When('I confirm the simulated booking', async ({ pageManager }) => {
    const review = pageManager.getPageBookingReview();
    await expect(review.confirmButton).toBeEnabled();
    await review.clickConfirmBooking();
});

Then('my reservation is automatically confirmed', async ({ pageManager }) => {
    const review = pageManager.getPageBookingReview();
    await expect(review.confirmedTitle).toBeVisible();
    await expect(review.reservationStatus).toHaveText('Confirmed');
});

Then('the simulated card payment succeeds', async ({ pageManager }) => {
    const review = pageManager.getPageBookingReview();
    await expect(review.confirmationMessage).toBeVisible();
    await expect(review.confirmationMessage).toContainText(
        'The simulated card payment succeeded, so this example reservation was confirmed automatically.'
    );
});

Then('my reservation is pending approval', async ({ pageManager }) => {
    const review = pageManager.getPageBookingReview();
    await expect(review.pendingTitle).toBeVisible();
    await expect(review.reservationStatus).toHaveText('Pending');
    await expect(review.confirmationMessage).toBeVisible();
    await expect(review.confirmationMessage).toContainText(
        'This example reservation is waiting for administrator confirmation.'
    );
});

Then('the payment of {string} remains due at the appointment', async ({ pageManager }, amount: string) => {
    const review = pageManager.getPageBookingReview();
    await expect(review.confirmationMessage).toContainText('Payment remains due at the appointment');
    await expect(review.paymentMethod).toHaveText('Pay at appointment');
    await expect(review.totalPrice).toHaveText(amount);
});

Then('I receive a booking reference', async ({ pageManager }) => {
    const review = pageManager.getPageBookingReview();
    await expect(review.bookingReference).toBeVisible();
    await expect(review.bookingReference).toHaveText(/^DEMO-\d+$/);
});
