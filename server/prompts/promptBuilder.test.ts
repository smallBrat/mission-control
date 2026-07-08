import { describe, it, expect } from 'vitest';
import {
  buildChatParams,
  buildNavigationParams,
  buildRecommendParams,
  buildSummaryParams,
  buildTranslateParams,
} from './promptBuilder';
import type {
  ChatRequest,
  NavigationRequest,
  RecommendRequest,
  SummaryRequest,
  TranslateRequest,
} from '@/shared/apiContract';

/**
 * Prompt construction tests (parameters/04_testing.md — "Prompt Validation
 * Tests": system instructions remain intact, user input is isolated, prompt
 * size stays within limits). Verifies untrusted user input is never placed
 * inside the system instruction.
 */
interface PartLike {
  text?: string;
}
interface ContentLike {
  role?: string;
  parts?: PartLike[];
}

const asContents = (value: unknown): ContentLike[] => value as ContentLike[];
const asSystem = (value: unknown): string =>
  typeof value === 'string' ? value : JSON.stringify(value);
const flattenText = (contents: ContentLike[]): string =>
  contents
    .flatMap((content) => content.parts ?? [])
    .map((part) => part.text ?? '')
    .join('\n');

const chatRequest: ChatRequest = {
  message: 'crowd density at Gate B?',
  language: 'es',
  history: [
    { role: 'user', text: 'prior question' },
    { role: 'ai', text: 'prior answer' },
  ],
};

describe('buildChatParams', () => {
  const params = buildChatParams(chatRequest);

  it('should_set_the_configured_model', () => {
    expect(params.model).toBe('gemini-2.0-flash');
  });

  it('should_request_json_output_with_a_schema', () => {
    expect(params.config?.responseMimeType).toBe('application/json');
    expect(params.config?.responseSchema).toBeDefined();
  });

  it('should_place_user_input_only_in_contents_never_in_system_instruction', () => {
    const system = asSystem(params.config?.systemInstruction);
    expect(system).not.toContain('crowd density at Gate B?');
    const contents = flattenText(asContents(params.contents));
    expect(contents).toContain('crowd density at Gate B?');
  });

  it('should_map_chat_history_roles_to_gemini_roles', () => {
    const contents = asContents(params.contents);
    expect(contents[0].role).toBe('user');
    expect(contents[1].role).toBe('model');
    expect(contents[2].role).toBe('user');
  });

  it('should_apply_the_selected_language_to_the_system_instruction', () => {
    const system = asSystem(params.config?.systemInstruction);
    expect(system).toContain('es');
    expect(system.toLowerCase()).toContain('language');
  });
});

describe('buildSummaryParams', () => {
  const request: SummaryRequest = {
    scope: 'incidents',
    language: 'fr',
    data: { incidents: [{ title: 'Fire' }] },
  };
  const params = buildSummaryParams(request);

  it('should_serialise_the_snapshot_into_contents', () => {
    expect(flattenText(asContents(params.contents))).toContain('Fire');
  });

  it('should_keep_the_scope_out_of_the_system_instruction', () => {
    expect(asSystem(params.config?.systemInstruction)).not.toContain('incidents');
  });
});

describe('buildNavigationParams', () => {
  it('should_include_the_accessibility_routing_directive_when_requested', () => {
    const request: NavigationRequest = {
      query: 'Gate C?',
      language: 'en',
      accessibility: true,
    };
    expect(flattenText(asContents(buildNavigationParams(request).contents))).toContain(
      'accessible',
    );
  });

  it('should_allow_standard_routing_when_accessibility_is_false', () => {
    const request: NavigationRequest = {
      query: 'Gate C?',
      language: 'en',
      accessibility: false,
    };
    expect(flattenText(asContents(buildNavigationParams(request).contents))).toContain(
      'Standard routing',
    );
  });
});

describe('buildTranslateParams', () => {
  it('should_pass_the_text_and_target_language_in_contents', () => {
    const request: TranslateRequest = {
      text: 'Proceed to Gate C.',
      targetLanguage: 'pt',
      context: 'navigation',
    };
    const text = flattenText(asContents(buildTranslateParams(request).contents));
    expect(text).toContain('Proceed to Gate C.');
    expect(text).toContain('pt');
  });
});

describe('buildRecommendParams', () => {
  it('should_serialise_the_scenario_and_data_into_contents', () => {
    const request: RecommendRequest = {
      scenario: 'crowd',
      language: 'hi',
      data: { sectors: [{ density: 'Critical' }] },
    };
    const text = flattenText(asContents(buildRecommendParams(request).contents));
    expect(text).toContain('crowd');
    expect(text).toContain('Critical');
  });
});
