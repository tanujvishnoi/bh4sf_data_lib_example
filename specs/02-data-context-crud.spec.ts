import { Connector, DataContext } from 'bh-sf-test-automation';
import { faker } from '@faker-js/faker';
import { Account } from '../domain/account.js';
import { Contact } from '../domain/contact.js';

/**
 * Demo 02 — DataContext CRUD.
 *
 * `DataContext` is the workhorse: every record you `insert()` is tracked
 * so a single `destroyAll()` in teardown wipes them all. No leftover data.
 */
describe('Demo 02 — DataContext: insert, retrieve, update, destroy', () => {
    let connector: Connector;
    let data: DataContext;

    beforeAll(async () => {
        connector = await Connector.getInstance();
        // Just to show how — not needed for the test.
        data = connector.newDataContext();
    });

    afterAll(async () => {
        // One line. All records inserted via `data` are deleted from the org.
        await data.destroyAll();
    });

    it('creates an Account, then a Contact linked to it', async () => {
        const account = await data.insert(Account, {
            Name: `Demo Co — ${faker.company.name()}`,
            BillingCity: faker.address.city()
        });

        expect(account.Id).toBeTruthy();
        console.log('Created Account', account.Id, account.Name);

        const contact = await data.insert(Contact, {
            FirstName: faker.name.firstName(),
            LastName: `Demo-${faker.name.lastName()}`,
            Email: faker.internet.exampleEmail(),
            AccountId: account.Id
        });

        expect(contact.Id).toBeTruthy();
        expect(contact.AccountId).toBe(account.Id);

        // Retrieve a fresh copy from the org.
        const reloaded = await data.retrieve(Contact, contact.Id);
        expect(reloaded.Email).toBe(contact.Email);

        // Update one field — local object and org are both updated.
        const updated = await data.update(contact, { Title: 'VP of Demos' });
        expect(updated.Title).toBe('VP of Demos');

        await browser.url(connector.getViewURL(account));
    });
});
