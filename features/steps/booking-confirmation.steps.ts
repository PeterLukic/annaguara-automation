import { expect } from '@playwright/test';
import { When, Then } from '../support/fixtures';
import { customerById } from '../../utils/bookingCustomers';
import { PageManager } from '../../pageobjects/PageManager';
import { PageBooking } from '../../pageobjects/PageBooking';
import { PageBookingAppointment } from '../../pageobjects/booking/PageBookingAppointment';
import { PageBookingDetails } from '../../pageobjects/booking/PageBookingDetails';
import { PageBookingPayment } from '../../pageobjects/booking/PageBookingPayment';
import { PageBookingReview } from '../../pageobjects/booking/PageBookingReview';

type FixtureContext = {
    pageManager: PageManager;
};

const pageBooking = (pageManager: PageManager): PageBooking => pageManager.getPageBooking();
const pageBookingAppointment = (pageManager: PageManager): PageBookingAppointment => pageManager.getPageBookingAppointment();
const pageBookingDetails = (pageManager: PageManager): PageBookingDetails => pageManager.getPageBookingDetails();
const pageBookingPayment = (pageManager: PageManager): PageBookingPayment => pageManager.getPageBookingPayment();
const pageBookingReview = (pageManager: PageManager): PageBookingReview => pageManager.getPageBookingReview();


async function expectFreeGroupSummary(booking: PageBooking, service: string, minutes: number) {
    await expect(booking.serviceName).toHaveText(service);
    await expect(booking.serviceDuration).toHaveText(`${minutes} min`);
    await expect(booking.pricePerParticipant).toHaveText('€0.00');
    await expect(booking.totalPrice).toHaveText('Free');
}

Then('the selected group service {string} is free and lasts {int} minutes',
    async ({ pageManager, bookingState }, service: string, minutes: number) => {

        await expect(pageBookingAppointment(pageManager).selectedService).toHaveCount(1);
        await expect(pageBookingAppointment(pageManager).selectedService).toHaveAccessibleName(
            `${service} Duration ${minutes} min Price per participant Free`
        );
        await expectFreeGroupSummary(pageManager.getPageBooking(), service, minutes);
        bookingState.service = { name: service, minutes };
    }
);

When('I choose an available (group )appointment on a future date', async ({ pageManager, bookingState }) => {
    const found = await pageBookingAppointment(pageManager).selectFutureDateWithTime();
    if (!found) {
        throw new Error(`No available future appointment for ${bookingState.service?.name ?? 'the selected service'}.`);
    }
    await pageBookingAppointment(pageManager).selectFirstAvailableTime();
});

Then('the summary shows the selected group appointment as free', async ({ pageManager, bookingState }) => {
    const { service } = bookingState;
    if (!service) throw new Error('Verify the free group service before checking its appointment.');

    const date = await pageBookingAppointment(pageManager).getSelectedDate();
    await expect(pageBookingAppointment(pageManager).selectedTime).toBeVisible();
    await expect(pageBookingAppointment(pageManager).selectedTime).toContainText(/[1-9]\d* places? remaining\./);
    const slot = await pageBookingAppointment(pageManager).getSelectedGroupTime();
    expect(slot.minutes, 'Selected group appointment duration in minutes').toBe(service.minutes);

    const dateTime = `${date} ${slot.range}`;
    await expect(pageBooking(pageManager).appointmentDateTime).toHaveText(dateTime, { useInnerText: true });
    await expectFreeGroupSummary(pageBooking(pageManager), service.name, service.minutes);
    bookingState.appointment = { dateTime, price: 'Free' };
});

When('I enter the details for customer {string}', async ({ pageManager }, id: string) => {
    const customer = customerById(id);
    await pageBookingDetails(pageManager).selectPhoneCountry(customer.country);
    await pageBookingDetails(pageManager).fillDetails(customer);
});

