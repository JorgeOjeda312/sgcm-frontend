import { useCallback, useEffect, useState } from "react";

/**
 * Ejecuta `fetcher` al montar (y cuando cambian las `deps`), exponiendo
 * datos, estado de carga y error. Incluye `recargar` para refrescar
 * manualmente después de una mutación (crear/editar/eliminar).
 */
export function useApi(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const ejecutar = useCallback(() => {
    setCargando(true);
    setError(null);
    fetcher()
      .then((res) => setData(res))
      .catch((err) => setError(err.detail ?? err.message ?? "Ocurrió un error"))
      .finally(() => setCargando(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    ejecutar();
  }, [ejecutar]);

  return { data, cargando, error, recargar: ejecutar, setData };
}
