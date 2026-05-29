import { SObject, Template, Id } from 'bh-sf-test-automation';

/**
 * Minimal typed wrapper for the standard Salesforce Contact object.
 */
export class Contact extends SObject {
    public FirstName?: string;
    public LastName: string;
    public Email?: string;
    public Phone?: string;
    public Title?: string;
    public AccountId?: Id;

    constructor(template: Template<Contact>) {
        super();
        this.setFrom(template);
    }
}
