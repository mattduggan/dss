import { useMemo, useState } from "react";

import { Button } from "@base-ui/react/button";

import { ThemedButton } from "@mattduggan/base-ui-components";

const SAMPLE_SIZE = 250;

type RunResult = {
  readonly rawMs: number;
  readonly themedMs: number;
};

function createLabels(prefix: string) {
  return Array.from({ length: SAMPLE_SIZE }, (_, index) => `${prefix} ${index + 1}`);
}

export function BenchmarkPanel() {
  const rawLabels = useMemo(() => createLabels("Raw"), []);
  const themedLabels = useMemo(() => createLabels("Themed"), []);
  const [result, setResult] = useState<RunResult | null>(null);
  const [iteration, setIteration] = useState(0);
  const [mode, setMode] = useState<"idle" | "raw" | "themed">("idle");

  function runBenchmark() {
    const rawStart = performance.now();
    setIteration((value) => value + 1);
    setMode("raw");

    requestAnimationFrame(() => {
      const rawMs = performance.now() - rawStart;
      const themedStart = performance.now();
      setMode("themed");

      requestAnimationFrame(() => {
        const themedMs = performance.now() - themedStart;
        setResult({ rawMs, themedMs });
        setMode("idle");
      });
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-2xl text-sm leading-6 text-ink-700">
          This quick benchmark compares render cost for a plain Base UI button grid against the
          Tailwind-themed wrapper. It is intentionally lightweight and useful as a regression
          signal, not a lab-grade benchmark.
        </p>
        <ThemedButton onClick={runBenchmark}>Run benchmark</ThemedButton>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-[var(--radius-md)] border border-surface-border bg-white p-4">
          <p className="text-sm font-semibold text-ink-950">Raw Base UI</p>
          <p className="mt-1 text-sm text-ink-700">
            {result ? `${result.rawMs.toFixed(2)} ms` : "Not run yet"}
          </p>
        </div>
        <div className="rounded-[var(--radius-md)] border border-surface-border bg-white p-4">
          <p className="text-sm font-semibold text-ink-950">Themed Tailwind wrapper</p>
          <p className="mt-1 text-sm text-ink-700">
            {result ? `${result.themedMs.toFixed(2)} ms` : "Not run yet"}
          </p>
        </div>
      </div>

      <div key={iteration} className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[var(--radius-md)] border border-surface-border bg-white p-4">
          <p className="mb-3 text-sm font-semibold text-ink-950">Raw render target</p>
          <div
            className="grid grid-cols-2 gap-2 sm:grid-cols-3"
            hidden={mode !== "raw" && mode !== "idle"}
          >
            {rawLabels.map((label) => (
              <Button key={label} className="rounded border border-slate-400 px-3 py-2 text-sm">
                {label}
              </Button>
            ))}
          </div>
        </div>
        <div className="rounded-[var(--radius-md)] border border-surface-border bg-white p-4">
          <p className="mb-3 text-sm font-semibold text-ink-950">Themed render target</p>
          <div
            className="grid grid-cols-2 gap-2 sm:grid-cols-3"
            hidden={mode !== "themed" && mode !== "idle"}
          >
            {themedLabels.map((label) => (
              <ThemedButton key={label} tone="neutral" className="justify-start">
                {label}
              </ThemedButton>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

