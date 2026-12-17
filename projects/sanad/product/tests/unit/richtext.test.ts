import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { RichText } from '@/components/ui/rich-text';

function renderRichText(
  text: string,
  renderToken?: (token: string) => ReactNode,
): string {
  return renderToStaticMarkup(createElement(RichText, { text, renderToken }));
}

describe('RichText', () => {
  it('renders <script> tags as escaped plain text', () => {
    const html = renderRichText('Before <script>alert("xss")</script> after');

    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
  });

  it('renders arbitrary HTML tags and event handlers as plain text', () => {
    const html = renderRichText(
      '<img src="x" onerror="alert(1)" /> <b>raw</b> <a href="https://evil.test">click</a>',
    );

    expect(html).not.toContain('<img');
    expect(html).not.toContain('<b>');
    expect(html).not.toContain('<a ');
    expect(html).toContain('&lt;img src=&quot;x&quot; onerror=&quot;alert(1)&quot; /&gt;');
    expect(html).toContain('&lt;b&gt;raw&lt;/b&gt;');
    expect(html).toContain('&lt;a href=&quot;https://evil.test&quot;&gt;click&lt;/a&gt;');
  });

  it('renders markdown links and bare URLs as plain text without anchor tags', () => {
    const html = renderRichText(
      'See [the manual](https://example.com/manual.pdf) or https://example.com directly.',
    );

    expect(html).not.toContain('<a');
    expect(html).toContain('[the manual](https://example.com/manual.pdf)');
    expect(html).toContain('https://example.com');
  });

  it('renders paragraphs separated by blank lines and preserves single line breaks', () => {
    const html = renderRichText('Line one\nLine two\n\nSecond paragraph');

    expect(html).toContain('<p>Line one<br/>Line two</p>');
    expect(html).toContain('<p>Second paragraph</p>');
  });

  it('renders - lists as unordered lists and keeps non-list hyphens as text', () => {
    const html = renderRichText(
      'Intro\n- First item\n- Second item\n\n-Not a list',
    );

    expect(html).toContain('<p>Intro</p>');
    expect(html).toContain('<ul');
    expect(html).toContain('<li>First item</li>');
    expect(html).toContain('<li>Second item</li>');
    expect(html).toContain('<p>-Not a list</p>');
  });

  it('renders **bold** only and leaves unclosed markers or other markdown as plain text', () => {
    const html = renderRichText(
      'Use **2.5 Nm** here, keep *italic*, # Heading, `code`, and **unclosed.',
    );

    expect(html).toContain('<strong class="font-semibold text-ink">2.5 Nm</strong>');
    expect(html).not.toContain('<em>');
    expect(html).not.toContain('<h1>');
    expect(html).not.toContain('<code>');
    expect(html).toContain('*italic*');
    expect(html).toContain('# Heading');
    expect(html).toContain('`code`');
    expect(html).toContain('**unclosed.');
  });

  it('renders {{...}} tokens through renderToken and leaves unhandled tokens as text', () => {
    const html = renderRichText(
      'Tighten to **{{fact:torque}}** and check {{unknown}}.\n- Replace {{fact:seal}}.',
      (token) => {
        if (token === 'fact:torque') {
          return createElement('span', { 'data-fact': 'torque' }, '25 Nm');
        }
        if (token === 'fact:seal') {
          return 'EPDM O-ring';
        }
        return undefined;
      },
    );

    expect(html).toContain(
      '<strong class="font-semibold text-ink"><span data-fact="torque">25 Nm</span></strong>',
    );
    expect(html).toContain('{{unknown}}');
    expect(html).toContain('<li>Replace EPDM O-ring.</li>');
  });

  it('returns empty output for whitespace-only input', () => {
    expect(renderRichText('   \n\n  ')).toBe('');
  });
});
