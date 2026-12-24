import { expect } from '@playwright/test';
import { When, Then, type FixtureContext } from '../support/fixtures';
import type { PageBooking } from '../../pageobjects/PageBooking';
import { customerById } from '../../utils/bookingCustomers';



async function expectFreeGroupSummary(booking: PageBooking, service: string, minutes: number) {
    await expect(booking.serviceName).toHaveText(service);
    await expect(booking.serviceDuration).toHaveText(`${minutes} min`);
    await expect(booking.pricePerParticipant).toHaveText('€0.00');
    await expect(booking.totalPrice).toHaveText('Free');
}

function paymentValue(method: string) {
    if (method === 'Pay by card') return 'card';
    if (method === 'Pay at appointment') return 'appointment';
    throw new Error(`Unknown booking payment method "${method}"`);
}

Then('the selected group service {string} is free and lasts {int} minutes',
    async ({ pageManager, bookingState }: FixtureContext, service: string, minutes: number) => {
        await expect(pageManager.bookingAppointment.selectedService).toHaveCount(1);
        await expect(pageManager.bookingAppointment.selectedService).toHaveAccessibleName(
            `${service} Duration ${minutes} min Price per participant Free`
        );        await expectFreeGroupSummary(pageManager.booking, service, minutes);
        bookingState.service = { name: service, minutes };
    }
);

When('I choose an available (group )appointment on a future date', async ({ pageManager, bookingState }: FixtureContext) => {
    const found = await pageManager.bookingAppointment.selectFutureDateWithTime();
    if (!found) {
        throw new Error(`No available future appointment for ${bookingState.service?.name ?? 'the selected service'}.`);
    }
    await pageManager.bookingAppointment.selectFirstAvailableTime();
});

Then('the summary shows the selected group appointment as free', async ({ pageManager, bookingState }: FixtureContext) => {
    const { service } = bookingState;
    if (!service) throw new Error('Verify the free group service before checking its appointment.');

    const date = await pageManager.bookingAppointment.getSelectedDate();
    await expect(pageManager.bookingAppointment.selectedTime).toBeVisible();
    await expect(pageManager.bookingAppointment.selectedTime).toContainText(/[1-9]\d* places? remaining\./);
    const slot = await pageManager.bookingAppointment.getSelectedGroupTime();
    expect(slot.minutes, 'Selected group appointment duration in minutes').toBe(service.minutes);

    const dateTime = `${date} ${slot.range}`;
    await expect(pageManager.booking.appointmentDateTime).toHaveText(dateTime, { useInnerText: true });
    await expectFreeGroupSummary(pageManager.booking, service.name, service.minutes);
    bookingState.appointment = { dateTime, price: 'Free' };
});

When('I enter the details for customer {string}', async ({ pageManager }: FixtureContext, id: string) => {
    const customer = customerById(id);
    await pageManager.bookingDetails.selectPhoneCountry(customer.country);
    await pageManager.bookingDetails.fillDetails(customer);
});

When('I accept the booking consent', async ({ pageManager }: FixtureContext) => {
    await pageManager.bookingDetails.setConsent();
    await expect(pageManager.bookingDetails.consentCheckbox).toBeChecked();
});

When('I continue from customer details', async ({ pageManager }: FixtureContext) => {
    await pageManager.bookingDetails.clickContinue();
});

Then('the payment step opens', async ({ pageManager }: FixtureContext) => {
    await expect(pageManager.bookingPayment.title).toBeVisible();
});

When('I choose {string} as the payment method', async ({ pageManager }: FixtureContext, method: string) => {
    const byCard = paymentValue(method) === 'card';
    const option = byCard
        ? pageManager.bookingPayment.cardOption
        : pageManager.bookingPayment.appointmentOption;
    await expect(option, `This booking requires the "${method}" option`).toBeVisible();
    await expect(option).toContainText(method);
    if (byCard) {
        await pageManager.bookingPayment.selectPayByCard();
    } else {
        await pageManager.bookingPayment.selectPayAtAppointment();
    }
});

Then('{string} is the selected payment method', async ({ pageManager }: FixtureContext, method: string) => {
    await expect(pageManager.bookingPayment.selectedMethod).toHaveValue(paymentValue(method));
    await expect(pageManager.bookingPayment.continueButton).toBeEnabled();
});

When('I continue to review', async ({ pageManager }: FixtureContext) => {
    await pageManager.bookingPayment.clickContinue();
});

Then('I go directly from Details to Review without a Payment step', async ({ pageManager }: FixtureContext) => {
    await expect(pageManager.bookingReview.title).toBeVisible();
    await expect(pageManager.booking.progressSteps).toHaveText([
        /^1\.\s*Appointment$/, /^2\.\s*Details$/, /^3\.\s*Review$/
    ]);
    await expect(pageManager.bookingAppointment.currentStep).toHaveText(/^3\.\s*Review$/);
    await expect(pageManager.bookingPayment.title).toHaveCount(0);
});

