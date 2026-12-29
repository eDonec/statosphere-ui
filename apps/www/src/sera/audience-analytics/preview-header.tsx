import { ChevronDownIcon, DownloadIcon } from "@statosphere/ui/icons/lucide"

import { Button } from "@statosphere/ui/button"
import { ButtonGroup } from "@statosphere/ui/button-group"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@statosphere/ui/dropdown-menu"

const EXPORT_DATE_OPTIONS = [
  {
    label: "Last 7 days",
    value: "last-7-days",
  },
  {
    label: "Last 30 days",
    value: "last-30-days",
  },
  {
    label: "This month",
    value: "this-month",
  },
  {
    label: "Last month",
    value: "last-month",
  },
]

export function PreviewHeader() {
  let selectedDateRange = $state("last-30-days")

  const selectedDateRangeLabel = $derived(
    EXPORT_DATE_OPTIONS.find((option) => option.value === selectedDateRange)
      ?.label ?? "Last 30 days"
  )

  return (
    <header>
      <div class="container flex flex-col items-center justify-center gap-(--gap) py-(--gap) sm:flex-row sm:justify-between">
        <div class="flex flex-col gap-2 text-center sm:text-left">
          <h1 class="line-clamp-1 font-heading text-3xl tracking-wide uppercase md:text-3xl lg:text-4xl">
            Audience Analytics
          </h1>
          <div class="line-clamp-1 text-sm font-medium tracking-wider text-muted-foreground uppercase">
            Editorial Performance Dashboard
          </div>
        </div>
        <ButtonGroup class="gap-2 sm:ml-auto md:gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="outline"
                  class="bg-background hover:bg-background/80 data-popup-open:bg-background"
                />
              }
            >
              <span>{selectedDateRangeLabel}</span>
              <ChevronDownIcon data-icon="inline-end" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuGroup>
                <DropdownMenuRadioGroup
                  defaultValue="last-30-days"
                  onValueChange={(value) =>
                    (selectedDateRange = value as string)
                  }
                >
                  {EXPORT_DATE_OPTIONS.map((option) => (
                    <DropdownMenuRadioItem
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button>
            <DownloadIcon data-icon="inline-start" />
            <span class="lg:hidden">Export</span>
            <span class="hidden lg:inline">Export Report</span>
          </Button>
        </ButtonGroup>
      </div>
    </header>
  )
}
