import type { Children } from "statosphere";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@statosphere/ui/hover-card";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@statosphere/ui/tooltip";

function Frame({ onAdd, onSet, children }: { onAdd: () => void; onSet?: () => void; children?: Children }) {
  return (
    <div style="padding: 120px 40px">
      <button type="button" onClick={onAdd}>Add</button>
      {onSet && <button type="button" onClick={onSet}>Open the last</button>}
      {children}
    </div>
  );
}

export const PopoverHeld = () => {
  let rows = $state<{ id: number; held: boolean }[]>([]);
  const hold = (id: number, held: boolean) => (rows = rows.map((row) => (row.id === id ? { ...row, held } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, held: false }])} onSet={() => (rows = rows.map((row, at) => ({ ...row, held: at === rows.length - 1 })))}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Popover open={row.held} onOpenChange={(held) => hold(row.id, held)}>
              <PopoverTrigger>Open</PopoverTrigger>
              <PopoverContent>Popup text</PopoverContent>
            </Popover>
            <output>{`${row.held}`}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const PopoverFirst = () => {
  let rows = $state<{ id: number; begins: boolean }[]>([]);
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, begins: rows.length === 1 }])}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Popover defaultOpen={row.begins}>
              <PopoverTrigger>Open</PopoverTrigger>
              <PopoverContent>Popup text</PopoverContent>
            </Popover>
            <output>{`${row.begins}`}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const HoverCardHeld = () => {
  let rows = $state<{ id: number; held: boolean }[]>([]);
  const hold = (id: number, held: boolean) => (rows = rows.map((row) => (row.id === id ? { ...row, held } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, held: false }])} onSet={() => (rows = rows.map((row, at) => ({ ...row, held: at === rows.length - 1 })))}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <HoverCard open={row.held} onOpenChange={(held) => hold(row.id, held)}>
              <HoverCardTrigger href="#">Open</HoverCardTrigger>
              <HoverCardContent>Popup text</HoverCardContent>
            </HoverCard>
            <output>{`${row.held}`}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const HoverCardFirst = () => {
  let rows = $state<{ id: number; begins: boolean }[]>([]);
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, begins: rows.length === 1 }])}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <HoverCard defaultOpen={row.begins}>
              <HoverCardTrigger href="#">Open</HoverCardTrigger>
              <HoverCardContent>Popup text</HoverCardContent>
            </HoverCard>
            <output>{`${row.begins}`}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const TooltipHeld = () => {
  let rows = $state<{ id: number; held: boolean }[]>([]);
  const hold = (id: number, held: boolean) => (rows = rows.map((row) => (row.id === id ? { ...row, held } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, held: false }])} onSet={() => (rows = rows.map((row, at) => ({ ...row, held: at === rows.length - 1 })))}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Tooltip open={row.held} onOpenChange={(held) => hold(row.id, held)}>
              <TooltipTrigger>Open</TooltipTrigger>
              <TooltipContent>Popup text</TooltipContent>
            </Tooltip>
            <output>{`${row.held}`}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const TooltipFirst = () => {
  let rows = $state<{ id: number; begins: boolean }[]>([]);
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, begins: rows.length === 1 }])}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Tooltip defaultOpen={row.begins}>
              <TooltipTrigger>Open</TooltipTrigger>
              <TooltipContent>Popup text</TooltipContent>
            </Tooltip>
            <output>{`${row.begins}`}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const DropdownMenuHeld = () => {
  let rows = $state<{ id: number; held: boolean }[]>([]);
  const hold = (id: number, held: boolean) => (rows = rows.map((row) => (row.id === id ? { ...row, held } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, held: false }])} onSet={() => (rows = rows.map((row, at) => ({ ...row, held: at === rows.length - 1 })))}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <DropdownMenu open={row.held} onOpenChange={(held) => hold(row.id, held)}>
              <DropdownMenuTrigger>Open</DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>Popup text</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <output>{`${row.held}`}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const DropdownMenuFirst = () => {
  let rows = $state<{ id: number; begins: boolean }[]>([]);
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, begins: rows.length === 1 }])}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <DropdownMenu defaultOpen={row.begins}>
              <DropdownMenuTrigger>Open</DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>Popup text</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <output>{`${row.begins}`}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};
