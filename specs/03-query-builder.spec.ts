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
 *
 * It also shows the Jasmine ARRAY assertions you'll lean on with query results:
 *   - `toEqual([...])`                      — deep, order-sensitive comparison
 *   - `toContain(jasmine.objectContaining)` — "a record like this is present"
 *   - `.withContext('...')`                 — label a failure so it's debuggable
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

        // withContext labels the failure if the seed didn't produce 3 rows.
        expect(results.length).withContext('seeded exactly 3 "Demo-" contacts').toBe(3);

        // Deep, order-sensitive array compare — proves orderBy worked too.
        expect(results.map(c => c.LastName))
            .toEqual(['Demo-Adams', 'Demo-Brown', 'Demo-Clarke']);

        // "a record like this is present" without caring about position.
        expect(results).toContain(jasmine.objectContaining({ LastName: 'Demo-Brown' }));
    });

    it('uses $in to pick specific names, with a limit', async () => {
        const results = await data.query(Contact)
            .where({
                AccountId: account.Id,
                FirstName: { $in: ['Alice', 'Bob'] }
            })
            .limit(2)
            .execute();

        expect(results.length).withContext('$in matched 2 of the 3 contacts').toBe(2);
        const firstNames = results.map(c => c.FirstName).sort();
        expect(firstNames).toEqual(['Alice', 'Bob']);
    });
});
