import { type Direction, Translation } from "../lib/language";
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

const translations = {
  en: {
    filterEmails: "Filter emails...",
    columns: "Columns",
    status: "Status",
    email: "Email",
    amount: "Amount",
    actions: "Actions",
    copyPaymentId: "Copy payment ID",
    viewCustomer: "View customer",
    viewPaymentDetails: "View payment details",
    selectAll: "Select all",
    selectRow: "Select row",
    openMenu: "Open menu",
    noResults: "No results.",
    rowsSelected: "of",
    rowsSelectedSuffix: "row(s) selected.",
    previous: "Previous",
    next: "Next",
    success: "Success",
    processing: "Processing",
    failed: "Failed",
    pending: "Pending",
  },
  ar: {
    filterEmails: "تصفية البريد الإلكتروني...",
    columns: "الأعمدة",
    status: "الحالة",
    email: "البريد الإلكتروني",
    amount: "المبلغ",
    actions: "الإجراءات",
    copyPaymentId: "نسخ معرف الدفع",
    viewCustomer: "عرض العميل",
    viewPaymentDetails: "عرض تفاصيل الدفع",
    selectAll: "تحديد الكل",
    selectRow: "تحديد الصف",
    openMenu: "فتح القائمة",
    noResults: "لا توجد نتائج.",
    rowsSelected: "من",
    rowsSelectedSuffix: "صف(وف) محدد.",
    previous: "السابق",
    next: "التالي",
    success: "ناجح",
    processing: "قيد المعالجة",
    failed: "فشل",
    pending: "قيد الانتظار",
  },
  he: {
    filterEmails: "סנן אימיילים...",
    columns: "עמודות",
    status: "סטטוס",
    email: "אימייל",
    amount: "סכום",
    actions: "פעולות",
    copyPaymentId: "העתק מזהה תשלום",
    viewCustomer: "צפה בלקוח",
    viewPaymentDetails: "צפה בפרטי תשלום",
    selectAll: "בחר הכל",
    selectRow: "בחר שורה",
    openMenu: "פתח תפריט",
    noResults: "אין תוצאות.",
    rowsSelected: "מתוך",
    rowsSelectedSuffix: "שורות נבחרו.",
    previous: "הקודם",
    next: "הבא",
    success: "הצליח",
    processing: "מעבד",
    failed: "נכשל",
    pending: "ממתין",
  },
};

const columns = ["status", "email", "amount"] as const;
const size = 10;

type Texts = (typeof translations)["en"];

function Payments({ payments, t, dir, language }: { payments: Payment[]; t: Texts; dir: Direction; language: string }) {
  const money = new Intl.NumberFormat(dir === "rtl" ? "ar-SA" : "en-US", { style: "currency", currency: "USD" });
  const end = dir === "rtl" ? "start" : "end";
  const lang = dir === "rtl" ? language : undefined;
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
    <div class="w-full" dir={dir}>
      <div class="flex items-center gap-2 py-4">
        <Input
          placeholder={t.filterEmails}
          value={email}
          onInput={(event) => {
            email = event.currentTarget.value;
            page = 0;
          }}
          class="max-w-sm"
        />
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" class="ms-auto" />}>
            {t.columns} <ChevronDownIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align={end} data-lang={lang} class="w-40">
            <DropdownMenuGroup>
              {columns.map((column) => (
                <DropdownMenuCheckboxItem class="capitalize" checked={!away.includes(column)} onCheckedChange={(on) => (away = toggled(away, column, !on))}>
                  {t[column]}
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
                  aria-label={t.selectAll}
                />
              </TableHead>
              <TableHead hidden={away.includes("status")}>{t.status}</TableHead>
              <TableHead hidden={away.includes("email")}>
                <Button variant="ghost" onClick={() => (direction = direction === 1 ? -1 : 1)}>
                  {t.email}
                  <ArrowUpDown />
                </Button>
              </TableHead>
              <TableHead hidden={away.includes("amount")}>
                <div class="text-start">{t.amount}</div>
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
                    aria-label={t.selectRow}
                  />
                </TableCell>
                <TableCell hidden={away.includes("status")}>
                  <div class="capitalize">{t[payment.status]}</div>
                </TableCell>
                <TableCell hidden={away.includes("email")}>
                  <div class="lowercase">{payment.email}</div>
                </TableCell>
                <TableCell hidden={away.includes("amount")}>
                  <div class="text-start font-medium">{money.format(payment.amount)}</div>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="ghost" size="icon-xs" />}>
                      <span class="sr-only">{t.openMenu}</span>
                      <MoreHorizontalIcon />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align={end} data-lang={lang} class="w-40">
                      <DropdownMenuGroup>
                        <DropdownMenuLabel>{t.actions}</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => navigator.clipboard.writeText(payment.id)}>{t.copyPaymentId}</DropdownMenuItem>
                      </DropdownMenuGroup>
                      <DropdownMenuSeparator />
                      <DropdownMenuGroup>
                        <DropdownMenuItem>{t.viewCustomer}</DropdownMenuItem>
                        <DropdownMenuItem>{t.viewPaymentDetails}</DropdownMenuItem>
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {found.length === 0 && (
              <TableRow>
                <TableCell colspan={5} class="h-24 text-center">
                  {t.noResults}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div class="flex items-center justify-end gap-2 py-4">
        <div class="flex-1 text-sm text-muted-foreground">
          {chosen} {t.rowsSelected} {found.length} {t.rowsSelectedSuffix}
        </div>
        <div class="flex gap-2">
          <Button variant="outline" size="sm" disabled={page === 0} onClick={() => (page -= 1)}>
            {t.previous}
          </Button>
          <Button variant="outline" size="sm" disabled={(page + 1) * size >= found.length} onClick={() => (page += 1)}>
            {t.next}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function DataTableRtl() {
  const { language, dir } = $use(Translation);
  return <Payments payments={data} t={translations[language]} dir={dir} language={language} />;
}
