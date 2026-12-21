import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: [
        'src/lib/**/*.ts',
        'src/services/**/*.ts',
        'src/data/**/*.ts',
        'cloud/**/*.ts',
        'src/hooks/**/*.ts',
        // UI components join the gate one by one as they reach 100% (see Next_Steps.md).
        'src/components/StandaloneActions.tsx',
        'src/components/common/{AppErrorBoundary,BrandCompassIcon,TreeNodeCard}.tsx',
        'src/components/shell/{TopbarActions,navHierarchy}.tsx',
        'src/components/sleep/SleepReminderBanner.tsx',
        'src/components/wizard/PhaseGoalsQuotasHabits.tsx',
        'vite-vault-plugin.ts',
        'vite-vault-handlers.ts',
        'vite-vault-skeleton.ts',
        'vite-html-partials.ts',
      ],
      thresholds: {
        lines: 100,
        functions: 100,
        branches: 100,
        statements: 100,
      },
    },
  },
});
