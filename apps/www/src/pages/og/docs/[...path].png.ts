import { pictureOf } from "../../../../docs-engine/pictures";
import { slugs } from "../../../../docs-engine/feeds";

export const paths = () => slugs.filter((slug) => slug !== "").map((slug) => ({ params: { path: slug }, props: { slug } }));

export default ({ props }: { props: { slug: string } }) => pictureOf(props.slug);
