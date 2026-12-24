import customers from '../testData/booking-customers.json';

export function customerById(id: string) {
    const customer = customers.find(customer => customer.id === id);
    if (!customer) {
        throw new Error(`Missing fictional booking customer "${id}" in testData/booking-customers.json`);
    }
    return customer;
}
