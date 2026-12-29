import schema from "../../../../packages/cli/schema/schema.json";

export default () => JSON.stringify(schema, null, 2);
