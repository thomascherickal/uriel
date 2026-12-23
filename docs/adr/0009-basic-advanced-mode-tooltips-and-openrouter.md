# ADR-0009: Basic and Advanced mode, helper tooltips and OpenRouter assistant

Status: accepted (2026-12-23, requested by Thomas)

## Decisions
- **Basic and Advanced mode** (`profile.uiMode`, default Basic). The sidebar is the same in both. Basic keeps every feature available but folds expert controls (standalone builder, AI endpoint and directive, working hours in setup) behind one "Show advanced options" click (`AdvancedOnly`). Switch in the top bar or Settings.
- **Helper tooltips** (`profile.showTooltips`, default on). One `TooltipLayer` listens for hover and focus on any control. Navigation and top bar controls have hand-written help; every other control gets help built from its name and type. Each tip has at least 30 words, and a sweep test checks every control on every screen. Switch off in Settings.
- **Greeting by first name**: `preferredName`, else the first word of the name.
- **Timezone** is filled from the device and editable in Settings with a live clock.
- **OpenRouter** key is stored only in the encrypted vault and stripped from Gist sync like other keys. Saving a key switches OpenRouter on as the default assistant engine. The model dropdown loads every live OpenRouter model.
- The sidebar theme button steps through all six themes.
- Role presets: 12 per category, 300 in total.

## Consequences
Tooltips for built-in generic text are less specific than hand-written ones; more hand-written tips can be added to `src/services/tooltips/`. Assistant replies are not streamed.
