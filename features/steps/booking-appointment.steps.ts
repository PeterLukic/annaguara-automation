import { expect } from '@playwright/test';
import { Given, When, Then, methods, type FixtureContext } from '../support/fixtures';
import type { PageManager } from '../../pageobjects/PageManager';
import data from '../../utils/data.json';

const pageServices = (pageManager: PageManager) => pageManager.services;
const pageBookingAppointment = (pageManager: PageManager) => pageManager.bookingAppointment;
const pageBooking = (pageManager: PageManager) => pageManager.booking;

function ljubljanaToday(): Date {
    const date = new Intl.DateTimeFormat('sv-SE', {
        timeZone: 'Europe/Ljubljana', year: 'numeric', month: '2-digit', day: '2-digit'
    }).format(new Date());
    return new Date(`${date}T00:00:00Z`);
}

const monthLabel = (date: Date): string =>
    new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);

When('I follow the Book an appointment link on the home page', async ({ pageManager }: FixtureContext) => {
    await pageManager.home.clickBookAppointment();
});

Then('I see the first booking step with service cards and the appointment summary', async ({ pageManager }: FixtureContext) => {
    await expect(pageManager.bookingAppointment.page).toHaveURL(`${data.ui.url}/booking`);
    await expect(pageManager.bookingAppointment.currentStep).toHaveText(/^1\.\s*Appointment$/);
    await expect(pageManager.bookingAppointment.appointmentTitle).toBeVisible();
    await expect(pageManager.bookingAppointment.firstServiceCard, 'Expected a bookable service card').toBeVisible();
    await expect(pageManager.booking.appointmentSummary).toBeVisible();
    await expect(pageManager.booking.appointmentSummaryTitle).toHaveText('Appointment summary');
});

Given('I open the English booking page', async ({ pageManager }: FixtureContext) => {
    await pageManager.bookingAppointment.goto(data.ui.url);
});

When('I select the service {string}', async ({ pageManager, bookingState }: FixtureContext, service: string) => {
    await expect(pageManager.bookingAppointment.serviceCard(service), `Required service card: ${service}`).toBeVisible();
    await pageManager.bookingAppointment.selectService(service);
    delete bookingState.groupPrice;
    delete bookingState.groupSlot;
    delete bookingState.appointment;
    delete bookingState.service;
});

Then('the only selected card and the summary show {string} for {int} minutes at {string}',
    async ({ pageManager, bookingState }: FixtureContext, service: string, minutes: number, price: string) => {
        await expect(pageManager.bookingAppointment.selectedService).toHaveCount(1);
        await expect(pageManager.bookingAppointment.selectedService).toHaveAccessibleName(
            `${service} Duration ${minutes} min Price ${price}`
        );
        await expect(pageManager.booking.serviceName).toHaveText(service);
        await expect(pageManager.booking.serviceDuration).toHaveText(`${minutes} min`);
        await expect(pageManager.booking.totalPrice).toHaveText(price);
        bookingState.service = { name: service, minutes };
    }
);

Then('I cannot continue to details', async ({ pageManager }: FixtureContext) => {
    await expect(pageManager.bookingAppointment.continueButton).toBeDisabled();
});

When('I choose a future date offering {string} and another start time', async ({ pageManager }: FixtureContext, time: string) => {
    const found = await pageManager.bookingAppointment.selectFutureDateWithTime(time);
    if (!found) {
        throw new Error(`Missing T1 precondition: no future date offers ${time} and another start time for this service.`);
    }
});

Then('no appointment time is selected', async ({ pageManager }: FixtureContext) => {
    await expect(pageManager.bookingAppointment.selectedDate).toBeVisible();
    await expect(pageManager.bookingAppointment.selectedTime).toHaveCount(0);
    await expect(pageManager.booking.appointmentDateTime).toHaveText(
        `${await pageManager.bookingAppointment.getSelectedDate()} Choose a time`, { useInnerText: true }
    );
});

When('I select the appointment time {string}', async ({ pageManager }: FixtureContext, time: string) => {
    await pageManager.bookingAppointment.selectTime(time);
});

