import { SObject, Template, Id } from 'bh-sf-test-automation';

/**
 * Minimal typed wrapper for the standard Salesforce Account object.
 *
 * Domain classes like this live in YOUR project (not in the framework).
 * Add only the fields you actually need in your tests.
 */
export class Account extends SObject {
    public Name: string;
    public BillingCity?: string;
    public BillingCountry?: string;
    public Description?: string;
    public ParentId?: Id;

    constructor(template: Template<Account>) {
        super();
        this.setFrom(template);
    }
}
