import { Item, ItemContent, ItemDescription, ItemGroup, ItemHeader, ItemTitle } from "@statosphere/ui/item";

const models = [
  {
    name: "small-1.5",
    description: "Everyday tasks and UI generation.",
    image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' width='80' height='80'%3E%3Cpath fill='%23fde68a' d='M0 0h8v8H0z'/%3E%3Cpath fill='%23d97706' d='M0 8 8 0v8z'/%3E%3C/svg%3E",
  },
  {
    name: "large-1.5",
    description: "Advanced thinking or reasoning.",
    image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' width='80' height='80'%3E%3Cpath fill='%23c7d2fe' d='M0 0h8v8H0z'/%3E%3Cpath fill='%234338ca' d='M4 1l3 6H1z'/%3E%3C/svg%3E",
  },
  {
    name: "mini-2.0",
    description: "Open Source model for everyone.",
    image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' width='80' height='80'%3E%3Cpath fill='%2399f6e4' d='M0 0h8v8H0z'/%3E%3Cpath fill='%230f766e' d='M2 2h4v4H2z'/%3E%3C/svg%3E",
  },
];

export default function ItemHeaderDemo() {
  return (
    <div class="flex w-full max-w-xl flex-col gap-6">
      <ItemGroup class="grid grid-cols-3 gap-4">
        {models.map((model) => (
          <Item key={model.name} variant="outline">
            <ItemHeader>
              <img
                src={model.image}
                alt={model.name}
                width={128}
                height={128}
                class="aspect-square w-full rounded-sm object-cover"
              />
            </ItemHeader>
            <ItemContent>
              <ItemTitle>{model.name}</ItemTitle>
              <ItemDescription>{model.description}</ItemDescription>
            </ItemContent>
          </Item>
        ))}
      </ItemGroup>
    </div>
  );
}
