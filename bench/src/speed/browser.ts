import { type Browser, chromium } from "@playwright/test";

const card = { args: ["--enable-gpu", "--use-angle=vulkan", "--enable-features=Vulkan", "--ignore-gpu-blocklist"], ignoreDefaultArgs: ["--enable-unsafe-swiftshader"] };

export interface Started {
  browser: Browser;
  graphics: string;
}

export async function start(isSoftware = false): Promise<Started> {
  const browser = await chromium.launch({ channel: "chromium", ...(isSoftware ? {} : card) });
  const session = await browser.newBrowserCDPSession();
  const { gpu } = await session.send("SystemInfo.getInfo");
  await session.detach();
  const { gpu_compositing: compositing, rasterization } = (gpu.featureStatus ?? {}) as Record<string, string>;
  if (isSoftware) return { browser, graphics: "none, drawn by the processor" };
  const name = /\(NVIDIA[^,]*, Vulkan [\d.]+ \((?:NVIDIA )?([^(]+?) \(0x|\([^,]+, Vulkan [\d.]+ \(([^(]+?) \(0x/.exec(gpu.devices[0]?.deviceString ?? "");
  if (!compositing?.startsWith("enabled") || !rasterization?.startsWith("enabled") || !name) {
    await browser.close();
    throw new Error("Chromium does not draw with a graphics card here: run with --software, and the file says so");
  }
  return { browser, graphics: (name[1] ?? name[2])! };
}
