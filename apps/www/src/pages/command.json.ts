import { commands } from "../command/data";

export default async () => JSON.stringify(await commands());
