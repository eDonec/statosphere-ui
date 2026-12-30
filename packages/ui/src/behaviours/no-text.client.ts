export default (input: HTMLElement) => {
  const refuse = (event: Event): void => event.preventDefault();
  input.addEventListener("beforeinput", refuse);
  return () => input.removeEventListener("beforeinput", refuse);
};
