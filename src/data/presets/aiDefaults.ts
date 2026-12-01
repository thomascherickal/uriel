import type { AiProviderConfig } from '../../types';
import { buildProvider, createExtraAiProviders } from './aiDefaultsExtra';

export function createDefaultAiProviders(): AiProviderConfig[] {
  return [
    buildProvider({
      id: 'claude', name: 'Claude', vendor: 'Anthropic', defaultModel: 'claude-sonnet-5-5',
      availableModels: ['claude-fable-5-2', 'claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5'],
      modelsEndpointUrl: 'https://api.anthropic.com/v1/models', endpointUrl: 'https://api.anthropic.com/v1/messages',
      permissionGranted: true, isDefault: true,
      customSystemDirective: 'Act as an exacting Digital Supervisor. Prioritize Dec 15 Sentinel-RAG and Dec 31 Book, protect 4 PM workout and 2h violin.',
    }),
    buildProvider({
      id: 'gemini', name: 'Gemini', vendor: 'Google DeepMind', defaultModel: 'gemini-4-carbon',
      availableModels: ['gemini-4-carbon', 'gemini-4-neon', 'gemini-4-hydrogen', 'gemini-4-argon', 'gemini-3.8-flash', 'gemini-3.8-live'],
      modelsEndpointUrl: 'https://generativelanguage.googleapis.com/v1beta/models', endpointUrl: 'https://generativelanguage.googleapis.com/v1beta/models',
      permissionGranted: true, isDefault: true,
      customSystemDirective: 'Synthesize long-context manuscript edits, Gmail digests, and Sentinel-RAG evaluation reports.',
    }),
    buildProvider({
      id: 'chatgpt', name: 'ChatGPT', vendor: 'OpenAI', defaultModel: 'gpt-6.2-astra',
      availableModels: ['gpt-6.2-astra', 'gpt-6.1-sol', 'gpt-6-astra', 'gpt-6-sol'],
      modelsEndpointUrl: 'https://api.openai.com/v1/models', endpointUrl: 'https://api.openai.com/v1/chat/completions',
      permissionGranted: true,
      customSystemDirective: 'Assist with rapid weekly app specs, book marketing copy, and weekly article outlines.',
    }),
    buildProvider({
      id: 'openrouter', name: 'OpenRouter', vendor: 'OpenRouter Gateway', defaultModel: 'anthropic/claude-sonnet-5-5',
      availableModels: [
        'anthropic/claude-sonnet-5-5', 'anthropic/claude-fable-5', 'openai/gpt-6.2-astra',
        'google/gemini-4-carbon', 'deepseek/deepseek-v4-pro', 'deepseek/deepseek-v4.1-flash',
        'qwen/qwen-3.6-27b', 'google/gemma-4-31b',
      ],
      modelsEndpointUrl: 'https://openrouter.ai/api/v1/models', endpointUrl: 'https://openrouter.ai/api/v1/chat/completions',
      permissionGranted: true,
      customSystemDirective: 'Route across 100+ frontier models with unified billing and instant failover.',
    }),
    buildProvider({
      id: 'opencode', name: 'OpenCode', vendor: 'OpenCode Zen', defaultModel: 'opencode/claude-sonnet-5-5',
      availableModels: [
        'opencode/claude-sonnet-5-5', 'opencode/claude-opus-5-5', 'opencode/gpt-6.2-astra',
        'opencode/gemini-4-carbon', 'deepseek-v4.1-flash-free', 'kimi-k3',
        'nemotron-3.5-lightning-free', 'glm-5.3-flash-free',
      ],
      modelsEndpointUrl: 'https://opencode.ai/inference/models', endpointUrl: 'https://opencode.ai/inference/chat/completions',
      permissionGranted: true,
      customSystemDirective: 'Agentic coding & Zen multi-model inference including free-tier DeepSeek V4.1 Flash.',
    }),
    buildProvider({
      id: 'grok', name: 'Grok', vendor: 'xAI', defaultModel: 'grok-4.7',
      availableModels: ['grok-4.7', 'grok-4.6', 'grok-4.5', 'grok-4.3', 'grok-4.20-reasoning'],
      modelsEndpointUrl: 'https://api.x.ai/v1/models', endpointUrl: 'https://api.x.ai/v1/chat/completions',
      permissionGranted: true,
      customSystemDirective: 'Surface real-time X/tech trends for weekly articles, book hooks, and US Rust hiring signals.',
    }),
    ...createExtraAiProviders(),
  ];
}
