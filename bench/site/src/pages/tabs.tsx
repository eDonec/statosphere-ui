import { Tabs, TabsContent, TabsList, TabsTrigger } from "@statosphere/ui/tabs";

export default function Page() {
  return (
    <main>
      <Tabs defaultValue="account" onValueChange={(value) => console.log(value)}>
        <TabsList>
          <TabsTrigger value="account">Account</TabsTrigger>
          <TabsTrigger value="password">Password</TabsTrigger>
        </TabsList>
        <TabsContent value="account">Change your account.</TabsContent>
        <TabsContent value="password">Change your password.</TabsContent>
      </Tabs>
    </main>
  );
}
