import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@statosphere/ui/accordion";

export default function Page() {
  return (
    <Accordion defaultValue={["one"]}>
      <AccordionItem value="one">
        <AccordionTrigger>One</AccordionTrigger>
        <AccordionContent>First</AccordionContent>
      </AccordionItem>
      <AccordionItem value="two" disabled>
        <AccordionTrigger>Two</AccordionTrigger>
        <AccordionContent>Second</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
