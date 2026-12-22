/** Chrome's built-in Prompt API: the model runs on this computer, with no key and no server. */
interface ChromeModel {
  availability: () => Promise<'unavailable' | 'downloadable' | 'downloading' | 'available'>;
  create: (options: { initialPrompts: { role: 'system'; content: string }[] }) => Promise<{ prompt: (text: string) => Promise<string>; destroy: () => void }>;
}

function chromeModel(): ChromeModel | undefined {
  return (globalThis as { LanguageModel?: ChromeModel }).LanguageModel;
}

export function hasChromeAi(): boolean {
  return Boolean(chromeModel());
}

export async function askChromeAi(system: string, prompt: string): Promise<string> {
  const model = chromeModel();
  if (!model || (await model.availability()) === 'unavailable') throw new Error('Chrome built-in AI is not available');
  const session = await model.create({ initialPrompts: [{ role: 'system', content: system }] });
  try {
    return await session.prompt(prompt);
  } finally {
    session.destroy();
  }
}
