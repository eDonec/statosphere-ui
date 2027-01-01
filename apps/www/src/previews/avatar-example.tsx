import {
  Example,
  ExampleWrapper,
} from "./example";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@statosphere/ui/avatar";
import { Button } from "@statosphere/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@statosphere/ui/empty";
import { Icon } from "@statosphere/ui/icons";

export default function AvatarExample() {
  return (
    <ExampleWrapper>
      <AvatarSizes />
      <AvatarWithBadge />
      <AvatarWithBadgeIcon />
      <AvatarGroupExample />
      <AvatarGroupWithCount />
      <AvatarGroupWithIconCount />
      <AvatarInEmpty />
    </ExampleWrapper>
  );
}

function AvatarSizes() {
  return (
    <Example title="Sizes">
      <div class="flex flex-wrap items-center gap-2">
        <Avatar size="sm">
          <AvatarImage src="/avatars/amira.svg" alt="@amira" />
          <AvatarFallback>AH</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarImage src="/avatars/amira.svg" alt="@amira" />
          <AvatarFallback>AH</AvatarFallback>
        </Avatar>
        <Avatar size="lg">
          <AvatarImage src="/avatars/amira.svg" alt="@amira" />
          <AvatarFallback>AH</AvatarFallback>
        </Avatar>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Avatar size="sm">
          <AvatarFallback>AH</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>AH</AvatarFallback>
        </Avatar>
        <Avatar size="lg">
          <AvatarFallback>AH</AvatarFallback>
        </Avatar>
      </div>
    </Example>
  );
}

function AvatarWithBadge() {
  return (
    <Example title="Badge">
      <div class="flex flex-wrap items-center gap-2">
        <Avatar size="sm">
          <AvatarImage
            src="/avatars/nia.svg"
            alt="@nia"
          />
          <AvatarFallback>NO</AvatarFallback>
          <AvatarBadge />
        </Avatar>
        <Avatar>
          <AvatarImage
            src="/avatars/nia.svg"
            alt="@nia"
          />
          <AvatarFallback>NO</AvatarFallback>
          <AvatarBadge />
        </Avatar>
        <Avatar size="lg">
          <AvatarImage
            src="/avatars/nia.svg"
            alt="@nia"
          />
          <AvatarFallback>NO</AvatarFallback>
          <AvatarBadge />
        </Avatar>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Avatar size="sm">
          <AvatarFallback>NO</AvatarFallback>
          <AvatarBadge />
        </Avatar>
        <Avatar>
          <AvatarFallback>NO</AvatarFallback>
          <AvatarBadge />
        </Avatar>
        <Avatar size="lg">
          <AvatarFallback>NO</AvatarFallback>
          <AvatarBadge />
        </Avatar>
      </div>
    </Example>
  );
}

function AvatarWithBadgeIcon() {
  return (
    <Example title="Badge with Icon">
      <div class="flex flex-wrap items-center gap-2">
        <Avatar size="sm">
          <AvatarImage
            src="/avatars/diego.svg"
            alt="@diego"
          />
          <AvatarFallback>DM</AvatarFallback>
          <AvatarBadge>
            <Icon
              lucide="PlusIcon"
              tabler="IconPlus"
              hugeicons="PlusSignIcon"
              phosphor="PlusIcon"
              remixicon="RiAddLine"
            />
          </AvatarBadge>
        </Avatar>
        <Avatar>
          <AvatarImage
            src="/avatars/diego.svg"
            alt="@diego"
          />
          <AvatarFallback>DM</AvatarFallback>
          <AvatarBadge>
            <Icon
              lucide="PlusIcon"
              tabler="IconPlus"
              hugeicons="PlusSignIcon"
              phosphor="PlusIcon"
              remixicon="RiAddLine"
            />
          </AvatarBadge>
        </Avatar>
        <Avatar size="lg">
          <AvatarImage
            src="/avatars/diego.svg"
            alt="@diego"
          />
          <AvatarFallback>DM</AvatarFallback>
          <AvatarBadge>
            <Icon
              lucide="PlusIcon"
              tabler="IconPlus"
              hugeicons="PlusSignIcon"
              phosphor="PlusIcon"
              remixicon="RiAddLine"
            />
          </AvatarBadge>
        </Avatar>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Avatar size="sm">
          <AvatarFallback>DM</AvatarFallback>
          <AvatarBadge>
            <Icon
              lucide="CheckIcon"
              tabler="IconCheck"
              hugeicons="Tick02Icon"
              phosphor="CheckIcon"
              remixicon="RiCheckLine"
            />
          </AvatarBadge>
        </Avatar>
        <Avatar>
          <AvatarFallback>DM</AvatarFallback>
          <AvatarBadge>
            <Icon
              lucide="CheckIcon"
              tabler="IconCheck"
              hugeicons="Tick02Icon"
              phosphor="CheckIcon"
              remixicon="RiCheckLine"
            />
          </AvatarBadge>
        </Avatar>
        <Avatar size="lg">
          <AvatarFallback>DM</AvatarFallback>
          <AvatarBadge>
            <Icon
              lucide="CheckIcon"
              tabler="IconCheck"
              hugeicons="Tick02Icon"
              phosphor="CheckIcon"
              remixicon="RiCheckLine"
            />
          </AvatarBadge>
        </Avatar>
      </div>
    </Example>
  );
}

