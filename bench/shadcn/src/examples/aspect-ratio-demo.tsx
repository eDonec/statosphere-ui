import Image from "next/image"

import { AspectRatio } from "@/components/ui/aspect-ratio"

export default function AspectRatioDemo() {
  return (
    <AspectRatio ratio={16 / 9} className="w-full max-w-sm rounded-lg bg-muted">
      <Image
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 9' width='160' height='90'%3E%3Cpath fill='%23a1a1aa' d='M0 0h16v9H0z'/%3E%3Cpath fill='%2352525b' d='M0 7l4-3 4 3 5-5 3 3v4H0z'/%3E%3C/svg%3E"
        alt="Photo"
        fill
        className="rounded-lg object-cover grayscale dark:brightness-20"
      />
    </AspectRatio>
  )
}
