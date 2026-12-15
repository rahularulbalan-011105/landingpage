import type { ReactNode } from "react";

/**
 * Small Markdown renderer for the pages the SEO system publishes. It builds React elements (nothing is
 * injected as raw HTML), so a page cannot add scripts. Supports headings, paragraphs, lists, tables,
 * code blocks, links, bold, italic and inline code. Rendered on the server, so Google sees the text.
 */
const SAFE_LINK = /^(https?:\/\/|\/|#|mailto:)/i;
const OWN_HOST = "constructa-page.atumx.in";

function inline(text: string, keyBase = "i"): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*\s][^*]*\*)|(\[[^\]]+\]\([^)\s]+\))/g;
  let last = 0;
  let n = 0;
  for (const m of text.matchAll(re)) {
    if (m.index! > last) out.push(text.slice(last, m.index));
    const t = m[0];
    const key = `${keyBase}${n++}`;
    if (t.startsWith("`"))
      out.push(
        <code key={key} className="rounded bg-wb-bench px-1.5 py-0.5 font-key text-[0.9em]">
          {t.slice(1, -1)}
        </code>,
      );
    else if (t.startsWith("**"))
      out.push(
        <strong key={key} className="font-semibold text-wb-ink">
          {inline(t.slice(2, -2), key)}
        </strong>,
      );
    else if (t.startsWith("*")) out.push(<em key={key}>{inline(t.slice(1, -1), key)}</em>);
    else {
      const [, label, href] = t.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)!;
      if (!SAFE_LINK.test(href)) out.push(label);
      else {
        const own = href.startsWith("/") || href.includes(OWN_HOST) || href.startsWith("#");
        out.push(
          <a
            key={key}
            href={href}
            {...(own ? {} : { rel: "noopener noreferrer", target: "_blank" })}
            className="text-wb-orange underline underline-offset-2"
          >
            {inline(label, key)}
          </a>,
        );
      }
    }
    last = m.index! + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const cells = (row: string) =>
  row
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((c) => c.trim());

export function Markdown({ source }: { source: string }) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let k = 0;
  const next = () => `b${k++}`;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    const fence = line.match(/^```/);
    if (fence) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) code.push(lines[i++]);
      i++;
      blocks.push(
        <pre
          key={next()}
          tabIndex={0}
          className="overflow-x-auto rounded-[14px] bg-wb-ink p-5 text-[13.5px] leading-[1.65] text-white"
        >
          <code className="font-key">{code.join("\n")}</code>
        </pre>,
      );
      continue;
    }
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      const level = Math.max(2, h[1].length); // the page title is the only h1
      const Tag = `h${level}` as "h2" | "h3" | "h4";
      const id = h[2]
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      blocks.push(
        <Tag
          key={next()}
          id={id}
          className={`scroll-mt-24 font-brand font-bold text-wb-ink ${level === 2 ? "mt-11 text-[24px] sm:text-[28px]" : "mt-8 text-[19px] sm:text-[21px]"}`}
          style={{ letterSpacing: "-0.03em" }}
        >
          {inline(h[2])}
        </Tag>,
      );
      i++;
      continue;
    }
    if (
      /^\|.*\|\s*$/.test(line) &&
      i + 1 < lines.length &&
      /^\|?[\s:|-]+\|[\s:|-]*$/.test(lines[i + 1])
    ) {
      const head = cells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && /^\|.*\|\s*$/.test(lines[i])) rows.push(cells(lines[i++]));
      blocks.push(
        <div key={next()} className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[15px]">
            <thead>
              <tr>
                {head.map((c, x) => (
                  <th
                    key={x}
                    className="border-b-2 border-wb-line px-3 py-2 font-semibold text-wb-ink"
                  >
                    {inline(c)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, y) => (
                <tr key={y}>
                  {r.map((c, x) => (
                    <td key={x} className="border-b border-wb-line px-3 py-2 align-top">
                      {inline(c)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }
    const bullet = /^\s*[-*]\s+/;
    const numbered = /^\s*\d+\.\s+/;
    if (bullet.test(line) || numbered.test(line)) {
      const ordered = numbered.test(line);
      const re = ordered ? numbered : bullet;
      const items: string[] = [];
      while (i < lines.length && re.test(lines[i])) {
        let t = lines[i++].replace(re, "");
        while (
          i < lines.length &&
          lines[i].trim() &&
          /^\s{2,}\S/.test(lines[i]) &&
          !bullet.test(lines[i]) &&
          !numbered.test(lines[i])
        )
          t += " " + lines[i++].trim();
        items.push(t);
      }
      const L = ordered ? "ol" : "ul";
      blocks.push(
        <L key={next()} className={`ml-5 space-y-2 ${ordered ? "list-decimal" : "list-disc"}`}>
          {items.map((t, x) => (
            <li key={x}>{inline(t)}</li>
          ))}
        </L>,
      );
      continue;
    }
    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,4}\s|```|\|)/.test(lines[i]) &&
      !bullet.test(lines[i]) &&
      !numbered.test(lines[i])
    )
      para.push(lines[i++]);
    if (!para.length) {
      para.push(lines[i++]);
    }
    blocks.push(<p key={next()}>{inline(para.join(" "))}</p>);
  }
  return <div className="mt-6 space-y-4 text-[16.5px] leading-[1.75] text-wb-ink-2">{blocks}</div>;
}
