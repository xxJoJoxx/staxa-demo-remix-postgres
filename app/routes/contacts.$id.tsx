import { json } from "@remix-run/node";
import { Link, useLoaderData } from "@remix-run/react";
import { getContact } from "~/lib/db.server";
import type { LoaderFunctionArgs, MetaFunction } from "@remix-run/node";

export const meta: MetaFunction<typeof loader> = ({ data }) => [
  { title: data?.contact ? `${data.contact.name} — Staxa Demo` : "Contact — Staxa Demo" },
];

export async function loader({ params }: LoaderFunctionArgs) {
  const id = parseInt(params.id!, 10);
  if (isNaN(id)) throw new Response("Invalid ID", { status: 400 });

  const contact = await getContact(id);
  if (!contact) throw new Response("Contact not found", { status: 404 });

  return json({ contact });
}

export default function ViewContact() {
  const { contact } = useLoaderData<typeof loader>();

  return (
    <div>
      <h1>{contact.name}</h1>

      <div className="detail-card">
        <div className="detail-row">
          <span className="detail-label">Email</span>
          <span>{contact.email}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Phone</span>
          <span>{contact.phone || "—"}</span>
        </div>
        {contact.notes && (
          <div className="detail-row">
            <span className="detail-label">Notes</span>
            <span>{contact.notes}</span>
          </div>
        )}
        <div className="detail-row">
          <span className="detail-label">Created</span>
          <span>{new Date(contact.created_at).toLocaleDateString()}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Updated</span>
          <span>{new Date(contact.updated_at).toLocaleDateString()}</span>
        </div>
      </div>

      <div className="form-actions">
        <Link to={`/contacts/${contact.id}/edit`} className="btn btn-primary">
          Edit
        </Link>
        <form method="post" action={`/contacts/${contact.id}/delete`} style={{ display: "inline" }}>
          <button type="submit" className="btn btn-danger" onClick={(e) => {
            if (!confirm("Are you sure you want to delete this contact?")) {
              e.preventDefault();
            }
          }}>
            Delete
          </button>
        </form>
        <Link to="/" className="btn">
          Back to List
        </Link>
      </div>
    </div>
  );
}
