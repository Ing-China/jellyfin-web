import { describe, expect, it, vi } from 'vitest';

import { currentSettings as userSettings } from 'scripts/settings/userSettings';

import globalize from './index';

vi.mock('scripts/settings/userSettings', () => ({
    currentSettings: {
        language: vi.fn(),
        dateTimeLocale: vi.fn()
    }
}));

vi.mock('utils/dateFnsLocale', () => ({
    updateLocale: vi.fn()
}));

const translations = [
    'bg-bg',
    'en-gb',
    'en-us',
    'pt',
    'pt-br',
    'zh-cn',
    'zh-tw'
].map(lang => ({
    lang,
    path: `${lang}.json`
}));

async function translateWithLanguage(language: string, key: string) {
    vi.mocked(userSettings.language).mockReturnValue(language);
    globalize.updateCurrentCulture();

    await globalize.loadStrings({ name: 'test', translations });

    return globalize.translate(`test#${key}`);
}

describe('Lib: globalize', () => {
    describe('Function: loadStrings', () => {
        it('Should load the translation for an exact match', async () => {
            expect(await translateWithLanguage('bg-BG', 'Settings')).toBe('Настройки');
            expect(await translateWithLanguage('pt-BR', 'Settings')).toBe('Configurações');
            expect(await translateWithLanguage('pt', 'Settings')).toBe('Definições');
            expect(await translateWithLanguage('zh-TW', 'Settings')).toBe('設定');
        });

        it('Should load the base language when the region has no translation', async () => {
            expect(await translateWithLanguage('pt-AO', 'Settings')).toBe('Definições');
        });

        it('Should load the only regional translation for a language without a region', async () => {
            expect(await translateWithLanguage('bg', 'Settings')).toBe('Настройки');
        });

        it('Should load the only regional translation for another region', async () => {
            expect(await translateWithLanguage('bg-XX', 'Settings')).toBe('Настройки');
        });

        it('Should load the fallback when a language has several regional translations', async () => {
            expect(await translateWithLanguage('en', 'Favorites')).toBe('Favorites');
            expect(await translateWithLanguage('zh', 'Settings')).toBe('Settings');
        });
    });
});
