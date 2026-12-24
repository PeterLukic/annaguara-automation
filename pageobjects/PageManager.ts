import { Page } from 'playwright';
import { PageHome } from './PageHome';
import { PageBooking } from './PageBooking';
import { PageBookingAppointment } from './booking/PageBookingAppointment';
import { PageBookingDetails } from './booking/PageBookingDetails';

export class PageManager {
    private readonly page: Page;
    private readonly pageHome: PageHome;
    private readonly pageBooking: PageBooking;
    private readonly pageBookingAppointment: PageBookingAppointment;
    private readonly pageBookingDetails: PageBookingDetails;

    constructor(page: Page) {
        this.page = page;
        this.pageHome = new PageHome(page);
        this.pageBooking = new PageBooking(page);
        this.pageBookingAppointment = new PageBookingAppointment(page);
        this.pageBookingDetails = new PageBookingDetails(page);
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
}
