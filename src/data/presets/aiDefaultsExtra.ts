import type { AiProviderConfig } from '../../types';

type Seed = Pick<
  AiProviderConfig,
  'id' | 'name' | 'vendor' | 'defaultModel' | 'availableModels' | 'modelsEndpointUrl' | 'endpointUrl' | 'customSystemDirective'
> & { permissionGranted?: boolean; isDefault?: boolean };

export function buildProvider(seed: Seed): AiProviderConfig {
  return {
    ...seed,
    apiKey: '',
    permissionGranted: seed.permissionGranted ?? false,
    isDefault: seed.isDefault ?? false,
    browserDirectSupported: true,
    lastTestedAt: null,
  };
}

export function createExtraAiProviders(): AiProviderConfig[] {
  return [
    buildProvider({
      id: 'deepseek', name: 'DeepSeek', vendor: 'DeepSeek AI', defaultModel: 'deepseek-v4-pro',
      availableModels: ['deepseek-v4-pro', 'deepseek-v4-flash', 'deepseek-v4.1-flash'],
      modelsEndpointUrl: 'https://api.deepseek.com/v1/models', endpointUrl: 'https://api.deepseek.com/v1/chat/completions',
      permissionGranted: true, customSystemDirective: 'Deep reasoning, Rust systems architecture, and high-throughput coding.',
    }),
    buildProvider({
      id: 'mistral', name: 'Mistral', vendor: 'Mistral AI', defaultModel: 'mistral-large-latest',
      availableModels: ['mistral-large-latest', 'mistral-large-2512', 'mistral-small-latest', 'codestral-latest', 'ministral-latest', 'voxtral-mini-latest'],
      modelsEndpointUrl: 'https://api.mistral.ai/v1/models', endpointUrl: 'https://api.mistral.ai/v1/chat/completions',
      customSystemDirective: 'Fast code review, Codestral completions, and remote systems research.',
    }),
    buildProvider({
      id: 'perplexity', name: 'Perplexity', vendor: 'Perplexity AI', defaultModel: 'sonar-pro',
      availableModels: ['sonar-pro', 'sonar', 'anthropic/claude-sonnet-5-5', 'google/gemini-4-neon', 'openai/gpt-6.1-sol'],
      modelsEndpointUrl: 'https://api.perplexity.ai/orchestrator/v1/models', endpointUrl: 'https://api.perplexity.ai/orchestrator/v1/chat/completions',
      customSystemDirective: 'Live search-grounded citations for technical articles and market research.',
    }),
    buildProvider({
      id: 'groq', name: 'Groq', vendor: 'Groq LPU', defaultModel: 'groq/qwen/qwen3.8-27b',
      availableModels: ['groq/qwen/qwen3.8-27b', 'groq/openai/gpt-oss-120b', 'groq/openai/gpt-oss-20b', 'groq/whisper-large-v3-turbo'],
      modelsEndpointUrl: 'https://api.groq.com/openai/v1/models', endpointUrl: 'https://api.groq.com/openai/v1/chat/completions',
      customSystemDirective: 'Ultra-low-latency LPU inference for rapid daily check-ins and triage.',
    }),
    buildProvider({
      id: 'together', name: 'Together AI', vendor: 'Together', defaultModel: 'deepseek-ai/DeepSeek-V4-Pro-0813',
      availableModels: ['deepseek-ai/DeepSeek-V4-Pro-0813', 'deepseek-ai/DeepSeek-V4.1-Flash', 'moonshotai/Kimi-K3.1-Pro', 'zai-org/GLM-5.3', 'Qwen/Qwen3.5-397B-A17B', 'MiniMaxAI/MiniMax-M3'],
      modelsEndpointUrl: 'https://api.together.xyz/v1/models', endpointUrl: 'https://api.together.xyz/v1/chat/completions',
      customSystemDirective: 'Serverless open-weights reasoning across DeepSeek V4, Kimi K3.1, and Qwen 3.5.',
    }),
    buildProvider({
      id: 'cohere', name: 'Cohere', vendor: 'Cohere Enterprise', defaultModel: 'command-a-plus-05-2026',
      availableModels: ['command-a-plus-05-2026', 'command-a', 'command-r7b', 'tiny-aya-earth', 'embed-5-pro', 'rerank-5-pro'],
      modelsEndpointUrl: 'https://api.cohere.com/v1/models', endpointUrl: 'https://api.cohere.com/v2/chat',
      customSystemDirective: 'Enterprise RAG reranking, structured synthesis, and multilingual review.',
    }),
    buildProvider({
      id: 'ollama', name: 'Ollama (Local)', vendor: 'Local LLM', defaultModel: 'qwen3.5:27b',
      availableModels: ['qwen3.5:27b', 'qwen3.5:9b', 'qwen3-coder:30b', 'gemma4:31b', 'gemma4:12b', 'nemotron-3.5-bolt', 'deepseek-r1:14b', 'gpt-oss:20b'],
      modelsEndpointUrl: 'http://localhost:11434/api/tags', endpointUrl: 'http://localhost:11434/api/chat',
      customSystemDirective: 'Zero-cloud private reasoning on local hardware with Qwen 3.5 and Gemma 4.',
    }),
    buildProvider({
      id: 'llamacpp', name: 'llama.cpp (Local)', vendor: 'Local GGUF Server', defaultModel: 'qwen3.5-27b-q4_k_m',
      availableModels: ['qwen3.5-27b-q4_k_m', 'gemma-4-12b-it-q4_k_m', 'deepseek-r1-distill-14b-q4_k_m', 'llama-4-scout-q4_k_m'],
      modelsEndpointUrl: 'http://localhost:8080/v1/models', endpointUrl: 'http://localhost:8080/v1/chat/completions',
      customSystemDirective: 'Local llama-server GGUF inference with zero cloud egress.',
    }),
    buildProvider({
      id: 'lmstudio', name: 'LM Studio (Local)', vendor: 'LM Studio Server', defaultModel: 'qwen3.5-27b-instruct',
      availableModels: ['qwen3.5-27b-instruct', 'gemma-4-12b-it', 'deepseek-r1-14b', 'mistral-small-24b'],
      modelsEndpointUrl: 'http://localhost:1234/v1/models', endpointUrl: 'http://localhost:1234/v1/chat/completions',
      customSystemDirective: 'Local LM Studio OpenAI-compatible server for private desktop reasoning.',
    }),
    buildProvider({
      id: 'unsloth', name: 'Unsloth Studio (Local)', vendor: 'Unsloth Local Server', defaultModel: 'unsloth/qwen3.5-14b-bnb-4bit',
      availableModels: ['unsloth/qwen3.5-14b-bnb-4bit', 'unsloth/gemma-4-12b-it-unsloth-bnb-4bit', 'unsloth/deepseek-r1-distill-qwen-14b'],
      modelsEndpointUrl: 'http://localhost:8888/v1/models', endpointUrl: 'http://localhost:8888/v1/chat/completions',
      customSystemDirective: 'Fine-tuned local Unsloth Studio inference server with 4-bit quantization.',
    }),
  ];
}
