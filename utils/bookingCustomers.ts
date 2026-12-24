import customers from '../testData/booking-customers.json';

export function customerById(id: string) {
    const customer = customers.find(customer => customer.id === id);
    if (!customer) {
        throw new Error(`Missing fictional booking customer "${id}" in testData/booking-customers.json`);
    }
    return customer;
}

export function boundaryValue(field: 'name' | 'email', length: number): string {
    if (field === 'name') return 'A' + 'n'.repeat(length - 2) + 'a';

    // A 190-character domain leaves 63 or 64 characters before the @.
    const domain = ['b'.repeat(63), 'c'.repeat(63), 'd'.repeat(49), 'example', 'test'].join('.');
    const localLength = length - domain.length - 1;
    if (localLength < 1 || localLength > 64) {
        throw new Error(`Cannot construct a boundary email of length ${length} with this domain.`);
    }
    return `${'a'.repeat(localLength)}@${domain}`;
}
