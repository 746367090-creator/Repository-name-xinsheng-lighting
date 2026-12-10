"use client";
import { deleteCatalog } from "@/app/admin/actions";

export default function DeleteCatalogButton({ id, title }: { id: string; title: string }) {
  return <form action={deleteCatalog.bind(null, id)} onSubmit={e => {
    if (!window.confirm(`Delete "${title}"? This also removes the PDF file. This cannot be undone.`)) e.preventDefault();
  }}><button className="danger" type="submit">Delete</button></form>;
}
