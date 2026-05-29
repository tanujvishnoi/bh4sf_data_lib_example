import { Connector, DataContext } from 'bh-sf-test-automation';
import { faker } from '@faker-js/faker';
import { Account } from '../domain/account.js';
import { Contact } from '../domain/contact.js';

/**
 * Demo 06 — `browser.waitUntil(...)` for polling.
 *
 * `waitUntil` retries a condition until it returns truthy (or times out). Two
 * common ways you'll use it in talent-rover-sfdx:
 *
 *   1. WAIT FOR A URL — after navigation/redirect, wait until the address bar
 *      contains the path you expect.
 *
 *   2. WAIT FOR A RECORD — wrap a query-builder call so the test keeps polling
 *      the org until the record exists / a field reaches the value you expect.
 *      Use this whenever a record is created or mutated ASYNCHRONOUSLY (flow,
 *      trigger, platform event, batch job) and isn't guaranteed to be there the
 *      instant you ask for it.
 *
 * Options come from wdio.conf.ts (`waitforTimeout: 60_000`, `waitforInterval:
 * 1_000`) unless you override them per call.
 */
describe('Demo 06 — waitUntil: URL and record polling', () => {
    let connector: Connector;
    let data: DataContext;
    let account: Account;

    beforeAll(async () => {
        connector = await Connector.getInstance();
        data = connector.newDataContext();
        account = await data.insert(Account, { Name: `WaitDemo-${faker.company.name()}` });
    });

    afterAll(async () => {
        await data.destroyAll();
    });

    it('waits until the browser URL contains an expected fragment', async () => {
        // In a real UI test you'd navigate first, e.g.:
        //   await browser.url('/lightning/r/Contact/' + contact.Id + '/view');
        // then wait for the address bar to settle on the record page:
        await browser.url('https://example.com/record/123/view');

        await browser.waitUntil(
            async () => (await browser.getUrl()).includes('/record/'),
            {
                timeout: 10_000,
                interval: 500,
                timeoutMsg: 'URL never contained "/record/"'
            }
        );

        expect(await browser.getUrl()).toContain('/record/');
    });

    it('waits until a record can be queried back from the org', async () => {
        const lastName = `Demo-${faker.name.lastName()}`;

        const contact = await data.insert(Contact, {
            FirstName: 'Polly',
            LastName: lastName,
            AccountId: account.Id
        });

        // Poll the query builder until the Contact is retrievable. The callback
        // returns truthy (the record) to stop, or `undefined` to keep polling.
        let found: Contact | undefined;
        await browser.waitUntil(
            async () => {
                const [match] = await data.query(Contact)
                    .where({ Id: contact.Id })
                    .execute();
                found = match;
                return Boolean(match);
            },
            {
                timeout: 15_000,
                interval: 1_000,
                timeoutMsg: `Contact ${contact.Id} never showed up in a query`
            }
        );

        expect(found?.Id).toBe(contact.Id);
        expect(found?.LastName).toBe(lastName);
    });

    it('waits until a record reaches an expected field value', async () => {
        const contact = await data.insert(Contact, {
            FirstName: 'Val',
            LastName: `Demo-${faker.name.lastName()}`,
            AccountId: account.Id
        });

        // Imagine Title is set asynchronously elsewhere; here we set it inline
        // to keep the demo self-contained, then poll until the org agrees.
        await data.update(contact, { Title: 'Processed' });

        await browser.waitUntil(
            async () => {
                const [match] = await data.query(Contact)
                    .where({ Id: contact.Id })
                    .execute();
                return match?.Title === 'Processed';
            },
            {
                timeout: 15_000,
                interval: 1_000,
                timeoutMsg: `Contact ${contact.Id} Title never became "Processed"`
            }
        );

        const reloaded = await data.retrieve(Contact, contact.Id);
        expect(reloaded.Title).toBe('Processed');
    });
});
