import { json, redirect } from "@remix-run/node";
import { Form, useActionData, useLoaderData, Link } from "@remix-run/react";
import { getContact, updateContact } from "~/lib/db.server";
import type { ActionFunctionArgs, LoaderFunctionArgs, MetaFunction } from "@remix-run/node";

export const meta: MetaFunction<typeof loader> = ({ data }) => [
  { title: data?.contact ? `Edit ${data.contact.name} — Staxa Demo` : "Edit Contact — Staxa Demo" },
];

export async function loader({ params }: LoaderFunctionArgs) {
  const id = parseInt(params.id!, 10);
  if (isNaN(id)) throw new Response("Invalid ID", { status: 400 });

  const contact = await getContact(id);
  if (!contact) throw new Response("Contact not found", { status: 404 });

  return json({ contact });
}

export async function action({ request, params }: ActionFunctionArgs) {
  const id = parseInt(params.id!, 10);
  if (isNaN(id)) throw new Response("Invalid ID", { status: 400 });

  const formData = await request.formData();
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const phone = formData.get("phone") as string;
  const notes = formData.get("notes") as string;

  const errors: Record<string, string> = {};
  if (!name?.trim()) errors.name = "Name is required";
  if (!email?.trim()) errors.email = "Email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "Invalid email format";

  if (Object.keys(errors).length > 0) {
    return json({ errors, values: { name, email, phone, notes } }, { status: 400 });
  }

  const contact = await updateContact(id, {
    name: name.trim(),
    email: email.trim(),
    phone: phone?.trim(),
    notes: notes?.trim(),
  });
  if (!contact) throw new Response("Contact not found", { status: 404 });

  return redirect(`/contacts/${id}`);
}

export default function EditContact() {
  const { contact } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();

  return (
    <div>
      <h1>Edit {contact.name}</h1>

      <Form method="post" className="form">
        <div className="form-group">
          <label htmlFor="name">Name *</label>
          <input
            type="text"
            id="name"
            name="name"
            required
            defaultValue={actionData?.values?.name ?? contact.name}
          />
          {actionData?.errors?.name && (
            <span className="error">{actionData.errors.name}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="email">Email *</label>
          <input
            type="email"
            id="email"
            name="email"
            required
            defaultValue={actionData?.values?.email ?? contact.email}
          />
          {actionData?.errors?.email && (
            <span className="error">{actionData.errors.email}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="phone">Phone</label>
          <input
            type="text"
            id="phone"
            name="phone"
            defaultValue={actionData?.values?.phone ?? contact.phone ?? ""}
          />
        </div>

        <div className="form-group">
          <label htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            name="notes"
            rows={4}
            defaultValue={actionData?.values?.notes ?? contact.notes ?? ""}
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            Update Contact
          </button>
          <Link to={`/contacts/${contact.id}`} className="btn">
            Cancel
          </Link>
        </div>
      </Form>
    </div>
  );
}
