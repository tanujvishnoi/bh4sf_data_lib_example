import { Connector, DataContext } from 'bh-sf-test-automation';
import { faker } from '@faker-js/faker';
import { Account } from '../domain/account.js';
import { Contact } from '../domain/contact.js';

/**
 * Demo 03 — Query builder.
 *
 * `.query(Type).where({...}).orderBy({...}).limit(n).execute()`
 *
 * No SOQL strings, no escaping nightmares. Conditions use a MongoDB-style
 * vocabulary: `$like`, `$in`, `$gt`, `$gte`, `$or`, etc.
 */
describe('Demo 03 — Query builder', () => {
    let connector: Connector;
    let data: DataContext;
    let account: Account;

    beforeAll(async () => {
        connector = await Connector.getInstance();
        data = connector.newDataContext();

        // Seed: one account with 3 contacts, last names all start with "Demo-".
        account = await data.insert(Account, { Name: `QueryDemo-${faker.company.name()}` });
        await data.insertAll(Contact, [
            { FirstName: 'Alice',   LastName: 'Demo-Adams',  AccountId: account.Id, Email: faker.internet.exampleEmail() },
            { FirstName: 'Bob',     LastName: 'Demo-Brown',  AccountId: account.Id, Email: faker.internet.exampleEmail() },
            { FirstName: 'Charlie', LastName: 'Demo-Clarke', AccountId: account.Id, Email: faker.internet.exampleEmail() }
        ]);
    });

    afterAll(async () => {
        await data.destroyAll();
    });

    it('uses $like to find all "Demo-*" contacts under the seeded account', async () => {
        const results = await data.query(Contact)
            .where({
                AccountId: account.Id,
                LastName: { $like: 'Demo-%' }
            })
            .orderBy({ LastName: 'ASC' })
            .execute();

        expect(results.length).toBe(3);
        expect(results[0].LastName).toBe('Demo-Adams');
        expect(results[2].LastName).toBe('Demo-Clarke');
    });

    it('uses $in to pick specific names, with a limit', async () => {
        const results = await data.query(Contact)
            .where({
                AccountId: account.Id,
                FirstName: { $in: ['Alice', 'Bob'] }
            })
            .limit(2)
            .execute();

        expect(results.length).toBe(2);
        const firstNames = results.map(c => c.FirstName).sort();
        expect(firstNames).toEqual(['Alice', 'Bob']);
    });
});
