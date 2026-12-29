import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@statosphere/ui/alert-dialog";

export const Reset = () => (
  <AlertDialog>
    <AlertDialogContent data-dialog="reset" size="sm">
      <AlertDialogHeader>
        <AlertDialogTitle>Reset to defaults?</AlertDialogTitle>
        <AlertDialogDescription>This will reset all customization options to their default values.</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <AlertDialogAction data-action="confirm">Reset</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
);