When('I accept the booking consent', async ({ pageManager }) => {
    await pageBookingDetails(pageManager).setConsent();
    await expect(pageBookingDetails(pageManager).consentCheckbox).toBeChecked();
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
    const byCard = paymentValue(method) === 'card';
    const option = byCard ? pageBookingPayment(pageManager).cardOption : pageBookingPayment(pageManager).appointmentOption;
    await expect(option, `This booking requires the "${method}" option`).toBeVisible();
    await expect(option).toContainText(method);
    if (byCard) {
        await pageBookingPayment(pageManager).selectPayByCard();
    } else {
        await pageBookingPayment(pageManager).selectPayAtAppointment();
    }
});

Then('{string} is the selected payment method', async ({ pageManager }, method: string) => {
    await expect(pageBookingPayment(pageManager).selectedMethod).toHaveValue(paymentValue(method));
    await expect(pageBookingPayment(pageManager).continueButton).toBeEnabled();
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
    const customer = customerById(id);
    await expect(pageBookingReview(pageManager).fullName).toHaveText(customer.fullName);
    await expect(pageBookingReview(pageManager).email).toHaveText(customer.email);
    await expect(pageBookingReview(pageManager).phone).toHaveText(customer.reviewPhone);
});

Then('the review shows {string} as the payment method', async ({ pageManager }, method: string) => {
    await expect(pageBookingReview(pageManager).paymentMethod).toHaveText(method);
});

Then('no payment is required and no payment method is offered', async ({ pageManager }) => {
    await expect(pageBookingReview(pageManager).pricePerParticipant).toHaveText('€0.00');
    await expect(pageBookingReview(pageManager).freePriceSummary).toBeVisible();
    await expect(pageBookingReview(pageManager).freePriceSummary).toHaveText(/^Total price\s+€0\.00\s*Free\s*No payment is required\.$/);
    await expect(pageBookingReview(pageManager).paymentMethod).toHaveCount(0);
    await expect(pageBookingReview(pageManager).policyToggle).toHaveCount(0);
    await expect(pageBookingPayment(pageManager).cardOption).toHaveCount(0);
    await expect(pageBookingPayment(pageManager).appointmentOption).toHaveCount(0);
});

When('I confirm the simulated booking', async ({ pageManager }) => {
    const review = pageManager.getPageBookingReview();
    await expect(review.confirmButton).toBeEnabled();
    await review.clickConfirmBooking();
});

Then('my reservation is automatically confirmed', async ({ pageManager }) => {
    await expect(pageBookingReview(pageManager).confirmedTitle).toBeVisible();
    await expect(pageBookingReview(pageManager).reservationStatus).toHaveText('Confirmed');
});

Then('the simulated card payment succeeds', async ({ pageManager }) => {
    await expect(pageBookingReview(pageManager).confirmationMessage).toBeVisible();
    await expect(pageBookingReview(pageManager).confirmationMessage).toContainText(
        'The simulated card payment succeeded, so this example reservation was confirmed automatically.'
    );
});

Then('my reservation is pending approval', async ({ pageManager, bookingState }) => {
    await expect(pageBookingReview(pageManager).pendingTitle).toBeVisible();
    await expect(pageBookingReview(pageManager).reservationStatus).toHaveText('Pending');
    await expect(pageBookingReview(pageManager).confirmationMessage).toBeVisible();
    const pendingMessage = bookingState.appointment?.price === 'Free'
        ? 'This free example reservation is waiting for administrator confirmation.'
        : 'This example reservation is waiting for administrator confirmation.';
    await expect(pageBookingReview(pageManager).confirmationMessage).toContainText(pendingMessage);
});

Then('the confirmation states that no payment record was created', async ({ pageManager }) => {
    await expect(pageBookingReview(pageManager).confirmationMessage).toContainText(
        'No payment record was created and no email was sent.'
    );
});

Then('the payment of {string} remains due at the appointment', async ({ pageManager }, amount: string) => {
    await expect(pageBookingReview(pageManager).confirmationMessage).toContainText('Payment remains due at the appointment');
    await expect(pageBookingReview(pageManager).paymentMethod).toHaveText('Pay at appointment');
    await expect(pageBookingReview(pageManager).totalPrice).toHaveText(amount);
});

Then('I receive a booking reference', async ({ pageManager }) => {
    await expect(pageBookingReview(pageManager).bookingReference).toBeVisible();
    await expect(pageBookingReview(pageManager).bookingReference).toHaveText(/^DEMO-\d+$/);
});
