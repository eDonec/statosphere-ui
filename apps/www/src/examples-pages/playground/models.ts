export const types = ["Text", "Code"] as const;

export interface Model {
  id: string;
  name: string;
  description: string;
  strengths?: string;
  type: (typeof types)[number];
}

export const models: readonly Model[] = [
  {
    id: "c305f976-8e38-42b1-9fb7-d21b2e34f0da",
    name: "atlas-large",
    description:
      "Most capable text model. Can do any task the other models can do, often with higher quality, longer output and better instruction-following. Also supports inserting completions within text.",
    type: "Text",
    strengths:
      "Complex intent, cause and effect, creative generation, search, summarization for audience",
  },
  {
    id: "464a47c3-7ab5-44d7-b669-f9cb5a9e8465",
    name: "atlas-medium",
    description: "Very capable, but faster and lower cost than Atlas Large.",
    type: "Text",
    strengths:
      "Language translation, complex classification, sentiment, summarization",
  },
  {
    id: "ac0797b0-7e31-43b6-a494-da7e2ab43445",
    name: "atlas-small",
    description: "Capable of straightforward tasks, very fast, and lower cost.",
    type: "Text",
    strengths: "Moderate classification, semantic search",
  },
  {
    id: "be638fb1-973b-4471-a49c-290325085802",
    name: "atlas-mini",
    description:
      "Capable of very simple tasks, usually the fastest model in the Atlas series, and lowest cost.",
    type: "Text",
    strengths:
      "Parsing text, simple classification, address correction, keywords",
  },
  {
    id: "b43c0ea9-5ad4-456a-ae29-26cd77b6d0fb",
    name: "forge-large",
    description:
      "Most capable code model. Particularly good at translating natural language to code. In addition to completing code, also supports inserting completions within code.",
    type: "Code",
  },
  {
    id: "bbd57291-4622-4a21-9eed-dd6bd786fdd1",
    name: "forge-small",
    description:
      "Almost as capable as Forge Large, but slightly faster. This speed advantage may make it preferable for real-time applications.",
    type: "Code",
    strengths: "Real-time application where low-latency is preferable",
  },
];
