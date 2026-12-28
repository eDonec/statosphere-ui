import type { UIMessage } from "@tanstack/ai-client"
import type { ClientTool } from "@tanstack/ai/client"
import { describe, expect, expectTypeOf, it } from "vitest"

import { testChatContract } from "../test/chat-contract.ts"
import { createChat } from "./index.ts"
import { weatherOutput } from "./test-utils.ts"

type TestSchema<T> = {
  readonly "~standard": {
    readonly version: 1
    readonly vendor: "test"
    readonly types: {
      readonly input: T
      readonly output: T
    }
    readonly jsonSchema: {
      readonly input: () => Record<string, unknown>
      readonly output: () => Record<string, unknown>
    }
  }
}

type WeatherTools = readonly [
  ClientTool<
    TestSchema<{ city: string }>,
    TestSchema<typeof weatherOutput>,
    "getWeather"
  >,
]

testChatContract("TanStack AI", () =>
  createChat().user("One").assistant("A").user("Two").assistant("B")
)

describe("TanStack chat", () => {
  it("returns native messages and exposes only supported writer operations", () => {
    const chat = createChat<WeatherTools, { summary: string }>().assistant(
      ({ writer }) => {
        writer
          .tool("getWeather", { input: { city: "San Francisco" } })
          .output(weatherOutput)

        if (false) {
          writer.data({ type: "data-weather", data: {} })
          writer.sourceUrl()
          writer.tool("missing")
          writer.tool("getWeather", {
            input: { city: 72 },
          })
          writer.text("Hello", { id: "text-1" })
          writer.tool("getWeather", {
            title: "Weather",
          })
        }
      }
    )
    const messages = chat.get()

    expectTypeOf(messages).toEqualTypeOf<
      Array<UIMessage<WeatherTools, { summary: string }>>
    >()
    expect(messages[0].parts[0]).toMatchObject({
      type: "tool-call",
      name: "getWeather",
    })

    if (false) {
      createChat({ sourceIdPrefix: "source" })
    }
  })

  it("hydrates a chat from an existing transcript", () => {
    const source = createChat()
      .user("What's the weather?")
      .assistant(({ writer }) => {
        writer
          .tool("getWeather", {
            input: { city: "San Francisco" },
          })
          .output(weatherOutput)
        writer.text("It's sunny.", { mode: "instant" })
      })
      .user("Thanks!")
      .assistant("Anytime.")
    const recorded = source.get()

    const replay = createChat({ messages: recorded })

    expect(replay.get()).toEqual(recorded)
    expect(replay.next(recorded.slice(0, 2))).toMatchObject({
      id: recorded[2].id,
      role: "user",
    })
  })
})
