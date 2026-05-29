import { Connector } from 'bh-sf-test-automation';

/**
 * Demo 01 — Hello, Connector.
 *
 * The Connector is your handle to a Salesforce org. It:
 *   - authenticates using your default SFDX org,
 *   - tells you who you are (`userInfo`),
 *   - gives you a one-click login URL,
 *   - exposes the raw `jsforce` connection for anything advanced.
 *
 * No records are inserted in this spec — it's a pure read.
 */
describe('Demo 01 — Hello, Connector', () => {
    let connector: Connector;

    beforeAll(async () => {
        // `getInstance()` is a singleton — call it as many times as you like,
        // you always get the same connector back for the same user.
        connector = await Connector.getInstance();
    });

    it('connects to the default SFDX org and reports who I am', async () => {
        console.log('Org Id    :', connector.userInfo.orgId);
        console.log('Username  :', connector.userInfo.username);
        console.log('Timezone  :', connector.userInfo.timezone);
        console.log('Locale    :', connector.userInfo.locale);

        expect(connector.userInfo.orgId).toBeTruthy();
        expect(connector.userInfo.username).toContain('@');
    });

    it('builds a one-click login URL I can paste into the browser', () => {
        const loginUrl = connector.getLoginURL();
        console.log('Open this in a browser to land logged-in:\n  ', loginUrl);

        expect(loginUrl).toMatch(/^https?:\/\//);
    });
});
