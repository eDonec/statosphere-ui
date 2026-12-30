import { ArrowLeftIcon, ArrowRightIcon } from "@statosphere/ui/icons/lucide";

import { Button } from "@statosphere/ui/button";
import { ButtonGroup } from "@statosphere/ui/button-group";

function formatNumber(value: number) {
  return new Intl.NumberFormat("ar-SA").format(value);
};

export function ButtonGroupNested() {
  return (
    <ButtonGroup dir="rtl">
      <ButtonGroup>
        <Button variant="outline" size="sm">
          {formatNumber(1)}
        </Button>
        <Button variant="outline" size="sm">
          {formatNumber(2)}
        </Button>
        <Button variant="outline" size="sm">
          {formatNumber(3)}
        </Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button variant="outline" size="icon-sm" aria-label="السابق">
          <ArrowLeftIcon class="rtl:rotate-180" />
        </Button>
        <Button variant="outline" size="icon-sm" aria-label="التالي">
          <ArrowRightIcon class="rtl:rotate-180" />
        </Button>
      </ButtonGroup>
    </ButtonGroup>
  );
}
