import { test, expect } from '@playwright/test';
import { createCustomer } from '../../services/customer-service';

test('Create customer via API', async () => {

    const customer = await createCustomer({

        name: "Automation Customer",
        externalId: "AUTO123"

    });

    expect(customer.name).toBe("Automation Customer");

});