import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@statosphere/ui/item";

const music = [
  {
    title: "Midnight City Lights",
    artist: "Neon Dreams",
    album: "Electric Nights",
    duration: "3:45",
  },
  {
    title: "Coffee Shop Conversations",
    artist: "The Morning Brew",
    album: "Urban Stories",
    duration: "4:05",
  },
  {
    title: "Digital Rain",
    artist: "Cyber Symphony",
    album: "Binary Beats",
    duration: "3:30",
  },
];

export default function ItemImage() {
  return (
    <div class="flex w-full max-w-md flex-col gap-6">
      <ItemGroup class="gap-4">
        {music.map((song) => (
          <Item key={song.title} variant="outline" render={<a href="#" />}>
            <ItemMedia variant="image">
              <img
                src={`data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' width='80' height='80'%3E%3Cpath fill='%23a1a1aa' d='M0 0h8v8H0z'/%3E%3Cpath fill='%2352525b' d='M0 8 8 0v8z'/%3E%3C/svg%3E`}
                alt={song.title}
                width={32}
                height={32}
                class="object-cover grayscale"
              />
            </ItemMedia>
            <ItemContent>
              <ItemTitle class="line-clamp-1">
                {song.title} - <span class="text-muted-foreground">{song.album}</span>
              </ItemTitle>
              <ItemDescription>{song.artist}</ItemDescription>
            </ItemContent>
            <ItemContent class="flex-none text-center">
              <ItemDescription>{song.duration}</ItemDescription>
            </ItemContent>
          </Item>
        ))}
      </ItemGroup>
    </div>
  );
}