function AvatarGroupExample() {
  return (
    <Example title="Group">
      <AvatarGroup>
        <Avatar size="sm">
          <AvatarImage src="/avatars/amira.svg" alt="@amira" />
          <AvatarFallback>AH</AvatarFallback>
        </Avatar>
        <Avatar size="sm">
          <AvatarImage
            src="/avatars/jonas.svg"
            alt="@jonas"
          />
          <AvatarFallback>JW</AvatarFallback>
        </Avatar>
        <Avatar size="sm">
          <AvatarImage
            src="/avatars/mei.svg"
            alt="@mei"
          />
          <AvatarFallback>MT</AvatarFallback>
        </Avatar>
      </AvatarGroup>
      <AvatarGroup>
        <Avatar>
          <AvatarImage src="/avatars/amira.svg" alt="@amira" />
          <AvatarFallback>AH</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarImage
            src="/avatars/jonas.svg"
            alt="@jonas"
          />
          <AvatarFallback>JW</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarImage
            src="/avatars/mei.svg"
            alt="@mei"
          />
          <AvatarFallback>MT</AvatarFallback>
        </Avatar>
      </AvatarGroup>
      <AvatarGroup>
        <Avatar size="lg">
          <AvatarImage src="/avatars/amira.svg" alt="@amira" />
          <AvatarFallback>AH</AvatarFallback>
        </Avatar>
        <Avatar size="lg">
          <AvatarImage
            src="/avatars/jonas.svg"
            alt="@jonas"
          />
          <AvatarFallback>JW</AvatarFallback>
        </Avatar>
        <Avatar size="lg">
          <AvatarImage
            src="/avatars/mei.svg"
            alt="@mei"
          />
          <AvatarFallback>MT</AvatarFallback>
        </Avatar>
      </AvatarGroup>
    </Example>
  );
}

function AvatarGroupWithCount() {
  return (
    <Example title="Group with Count">
      <AvatarGroup>
        <Avatar size="sm">
          <AvatarImage src="/avatars/amira.svg" alt="@amira" />
          <AvatarFallback>AH</AvatarFallback>
        </Avatar>
        <Avatar size="sm">
          <AvatarImage
            src="/avatars/jonas.svg"
            alt="@jonas"
          />
          <AvatarFallback>JW</AvatarFallback>
        </Avatar>
        <Avatar size="sm">
          <AvatarImage
            src="/avatars/mei.svg"
            alt="@mei"
          />
          <AvatarFallback>MT</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>+3</AvatarGroupCount>
      </AvatarGroup>
      <AvatarGroup>
        <Avatar>
          <AvatarImage src="/avatars/amira.svg" alt="@amira" />
          <AvatarFallback>AH</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarImage
            src="/avatars/jonas.svg"
            alt="@jonas"
          />
          <AvatarFallback>JW</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarImage
            src="/avatars/mei.svg"
            alt="@mei"
          />
          <AvatarFallback>MT</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>+3</AvatarGroupCount>
      </AvatarGroup>
      <AvatarGroup>
        <Avatar size="lg">
          <AvatarImage src="/avatars/amira.svg" alt="@amira" />
          <AvatarFallback>AH</AvatarFallback>
        </Avatar>
        <Avatar size="lg">
          <AvatarImage
            src="/avatars/jonas.svg"
            alt="@jonas"
          />
          <AvatarFallback>JW</AvatarFallback>
        </Avatar>
        <Avatar size="lg">
          <AvatarImage
            src="/avatars/mei.svg"
            alt="@mei"
          />
          <AvatarFallback>MT</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>+3</AvatarGroupCount>
      </AvatarGroup>
    </Example>
  );
}

