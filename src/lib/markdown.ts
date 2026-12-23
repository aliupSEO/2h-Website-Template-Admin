/**
 * Lightweight, safe Markdown renderer for CMS page content.
 * Escapes raw HTML first to prevent XSS, then converts Markdown syntax.
 */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderInline(line: string): string {
  let out = escapeHtml(line);
  // Videos: !video[title](url)
  out = out.replace(
    /!video\[([^\]]*)\]\(([^)\s]+)\)/g,
    '<video src="$2" controls playsinline class="my-6 w-full rounded-2xl border border-white/10 bg-black"></video>'
  );
  // Images (or video URLs pasted in image syntax): ![alt](url)
  out = out.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_m, alt: string, url: string) => {
    if (/\.(mp4|webm|mov)(\?.*)?$/i.test(url)) {
      return `<video src="${url}" controls playsinline class="my-6 w-full rounded-2xl border border-white/10 bg-black"></video>`;
    }
    return `<img src="${url}" alt="${alt}" class="my-6 w-full rounded-2xl border border-white/10 object-cover" />`;
  });
  // Links: [text](url)
  out = out.replace(
    /\[([^\]]+)\]\(([^)\s]+)\)/g,
    '<a href="$2" class="text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary transition-colors">$1</a>'
  );
  // Inline code
  out = out.replace(
    /`([^`]+)`/g,
    '<code class="rounded-md bg-white/[0.08] px-1.5 py-0.5 font-mono text-[0.88em] text-primary">$1</code>'
  );
  // Bold
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold text-white">$1</strong>');
  // Italic
  out = out.replace(/\*([^*]+)\*/g, '<em class="italic text-white/90">$1</em>');
  return out;
}

export function renderMarkdownToHtml(markdown: string): string {
  const trimmedInput = markdown.trim();
  // If content was saved from the visual WYSIWYG editor as HTML, render it directly
  if (/^<(p|div|h[1-6]|ul|ol|blockquote|img|video|figure|section|article|pre)\b/i.test(trimmedInput)) {
    return trimmedInput;
  }

  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const html: string[] = [];
  let inList = false;
  let inCodeBlock = false;
  const codeLines: string[] = [];

  const closeList = () => {
    if (inList) {
      html.push("</ul>");
      inList = false;
    }
  };

  for (const rawLine of lines) {
    if (rawLine.trim().startsWith("```")) {
      closeList();
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeLines.length = 0;
      } else {
        html.push(
          `<pre class="my-6 overflow-x-auto rounded-2xl border border-white/10 bg-[#141414] p-4 font-mono text-sm text-white/85"><code>${escapeHtml(
            codeLines.join("\n")
          )}</code></pre>`
        );
        inCodeBlock = false;
      }
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(rawLine);
      continue;
    }

    const trimmed = rawLine.trim();
    if (!trimmed) {
      closeList();
      continue;
    }

    if (trimmed.startsWith("### ")) {
      closeList();
      html.push(
        `<h3 class="mt-8 mb-3 text-xl font-semibold tracking-tight text-white">${renderInline(
          trimmed.slice(4)
        )}</h3>`
      );
      continue;
    }

    if (trimmed.startsWith("## ")) {
      closeList();
      html.push(
        `<h2 class="mt-10 mb-4 text-2xl font-semibold tracking-tight text-white sm:text-3xl">${renderInline(
          trimmed.slice(3)
        )}</h2>`
      );
      continue;
    }

    if (trimmed.startsWith("# ")) {
      closeList();
      html.push(
        `<h1 class="mt-10 mb-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">${renderInline(
          trimmed.slice(2)
        )}</h1>`
      );
      continue;
    }

    if (trimmed.startsWith("> ")) {
      closeList();
      html.push(
        `<blockquote class="my-6 rounded-r-xl border-l-2 border-primary bg-white/[0.03] px-5 py-3.5 text-white/80">${renderInline(
          trimmed.slice(2)
        )}</blockquote>`
      );
      continue;
    }

    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      if (!inList) {
        html.push('<ul class="my-4 space-y-2 pl-5 list-disc marker:text-primary text-white/80">');
        inList = true;
      }
      html.push(`<li class="leading-relaxed">${renderInline(trimmed.slice(2))}</li>`);
      continue;
    }

    if (trimmed === "---") {
      closeList();
      html.push('<hr class="my-8 border-white/10" />');
      continue;
    }

    closeList();
    html.push(
      `<p class="my-4 text-[15px] leading-7 text-white/75">${renderInline(trimmed)}</p>`
    );
  }

  closeList();
  return html.join("\n");
}
