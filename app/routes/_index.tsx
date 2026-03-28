import { json } from "@remix-run/node";
import { Link, useLoaderData } from "@remix-run/react";
import { getContacts } from "~/lib/db.server";
import type { MetaFunction } from "@remix-run/node";

export const meta: MetaFunction = () => [
  { title: "Contacts — Staxa Demo" },
];

export async function loader() {
  const contacts = await getContacts();
  return json({ contacts });
}

export default function Index() {
  const { contacts } = useLoaderData<typeof loader>();

  return (
    <div>
      <div className="page-header">
        <h1>Contacts</h1>
        <Link to="/contacts/new" className="btn btn-primary">
          + Add Contact
        </Link>
      </div>

      {contacts.length === 0 ? (
        <p className="empty-state">No contacts yet. Add your first one!</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((contact) => (
                <tr key={contact.id}>
                  <td>
                    <Link to={`/contacts/${contact.id}`}>{contact.name}</Link>
                  </td>
                  <td>{contact.email}</td>
                  <td>{contact.phone || "—"}</td>
                  <td className="actions">
                    <Link to={`/contacts/${contact.id}`} className="btn btn-sm">
                      View
                    </Link>
                    <Link
                      to={`/contacts/${contact.id}/edit`}
                      className="btn btn-sm"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
