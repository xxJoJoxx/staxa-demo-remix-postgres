import { redirect } from "@remix-run/node";
import { deleteContact } from "~/lib/db.server";
import type { ActionFunctionArgs } from "@remix-run/node";

export async function action({ params }: ActionFunctionArgs) {
  const id = parseInt(params.id!, 10);
  if (isNaN(id)) throw new Response("Invalid ID", { status: 400 });

  await deleteContact(id);
  return redirect("/");
}
