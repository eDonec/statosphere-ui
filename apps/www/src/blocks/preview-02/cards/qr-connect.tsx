import { Button } from "@statosphere/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@statosphere/ui/card"

const code =
  "M0 0h7v1h-7zM12 0h2v1h-2zM16 0h4v1h-4zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM9 1h1v1h-1zM12 1h4v1h-4zM18 1h1v1h-1zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM11 2h1v1h-1zM13 2h1v1h-1zM16 2h5v1h-5zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM9 3h1v1h-1zM13 3h3v1h-3zM18 3h1v1h-1zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM9 4h1v1h-1zM11 4h4v1h-4zM16 4h1v1h-1zM18 4h1v1h-1zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM10 5h2v1h-2zM13 5h2v1h-2zM18 5h2v1h-2zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM9 7h1v1h-1zM11 7h2v1h-2zM14 7h1v1h-1zM17 7h4v1h-4zM0 8h1v1h-1zM3 8h1v1h-1zM5 8h2v1h-2zM8 8h2v1h-2zM11 8h1v1h-1zM15 8h2v1h-2zM19 8h1v1h-1zM21 8h1v1h-1zM23 8h1v1h-1zM0 9h2v1h-2zM3 9h2v1h-2zM8 9h5v1h-5zM14 9h2v1h-2zM17 9h1v1h-1zM20 9h3v1h-3zM25 9h1v1h-1zM28 9h1v1h-1zM0 10h5v1h-5zM6 10h2v1h-2zM9 10h2v1h-2zM16 10h4v1h-4zM21 10h1v1h-1zM23 10h1v1h-1zM25 10h3v1h-3zM0 11h1v1h-1zM2 11h3v1h-3zM9 11h2v1h-2zM12 11h1v1h-1zM14 11h2v1h-2zM18 11h1v1h-1zM20 11h1v1h-1zM23 11h1v1h-1zM26 11h2v1h-2zM1 12h4v1h-4zM6 12h4v1h-4zM12 12h1v1h-1zM15 12h1v1h-1zM17 12h1v1h-1zM20 12h3v1h-3zM25 12h1v1h-1zM27 12h2v1h-2zM2 13h1v1h-1zM4 13h2v1h-2zM9 13h4v1h-4zM16 13h5v1h-5zM0 14h1v1h-1zM3 14h2v1h-2zM6 14h1v1h-1zM8 14h1v1h-1zM16 14h2v1h-2zM20 14h1v1h-1zM22 14h7v1h-7zM0 15h1v1h-1zM2 15h2v1h-2zM11 15h1v1h-1zM13 15h2v1h-2zM17 15h1v1h-1zM20 15h3v1h-3zM25 15h1v1h-1zM27 15h1v1h-1zM1 16h2v1h-2zM4 16h3v1h-3zM10 16h1v1h-1zM13 16h2v1h-2zM16 16h3v1h-3zM20 16h1v1h-1zM27 16h1v1h-1zM11 17h1v1h-1zM17 17h1v1h-1zM20 17h4v1h-4zM25 17h1v1h-1zM28 17h1v1h-1zM0 18h1v1h-1zM3 18h2v1h-2zM6 18h2v1h-2zM13 18h1v1h-1zM16 18h2v1h-2zM20 18h2v1h-2zM23 18h2v1h-2zM27 18h2v1h-2zM4 19h1v1h-1zM9 19h2v1h-2zM12 19h2v1h-2zM15 19h4v1h-4zM21 19h1v1h-1zM27 19h2v1h-2zM0 20h1v1h-1zM2 20h1v1h-1zM5 20h3v1h-3zM11 20h1v1h-1zM14 20h2v1h-2zM20 20h5v1h-5zM26 20h1v1h-1zM8 21h4v1h-4zM13 21h1v1h-1zM20 21h1v1h-1zM24 21h1v1h-1zM26 21h3v1h-3zM0 22h7v1h-7zM13 22h2v1h-2zM17 22h2v1h-2zM20 22h1v1h-1zM22 22h1v1h-1zM24 22h1v1h-1zM27 22h1v1h-1zM0 23h1v1h-1zM6 23h1v1h-1zM8 23h2v1h-2zM11 23h1v1h-1zM13 23h1v1h-1zM15 23h2v1h-2zM20 23h1v1h-1zM24 23h5v1h-5zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM14 24h1v1h-1zM17 24h1v1h-1zM20 24h5v1h-5zM28 24h1v1h-1zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM8 25h3v1h-3zM12 25h1v1h-1zM14 25h1v1h-1zM16 25h2v1h-2zM22 25h6v1h-6zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM9 26h1v1h-1zM12 26h1v1h-1zM17 26h1v1h-1zM24 26h3v1h-3zM28 26h1v1h-1zM0 27h1v1h-1zM6 27h1v1h-1zM10 27h2v1h-2zM15 27h3v1h-3zM20 27h2v1h-2zM23 27h1v1h-1zM27 27h1v1h-1zM0 28h7v1h-7zM8 28h1v1h-1zM12 28h2v1h-2zM15 28h1v1h-1zM17 28h2v1h-2zM20 28h2v1h-2zM23 28h1v1h-1zM25 28h1v1h-1zM27 28h1v1h-1z"

export function QrConnect() {
  return (
    <Card>
      <CardContent class="flex justify-center pt-6">
        <div class="rounded-xl border bg-white p-4">
          <svg
            viewBox="0 0 29 29"
            width="160"
            height="160"
            shape-rendering="crispEdges"
            role="img"
            aria-label="QR code of https://ledger.app/connect/jd-4829"
          >
            <path d={code} />
          </svg>
        </div>
      </CardContent>
      <CardHeader class="text-center">
        <CardTitle>Scan to connect your mobile device</CardTitle>
        <CardDescription>
          Open the Ledger mobile app and scan this code to link your device.
        </CardDescription>
      </CardHeader>
      <CardFooter>
        <Button variant="secondary" class="w-full">
          Got it
        </Button>
      </CardFooter>
    </Card>
  )
}
