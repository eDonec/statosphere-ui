export const print = (text: string): Promise<void> => {
  console.log(text);
  return new Promise((resolve) => process.stdout.write("", () => resolve()));
};
