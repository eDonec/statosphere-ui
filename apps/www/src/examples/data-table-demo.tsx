import { Button } from "@statosphere/ui/button";
import { Checkbox } from "@statosphere/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@statosphere/ui/dropdown-menu";
import { ArrowUpDown, ChevronDownIcon, MoreHorizontalIcon } from "@statosphere/ui/icons/lucide";
import { Input } from "@statosphere/ui/input";
import { allToggled, compare, includes, toggled } from "@statosphere/ui/lib/data-table";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@statosphere/ui/table";

export type Payment = {
  id: string;
  amount: number;
  status: "pending" | "processing" | "success" | "failed";
  email: string;
};

const data: Payment[] = [
  { id: "m5gr84i9", amount: 316, status: "success", email: "ken99@example.com" },
  { id: "3u1reuv4", amount: 242, status: "success", email: "Abe45@example.com" },
  { id: "derv1ws0", amount: 837, status: "processing", email: "Monserrat44@example.com" },
  { id: "5kma53ae", amount: 874, status: "success", email: "Silas22@example.com" },
  { id: "bhqecj4p", amount: 721, status: "failed", email: "carmella@example.com" },
];

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const columns = ["status", "email", "amount"];
const size = 10;

function Payments({ payments }: { payments: Payment[] }) {
  let email = $state("");
  let direction = $state(0);
  let away = $state<string[]>([]);
  let selected = $state<string[]>([]);
  let page = $state(0);
  const found = $derived(
    payments
      .filter((payment) => includes(payment.email, email))
      .toSorted((left, right) => direction * compare(left.email, right.email)),
  );
  const shown = $derived(found.slice(page * size, page * size + size));
  const chosen = $derived(found.filter((payment) => selected.includes(payment.id)).length);
  const here = $derived(shown.filter((payment) => selected.includes(payment.id)).length);

  return (
    <div class="w-full">
      <div class="flex items-center py-4">
        <Input
          placeholder="Filter emails..."
          value={email}
          onInput={(event) => {
            email = event.currentTarget.value;
            page = 0;
          }}
          class="max-w-sm"
        />
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" class="ml-auto" />}>
            Columns <ChevronDownIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" class="w-44">
            <DropdownMenuGroup>
              {columns.map((column) => (
                <DropdownMenuCheckboxItem class="capitalize" checked={!away.includes(column)} onCheckedChange={(on) => (away = toggled(away, column, !on))}>
                  {column}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div class="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Checkbox
                  checked={shown.length > 0 && here === shown.length}
                  indeterminate={here > 0 && here < shown.length}
                  onCheckedChange={(on) => (selected = allToggled(selected, shown.map((payment) => payment.id), on))}
                  aria-label="Select all"
                />
              </TableHead>
              <TableHead hidden={away.includes("status")}>Status</TableHead>
              <TableHead hidden={away.includes("email")}>
                <Button variant="ghost" onClick={() => (direction = direction === 1 ? -1 : 1)}>
                  Email
                  <ArrowUpDown />
                </Button>
              </TableHead>
              <TableHead hidden={away.includes("amount")}>
                <div class="text-right">Amount</div>
              </TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((payment) => (
              <TableRow key={payment.id} data-state={selected.includes(payment.id) ? "selected" : undefined}>
                <TableCell>
                  <Checkbox
                    checked={selected.includes(payment.id)}
                    onCheckedChange={(on) => (selected = toggled(selected, payment.id, on))}
                    aria-label="Select row"
                  />
                </TableCell>
                <TableCell hidden={away.includes("status")}>
                  <div class="capitalize">{payment.status}</div>
                </TableCell>
                <TableCell hidden={away.includes("email")}>
                  <div class="lowercase">{payment.email}</div>
                </TableCell>
                <TableCell hidden={away.includes("amount")}>
                  <div class="text-right font-medium">{money.format(payment.amount)}</div>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="ghost" size="icon-xs" />}>
                      <span class="sr-only">Open menu</span>
                      <MoreHorizontalIcon />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" class="w-44">
                      <DropdownMenuGroup>
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => navigator.clipboard.writeText(payment.id)}>Copy payment ID</DropdownMenuItem>
                      </DropdownMenuGroup>
                      <DropdownMenuSeparator />
                      <DropdownMenuGroup>
                        <DropdownMenuItem>View customer</DropdownMenuItem>
                        <DropdownMenuItem>View payment details</DropdownMenuItem>
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {found.length === 0 && (
              <TableRow>
                <TableCell colspan={5} class="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div class="flex items-center justify-end space-x-2 py-4">
        <div class="flex-1 text-sm text-muted-foreground">
          {chosen} of {found.length} row(s) selected.
        </div>
        <div class="space-x-2">
          <Button variant="outline" size="sm" disabled={page === 0} onClick={() => (page -= 1)}>
            Previous
          </Button>
          <Button variant="outline" size="sm" disabled={(page + 1) * size >= found.length} onClick={() => (page += 1)}>
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}

export default () => <Payments payments={data} />;
