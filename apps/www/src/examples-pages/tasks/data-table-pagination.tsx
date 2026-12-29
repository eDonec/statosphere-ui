import { Button } from "@statosphere/ui/button";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "@statosphere/ui/icons/lucide";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";

interface DataTablePaginationProps {
  selected: number;
  count: number;
  page: number;
  pages: number;
  size?: number;
  onPage: (page: number) => void;
  onSize: (size: number) => void;
}

export const DataTablePagination = ({ selected, count, page, pages, size = 25, onPage, onSize }: DataTablePaginationProps) => (
  <div class="flex items-center justify-between px-2">
    <div class="flex-1 text-sm text-muted-foreground">
      {`${selected} of ${count} row(s) selected.`}
    </div>
    <div class="flex items-center space-x-6 lg:space-x-8">
      <div class="flex items-center space-x-2" onChange={(event) => event instanceof CustomEvent && onSize(Number(event.detail))}>
        <p class="text-sm font-medium">Rows per page</p>
        <Select defaultValue={`${size}`}>
          <SelectTrigger class="h-8 w-[70px]" aria-label="Rows per page">
            <SelectValue />
          </SelectTrigger>
          <SelectContent side="top">
            <SelectGroup>
              {[10, 20, 25, 30, 40, 50].map((each) => (
                <SelectItem value={`${each}`}>{each}</SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      <div class="flex w-[100px] items-center justify-center text-sm font-medium">
        Page {page + 1} of {pages}
      </div>
      <div class="flex items-center space-x-2">
        <Button variant="outline" size="icon" class="hidden size-8 lg:flex" disabled={page === 0} onClick={() => onPage(0)}>
          <span class="sr-only">Go to first page</span>
          <ChevronsLeft />
        </Button>
        <Button variant="outline" size="icon" class="size-8" disabled={page === 0} onClick={() => onPage(page - 1)}>
          <span class="sr-only">Go to previous page</span>
          <ChevronLeft />
        </Button>
        <Button variant="outline" size="icon" class="size-8" disabled={page + 1 >= pages} onClick={() => onPage(page + 1)}>
          <span class="sr-only">Go to next page</span>
          <ChevronRight />
        </Button>
        <Button variant="outline" size="icon" class="hidden size-8 lg:flex" disabled={page + 1 >= pages} onClick={() => onPage(pages - 1)}>
          <span class="sr-only">Go to last page</span>
          <ChevronsRight />
        </Button>
      </div>
    </div>
  </div>
);
