import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@statosphere/ui/alert-dialog";
import { Button } from "@statosphere/ui/button";

export const Basic = () => (
  <div>
    <button type="button">Before</button>
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="outline" />}>Open</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Title</AlertDialogTitle>
          <AlertDialogDescription>Description</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction>Continue</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    <button type="button">After</button>
  </div>
);

export const Triggers = () => (
  <AlertDialog>
    <AlertDialogTrigger>Trigger 1</AlertDialogTrigger>
    <AlertDialogTrigger>Trigger 2</AlertDialogTrigger>
    <AlertDialogTrigger>Trigger 3</AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogTitle>Title</AlertDialogTitle>
      <AlertDialogCancel>Close</AlertDialogCancel>
    </AlertDialogContent>
  </AlertDialog>
);

export const Nested = () => (
  <AlertDialog>
    <AlertDialogTrigger>Open outer</AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogTitle>Outer</AlertDialogTitle>
      <AlertDialog>
        <AlertDialogTrigger>Open inner</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Inner</AlertDialogTitle>
          <AlertDialogCancel>Close inner</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialogCancel>Close outer</AlertDialogCancel>
    </AlertDialogContent>
  </AlertDialog>
);
