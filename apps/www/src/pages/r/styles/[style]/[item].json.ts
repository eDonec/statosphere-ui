import { registryFile, registryPaths } from "../../../../../docs-engine/registry";

export const paths = () => registryPaths(/^styles\/(?<style>[^\/]+)\/(?<item>[^\/]+)\.json$/);

export default ({ params }: { params: { style: string; item: string } }) => registryFile(`styles/${params.style}/${params.item}.json`);
