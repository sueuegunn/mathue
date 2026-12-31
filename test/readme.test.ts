import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {it, expect} from 'vitest';
import ts from 'typescript';

// Type-checks every ```ts block in README.md against src.

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url)).replaceAll('\\', '/');

it('README examples compile', () => {
  const readme = readFileSync(path('../README.md'), 'utf8');
  const files = new Map(
    [...readme.matchAll(/```ts\r?\n([\s\S]*?)```/g)]
      .map(([, code], index) => [path(`./readme-example-${index + 1}.ts`), code])
  );
  expect(files.size).toBeGreaterThan(0);

  const options: ts.CompilerOptions = {
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    types: [],
    paths: {mathue: [path('../src/index.ts')]},
  };
  const host = ts.createCompilerHost(options);
  const {fileExists, readFile, getSourceFile} = host;
  host.fileExists = (name) => files.has(name) || fileExists(name);
  host.readFile = (name) => files.get(name) ?? readFile(name);
  host.getSourceFile = (name, version, ...rest) => {
    const code = files.get(name);
    return code === undefined
      ? getSourceFile(name, version, ...rest)
      : ts.createSourceFile(name, code, version);
  };

  const program = ts.createProgram([...files.keys()], options, host);
  const errors = ts.getPreEmitDiagnostics(program).map(({file, messageText}) =>
    `${file?.fileName.split('/').pop()}: ${ts.flattenDiagnosticMessageText(messageText, '\n')}`
  );
  expect(errors).toEqual([]);
}, 30_000);
