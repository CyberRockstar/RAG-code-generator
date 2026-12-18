const endpoint = "https://wandbox.org/api";
const compilers: Record<string, RegExp> = {
  Python: /^cpython-3\.\d+\.\d+$/,
  Java: /^openjdk-jdk-\d+\+\d+$/,
  C: /^gcc-\d+\.\d+\.\d+-c$/,
  "C++": /^gcc-\d+\.\d+\.\d+$/,
};

export function canRun(language: string) {
  return Object.hasOwn(compilers, language);
}

type Compiler = { name: string; language: string };
let catalog: Compiler[] | undefined;

export async function runCode(language: string, code: string): Promise<string> {
  const signal = AbortSignal.timeout(60000);
  if (!catalog) {
    const response = await fetch(endpoint + "/list.json", { signal });
    if (!response.ok) throw new Error("Compiler list unavailable. Try again.");
    catalog = await response.json() as Compiler[];
  }
  const compiler = catalog.find(item => item.language === language && compilers[language]?.test(item.name));
  if (!compiler) throw new Error("No compiler available for " + language);
  const response = await fetch(endpoint + "/compile.json", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ compiler: compiler.name, code, save: false }),
    signal,
  });
  if (!response.ok) throw new Error("Runner returned HTTP " + response.status);
  const result = await response.json();
  const output = [result.compiler_message, result.program_message].filter(Boolean).join("\n");
  if (String(result.status) !== "0" || result.signal) {
    throw new Error([output, result.signal || "Exit status " + result.status].filter(Boolean).join("\n"));
  }
  return output || "Program finished successfully with no output.";
}