// @vitest-environment node
/**
 * tsup.config.ts's quote-aware whitespace collapse for the host stylesheet.
 * A node environment: tsup and esbuild do not load under jsdom.
 */
import { describe, expect, it } from 'vitest';
import { collapseCssTemplate } from '../tsup.config.js';

describe('collapseCssTemplate', () => {
  it('collapses whitespace between rules and keeps quotes and ${} verbatim', () => {
    const raw = `
      html[data-x]  ,  body {
        cursor:  url("data:image/svg+xml;utf8,<svg  a='1'>  </svg>") 4 4 , auto ;
        content: '  a ;  b  ' ;
      }
      \${  sel  } { color: red !important ; }
    `;
    expect(collapseCssTemplate(raw)).toBe(
      `html[data-x],body{cursor:url("data:image/svg+xml;utf8,<svg  a='1'>  </svg>") 4 4,auto;content:'  a ;  b  '}\${  sel  }{color:red!important}`,
    );
  });

  it('keeps the space before a colon, which can be a descendant pseudo-class', () => {
    expect(collapseCssTemplate('a :hover  { x: y }')).toBe('a :hover{x:y}');
  });

  it('throws on an unterminated quote rather than guessing', () => {
    expect(() => collapseCssTemplate('a { content: "x; }')).toThrow(/unterminated/);
  });
});
