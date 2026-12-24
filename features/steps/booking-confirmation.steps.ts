import { expect } from '@playwright/test';
import { When, Then } from '../support/fixtures';
import type { PageBooking } from '../../pageobjects/PageBooking';
import customers from '../../testData/booking-customers.json';

function customerById(id: string) {
    const customer = customers.find(customer => customer.id === id);
    if (!customer) {
        throw new Error(`Missing fictional booking customer "${id}" in testData/booking-customers.json`);
    }
    return customer;
}

async function expectFreeGroupSummary(booking: PageBooking, service: string, minutes: number) {
    await expect(booking.serviceName).toHaveText(service);
    await expect(booking.serviceDuration).toHaveText(`${minutes} min`);
    await expect(booking.pricePerParticipant).toHaveText('€0.00');
    await expect(booking.totalPrice).toHaveText('Free');
}

Then('the selected group service {string} is free and lasts {int} minutes',
    async ({ pageManager, bookingState }, service: string, minutes: number) => {
        const appointment = pageManager.getPageBookingAppointment();

        await expect(appointment.selectedService).toHaveCount(1);
        await expect(appointment.selectedService).toHaveAccessibleName(
            `${service} Duration ${minutes} min Price per participant Free`
        );
        await expectFreeGroupSummary(pageManager.getPageBooking(), service, minutes);
        bookingState.service = { name: service, minutes };
    }
);

When('I choose an available group appointment on a future date', async ({ pageManager }) => {
    const appointment = pageManager.getPageBookingAppointment();
    const found = await appointment.selectFutureDateWithTime();
    if (!found) {
        throw new Error('Missing S4 precondition. The free group has no available future appointment.');
    }
    await appointment.selectFirstAvailableTime();
});

Then('the summary shows the selected group appointment as free', async ({ pageManager, bookingState }) => {
    const appointment = pageManager.getPageBookingAppointment();
    const booking = pageManager.getPageBooking();
    const { service } = bookingState;
    if (!service) throw new Error('Verify the free group service before checking its appointment.');

    const date = await appointment.getSelectedDate();
    await expect(appointment.selectedTime).toBeVisible();
    await expect(appointment.selectedTime).toContainText(/[1-9]\d* places? remaining\./);
    const slot = await appointment.getSelectedGroupTime();
    expect(slot.minutes, 'Selected group appointment duration in minutes').toBe(service.minutes);

    const dateTime = `${date} ${slot.range}`;
    await expect(booking.appointmentDateTime).toHaveText(dateTime, { useInnerText: true });
    await expectFreeGroupSummary(booking, service.name, service.minutes);
    bookingState.appointment = { dateTime, price: 'Free' };
});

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

Then('I go directly from Details to Review without a Payment step', async ({ pageManager }) => {
    await expect(pageManager.getPageBookingReview().title).toBeVisible();
    await expect(pageManager.getPageBooking().progressSteps).toHaveText([
        /^1\.\s*Appointment$/, /^2\.\s*Details$/, /^3\.\s*Review$/
    ]);
    await expect(pageManager.getPageBookingAppointment().currentStep).toHaveText(/^3\.\s*Review$/);
    await expect(pageManager.getPageBookingPayment().title).toHaveCount(0);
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
    const price = appointment.price === 'Free' ? review.freeLabel : review.totalPrice;
    await expect(price).toHaveText(appointment.price);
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

Then('no payment is required and no payment method is offered', async ({ pageManager }) => {
    const review = pageManager.getPageBookingReview();
    const payment = pageManager.getPageBookingPayment();
    await expect(review.pricePerParticipant).toHaveText('€0.00');
    await expect(review.freePriceSummary).toBeVisible();
    await expect(review.freePriceSummary).toHaveText(/^Total price\s+€0\.00\s*Free\s*No payment is required\.$/);
    await expect(review.paymentMethod).toHaveCount(0);
    await expect(review.policyToggle).toHaveCount(0);
    await expect(payment.cardOption).toHaveCount(0);
    await expect(payment.appointmentOption).toHaveCount(0);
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

Then('my reservation is pending approval', async ({ pageManager, bookingState }) => {
    const review = pageManager.getPageBookingReview();
    await expect(review.pendingTitle).toBeVisible();
    await expect(review.reservationStatus).toHaveText('Pending');
    await expect(review.confirmationMessage).toBeVisible();
    const pendingMessage = bookingState.appointment?.price === 'Free'
        ? 'This free example reservation is waiting for administrator confirmation.'
        : 'This example reservation is waiting for administrator confirmation.';
    await expect(review.confirmationMessage).toContainText(pendingMessage);
});

Then('the confirmation states that no payment record was created', async ({ pageManager }) => {
    await expect(pageManager.getPageBookingReview().confirmationMessage).toContainText(
        'No payment record was created and no email was sent.'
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
