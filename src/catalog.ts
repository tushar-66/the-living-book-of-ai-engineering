export const chapters = [
  {
    id: "ai", title: "What is AI?",
    subtitle: "Identify when a task calls for rules, a learned model, or a generative system.",
    group: "I · AI & machine learning", requires: [],
    load: () => import('./chapters/ai.mdx'),
  },
  {
    id: "vectors", title: "Numbers, vectors & matrices",
    subtitle: "Represent features and trace a matrix transformation by hand.",
    group: "I · AI & machine learning", requires: ["ai"],
    load: () => import('./chapters/vectors.mdx'),
  },
  {
    id: "learning", title: "How machines learn",
    subtitle: "Build a baseline, choose a learning objective, and test on held-out data.",
    group: "I · AI & machine learning", requires: ["ai","vectors"],
    load: () => import('./chapters/learning.mdx'),
  },
  {
    id: "networks", title: "Neural networks & training",
    subtitle: "Compute a prediction, measure its error, and update a parameter.",
    group: "I · AI & machine learning", requires: ["learning","vectors"],
    load: () => import('./chapters/networks.mdx'),
  },
  {
    id: "tokenizers", title: "Tokenization & embedding lookup",
    subtitle: "Turn text into IDs, then gather the model’s input vectors.",
    group: "II · Language models", requires: ["vectors","networks"], history: "Covered",
    load: () => import('./chapters/tokenizers.mdx'),
  },
  {
    id: "transformers", title: "Inside the transformer",
    subtitle: "Work through causal attention and see how a block updates token representations.",
    group: "II · Language models", requires: ["tokenizers","networks"], history: "Overview covered",
    load: () => import('./chapters/transformers.mdx'),
  },
  {
    id: "language-models", title: "How language models generate",
    subtitle: "Train on next-token targets and decode a sequence from predicted probabilities.",
    group: "II · Language models", requires: ["transformers","networks"],
    load: () => import('./chapters/language-models.mdx'),
  },
  {
    id: "inference", title: "Inference, context & caching",
    subtitle: "Trace prefill and decoding, then estimate the memory cost of context.",
    group: "II · Language models", requires: ["language-models"],
    load: () => import('./chapters/inference.mdx'),
  },
  {
    id: "embeddings", title: "Embeddings for semantic search",
    subtitle: "Choose a representation that makes related questions and passages comparable.",
    group: "III · Retrieval & applications", requires: ["tokenizers","transformers"], history: "Covered",
    load: () => import('./chapters/embeddings.mdx'),
  },
  {
    id: "cosine", title: "Cosine similarity & normalization",
    subtitle: "Measure alignment, normalize vectors, and spot rankings distorted by magnitude.",
    group: "III · Retrieval & applications", requires: ["vectors","embeddings"], history: "Covered",
    load: () => import('./chapters/cosine.mdx'),
  },
  {
    id: "vector-search", title: "Vector databases & search",
    subtitle: "Rank a corpus exactly, then evaluate an approximate index.",
    group: "III · Retrieval & applications", requires: ["cosine","embeddings"], history: "Covered",
    load: () => import('./chapters/vector-search.mdx'),
  },
  {
    id: "rag", title: "Retrieval-augmented generation",
    subtitle: "Bring evidence into the prompt and ground an answer in source passages.",
    group: "III · Retrieval & applications", requires: ["vector-search","language-models"], history: "Supplementary",
    load: () => import('./chapters/rag.mdx'),
  },
  {
    id: "tools", title: "Tool integrations",
    subtitle: "Validate and execute structured calls to read or act on external systems.",
    group: "III · Retrieval & applications", requires: ["language-models","rag"], history: "Familiar",
    load: () => import('./chapters/tools.mdx'),
  },
  {
    id: "evaluation", title: "Evaluating AI systems",
    subtitle: "Measure accuracy, evidence quality, abstention, latency, and cost.",
    group: "IV · Evaluation & adaptation", requires: ["learning","rag","tools"],
    load: () => import('./chapters/evaluation.mdx'),
  },
  {
    id: "quantization", title: "Quantization",
    subtitle: "Approximate model weights and compare size, speed, and quality.",
    group: "IV · Evaluation & adaptation", requires: ["inference","evaluation"], history: "Skipped",
    load: () => import('./chapters/quantization.mdx'),
  },
  {
    id: "lora", title: "LoRA & low-rank adaptation",
    subtitle: "Update a model with small trainable matrices and evaluate the trade-offs.",
    group: "IV · Evaluation & adaptation", requires: ["networks","language-models","evaluation"], history: "Pending · next",
    load: () => import('./chapters/lora.mdx'),
  },
  {
    id: "capstone", title: "Build a documentation assistant",
    subtitle: "Assemble retrieval, grounded answers, and regression checks in one small project.",
    group: "V · Project & lab", requires: ["rag","tools","evaluation"],
    load: () => import('./chapters/capstone.mdx'),
  },
  {
    id: "local", title: "Lab · Local inference with Ollama",
    subtitle: "Measure prompt processing and generation on an available local model.",
    group: "V · Project & lab", requires: ["inference","quantization"], history: "Experimented",
    load: () => import('./chapters/local.mdx'),
  },
] as const;

export type ChapterId = typeof chapters[number]['id'];
export const chapterNumber = (index: number) => String(index + 1).padStart(2, '0');
