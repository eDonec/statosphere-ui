export default (_: HTMLElement, { of: id }: { of: string }) => {
  const dialog = document.getElementById(id) as HTMLDialogElement;
  if (dialog.popover) dialog.showPopover();
  else dialog.showModal();
};
