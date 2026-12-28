export const submitUnchecked = (box: HTMLInputElement, value: string): (() => void) => {
  const { form } = box;
  const add = (event: FormDataEvent) => {
    if (!box.checked && !box.disabled && box.name) event.formData.append(box.name, value);
  };
  form?.addEventListener("formdata", add);
  return () => form?.removeEventListener("formdata", add);
};
