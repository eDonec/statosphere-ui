export default (element: HTMLElement) => {
  const refuse = (event: Event) => event.preventDefault();
  element.addEventListener("click", refuse);
  return () => element.removeEventListener("click", refuse);
};
