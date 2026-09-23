import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, ShadingType, BorderStyle } from 'docx';

/**
 * Strip ==highlight== and **bold** markdown to plain text + runs
 * 支援跨行
 */
const parseInlineFormatting = (text) => {
  if (!text) return [];
  const runs = [];
  // 支援跨行的重點/粗體
  const regex = /(==[\s\S]*?==|\*\*[\s\S]*?\*\*)/g;
  let lastIndex = 0;
  let match;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      runs.push(new TextRun({ text: text.slice(lastIndex, match.index) }));
    }
    const segment = match[0];
    if (segment.startsWith('==') && segment.endsWith('==')) {
      runs.push(new TextRun({ text: segment.slice(2, -2), highlight: 'yellow' }));
    } else if (segment.startsWith('**') && segment.endsWith('**')) {
      runs.push(new TextRun({ text: segment.slice(2, -2), bold: true }));
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    runs.push(new TextRun({ text: text.slice(lastIndex) }));
  }
  return runs.length ? runs : [new TextRun({ text: text })];
};

const HEADING_LEVELS = [
  HeadingLevel.HEADING_1,
  HeadingLevel.HEADING_2,
  HeadingLevel.HEADING_3,
  HeadingLevel.HEADING_4,
  HeadingLevel.HEADING_5,
  HeadingLevel.HEADING_6,
];

/**
 * Recursively convert tree nodes to docx paragraphs
 */
const treeToParagraphs = (nodes, depth = 0) => {
  const paragraphs = [];
  for (const node of nodes) {
    // Title line — heading at appropriate level (capped at H6)
    const headingLevel = HEADING_LEVELS[Math.min(depth, HEADING_LEVELS.length - 1)];
    paragraphs.push(
      new Paragraph({
        heading: headingLevel,
        children: parseInlineFormatting(node.title || '(無標題)'),
      })
    );

    // Content body — 支援 >>> 原文區塊
    if (node.content && node.content.trim()) {
      const rawLines = node.content.split('\n');
      let idx = 0;
      while (idx < rawLines.length) {
        const line = rawLines[idx];
        if (line.trim().startsWith('>>>')) {
          // 收集連續的 >>> 行
          const blockLines = [];
          while (idx < rawLines.length && rawLines[idx].trim().startsWith('>>>')) {
            blockLines.push(rawLines[idx].replace(/^\s*>>>\s?/, ''));
            idx++;
          }
          const blockText = blockLines.join('\n').trim();
          if (blockText) {
            paragraphs.push(
              new Paragraph({
                spacing: { before: 120, after: 120 },
                indent: { left: 360 },
                shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'FFF8E1' },
                border: { left: { color: 'D4A574', space: 8, style: BorderStyle.SINGLE, size: 6 } },
                children: parseInlineFormatting(blockText).map(r => {
                  // 原文區塊整體斜體
                  r.options.italics = true;
                  r.options.color = '5D4037';
                  return r;
                }),
              })
            );
          }
        } else {
          if (line.trim()) {
            paragraphs.push(
              new Paragraph({
                spacing: { after: 80 },
                children: parseInlineFormatting(line.trim()),
              })
            );
          }
          idx++;
        }
      }
    }

    // Note (footnote-style, smaller)
    if (node.note && node.note.trim()) {
      paragraphs.push(
        new Paragraph({
          spacing: { before: 80, after: 120 },
          children: [new TextRun({ text: `📝 ${node.note}`, italics: true, size: 18, color: '666666' })],
        })
      );
    }

    // Recurse into children
    if (node.children && node.children.length > 0) {
      paragraphs.push(...treeToParagraphs(node.children, depth + 1));
    }
  }
  return paragraphs;
};

/**
 * Generate a Blob for .docx download
 */
export const treeToDocxBlob = async (tree, title = '科判') => {
  const paragraphs = [
    new Paragraph({
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: title, bold: true })],
    }),
    ...treeToParagraphs(tree),
  ];

  const doc = new Document({
    sections: [{ properties: {}, children: paragraphs }],
  });

  return Packer.toBlob(doc);
};
