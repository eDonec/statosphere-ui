import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@statosphere/ui/accordion";
import { Alert, AlertDescription } from "@statosphere/ui/alert";
import { Avatar, AvatarFallback, AvatarGroup } from "@statosphere/ui/avatar";
import { Card, CardHeader } from "@statosphere/ui/card";
import { Field, FieldDescription, FieldLabel, FieldLegend, FieldSet } from "@statosphere/ui/field";
import { Item, ItemContent } from "@statosphere/ui/item";
import { SidebarMenuButton, SidebarProvider } from "@statosphere/ui/sidebar";
import { Table, TableBody, TableCell, TableFooter, TableRow } from "@statosphere/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@statosphere/ui/toggle-group";

const dot = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'/>";

export function Beside() {
  let more = $state(false);

  return (
    <div>
      <button type="button" onClick={() => (more = !more)}>
        More
      </button>
      <div data-testid="beside">
        <Table>
          <TableBody>
            {more && <TableRow><TableCell>Before</TableCell></TableRow>}
            <TableRow><TableCell>One</TableCell></TableRow>
            <TableRow><TableCell>Two</TableCell></TableRow>
            {more && <TableRow><TableCell>After</TableCell></TableRow>}
          </TableBody>
          <TableFooter>
            <TableRow><TableCell>Sum</TableCell></TableRow>
            {more && <TableRow><TableCell>After</TableCell></TableRow>}
          </TableFooter>
        </Table>
        <Card>
          {more && <p>Before</p>}
          <img src={dot} alt="Top" width="40" height="40" />
          <CardHeader>Title</CardHeader>
          <img src={dot} alt="Bottom" width="40" height="40" />
          {more && <p>After</p>}
        </Card>
        <Accordion>
          <AccordionItem value="a">
            <AccordionTrigger>Trigger</AccordionTrigger>
            <AccordionContent>
              <p>First</p>
              <p>Last</p>
              {more && <p>After</p>}
            </AccordionContent>
          </AccordionItem>
          {more && <div>After</div>}
        </Accordion>
        <Alert>
          <AlertDescription>
            <p>First</p>
            <p>Last</p>
            {more && <p>After</p>}
          </AlertDescription>
        </Alert>
        <AvatarGroup>
          <Avatar><AvatarFallback>A</AvatarFallback></Avatar>
          <Avatar><AvatarFallback>B</AvatarFallback></Avatar>
          {more && <span>After</span>}
        </AvatarGroup>
        <FieldSet>
          <FieldLegend>Legend</FieldLegend>
          {more && <p>Between</p>}
          <FieldDescription>Under the legend</FieldDescription>
          <Field>
            <FieldLabel>Label</FieldLabel>
            <FieldDescription>Under the label</FieldDescription>
            {more && <p>After</p>}
          </Field>
        </FieldSet>
        <Item>
          <ItemContent>One</ItemContent>
          {more && <p>Between</p>}
          <ItemContent>Two</ItemContent>
        </Item>
        <SidebarProvider>
          <SidebarMenuButton>
            <span>Text</span>
            {more && <b>After</b>}
          </SidebarMenuButton>
        </SidebarProvider>
        <ToggleGroup variant="outline" spacing={0}>
          {more && <i>Before</i>}
          <ToggleGroupItem value="a">A</ToggleGroupItem>
          <ToggleGroupItem value="b">B</ToggleGroupItem>
          {more && <i>After</i>}
        </ToggleGroup>
      </div>
    </div>
  );
}

export const Alone = () => (
  <div data-testid="alone">
    <Table>
      <TableBody>
        <TableRow><TableCell>One</TableCell></TableRow>
        <TableRow><TableCell>Two</TableCell></TableRow>
      </TableBody>
      <TableFooter>
        <TableRow><TableCell>Sum</TableCell></TableRow>
      </TableFooter>
    </Table>
    <Card>
      <img src={dot} alt="Top" width="40" height="40" />
      <CardHeader>Title</CardHeader>
      <img src={dot} alt="Bottom" width="40" height="40" />
    </Card>
    <Accordion>
      <AccordionItem value="a">
        <AccordionTrigger>Trigger</AccordionTrigger>
        <AccordionContent>
          <p>First</p>
          <p>Last</p>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
    <Alert>
      <AlertDescription>
        <p>First</p>
        <p>Last</p>
      </AlertDescription>
    </Alert>
    <AvatarGroup>
      <Avatar><AvatarFallback>A</AvatarFallback></Avatar>
      <Avatar><AvatarFallback>B</AvatarFallback></Avatar>
    </AvatarGroup>
    <FieldSet>
      <FieldLegend>Legend</FieldLegend>
      <FieldDescription>Under the legend</FieldDescription>
      <Field>
        <FieldLabel>Label</FieldLabel>
        <FieldDescription>Under the label</FieldDescription>
      </Field>
    </FieldSet>
    <Item>
      <ItemContent>One</ItemContent>
      <ItemContent>Two</ItemContent>
    </Item>
    <SidebarProvider>
      <SidebarMenuButton>
        <span>Text</span>
      </SidebarMenuButton>
    </SidebarProvider>
    <ToggleGroup variant="outline" spacing={0}>
      <ToggleGroupItem value="a">A</ToggleGroupItem>
      <ToggleGroupItem value="b">B</ToggleGroupItem>
    </ToggleGroup>
  </div>
);
