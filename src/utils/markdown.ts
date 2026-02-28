/**
 * Lightweight markdown-to-HTML converter.
 * Handles the subset CC produces: headings, bold, checkbox lists,
 * bullet/numbered lists, tables, horizontal rules, and paragraphs.
 */
export function markdownToHtml(md: string): string {
  const lines = md.split('\n');
  const out: string[] = [];
  let inTable = false;
  let inList: 'ul' | 'ol' | null = null;

  function closeList() {
    if (inList) {
      out.push(inList === 'ul' ? '</ul>' : '</ol>');
      inList = null;
    }
  }

  function closeTable() {
    if (inTable) {
      out.push('</tbody></table>');
      inTable = false;
    }
  }

  function inline(text: string): string {
    // Bold
    text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    // Inline code
    text = text.replace(/`([^`]+)`/g, '<code>$1</code>');
    return text;
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Horizontal rule
    if (/^-{3,}$/.test(line.trim()) || /^\*{3,}$/.test(line.trim())) {
      closeList();
      closeTable();
      out.push('<hr/>');
      continue;
    }

    // Headings
    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      closeList();
      closeTable();
      const level = headingMatch[1].length;
      out.push(`<h${level}>${inline(headingMatch[2])}</h${level}>`);
      continue;
    }

    // Table row
    if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
      closeList();
      const cells = line.trim().slice(1, -1).split('|').map((c) => c.trim());

      // Skip separator rows like |---|---|
      if (cells.every((c) => /^[-:]+$/.test(c))) continue;

      if (!inTable) {
        inTable = true;
        out.push('<table><thead><tr>');
        cells.forEach((c) => out.push(`<th>${inline(c)}</th>`));
        out.push('</tr></thead><tbody>');
      } else {
        out.push('<tr>');
        cells.forEach((c) => out.push(`<td>${inline(c)}</td>`));
        out.push('</tr>');
      }
      continue;
    } else {
      closeTable();
    }

    // Checkbox list items
    const checkboxMatch = line.match(/^(\s*)[-*]\s+\[([ xX])\]\s+(.+)$/);
    if (checkboxMatch) {
      if (inList !== 'ul') {
        closeList();
        inList = 'ul';
        out.push('<ul class="checklist">');
      }
      const checked = checkboxMatch[2] !== ' ';
      const icon = checked ? '&#9745;' : '&#9744;';
      out.push(`<li>${icon} ${inline(checkboxMatch[3])}</li>`);
      continue;
    }

    // Bullet list
    const bulletMatch = line.match(/^(\s*)[-*]\s+(.+)$/);
    if (bulletMatch) {
      if (inList !== 'ul') {
        closeList();
        inList = 'ul';
        out.push('<ul>');
      }
      out.push(`<li>${inline(bulletMatch[2])}</li>`);
      continue;
    }

    // Numbered list
    const numMatch = line.match(/^(\s*)\d+\.\s+(.+)$/);
    if (numMatch) {
      if (inList !== 'ol') {
        closeList();
        inList = 'ol';
        out.push('<ol>');
      }
      out.push(`<li>${inline(numMatch[2])}</li>`);
      continue;
    }

    // Close list if we hit a non-list line
    closeList();

    // Blank line
    if (line.trim() === '') {
      continue;
    }

    // Paragraph
    out.push(`<p>${inline(line)}</p>`);
  }

  closeList();
  closeTable();

  return out.join('\n');
}
