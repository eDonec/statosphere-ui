import { registryFile, registryPaths } from "../../../../docs-engine/registry";

export const paths = () => registryPaths(/^icons\/(?<file>[^\/]+)\.json$/);

export default ({ params }: { params: { file: string } }) => registryFile(`icons/${params.file}.json`);