Then('the summary shows the selected date from {string} to {string} for {string}',
    async ({ pageManager, bookingState }: FixtureContext, start: string, end: string, price: string) => {
        const date = await pageManager.bookingAppointment.getSelectedDate();

        await expect(pageManager.bookingAppointment.selectedTime).toHaveText(new RegExp(`^${start} \\(CES?T\\)$`));
        await expect(pageManager.booking.appointmentDateTime).toHaveText(
            new RegExp(`^${date}\\s*${start} – ${end} \\(CES?T\\)$`)
        );
        await expect(pageManager.booking.totalPrice).toHaveText(price);
        // Keep the verified calendar date, time range and time zone before leaving Appointment.
        bookingState.appointment = { dateTime: await pageManager.booking.getAppointmentDateTime(), price };
    }
);

Then('I can continue to details', async ({ pageManager }: FixtureContext) => {
    await expect(pageManager.bookingAppointment.continueButton).toBeEnabled();
});

When('I continue to details', async ({ pageManager }: FixtureContext) => {
    await pageManager.bookingAppointment.clickContinue();
});

Then('the customer details step opens', async ({ pageManager }: FixtureContext) => {
    await expect(pageManager.bookingDetails.title).toBeVisible();
});

Given('I open the English Services catalogue', async ({ pageManager }: FixtureContext) => {
    await pageServices(pageManager).goto(data.ui.url);
    await expect(pageServices(pageManager).page).toHaveURL(`${data.ui.url}/services`);
});

When('I follow the catalogue booking link for {string}', async ({ pageManager }: FixtureContext, service: string) => {
    await expect(pageServices(pageManager).serviceHeading(service)).toBeVisible();
    await pageServices(pageManager).bookService(service);
});

Then('the Appointment step opens with service {string} in the booking URL',
    async ({ pageManager }: FixtureContext, serviceId: string) => {
        const bookingUrl = new URL(`${data.ui.url}/booking`);
        await expect(pageBookingAppointment(pageManager).page).toHaveURL(url =>
            url.origin === bookingUrl.origin && url.pathname === bookingUrl.pathname &&
            url.searchParams.get('service') === serviceId
        );
        await expect(pageBookingAppointment(pageManager).currentStep).toHaveText(/^1\.\s*Appointment$/);
    }
);

Given('another future date offers appointments without a {string} start',
    async ({ pageManager, bookingState }: FixtureContext, time: string) => {
        bookingState.replacementDate = await pageBookingAppointment(pageManager).findFutureDateWithoutStart(time);
        methods.skip(!bookingState.replacementDate, `AG-05 needs a different bookable date without a ${time} start.`);
    }
);

When('I switch to the date without the {string} start',
    async ({ pageManager, bookingState }: FixtureContext, time: string) => {
        const { replacementDate, appointment } = bookingState;
        if (!replacementDate || !appointment) throw new Error('Prepare the alternative date and verify the original appointment first.');
        const reached = await pageBookingAppointment(pageManager).showMonth(replacementDate);
        expect(reached).toBe(true);
        // Paging may change the displayed grid. The appointment must still exist immediately before the day click.
        await expect(pageBooking(pageManager).appointmentDateTime).toHaveText(appointment.dateTime, { useInnerText: true });
        await expect(pageBookingAppointment(pageManager).selectedTime).toContainText(time);
        await expect(pageBookingAppointment(pageManager).continueButton).toBeEnabled();
        await pageBookingAppointment(pageManager).selectDate(replacementDate.getUTCDate());
        await expect(pageBookingAppointment(pageManager).selectedDate).toHaveText(String(replacementDate.getUTCDate()));
    }
);

Then('this date has no {string} start time', async ({ pageManager }: FixtureContext, time: string) => {
    await expect(pageBookingAppointment(pageManager).timeOptionsStartingAt(time)).toHaveCount(0);
});

Then('the calendar shows the current Ljubljana month', async ({ pageManager }: FixtureContext) => {
    await expect(pageBookingAppointment(pageManager).calendarMonth).toHaveText(monthLabel(ljubljanaToday()));
});

Then('I cannot navigate to an earlier month', async ({ pageManager }: FixtureContext) => {
    await expect(pageBookingAppointment(pageManager).previousMonthButton).toBeDisabled();
});

Then('every visible day before today is disabled', async ({ pageManager }: FixtureContext) => {
    const today = ljubljanaToday().getUTCDate();
    for (let day = 1; day < today; day++) {
        await expect(pageBookingAppointment(pageManager).dayButton(day)).toBeDisabled();
    }
});

