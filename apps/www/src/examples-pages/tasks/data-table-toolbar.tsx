import { Button } from "@statosphere/ui/button";
import { X } from "@statosphere/ui/icons/lucide";
import { Input } from "@statosphere/ui/input";
import { DataTableFacetedFilter } from "./data-table-faceted-filter";
import { DataTableViewOptions } from "./data-table-view-options";
import { priorities, statuses } from "./marks";

export interface Filters {
  title: string;
  status: string[];
  priority: string[];
}

export const unfiltered: Filters = { title: "", status: [], priority: [] };

interface DataTableToolbarProps {
  filters: Filters;
  byStatus: Readonly<Record<string, number>>;
  byPriority: Readonly<Record<string, number>>;
  columns: readonly string[];
  hidden: readonly string[];
  onFilter: (filters: Filters) => void;
  onHidden: (hidden: string[]) => void;
}

export const DataTableToolbar = ({ filters, byStatus, byPriority, columns, hidden, onFilter, onHidden }: DataTableToolbarProps) => (
  <div class="flex items-center justify-between">
    <div class="flex flex-1 items-center gap-2">
      <Input
        placeholder="Filter tasks..."
        aria-label="Filter tasks"
        value={filters.title}
        onInput={(event) => onFilter({ ...filters, title: event.currentTarget.value })}
        class="h-8 w-[150px] lg:w-[250px]"
      />
      <DataTableFacetedFilter title="Status" options={statuses} chosen={filters.status} counts={byStatus} onChange={(status) => onFilter({ ...filters, status })} />
      <DataTableFacetedFilter title="Priority" options={priorities} chosen={filters.priority} counts={byPriority} onChange={(priority) => onFilter({ ...filters, priority })} />
      {filters.title || filters.status.length || filters.priority.length ? (
        <Button variant="ghost" size="sm" onClick={() => onFilter(unfiltered)}>
          Reset
          <X />
        </Button>
      ) : null}
    </div>
    <div class="flex items-center gap-2">
      <DataTableViewOptions columns={columns} hidden={hidden} onChange={onHidden} />
      <Button size="sm">Add Task</Button>
    </div>
  </div>
);
