"use client";

import { useRef, useState } from "react";
import type { L2Category } from "@/lib/category-groups-shared";

type Row = Omit<L2Category, "parentId"> & { key: string };

export default function L2CategoryManager({
  children,
  action,
}: {
  children: L2Category[];
  action: (form: FormData) => Promise<void>;
}) {
  const initial = children.map((child, index) => ({ ...child, key: child.id || `init-${index}` }));
  const [rows, setRows] = useState<Row[]>(initial);
  const hiddenRef = useRef<HTMLInputElement>(null);
  const counter = useRef(0);

  function update(key: string, patch: Partial<Row>) {
    setRows(current => current.map(row => (row.key === key ? { ...row, ...patch } : row)));
  }

  function addRow() {
    counter.current += 1;
    setRows(current => [
      ...current,
      { key: `new-${counter.current}`, id: "", name: "", slug: "", sort_order: 0, published: true },
    ]);
  }

  function removeRow(key: string) {
    setRows(current => current.filter(row => row.key !== key));
  }

  function handleSubmit() {
    const payload = rows
      .filter(row => row.name.trim())
      .map(({ id, name, slug, sort_order, published }) => ({
        id,
        name: name.trim(),
        slug: slug.trim(),
        sort_order: Number(sort_order) || 0,
        published,
      }));
    if (hiddenRef.current) hiddenRef.current.value = JSON.stringify(payload);
  }

  return (
    <form className="l2-form" action={action} onSubmit={handleSubmit}>
      <input ref={hiddenRef} type="hidden" name="children_json" defaultValue="[]" />
      <p className="l2-intro">Level-2 categories appear under this category in the two-level product menu. Leave empty to keep this category at the top level only.</p>
      <div className="l2-rows">
        {rows.map(row => (
          <div className="l2-row" key={row.key}>
            <div className="admin-form-grid">
              <label>
                L2 Name *
                <input
                  required
                  value={row.name}
                  onChange={event => update(row.key, { name: event.target.value })}
                  placeholder="e.g. Galaxy Projector"
                />
              </label>
              <label>
                Alias / URL Slug
                <input
                  value={row.slug}
                  onChange={event => update(row.key, { slug: event.target.value })}
                  placeholder="auto-created-from-name"
                />
              </label>
              <label>
                Sort Order
                <input
                  type="number"
                  value={row.sort_order}
                  onChange={event => update(row.key, { sort_order: Number(event.target.value) || 0 })}
                />
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  checked={row.published}
                  onChange={event => update(row.key, { published: event.target.checked })}
                />
                Published
              </label>
            </div>
            <button type="button" className="danger" onClick={() => removeRow(row.key)}>
              Remove L2
            </button>
          </div>
        ))}
      </div>
      <div className="admin-row-actions l2-actions">
        <button type="button" className="btn-secondary" onClick={addRow}>
          + L2 category
        </button>
        <button type="submit" className="btn-primary">Save L2</button>
      </div>
    </form>
  );
}
