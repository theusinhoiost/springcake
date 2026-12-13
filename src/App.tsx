import { Header } from './components/Header';
import { OutputPanel } from './components/output/OutputPanel';
import { WizardPanel } from './components/wizard/WizardPanel';
import { useOllamaStatus } from './hooks/useOllamaStatus';

export function App() {
  const ollama = useOllamaStatus();

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#09090B] text-zinc-100">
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
