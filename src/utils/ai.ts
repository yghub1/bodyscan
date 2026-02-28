import { BODY_SYSTEMS } from '../constants/bodySystems';
import type { Scan } from '../types';

const API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-20250514';

const SYSTEM_PROMPT = `You are a health tracking assistant integrated into a personal body scan app. You help the user understand their health observations and create actionable plans.

Important guidelines:
- You are NOT a doctor. Always include a brief disclaimer that this is not medical advice.
- Be practical and specific with action items.
- Use checkbox markdown (- [ ]) for action items.
- Prioritize by severity: "Needs Attention" > "Concerns" > "Monitor".
- When previous scan data is available, note trends and changes.
- Suggest specialist appointments when warranted, using a markdown table format.
- Suggest a next scan date (typically 4 weeks out).

Output format:
# Action Plan — [Date]

Based on your BodyScan check-in. Prioritized by urgency.

> *This is not medical advice. Consult a healthcare professional for diagnosis and treatment.*

---

## Needs Attention
(Systems marked "needs-attention" with action items)

## Concerns
(Systems marked "concern" with action items)

## Monitor
(Systems with observations but no urgent status)

## Appointments to Book
| Priority | Specialist | Reason | Timeframe |
|----------|-----------|--------|-----------|

## Next Scan
Aim for **[date ~4 weeks out]**.`;

function formatScanForPrompt(scan: Scan, label: string): string {
  const lines: string[] = [`### ${label}`];
  if (scan.label) lines.push(`Label: ${scan.label}`);
  lines.push(`Date: ${new Date(scan.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`);
  lines.push('');

  for (const obs of scan.observations) {
    const system = BODY_SYSTEMS.find((s) => s.id === obs.systemId);
    if (!system) continue;
    const status = obs.status ?? 'not set';
    const notes = obs.notes.trim() || '(no notes)';
    lines.push(`**${system.name}** [${status}]: ${notes}`);
  }

  return lines.join('\n');
}

export function buildScanAnalysisPrompt(scan: Scan, previousScans: Scan[]): string {
  const parts: string[] = [
    'Please analyze this body scan and generate an action plan.\n',
    formatScanForPrompt(scan, 'Current Scan'),
  ];

  if (previousScans.length > 0) {
    parts.push('\n---\n\n## Previous Scans (for context and trend detection)\n');
    const recent = previousScans.slice(0, 3);
    for (const prev of recent) {
      parts.push(formatScanForPrompt(prev, 'Previous Scan'));
      parts.push('');
    }
  }

  return parts.join('\n');
}

export function buildTrendAnalysisPrompt(scans: Scan[]): string {
  const parts: string[] = [
    `Please analyze trends across these ${scans.length} body scans and provide a narrative summary of what's improving, worsening, and stable.\n`,
  ];

  const sorted = [...scans].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );

  for (let i = 0; i < sorted.length; i++) {
    parts.push(formatScanForPrompt(sorted[i], `Scan ${i + 1}`));
    parts.push('');
  }

  return parts.join('\n');
}

export async function testApiKey(apiKey: string): Promise<boolean> {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 16,
        messages: [{ role: 'user', content: 'Say "ok"' }],
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function* streamAnalysis(
  apiKey: string,
  prompt: string,
  signal?: AbortSignal,
): AsyncGenerator<string> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 4096,
      stream: true,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: prompt }],
    }),
    signal,
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '');
    throw new Error(`API error ${response.status}: ${errorBody || response.statusText}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue;
      const data = line.slice(6);
      if (data === '[DONE]') return;

      try {
        const event = JSON.parse(data);
        if (event.type === 'content_block_delta' && event.delta?.text) {
          yield event.delta.text;
        }
      } catch {
        // skip malformed JSON lines
      }
    }
  }
}
