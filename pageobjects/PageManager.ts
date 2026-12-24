import { Page } from 'playwright';
import { PageHome } from './PageHome';
import { PageBooking } from './PageBooking';
import { PageBookingAppointment } from './booking/PageBookingAppointment';
import { PageBookingDetails } from './booking/PageBookingDetails';
import { PageBookingPayment } from './booking/PageBookingPayment';
import { PageBookingReview } from './booking/PageBookingReview';

export class PageManager {
    private readonly page: Page;
    private readonly pageHome: PageHome;
    private readonly pageBooking: PageBooking;
    private readonly pageBookingAppointment: PageBookingAppointment;
    private readonly pageBookingDetails: PageBookingDetails;
    private readonly pageBookingPayment: PageBookingPayment;
    private readonly pageBookingReview: PageBookingReview;

    constructor(page: Page) {
        this.page = page;
        this.pageHome = new PageHome(page);
        this.pageBooking = new PageBooking(page);
        this.pageBookingAppointment = new PageBookingAppointment(page);
        this.pageBookingDetails = new PageBookingDetails(page);
        this.pageBookingPayment = new PageBookingPayment(page);
        this.pageBookingReview = new PageBookingReview(page);
    }

    getPageHome(): PageHome {
        return this.pageHome;
    }

    getPageBooking(): PageBooking {
        return this.pageBooking;
    }

    getPageBookingAppointment(): PageBookingAppointment {
        return this.pageBookingAppointment;
    }

    getPageBookingDetails(): PageBookingDetails {
        return this.pageBookingDetails;
    }

    getPageBookingPayment(): PageBookingPayment {
        return this.pageBookingPayment;
    }

    getPageBookingReview(): PageBookingReview {
        return this.pageBookingReview;
    }
}
