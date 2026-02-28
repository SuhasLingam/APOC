export const CREATE_CUSTOMER = `
mutation CreateCustomer($input: CustomerInput!) {
  createCustomer(input: $input) {
    id
    name
    externalId
  }
}
`;