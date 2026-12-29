import { registryFile, registryPaths } from "../../../docs-engine/registry";

export const paths = () => registryPaths(/^(?<file>[^\/]+)\.json$/);

export default ({ params }: { params: { file: string } }) => registryFile(`${params.file}.json`);
