import pg from "pg";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

export { pool };

export async function initDatabase() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS contacts (
        id          SERIAL PRIMARY KEY,
        name        VARCHAR(255) NOT NULL,
        email       VARCHAR(255) NOT NULL,
        phone       VARCHAR(50),
        notes       TEXT,
        created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    const { rows } = await client.query("SELECT COUNT(*) FROM contacts");
    if (parseInt(rows[0].count, 10) === 0) {
      await client.query(`
        INSERT INTO contacts (name, email, phone, notes) VALUES
          ('Alice Johnson', 'alice@example.com', '555-0101', 'Met at the tech conference in March'),
          ('Bob Smith', 'bob@example.com', '555-0102', 'Project collaborator'),
          ('Carol Williams', 'carol@example.com', '555-0103', 'Design team lead');
      `);
    }
  } finally {
    client.release();
  }
}

export interface Contact {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export async function getContacts(): Promise<Contact[]> {
  const { rows } = await pool.query(
    "SELECT * FROM contacts ORDER BY created_at DESC"
  );
  return rows;
}

export async function getContact(id: number): Promise<Contact | null> {
  const { rows } = await pool.query("SELECT * FROM contacts WHERE id = $1", [
    id,
  ]);
  return rows[0] || null;
}

export async function createContact(data: {
  name: string;
  email: string;
  phone?: string;
  notes?: string;
}): Promise<Contact> {
  const { rows } = await pool.query(
    "INSERT INTO contacts (name, email, phone, notes) VALUES ($1, $2, $3, $4) RETURNING *",
    [data.name, data.email, data.phone || null, data.notes || null]
  );
  return rows[0];
}

export async function updateContact(
  id: number,
  data: { name: string; email: string; phone?: string; notes?: string }
): Promise<Contact | null> {
  const { rows } = await pool.query(
    "UPDATE contacts SET name = $1, email = $2, phone = $3, notes = $4, updated_at = NOW() WHERE id = $5 RETURNING *",
    [data.name, data.email, data.phone || null, data.notes || null, id]
  );
  return rows[0] || null;
}

export async function deleteContact(id: number): Promise<boolean> {
  const result = await pool.query("DELETE FROM contacts WHERE id = $1", [id]);
  return (result.rowCount ?? 0) > 0;
}

export async function checkHealth(): Promise<boolean> {
  try {
    await pool.query("SELECT 1");
    return true;
  } catch {
    return false;
  }
}

// Run migration on module load
const _init = initDatabase().catch((err) => {
  console.error("Failed to initialize database:", err.message);
});
