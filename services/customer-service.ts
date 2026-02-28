import { getApiContext } from '../utils/api-client';
import { CREATE_CUSTOMER } from '../graphql/mutations';

export async function createCustomer(input: any) {

    const api = await getApiContext();

    const response = await api.post('/graphql', {

        data: {
            query: CREATE_CUSTOMER,
            variables: { input }

        }

    });

    const body = await response.json();

    return body.data.createCustomer;

}