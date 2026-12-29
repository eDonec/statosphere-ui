import { registryFile, registryPaths } from "../../../../docs-engine/registry";

export const paths = () => registryPaths(/^styles\/(?<file>[^\/]+)\.json$/);

export default ({ params }: { params: { file: string } }) => registryFile(`styles/${params.file}.json`);
