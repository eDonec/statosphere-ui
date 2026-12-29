import registry from "../../../../../packages/cli/schema/registry.json";
import item from "../../../../../packages/cli/schema/registry-item.json";

const schemas: Record<string, unknown> = { registry, "registry-item": item };

export const paths = () => Object.keys(schemas).map((name) => ({ params: { name } }));

export default ({ params }: { params: { name: string } }) => JSON.stringify(schemas[params.name], null, 2);
