import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Markdown } from '../../components/common/Markdown';
import { AssistantMessageList } from '../../components/assistant/AssistantMessageList';
import { AiHub } from '../../components/AiHub';
import { createThomasDefaultState } from '../../data/presets';

const MD = '## Plan\n\n- **First** step\n- `code` step\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n[docs](https://example.com)\n\n<b>raw</b>';

describe('AI replies render as Markdown', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('renders headings, lists, bold, code, tables and safe links, and never raw HTML', () => {
    const { container } = render(<Markdown text={MD} />);
    expect(screen.getByRole('heading', { level: 2, name: 'Plan' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('First').tagName).toBe('STRONG');
    expect(screen.getByText('code').tagName).toBe('CODE');
    expect(screen.getByRole('table')).toBeInTheDocument();
    const link = screen.getByRole('link', { name: 'docs' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noreferrer noopener');
    expect(container.querySelector('b')).toBeNull();
    expect(container.textContent).not.toContain('## Plan');
  });

  it('shows assistant replies as Markdown, but user text and errors as plain text', () => {
    render(<AssistantMessageList onAnswer={vi.fn()} messages={[
      { id: '1', timestamp: 't', role: 'user', text: '**mine**' },
      { id: '2', timestamp: 't', role: 'assistant', text: '**bold reply**', providerName: 'Claude' },
      { id: '3', timestamp: 't', role: 'assistant', text: 'Claude rejected the API key (HTTP 401).', providerName: 'Claude · error', error: true },
    ]} />);
    expect(screen.getByText('**mine**')).toBeInTheDocument();
    expect(screen.getByText('bold reply').tagName).toBe('STRONG');
    const alert = screen.getByRole('alert');
    expect(alert).toHaveClass('chat-error');
    expect(alert.textContent).toContain('HTTP 401');
  });

  it('AI Hub shows a real reply as Markdown', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', vi.fn(async (url: string) => (String(url).includes('chat/completions')
      ? new Response(JSON.stringify({ choices: [{ message: { content: '### Today\n\n1. Ship it' } }] }), { status: 200 })
      : new Response(JSON.stringify({ data: [] }), { status: 200 }))));
    const state = createThomasDefaultState();
    const on = { ...state, aiProviders: state.aiProviders.map((p) => (p.id === 'openrouter' ? { ...p, apiKey: 'sk-test-key' } : p)) };
    render(<AiHub state={on} onChangeProviders={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: /OpenRouter/i }));
    await user.click(screen.getByRole('button', { name: /Run Briefing with OpenRouter/i }));
    expect(await screen.findByRole('heading', { level: 3, name: 'Today' })).toBeInTheDocument();
    expect(screen.getByText('Ship it').tagName).toBe('LI');
  });
});
