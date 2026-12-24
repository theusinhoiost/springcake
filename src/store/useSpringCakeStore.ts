import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  DEFAULT_CONFIG,
  ECOMMERCE_EXAMPLE_CONFIG,
  THEME_PRESETS,
} from '../constants/presets';
import type {
  AssetOption,
  DomainEntity,
  OllamaExecutionMode,
  PromptFormat,
  SpringCakeConfig,
  StandardPage,
  TestingStrategy,
  WizardLayerId,
} from '../types/springcake';

export type AppTheme = 'dark' | 'light';
export type AppLanguage = 'pt' | 'en';

export type RightTab = 'prompt' | 'preview' | 'ollama';

/** The design layer opens the live preview; leaving it goes back to the prompt. */
function goToLayer(
  state: Pick<SpringCakeStore, 'activeLayer' | 'rightTab'>,
  layer: WizardLayerId
): Pick<SpringCakeStore, 'activeLayer' | 'rightTab'> {
  let { rightTab } = state;
  if (layer !== state.activeLayer) {
    if (layer === 2 && rightTab === 'prompt') rightTab = 'preview';
    else if (state.activeLayer === 2 && rightTab === 'preview') rightTab = 'prompt';
  }
  return { activeLayer: layer, rightTab };
}

interface SpringCakeStore {
  config: SpringCakeConfig;
  activeLayer: WizardLayerId;
  promptFormat: PromptFormat;
  rightTab: RightTab;
  selectedModel: string;
  ollamaExecutionMode: OllamaExecutionMode;
  theme: AppTheme;
  language: AppLanguage;

  setActiveLayer: (layer: WizardLayerId) => void;
  nextLayer: () => void;
  prevLayer: () => void;
  setPromptFormat: (format: PromptFormat) => void;
  setRightTab: (tab: RightTab) => void;
  setSelectedModel: (model: string) => void;
  setOllamaExecutionMode: (mode: OllamaExecutionMode) => void;
  toggleTheme: () => void;
  setTheme: (theme: AppTheme) => void;
  toggleLanguage: () => void;
  setLanguage: (language: AppLanguage) => void;

  updateConfig: <K extends keyof SpringCakeConfig>(
    key: K,
    value: SpringCakeConfig[K]
  ) => void;

  applyThemePreset: (presetId: string) => void;

  addEntity: () => void;
  updateEntity: (
    id: string,
    field: keyof Omit<DomainEntity, 'id'>,
    value: string
  ) => void;
  removeEntity: (id: string) => void;
  setEntities: (entities: DomainEntity[]) => void;

  toggleAsset: (asset: AssetOption) => void;
  toggleStandardPage: (page: StandardPage) => void;
  toggleTestingStrategy: (strategy: TestingStrategy) => void;

  /** Replaces the whole config, e.g. from an imported file. */
  setConfig: (config: SpringCakeConfig) => void;
  loadEcommerceExample: () => void;
  resetAll: () => void;
}

