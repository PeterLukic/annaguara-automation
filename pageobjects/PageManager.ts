import { Page } from '@playwright/test';
import { PageHome } from './PageHome';
import { PageServices } from './PageServices';
import { PageBooking } from './PageBooking';
import { PageBookingAppointment } from './booking/PageBookingAppointment';
import { PageBookingDetails } from './booking/PageBookingDetails';
import { PageBookingPayment } from './booking/PageBookingPayment';
import { PageBookingReview } from './booking/PageBookingReview';

export class PageManager {
    readonly home: PageHome;
    readonly services: PageServices;
    readonly booking: PageBooking;
    readonly bookingAppointment: PageBookingAppointment;
    readonly bookingDetails: PageBookingDetails;
    readonly bookingPayment: PageBookingPayment;
    readonly bookingReview: PageBookingReview;

    constructor(page: Page) {
        this.home = new PageHome(page);
        this.services = new PageServices(page);
        this.booking = new PageBooking(page);
        this.bookingAppointment = new PageBookingAppointment(page);
        this.bookingDetails = new PageBookingDetails(page);
        this.bookingPayment = new PageBookingPayment(page);
        this.bookingReview = new PageBookingReview(page);
    }
}
