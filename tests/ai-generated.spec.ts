import { test, expect } from '@playwright/test';

test('create user Bob, then update to Robert', async ({ request }) => {
  const headers = {
    'x-hasura-admin-secret': process.env.HASURA_ADMIN_SECRET!,
    'Content-Type': 'application/json'
  };

  // Step 1: Create user Bob
  const insertData = {
    query: `
      mutation InsertUser($name: String!, $email: String!) {
        insert_users_one(object: {name: $name, email: $email}) {
          id
          name
        }
      }
    `,
    variables: {
      name: 'Bob',
      email: 'bob@test.com'
    }
  };

  const response = await request.post(
    'https://smashing-dodo-10.hasura.app/v1/graphql',
    { headers, data: insertData }
  );

  expect(response.status()).toBe(200);
  const insertResult = await response.json();
  console.log(JSON.stringify(insertResult, null, 2));

  const bobId = insertResult.data.insert_users_one.id;

  // Step 2: Update user name to Robert
  const updateData = {
    query: `
      mutation UpdateUser($id: uuid!, $name: String!) {
        update_users_by_pk(pk_columns: {id: $id}, _set: {name: $name}) {
          id
          name
        }
      }
    `,
    variables: {
      id: bobId,
      name: 'Robert'
    }
  };

  const response2 = await request.post(
    'https://smashing-dodo-10.hasura.app/v1/graphql',
    { headers, data: updateData }
  );

  expect(response2.status()).toBe(200);
  const updateResult = await response2.json();
  console.log(JSON.stringify(updateResult, null, 2));

  const updatedName = updateResult.data.update_users_by_pk.name;
  console.log("ANSWER: " + updatedName);
});