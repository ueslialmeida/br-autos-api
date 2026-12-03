import '@docs/paths/auth.docs';
import '@docs/paths/engines.docs';
import '@docs/paths/manufacturers.docs';
import '@docs/paths/vehicles.docs';
import '@docs/paths/users.docs';

import { generateOpenApiDocument } from '@docs/registry';

export const openApiDocument = generateOpenApiDocument();
