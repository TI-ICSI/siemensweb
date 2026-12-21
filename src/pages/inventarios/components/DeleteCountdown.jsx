// src/pages/inventarios/components/DeleteCountdown.jsx
import { useEffect, useState } from 'react';
import { FaHourglassHalf } from 'react-icons/fa';
import { formatDateTime } from '../constants/equipo';

// Debe coincidir con DELETE_AFTER_MS de invico-backend/functions/src/deleteFinishedInventories.js
const DELETE_AFTER_MS = 24 * 60 * 60 * 1000;

// Mismos estados que revisa el servidor antes de eliminar
const FINISHED_STATUSES = ['completado', 'finalizado'];

// Tiempo restante como "23 h 05 min 09 s"
const formatRemaining = (ms) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const pad = (n) => String(n).padStart(2, '0');
  return `${Math.floor(total / 3600)} h ${pad(Math.floor(total / 60) % 60)} min ${pad(total % 60)} s`;
};

// Cuenta regresiva hasta que el servidor elimine el inventario finalizado.
// Sin finalizedAt (finalizado desde el portal) el servidor no lo elimina, así que no se muestra.
const DeleteCountdown = ({ inventario }) => {
  const [now, setNow] = useState(Date.now);
  const finalizedAt = inventario?.finalizedAt?.toMillis?.();
  const active = FINISHED_STATUSES.includes(inventario?.status) && typeof finalizedAt === 'number';

  useEffect(() => {
    if (!active) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [active]);

  if (!active) return null;
  const deleteAt = finalizedAt + DELETE_AFTER_MS;
  const remaining = deleteAt - now;

  return (
    <div
      className="mt-3 inline-flex items-center gap-3 rounded-icsi-lg border border-red-200 bg-red-50 px-4 py-2.5 text-red-700"
      role="timer"
    >
      <FaHourglassHalf size={16} className="shrink-0" />
      <div>
        {remaining > 0 ? (
          <p className="text-sm">
            Se eliminará en <span className="font-bold tabular-nums">{formatRemaining(remaining)}</span>
          </p>
        ) : (
          // El servidor revisa cada hora, así que puede tardar hasta 1 h más
          <p className="text-sm font-semibold">Eliminación en curso (puede tardar hasta 1 hora)</p>
        )}
        <p className="text-xs text-red-600">{formatDateTime(new Date(deleteAt))}</p>
      </div>
    </div>
  );
};

export default DeleteCountdown;
