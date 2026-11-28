import { useState, type ReactNode } from "react";
import { cn } from "../utils/cn";

const KEYWORDS = new Set([
  "struct", "enum", "int", "float", "char", "void", "return", "if", "else", "while", "for",
  "const", "unsigned", "sizeof", "continue", "break", "NULL", "typedef", "static", "double",
]);

const TOKEN_RE =
  /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(^[ \t]*#[^\n]*)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_]\w*\b)|(->|\*\*|[{}()[\];,*&=<>!+\-.])/gm;

function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  TOKEN_RE.lastIndex = 0;
  while ((m = TOKEN_RE.exec(code))) {
    if (m.index > last) out.push(code.slice(last, m.index));
    const t = m[0];
    let cls = "";
    if (m[1]) cls = "text-slate-500 italic";
    else if (m[2]) cls = "text-amber-300";
    else if (m[3]) cls = "text-fuchsia-400";
    else if (m[4]) cls = "text-orange-300";
    else if (m[5]) {
      const after = code.slice(m.index + t.length).match(/^\s*\(/);
      if (KEYWORDS.has(t)) cls = "text-sky-400 font-semibold";
      else if (/^[A-Z][A-Z_0-9]+$/.test(t)) cls = "text-violet-300";
      else if (after) cls = "text-emerald-300";
      else if (/^(ContaBancaria|Operacao|TipoOperacao)$/.test(t)) cls = "text-teal-300";
      else cls = "text-slate-200";
    } else if (m[6]) cls = "text-slate-400";
    out.push(
      <span key={i++} className={cls}>
        {t}
      </span>
    );
    last = m.index + t.length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

interface Props {
  code: string;
  title?: string;
  highlightLines?: number[];
  className?: string;
  maxHeight?: string;
  showLineNumbers?: boolean;
}

export default function CodeBlock({
  code,
  title,
  highlightLines = [],
  className,
  maxHeight,
  showLineNumbers = true,
}: Props) {
  const [copied, setCopied] = useState(false);
  const lines = code.split("\n");

  const copy = () => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  return (
    <div className={cn("overflow-hidden rounded-xl border border-slate-700/70 bg-[#0b1020] shadow-xl", className)}>
      {title && (
        <div className="flex items-center justify-between border-b border-slate-700/70 bg-slate-900/80 px-4 py-2">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-rose-500/80" />
            <span className="h-3 w-3 rounded-full bg-amber-400/80" />
            <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
            <span className="ml-3 font-mono text-xs text-slate-400">{title}</span>
          </div>
          <button
            onClick={copy}
            className="rounded-md px-2 py-0.5 font-mono text-xs text-slate-400 transition hover:bg-slate-700 hover:text-white"
          >
            {copied ? "copiado ✓" : "copiar"}
          </button>
        </div>
      )}
      <div className="overflow-auto" style={{ maxHeight }}>
        <pre className="py-3 font-mono text-[12.5px] leading-6">
          {lines.map((line, idx) => {
            const hl = highlightLines.includes(idx + 1);
            return (
              <div
                key={idx}
                className={cn(
                  "flex pr-4",
                  hl && "border-l-2 border-amber-400 bg-amber-400/10"
                )}
              >
                {showLineNumbers && (
                  <span className="inline-block w-10 shrink-0 select-none pr-3 text-right text-slate-600">
                    {idx + 1}
                  </span>
                )}
                <code className={cn("whitespace-pre", !showLineNumbers && "pl-4")}>
                  {line.length ? highlight(line) : " "}
                </code>
              </div>
            );
          })}
        </pre>
      </div>
    </div>
  );
}
