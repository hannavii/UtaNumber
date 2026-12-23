// Only use an already installed model. No downloads or remote translator.
type Options = { sourceLanguage: string; targetLanguage: string };
type TranslatorAPI = {
  availability: (options: Options) => Promise<string>;
  create: (
    options: Options,
  ) => Promise<{
    translate: (text: string) => Promise<string>;
    destroy: () => void;
  }>;
};
export async function onDevice(text: string) {
  const api = (globalThis as typeof globalThis & { Translator?: TranslatorAPI })
    .Translator;
  const pair = { sourceLanguage: "ko", targetLanguage: "ja" };
  try {
    if (!api || (await api.availability(pair)) !== "available") return "";
    const translator = await api.create(pair);
    try {
      return (await translator.translate(text)).trim();
    } finally {
      translator.destroy();
    }
  } catch {
    return "";
  }
}
