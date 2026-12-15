"use client";
import { useEffect, useState } from "react";
import { readProgress } from "@/lib/progress";
import { useProgress } from "@/hooks/useProgress";
import { useExplorer } from "@/components/ExplorerProvider";
export function ImportLegacy() {
  const { profile, status } = useExplorer();
  const { hydrated, importMarks } = useProgress();
  const [local, set] = useState<string[]>([]);
  useEffect(() => {
    const p = readProgress();
    set([...p.completedLessons, ...p.completedCheckpoints]);
  }, []);
  const missing = local.filter((k) => profile.marks?.[k] === undefined);
  return (
    <div className="my-4 text-sm">
      <p role="status">{status}</p>
      {hydrated && missing.length > 0 && (
        <details className="mt-3 rounded-xl bg-creme p-4">
          <summary className="cursor-pointer font-bold text-roxo">
            Importar marcações antigas deste navegador ({missing.length})
          </summary>
          <p>
            Este histórico não identifica o aluno. Importe somente se todas as
            marcações forem suas.
          </p>
          <button
            className="mt-3 font-bold text-roxo underline"
            onClick={() => importMarks(missing)}
          >
            São minhas, importar para minha conta
          </button>
        </details>
      )}
    </div>
  );
}
