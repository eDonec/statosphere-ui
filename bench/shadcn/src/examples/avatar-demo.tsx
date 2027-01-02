import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar"

export default function AvatarDemo() {
  return (
    <div className="flex flex-row flex-wrap items-center gap-6 md:gap-12">
      <Avatar>
        <AvatarImage
          src="/avatars/amira.svg"
          alt="@amira"
          className="grayscale"
        />
        <AvatarFallback>AH</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage
          src="/avatars/mei.svg"
          alt="@mei"
        />
        <AvatarFallback>MT</AvatarFallback>
        <AvatarBadge className="bg-green-600 dark:bg-green-800" />
      </Avatar>
      <AvatarGroup className="grayscale">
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
    </div>
  )
}