function AvatarGroupWithIconCount() {
  return (
    <Example title="Group with Icon Count">
      <AvatarGroup>
        <Avatar size="sm">
          <AvatarImage src="/avatars/amira.svg" alt="@amira" />
          <AvatarFallback>AH</AvatarFallback>
        </Avatar>
        <Avatar size="sm">
          <AvatarImage
            src="/avatars/jonas.svg"
            alt="@jonas"
          />
          <AvatarFallback>JW</AvatarFallback>
        </Avatar>
        <Avatar size="sm">
          <AvatarImage
            src="/avatars/mei.svg"
            alt="@mei"
          />
          <AvatarFallback>MT</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>
          <Icon
            lucide="PlusIcon"
            tabler="IconPlus"
            hugeicons="PlusSignIcon"
            phosphor="PlusIcon"
            remixicon="RiAddLine"
          />
        </AvatarGroupCount>
      </AvatarGroup>
      <AvatarGroup>
        <Avatar>
          <AvatarImage src="/avatars/amira.svg" alt="@amira" />
          <AvatarFallback>AH</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarImage
            src="/avatars/jonas.svg"
            alt="@jonas"
          />
          <AvatarFallback>JW</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarImage
            src="/avatars/mei.svg"
            alt="@mei"
          />
          <AvatarFallback>MT</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>
          <Icon
            lucide="PlusIcon"
            tabler="IconPlus"
            hugeicons="PlusSignIcon"
            phosphor="PlusIcon"
            remixicon="RiAddLine"
          />
        </AvatarGroupCount>
      </AvatarGroup>
      <AvatarGroup>
        <Avatar size="lg">
          <AvatarImage
            src="/avatars/amira.svg"
            alt="@amira"
            class="grayscale"
          />
          <AvatarFallback>AH</AvatarFallback>
        </Avatar>
        <Avatar size="lg">
          <AvatarImage
            src="/avatars/jonas.svg"
            alt="@jonas"
            class="grayscale"
          />
          <AvatarFallback>JW</AvatarFallback>
        </Avatar>
        <Avatar size="lg">
          <AvatarImage
            src="/avatars/mei.svg"
            alt="@mei"
            class="grayscale"
          />
          <AvatarFallback>MT</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>
          <Icon
            lucide="PlusIcon"
            tabler="IconPlus"
            hugeicons="PlusSignIcon"
            phosphor="PlusIcon"
            remixicon="RiAddLine"
          />
        </AvatarGroupCount>
      </AvatarGroup>
    </Example>
  );
}

function AvatarInEmpty() {
  return (
    <Example title="In Empty">
      <Empty class="w-full flex-none border">
        <EmptyHeader>
          <EmptyMedia>
            <AvatarGroup>
              <Avatar size="lg">
                <AvatarImage
                  src="/avatars/amira.svg"
                  alt="@amira"
                  class="grayscale"
                />
                <AvatarFallback>AH</AvatarFallback>
              </Avatar>
              <Avatar size="lg">
                <AvatarImage
                  src="/avatars/jonas.svg"
                  alt="@jonas"
                  class="grayscale"
                />
                <AvatarFallback>JW</AvatarFallback>
              </Avatar>
              <Avatar size="lg">
                <AvatarImage
                  src="/avatars/mei.svg"
                  alt="@mei"
                  class="grayscale"
                />
                <AvatarFallback>MT</AvatarFallback>
              </Avatar>
              <AvatarGroupCount>
                <Icon
                  lucide="PlusIcon"
                  tabler="IconPlus"
                  hugeicons="PlusSignIcon"
                  phosphor="PlusIcon"
                  remixicon="RiAddLine"
                />
              </AvatarGroupCount>
            </AvatarGroup>
          </EmptyMedia>
          <EmptyTitle>No Team Members</EmptyTitle>
          <EmptyDescription>
            Invite your team to collaborate on this project.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button>
            <Icon
              lucide="PlusIcon"
              tabler="IconPlus"
              hugeicons="PlusSignIcon"
              phosphor="PlusIcon"
              remixicon="RiAddLine"
            />
            Invite Members
          </Button>
        </EmptyContent>
      </Empty>
    </Example>
  );
}
