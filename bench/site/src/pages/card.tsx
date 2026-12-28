import { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter } from "@statosphere/ui/card";

export default function Page() {
  return (
    <main>
      <Card size="sm">
        <CardHeader>
          <CardTitle>Title</CardTitle>
          <CardDescription>Text</CardDescription>
          <CardAction>Edit</CardAction>
        </CardHeader>
        <CardContent>Content</CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>
    </main>
  );
}
