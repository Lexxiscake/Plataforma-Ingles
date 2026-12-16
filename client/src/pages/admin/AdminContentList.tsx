// Conectado al backend real de administración (ya probado por curl). Solo
// usuarios con role=admin verán datos; el resto recibirá 403 desde la API.
import { useEffect, useState } from "react";
import { PageSkeleton } from "../../components/PageSkeleton";
import { listAdminContent, publishContent, archiveContent } from "../../services/adminService";

export default function AdminContentList() {
  const [items, setItems] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const data = await listAdminContent();
      setItems(data);
    } catch {
      setError("No se pudo cargar. ¿Tu cuenta tiene rol admin?");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (loading) return <PageSkeleton rows={5} />;
  if (error) return <p className="text-sm text-red-600">{error}</p>;

  return (
    <div>
      <h1 className="text-xl font-medium text-text-primary mb-1">Administración de contenido</h1>
      <p className="text-sm text-text-secondary mb-6">{items.length} ítems totales</p>

      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-text-muted border-b border-border">
            <th className="py-2">Slug</th>
            <th>Módulo</th>
            <th>Estado</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-b border-border">
              <td className="py-2 text-text-primary">{item.slug}</td>
              <td className="text-text-secondary">{item.module}</td>
              <td className="text-text-secondary">{item.status}</td>
              <td className="text-right">
                {item.status !== "published" && (
                  <button onClick={() => publishContent(item.id).then(load)} className="text-xs text-green-700 mr-2">
                    Publicar
                  </button>
                )}
                {item.status !== "archived" && (
                  <button onClick={() => archiveContent(item.id).then(load)} className="text-xs text-red-700">
                    Archivar
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="text-xs text-text-muted mt-4">
        Pendiente: formulario de creación (POST /admin/content), importación masiva, y log de
        auditoría (UX_SPECS_PART3.md §17) — hoy solo lista/publica/archiva.
      </p>
    </div>
  );
}
