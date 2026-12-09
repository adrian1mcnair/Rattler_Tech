# RattlerTech

RattlerTech is a React help desk connected to an Express API and MySQL. Local full-stack setup, demo credentials, and checks are documented in the [frontend guide](frontend/README.md) and [backend guide](backend/README.md).

The integration uses invented sample records in the dedicated `rattlertech_demo` database. `npm run db:init` recreates only that database; never configure this demo to use live project data. The separate GitHub Pages build runs with synthetic in-memory data and does not connect to the API or database.
