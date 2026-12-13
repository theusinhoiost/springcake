import { useEffect } from 'react';
import { Header } from './components/Header';
import { OutputPanel } from './components/output/OutputPanel';
import { WizardPanel } from './components/wizard/WizardPanel';
import { useOllamaStatus } from './hooks/useOllamaStatus';
import { useSpringCakeStore } from './store/useSpringCakeStore';

export function App() {
  const ollama = useOllamaStatus();
  const theme = useSpringCakeStore((s) => s.theme);
  const language = useSpringCakeStore((s) => s.language);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language === 'en' ? 'en' : 'pt-BR';
  }, [language]);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-zinc-50 text-zinc-900 transition-colors dark:bg-[#09090B] dark:text-zinc-100">
      <Header ollama={ollama} />

      <main className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-2 lg:overflow-hidden">
        <section className="min-h-0 lg:h-full">
          <WizardPanel ollama={ollama} />
        </section>
        <section className="min-h-0 lg:h-full">
          <OutputPanel ollama={ollama} />
        </section>
      </main>
    </div>
  );
}

export default App;