Then('the review shows the selected appointment and total price', async ({ pageManager, bookingState }: FixtureContext) => {
    const { service, appointment } = bookingState;
    if (!service || !appointment) {
        throw new Error('Verify the selected service and appointment summary before reviewing the booking.');
    }

    await expect(pageManager.bookingReview.title).toBeVisible();
    await expect(pageManager.bookingReview.serviceName).toHaveText(service.name);
    await expect(pageManager.bookingReview.serviceDuration).toHaveText(`${service.minutes} min`);
    await expect(pageManager.bookingReview.appointmentDateTime).toHaveText(appointment.dateTime, { useInnerText: true });
    const price = appointment.price === 'Free'
        ? pageManager.bookingReview.freeLabel
        : pageManager.bookingReview.totalPrice;
    await expect(price).toHaveText(appointment.price);
});

Then('the review shows the details for customer {string}', async ({ pageManager }: FixtureContext, id: string) => {
    const customer = customerById(id);
    await expect(pageManager.bookingReview.fullName).toHaveText(customer.fullName);
    await expect(pageManager.bookingReview.email).toHaveText(customer.email);
    await expect(pageManager.bookingReview.phone).toHaveText(customer.reviewPhone);
});

Then('the review shows {string} as the payment method', async ({ pageManager }: FixtureContext, method: string) => {
    await expect(pageManager.bookingReview.paymentMethod).toHaveText(method);
});

Then('no payment is required and no payment method is offered', async ({ pageManager }: FixtureContext) => {
    await expect(pageManager.bookingReview.pricePerParticipant).toHaveText('€0.00');
    await expect(pageManager.bookingReview.freePriceSummary).toBeVisible();
    await expect(pageManager.bookingReview.freePriceSummary).toHaveText(/^Total price\s+€0\.00\s*Free\s*No payment is required\.$/);
    await expect(pageManager.bookingReview.paymentMethod).toHaveCount(0);
    await expect(pageManager.bookingReview.policyToggle).toHaveCount(0);
    await expect(pageManager.bookingPayment.cardOption).toHaveCount(0);
    await expect(pageManager.bookingPayment.appointmentOption).toHaveCount(0);
});

When('I confirm the simulated booking', async ({ pageManager }: FixtureContext) => {
    await expect(pageManager.bookingReview.confirmButton).toBeEnabled();
    await pageManager.bookingReview.clickConfirmBooking();
});

Then('my reservation is automatically confirmed', async ({ pageManager }: FixtureContext) => {
    await expect(pageManager.bookingReview.confirmedTitle).toBeVisible();
    await expect(pageManager.bookingReview.reservationStatus).toHaveText('Confirmed');
});

Then('the simulated card payment succeeds', async ({ pageManager }: FixtureContext) => {
    await expect(pageManager.bookingReview.confirmationMessage).toBeVisible();
    await expect(pageManager.bookingReview.confirmationMessage).toContainText(
        'The simulated card payment succeeded, so this example reservation was confirmed automatically.'
    );
});

Then('my reservation is pending approval', async ({ pageManager, bookingState }: FixtureContext) => {
    await expect(pageManager.bookingReview.pendingTitle).toBeVisible();
    await expect(pageManager.bookingReview.reservationStatus).toHaveText('Pending');
    await expect(pageManager.bookingReview.confirmationMessage).toBeVisible();
    const pendingMessage = bookingState.appointment?.price === 'Free'
        ? 'This free example reservation is waiting for administrator confirmation.'
        : 'This example reservation is waiting for administrator confirmation.';
    await expect(pageManager.bookingReview.confirmationMessage).toContainText(pendingMessage);
});

Then('the confirmation states that no payment record was created', async ({ pageManager }: FixtureContext) => {
    await expect(pageManager.bookingReview.confirmationMessage).toContainText(
        'No payment record was created and no email was sent.'
    );
});

Then('the payment of {string} remains due at the appointment', async ({ pageManager }: FixtureContext, amount: string) => {
    await expect(pageManager.bookingReview.confirmationMessage).toContainText('Payment remains due at the appointment');
    await expect(pageManager.bookingReview.paymentMethod).toHaveText('Pay at appointment');
    await expect(pageManager.bookingReview.totalPrice).toHaveText(amount);
});

Then('I receive a booking reference', async ({ pageManager }: FixtureContext) => {
    await expect(pageManager.bookingReview.bookingReference).toBeVisible();
    await expect(pageManager.bookingReview.bookingReference).toHaveText(/^DEMO-\d+$/);
});
