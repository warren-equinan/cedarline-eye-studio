import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

// Lets node:test import the project's .tsx components without a bundler.
// - extensionless relative imports resolve to .ts or .tsx (Next.js style)
// - .tsx and .ts files are transpiled with the installed TypeScript (automatic JSX runtime)
// - CSS Modules resolve to an object that maps every class name to itself
// - "next/link" resolves to a plain anchor stand-in (the real one needs the Next router context)
// Import this file first, then load components with dynamic import().

// A virtual file URL beside this helper, so "react" resolves from the project node_modules.
const LINK_STUB = new URL("./virtual-next-link.js", import.meta.url).href;
const CSS_PREFIX = "tsx-hooks:css:";

const LINK_SOURCE = `
import { createElement } from "react";
export default function Link({ href, children, prefetch, scroll, replace, ...rest }) {
  return createElement("a", { href, ...rest }, children);
}
`;

const CSS_SOURCE = `
export default new Proxy({}, { get: (_target, key) => (typeof key === "string" ? key : undefined) });
`;

const EXTENSIONS = [".ts", ".tsx"];

function resolveRelative(specifier: string, parentURL: string): string | null {
  const base = new URL(specifier, parentURL);
  const path = fileURLToPath(base);
  if (/\.(ts|tsx)$/.test(path) && existsSync(path)) return base.href;
  for (const extension of EXTENSIONS) {
    if (existsSync(path + extension)) return pathToFileURL(path + extension).href;
  }
  return null;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "next/link") {
      return { url: LINK_STUB, format: "module", shortCircuit: true };
    }
    if (specifier.endsWith(".css") && specifier.startsWith(".") && context.parentURL) {
      return { url: CSS_PREFIX + specifier, format: "module", shortCircuit: true };
    }
    if (specifier.startsWith(".") && context.parentURL?.startsWith("file:")) {
      const resolved = resolveRelative(specifier, context.parentURL);
      if (resolved !== null) {
        return { url: resolved, shortCircuit: true };
      }
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url === LINK_STUB) {
      return { format: "module", source: transpile(LINK_SOURCE, "link.js"), shortCircuit: true };
    }
    if (url.startsWith(CSS_PREFIX)) {
      return { format: "module", source: CSS_SOURCE, shortCircuit: true };
    }
    if (url.startsWith("file:") && url.endsWith(".tsx")) {
      const source = readFileSync(fileURLToPath(url), "utf8");
      return { format: "module", source: transpile(source, fileURLToPath(url)), shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});

function transpile(source: string, fileName: string): string {
  return ts.transpileModule(source, {
    fileName,
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      jsx: ts.JsxEmit.ReactJSX,
      verbatimModuleSyntax: false,
    },
  }).outputText;
}
