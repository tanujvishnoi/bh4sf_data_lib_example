import { Connector, DataContext } from 'bh-sf-test-automation';
import { faker } from '@faker-js/faker';
import { Account } from '../domain/account.js';
import { Contact } from '../domain/contact.js';

/**
 * Demo 02 — DataContext CRUD.
 *
 * `DataContext` is the workhorse: every record you `insert()` is tracked
 * so a single `destroyAll()` in teardown wipes them all. No leftover data.
 *
 * Assertion-wise this shows the Jasmine basics:
 *   - `toBeTruthy()`                 — Id was assigned
 *   - `toBe(...)`                    — strict equality on a single field
 *   - `toEqual(jasmine.objectContaining({...}))` — deep partial-object match
 *   - `.withContext('...')`          — readable failure messages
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

        expect(account.Id).withContext('Account should get an Id after insert').toBeTruthy();
        console.log('Created Account', account.Id, account.Name);

        const contact = await data.insert(Contact, {
            FirstName: faker.name.firstName(),
            LastName: `Demo-${faker.name.lastName()}`,
            Email: faker.internet.exampleEmail(),
            AccountId: account.Id
        });

        expect(contact.Id).toBeTruthy();
        expect(contact.AccountId).withContext('Contact should link to its parent Account').toBe(account.Id);

        // Retrieve a fresh copy from the org and deep-match the fields we set.
        const reloaded = await data.retrieve(Contact, contact.Id);
        expect(reloaded).toEqual(jasmine.objectContaining({
            Id: contact.Id,
            Email: contact.Email,
            AccountId: account.Id
        }));

        // Update one field — local object and org are both updated.
        const updated = await data.update(contact, { Title: 'VP of Demos' });
        expect(updated.Title).withContext('update() should reflect the new Title').toBe('VP of Demos');

        await browser.url(connector.getViewURL(account));
    });
});