Then('weekend dates without available individual sessions are disabled', async ({ pageManager }: FixtureContext) => {
    const today = ljubljanaToday();
    await expect(pageBookingAppointment(pageManager).calendarMonth).toHaveText(monthLabel(today));
    const last = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 0)).getUTCDate();
    for (let day = 1; day <= last; day++) {
        const weekday = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), day)).getUTCDay();
        if (weekday === 0 || weekday === 6) {
            await expect(pageBookingAppointment(pageManager).dayButton(day)).toBeDisabled();
        }
    }
});

Then('the fully occupied {string} session is unavailable', async ({ pageManager }: FixtureContext, time: string) => {
    // The seed's bookable E slot (+10 days) dates the full B slot (+4) in this fresh customer session.
    const anchor = await pageBookingAppointment(pageManager).findFutureSeedSlot('example-reservation-E');
    if (!anchor) {
        methods.skip(true, 'T2 needs the dated S1 seed anchor E to identify the fully occupied B slot.');
        return;
    }
    const fullDay = new Date(anchor);
    fullDay.setUTCDate(fullDay.getUTCDate() - 6);
    methods.skip(fullDay <= ljubljanaToday(), 'The independently identified full slot needs to be on a future day.');
    expect(await pageBookingAppointment(pageManager).showMonth(fullDay)).toBe(true);
    const day = pageBookingAppointment(pageManager).dayButton(fullDay.getUTCDate());
    await expect(day).toBeVisible();
    if (await day.isDisabled()) {
        await expect(day).toBeDisabled();
    } else {
        await pageBookingAppointment(pageManager).selectDate(fullDay.getUTCDate());
        await expect(pageBookingAppointment(pageManager).selectedDate).toHaveText(String(fullDay.getUTCDate()));
        await expect(pageBookingAppointment(pageManager).timeOptionsStartingAt(time)).toHaveCount(0);
    }
});

When('I advance to the next calendar month', async ({ pageManager }: FixtureContext) => {
    await expect(pageBookingAppointment(pageManager).calendarMonth).toHaveText(monthLabel(ljubljanaToday()));
    methods.skip(await pageBookingAppointment(pageManager).nextMonthButton.isDisabled(),
        'T2 needs a bookable date beyond the current month; the calendar ends this month.');
    await pageBookingAppointment(pageManager).clickNextMonth();
});

Then('the calendar shows the next Ljubljana month', async ({ pageManager }: FixtureContext) => {
    const today = ljubljanaToday();
    const next = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 1));
    await expect(pageBookingAppointment(pageManager).calendarMonth).toHaveText(monthLabel(next));
});

When('I choose an available date in the displayed month', async ({ pageManager }: FixtureContext) => {
    methods.skip(await pageBookingAppointment(pageManager).availableDates.count() === 0,
        'T2 needs an available appointment in the immediately following month.');
    const day = await pageBookingAppointment(pageManager).availableDates.first().innerText();
    await pageBookingAppointment(pageManager).selectFirstAvailableDate();
    await expect(pageBookingAppointment(pageManager).selectedDate).toHaveText(day);
});

When('I choose an available time on this date', async ({ pageManager, bookingState }: FixtureContext) => {
    const first = pageBookingAppointment(pageManager).availableTimes.first();
    await expect(first).toBeVisible();
    const label = (await first.innerText()).trim();
    const date = await pageBookingAppointment(pageManager).getSelectedDate();
    await pageBookingAppointment(pageManager).selectFirstAvailableTime();
    await expect(pageBookingAppointment(pageManager).selectedTime).toHaveText(label);
    bookingState.chosenTime = { date, label };
});

Then('the summary shows the chosen date and time for a {int}-minute appointment',
    async ({ pageManager, bookingState }: FixtureContext, minutes: number) => {
        const chosen = bookingState.chosenTime;
        const start = chosen?.label.match(/^(\d{2}):(\d{2}) \((CES?T)\)$/);
        if (!chosen || !start) throw new Error('Select an individual appointment with a start time and studio timezone.');
        const endMinutes = Number(start[1]) * 60 + Number(start[2]) + minutes;
        const end = [Math.floor(endMinutes / 60), endMinutes % 60].map(n => String(n).padStart(2, '0')).join(':');
        await expect(pageBooking(pageManager).appointmentDateTime).toHaveText(
            `${chosen.date} ${start[1]}:${start[2]} – ${end} (${start[3]})`, { useInnerText: true }
        );
    }
);

When('I go back one calendar month', async ({ pageManager }: FixtureContext) => {
    await expect(pageBookingAppointment(pageManager).previousMonthButton).toBeEnabled();
    await pageBookingAppointment(pageManager).clickPreviousMonth();
});
