import { native } from "../test-helpers/native.ts"
import {
  getPackageManager,
  getPackageManagerFromUserAgent,
  getPackageRunnerCommand,
} from "../../src/get-package-manager.ts"
import { spinner } from "../../src/spinner.ts"
import { execa } from "../../src/run.ts"
import fs from "../../src/fs.ts"
import prompts from "prompts"
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type MockInstance,
} from "vitest"

import { createProject } from "../../src/utils/create-project.ts"

vi.mock("../../src/fs.ts")
vi.mock("../../src/run.ts")
vi.mock("prompts")
vi.mock("../../src/get-package-manager.ts", () => ({
  getPackageManager: vi.fn().mockResolvedValue("npm"),
  getPackageManagerFromUserAgent: vi.fn(() => "npm"),
  getPackageRunnerCommand: vi.fn(() => "npx"),
}))
vi.mock("../../src/spinner.ts")
vi.mock("../../src/logger.ts", () => ({
  logger: {
    break: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}))

describe("createProject", () => {
  let mockExit: MockInstance

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(getPackageManager).mockResolvedValue("npm")
    vi.mocked(getPackageManagerFromUserAgent).mockReturnValue("npm")
    vi.mocked(getPackageRunnerCommand).mockReturnValue("npx")

    vi.mocked(fs.access).mockResolvedValue(undefined)
    vi.mocked(fs.existsSync).mockReturnValue(false)
    vi.mocked(fs.ensureDir).mockResolvedValue(undefined)
    vi.mocked(fs.writeFile).mockResolvedValue(undefined)
    vi.mocked(fs.move).mockResolvedValue(undefined)
    vi.mocked(fs.remove).mockResolvedValue(undefined)

    vi.mocked(execa).mockResolvedValue({
      stdout: "",
      stderr: "",
      exitCode: 0,
      signal: undefined,
      signalDescription: undefined,
      command: "",
      escapedCommand: "",
      failed: false,
      timedOut: false,
      isCanceled: false,
      killed: false,
    } as any)

    vi.mocked(prompts).mockResolvedValue({ type: "site", name: "my-app" })

    const mockSpinner = {
      start: vi.fn().mockReturnThis(),
      succeed: vi.fn().mockReturnThis(),
      fail: vi.fn().mockReturnThis(),
      stop: vi.fn().mockReturnThis(),
      text: "",
      prefixText: "",
      suffixText: "",
      color: "cyan" as const,
      indent: 0,
      spinner: "dots" as const,
      isSpinning: false,
      interval: 100,
      stream: process.stderr,
      clear: vi.fn(),
      render: vi.fn(),
      frame: vi.fn(),
      stopAndPersist: vi.fn(),
      warn: vi.fn(),
      info: vi.fn(),
    }
    vi.mocked(spinner).mockReturnValue(mockSpinner as any)
  })

  afterEach(() => {
    vi.resetAllMocks()
    mockExit?.mockRestore()
  })

  it("should create a project with default options", async () => {
    vi.mocked(prompts).mockResolvedValue({ type: "site", name: "my-app" })

    const result = await createProject({
      cwd: native("/test"),
      force: false,
    })

    expect(result).toEqual({
      projectPath: native("/test/my-app"),
      projectName: "my-app",
      template: "site",
    })
  })

  it("should create a monorepo project with --monorepo flag", async () => {
    vi.mocked(prompts).mockResolvedValue({
      type: "site",
      name: "my-monorepo",
    })

    const result = await createProject({
      cwd: native("/test"),
      force: false,
      monorepo: true,
    })

    expect(result).toEqual({
      projectPath: native("/test/my-monorepo"),
      projectName: "my-monorepo",
      template: "site",
    })
  })

  it("should throw error if project path already exists", async () => {
    vi.mocked(fs.existsSync).mockImplementation((path: any) => {
      return path.toString() === native("/test/existing-app/package.json")
    })
    vi.mocked(prompts).mockResolvedValue({ type: "site", name: "existing-app" })

    mockExit = vi
      .spyOn(process, "exit")
      .mockImplementation(() => undefined as never)

    await createProject({
      cwd: native("/test"),
      force: false,
    })

    expect(mockExit).toHaveBeenCalledWith(1)
  })

  it("should throw error if path is not writable", async () => {
    vi.mocked(fs.access).mockRejectedValue(new Error("Permission denied"))
    vi.mocked(prompts).mockResolvedValue({ type: "site", name: "my-app" })

    mockExit = vi
      .spyOn(process, "exit")
      .mockImplementation(() => undefined as never)

    await createProject({
      cwd: native("/test"),
      force: false,
    })

    expect(mockExit).toHaveBeenCalledWith(1)
  })
})
