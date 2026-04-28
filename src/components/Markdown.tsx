import React from "react";

function parseInlineElements(text: string): React.ReactNode[] {
  const elements: React.ReactNode[] = [];
  let currentPos = 0;

  const patterns = [
    { regex: /\*\*(.+?)\*\*/g, type: "bold" as const },
    { regex: /\*(.+?)\*/g, type: "italic" as const },
    { regex: /`(.+?)`/g, type: "code" as const },
    { regex: /\[(.+?)\]\((.+?)\)/g, type: "link" as const },
  ];

  const matches: Array<{ type: string; match: RegExpExecArray; start: number; end: number }> = [];

  for (const pattern of patterns) {
    let match;
    const regex = new RegExp(pattern.regex);
    while ((match = regex.exec(text)) !== null) {
      matches.push({
        type: pattern.type,
        match,
        start: match.index,
        end: match.index + match[0].length,
      });
    }
  }

  matches.sort((a, b) => a.start - b.start);

  for (const item of matches) {
    if (item.start > currentPos) {
      elements.push(text.substring(currentPos, item.start));
    }

    if (item.type === "bold") {
      elements.push(
        <strong key={`bold-${item.start}`}>{item.match[1]}</strong>,
      );
    } else if (item.type === "italic") {
      elements.push(
        <em key={`italic-${item.start}`}>{item.match[1]}</em>,
      );
    } else if (item.type === "code") {
      elements.push(
        <code
          key={`code-${item.start}`}
          className="rounded bg-gray-200 px-1 py-0.5 font-mono text-sm dark:bg-gray-700"
        >
          {item.match[1]}
        </code>,
      );
    } else if (item.type === "link") {
      elements.push(
        <a
          key={`link-${item.start}`}
          href={item.match[2]}
          className="text-blue-600 hover:underline dark:text-blue-400"
          target="_blank"
          rel="noopener noreferrer"
        >
          {item.match[1]}
        </a>,
      );
    }

    currentPos = item.end;
  }

  if (currentPos < text.length) {
    elements.push(text.substring(currentPos));
  }

  return elements.length === 0 ? [text] : elements;
}

function parseMarkdown(markdown: string): React.ReactNode[] {
  const lines = markdown.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Headings
    if (trimmed.startsWith("######")) {
      elements.push(
        <h6 key={`h6-${i}`} className="mt-6 text-lg font-bold text-foreground">
          {parseInlineElements(trimmed.substring(6).trim())}
        </h6>,
      );
      i += 1;
    } else if (trimmed.startsWith("#####")) {
      elements.push(
        <h5 key={`h5-${i}`} className="mt-6 text-xl font-bold text-foreground">
          {parseInlineElements(trimmed.substring(5).trim())}
        </h5>,
      );
      i += 1;
    } else if (trimmed.startsWith("####")) {
      elements.push(
        <h4 key={`h4-${i}`} className="mt-6 text-2xl font-bold text-foreground">
          {parseInlineElements(trimmed.substring(4).trim())}
        </h4>,
      );
      i += 1;
    } else if (trimmed.startsWith("###")) {
      elements.push(
        <h3 key={`h3-${i}`} className="mt-6 text-2xl font-bold text-foreground">
          {parseInlineElements(trimmed.substring(3).trim())}
        </h3>,
      );
      i += 1;
    } else if (trimmed.startsWith("##")) {
      elements.push(
        <h2 key={`h2-${i}`} className="mt-6 text-2xl font-bold text-foreground">
          {parseInlineElements(trimmed.substring(2).trim())}
        </h2>,
      );
      i += 1;
    } else if (trimmed.startsWith("#")) {
      elements.push(
        <h1 key={`h1-${i}`} className="mt-6 text-3xl font-bold text-foreground">
          {parseInlineElements(trimmed.substring(1).trim())}
        </h1>,
      );
      i += 1;
    }
    // Code blocks
    else if (trimmed.startsWith("```")) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      elements.push(
        <pre
          key={`code-${i}`}
          className="mt-4 overflow-x-auto rounded-lg bg-gray-900 p-4 text-sm text-gray-100"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>,
      );
      i += 1;
    }
    // Blockquotes
    else if (trimmed.startsWith(">")) {
      const blockquoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        blockquoteLines.push(lines[i].trim().substring(1).trim());
        i += 1;
      }
      elements.push(
        <blockquote
          key={`quote-${i}`}
          className="mt-4 border-l-4 border-gray-300 pl-4 italic text-gray-600 dark:border-gray-600 dark:text-gray-400"
        >
          {blockquoteLines.map((l, idx) => (
            <p key={idx}>{parseInlineElements(l)}</p>
          ))}
        </blockquote>,
      );
    }
    // Unordered lists
    else if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
      const listItems: string[] = [];
      const indent = line.search(/\S/);
      while (
        i < lines.length &&
        (lines[i].trim().startsWith("-") ||
          lines[i].trim().startsWith("*") ||
          (lines[i].search(/\S/) > indent && lines[i].trim().length > 0))
      ) {
        const itemLine = lines[i].trim();
        if (itemLine.startsWith("-") || itemLine.startsWith("*")) {
          listItems.push(itemLine.substring(1).trim());
        }
        i += 1;
      }
      elements.push(
        <ul key={`ul-${i}`} className="mt-3 space-y-2 pl-6">
          {listItems.map((item, idx) => (
            <li key={idx} className="list-disc text-foreground">
              {parseInlineElements(item)}
            </li>
          ))}
        </ul>,
      );
    }
    // Ordered lists
    else if (/^\d+\./.test(trimmed)) {
      const listItems: string[] = [];
      while (
        i < lines.length &&
        /^\d+\./.test(lines[i].trim())
      ) {
        const itemLine = lines[i].trim();
        listItems.push(itemLine.replace(/^\d+\.\s*/, ""));
        i += 1;
      }
      elements.push(
        <ol key={`ol-${i}`} className="mt-3 space-y-2 pl-6">
          {listItems.map((item, idx) => (
            <li key={idx} className="list-decimal text-foreground">
              {parseInlineElements(item)}
            </li>
          ))}
        </ol>,
      );
    }
    // Empty lines
    else if (trimmed.length === 0) {
      i += 1;
    }
    // Paragraphs
    else {
      elements.push(
        <p key={`p-${i}`} className="mt-3 leading-7 text-foreground">
          {parseInlineElements(trimmed)}
        </p>,
      );
      i += 1;
    }
  }

  return elements;
}

type MarkdownProps = {
  content: string;
  className?: string;
};

export function Markdown({ content, className = "" }: MarkdownProps) {
  const elements = parseMarkdown(content);

  return (
    <div className={`prose prose-sm max-w-none dark:prose-invert ${className}`}>
      {elements}
    </div>
  );
}