const createEntityId = (): string =>
  `entity-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export const useSpringCakeStore = create<SpringCakeStore>()(
  persist(
    (set) => ({
      config: DEFAULT_CONFIG,
      activeLayer: 0,
      promptFormat: 'markdown',
      rightTab: 'prompt',
      selectedModel: '',
      ollamaExecutionMode: 'Blueprint Completo',
      theme: 'dark',
      language: 'pt',

      setActiveLayer: (layer) => set((state) => goToLayer(state, layer)),
      nextLayer: () =>
        set((state) =>
          goToLayer(state, Math.min(6, state.activeLayer + 1) as WizardLayerId)
        ),
      prevLayer: () =>
        set((state) =>
          goToLayer(state, Math.max(0, state.activeLayer - 1) as WizardLayerId)
        ),

      setPromptFormat: (format) => set({ promptFormat: format }),
      setRightTab: (tab) => set({ rightTab: tab }),
      setSelectedModel: (model) => set({ selectedModel: model }),
      setOllamaExecutionMode: (mode) => set({ ollamaExecutionMode: mode }),
      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === 'dark' ? 'light' : 'dark',
        })),
      setTheme: (theme) => set({ theme }),
      toggleLanguage: () =>
        set((state) => ({
          language: state.language === 'pt' ? 'en' : 'pt',
        })),
      setLanguage: (language) => set({ language }),

      updateConfig: (key, value) =>
        set((state) => {
          const nextConfig: SpringCakeConfig = {
            ...state.config,
            [key]: value,
          };
          // If user edits colors/font manually, mark theme preset as custom unless it matches
          if (
            key === 'primaryColor' ||
            key === 'backgroundColor' ||
            key === 'cardColor' ||
            key === 'fontFamily'
          ) {
            const matched = THEME_PRESETS.find(
              (p) =>
                p.primaryColor.toLowerCase() ===
                  nextConfig.primaryColor.toLowerCase() &&
                p.backgroundColor.toLowerCase() ===
                  nextConfig.backgroundColor.toLowerCase() &&
                p.cardColor.toLowerCase() ===
                  nextConfig.cardColor.toLowerCase() &&
                p.fontFamily === nextConfig.fontFamily
            );
            nextConfig.themePresetId = matched ? matched.id : 'custom';
          }
          return { config: nextConfig };
        }),

      applyThemePreset: (presetId) =>
        set((state) => {
          const preset = THEME_PRESETS.find((p) => p.id === presetId);
          if (!preset) return state;
          return {
            config: {
              ...state.config,
              themePresetId: preset.id,
              primaryColor: preset.primaryColor,
              backgroundColor: preset.backgroundColor,
              cardColor: preset.cardColor,
              fontFamily: preset.fontFamily,
              borderStyle: preset.borderStyle,
            },
          };
        }),

      addEntity: () =>
        set((state) => ({
          config: {
            ...state.config,
            entities: [
              ...state.config.entities,
              {
                id: createEntityId(),
                name: '',
                fields: '',
                relationships: '',
              },
            ],
          },
        })),

      updateEntity: (id, field, value) =>
        set((state) => ({
          config: {
            ...state.config,
            entities: state.config.entities.map((entity) =>
              entity.id === id ? { ...entity, [field]: value } : entity
            ),
          },
        })),

      removeEntity: (id) =>
        set((state) => {
          const filtered = state.config.entities.filter((e) => e.id !== id);
          return {
            config: {
              ...state.config,
              entities:
                filtered.length > 0
                  ? filtered
                  : [
                      {
                        id: createEntityId(),
                        name: '',
                        fields: '',
                        relationships: '',
                      },
                    ],
            },
          };
        }),

      setEntities: (entities) =>
        set((state) => ({
          config: {
            ...state.config,
            entities:
              entities.length > 0
                ? entities
                : [
                    {
                      id: createEntityId(),
                      name: '',
                      fields: '',
                      relationships: '',
                    },
                  ],
          },
        })),

      toggleAsset: (asset) =>
        set((state) => {
          const exists = state.config.requiredAssets.includes(asset);
          return {
            config: {
              ...state.config,
              requiredAssets: exists
                ? state.config.requiredAssets.filter((a) => a !== asset)
                : [...state.config.requiredAssets, asset],
            },
          };
        }),

      toggleStandardPage: (page) =>
        set((state) => {
          const exists = state.config.standardPages.includes(page);
          return {
            config: {
              ...state.config,
              standardPages: exists
                ? state.config.standardPages.filter((p) => p !== page)
                : [...state.config.standardPages, page],
            },
          };
        }),

      toggleTestingStrategy: (strategy) =>
        set((state) => {
          const exists = state.config.testingStrategies.includes(strategy);
          return {
            config: {
              ...state.config,
              testingStrategies: exists
                ? state.config.testingStrategies.filter((t) => t !== strategy)
                : [...state.config.testingStrategies, strategy],
            },
          };
        }),

      setConfig: (config) =>
        set((state) => ({ config, ...goToLayer(state, 0) })),

      loadEcommerceExample: () =>
        set((state) => ({
          config: {
            ...ECOMMERCE_EXAMPLE_CONFIG,
            entities: ECOMMERCE_EXAMPLE_CONFIG.entities.map((e) => ({ ...e })),
            requiredAssets: [...ECOMMERCE_EXAMPLE_CONFIG.requiredAssets],
            standardPages: [...ECOMMERCE_EXAMPLE_CONFIG.standardPages],
            testingStrategies: [...ECOMMERCE_EXAMPLE_CONFIG.testingStrategies],
          },
          ...goToLayer(state, 0),
        })),

      resetAll: () =>
        set((state) => ({
          config: {
            ...DEFAULT_CONFIG,
            entities: [
              {
                id: createEntityId(),
                name: '',
                fields: '',
                relationships: '',
              },
            ],
            requiredAssets: [...DEFAULT_CONFIG.requiredAssets],
            standardPages: [...DEFAULT_CONFIG.standardPages],
            testingStrategies: [...DEFAULT_CONFIG.testingStrategies],
          },
          ...goToLayer(state, 0),
        })),
    }),
    {
      name: 'springcake-storage-v1',
      partialize: (state) => ({
        config: state.config,
        activeLayer: state.activeLayer,
        promptFormat: state.promptFormat,
        selectedModel: state.selectedModel,
        ollamaExecutionMode: state.ollamaExecutionMode,
        theme: state.theme,
        language: state.language,
      }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<SpringCakeStore> | undefined;
        if (!persisted) return currentState;
        return {
          ...currentState,
          ...persisted,
          rightTab: persisted.activeLayer === 2 ? 'preview' : currentState.rightTab,
          config: {
            ...DEFAULT_CONFIG,
            ...(persisted.config ?? {}),
            testingStrategies: Array.isArray(persisted.config?.testingStrategies)
              ? persisted.config.testingStrategies
              : [...DEFAULT_CONFIG.testingStrategies],
          },
        };
      },
    }
  )
);
