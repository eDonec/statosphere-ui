import { registryFile, registryPaths } from "../../../../docs-engine/registry";

export const paths = () => registryPaths(/^colors\/(?<color>[^\/]+)\.json$/);

export default ({ params }: { params: { color: string } }) => registryFile(`colors/${params.color}.json`);
