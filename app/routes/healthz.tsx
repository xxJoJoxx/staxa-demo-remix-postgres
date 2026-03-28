import { json } from "@remix-run/node";
import { checkHealth } from "~/lib/db.server";

export async function loader() {
  const healthy = await checkHealth();

  if (!healthy) {
    return json({ status: "error", message: "Database unreachable" }, { status: 503 });
  }

  return json({ status: "ok" });
}
