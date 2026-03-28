import { json, redirect } from "@remix-run/node";
import { Form, useActionData, Link } from "@remix-run/react";
import { createContact } from "~/lib/db.server";
import type { ActionFunctionArgs, MetaFunction } from "@remix-run/node";

export const meta: MetaFunction = () => [
  { title: "New Contact — Staxa Demo" },
];

export async function action({ request }: ActionFunctionArgs) {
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

  await createContact({ name: name.trim(), email: email.trim(), phone: phone?.trim(), notes: notes?.trim() });
  return redirect("/");
}

export default function NewContact() {
  const actionData = useActionData<typeof action>();

  return (
    <div>
      <h1>New Contact</h1>

      <Form method="post" className="form">
        <div className="form-group">
          <label htmlFor="name">Name *</label>
          <input
            type="text"
            id="name"
            name="name"
            required
            defaultValue={actionData?.values?.name}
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
            defaultValue={actionData?.values?.email}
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
            defaultValue={actionData?.values?.phone}
          />
        </div>

        <div className="form-group">
          <label htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            name="notes"
            rows={4}
            defaultValue={actionData?.values?.notes}
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            Create Contact
          </button>
          <Link to="/" className="btn">
            Cancel
          </Link>
        </div>
      </Form>
    </div>
  );
}
