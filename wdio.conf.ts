import type { Options } from '@wdio/types';

/**
 * Minimal WebdriverIO config for Session 4 — bh-sf-test-framework training.
 *
 * The specs in this project are **non-UI** — they exercise only the data layer
 * (`Connector`, `DataContext`, `Query`, date helpers) and never call `browser`.
 *
 * We still run them inside a real WDIO + Jasmine shell so the project layout,
 * the `wdio run` command, and the spec lifecycle all match what trainees see
 * in the real `talent-rover-sfdx/e2e-tests` project.
 *
 * A Chrome capability is configured because WDIO needs a driver session to
 * boot. Headless mode keeps it out of the way during a training session.
 */
export const config: Options.Testrunner = {
    autoCompileOpts: {
        autoCompile: true,
        tsNodeOpts: {
            transpileOnly: true,
            project: 'tsconfig.json'
        }
    },

    runner: 'local',
    specs: ['./specs/**/*.spec.ts'],
    exclude: [],

    maxInstances: 1,
    capabilities: [
        {
            browserName: 'chrome',
            acceptInsecureCerts: true,
            'goog:chromeOptions': {
                args: [
                    '--headless=new',
                    '--no-sandbox',
                    '--disable-gpu',
                    '--disable-dev-shm-usage',
                    '--window-size=1280,800'
                ]
            }
        }
    ],

    logLevel: 'error',
    bail: 0,
    baseUrl: 'http://localhost',
    waitforTimeout: 60_000,
    waitforInterval: 1_000,
    connectionRetryTimeout: 120_000,
    connectionRetryCount: 3,

    services: ['chromedriver'],
    framework: 'jasmine',
    reporters: ['spec'],

    jasmineOpts: {
        defaultTimeoutInterval: 120_000,
        cleanStack: false
    }
};
