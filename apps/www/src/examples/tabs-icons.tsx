import { AppWindowIcon, CodeIcon } from "@statosphere/ui/icons/lucide";
import { Tabs, TabsList, TabsTrigger } from "@statosphere/ui/tabs";

export default function TabsIcons() {
  return (
    <Tabs defaultValue="preview">
      <TabsList>
        <TabsTrigger value="preview">
          <AppWindowIcon />
          Preview
        </TabsTrigger>
        <TabsTrigger value="code">
          <CodeIcon />
          Code
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
