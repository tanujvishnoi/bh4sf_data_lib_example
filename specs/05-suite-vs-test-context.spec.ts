import { Connector, DataContext } from 'bh-sf-test-automation';
import { faker } from '@faker-js/faker';
import { Account } from '../domain/account.js';
import { Contact } from '../domain/contact.js';

/**
 * Demo 05 — suiteData vs testData (the cleanup pattern).
 *
 * This is THE pattern you will see all over talent-rover-sfdx.
 *
 *   suiteData = connector.newDataContext()         // beforeAll  — shared fixtures
 *     |
 *     +-- testData = suiteData.newChildContext()   // beforeEach — per-test records
 *
 * Teardown:
 *   afterEach -> testData.destroyAll()             // wipes per-test records
 *   afterAll  -> suiteData.destroyAll()            // wipes shared fixtures
 *
 * Net result: tests stay isolated, the org stays clean, and you only pay the
 * cost of creating the shared Account once per spec file.
 */
describe('Demo 05 — suiteData vs testData', () => {
    let connector: Connector;
    let suiteData: DataContext;
    let testData: DataContext;
    let sharedAccount: Account;

    beforeAll(async () => {
        connector = await Connector.getInstance();
        suiteData = connector.newDataContext();

        // Shared across every test in this `describe`.
        sharedAccount = await suiteData.insert(Account, {
            Name: `SharedDemoAcct-${faker.company.name()}`
        });
    });

    beforeEach(() => {
        // Each test gets a fresh child context. Records inserted via
        // `testData` are tracked separately from `suiteData`.
        testData = suiteData.newChildContext();
    });

    afterEach(async () => {
        // Wipe only the per-test Contacts. `sharedAccount` survives.
        await testData.destroyAll();
    });

    afterAll(async () => {
        // Now wipe the shared Account.
        await suiteData.destroyAll();
    });

    it('test A creates its own Contact and cleans up after itself', async () => {
        const contact = await testData.insert(Contact, {
            FirstName: 'TestA',
            LastName: `Demo-${faker.name.lastName()}`,
            AccountId: sharedAccount.Id
        });
        expect(contact.Id).toBeTruthy();
    });

    it('test B does the same — the shared Account from beforeAll is still here', async () => {
        expect(sharedAccount.Id).toBeTruthy();

        const contact = await testData.insert(Contact, {
            FirstName: 'TestB',
            LastName: `Demo-${faker.name.lastName()}`,
            AccountId: sharedAccount.Id
        });
        expect(contact.AccountId).toBe(sharedAccount.Id);
    });
});
