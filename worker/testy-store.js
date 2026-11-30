const APARATY = `CREATE TABLE IF NOT EXISTS aparaty (
  id TEXT PRIMARY KEY,
  placowka TEXT NOT NULL,
  model TEXT NOT NULL,
  numer TEXT NOT NULL,
  modul TEXT NOT NULL,
  utworzono TEXT NOT NULL
)`;

const SCHEMA_PROTOKOLY = `CREATE TABLE IF NOT EXISTS protokoly (
  id TEXT PRIMARY KEY,
  aparat_id TEXT NOT NULL,
  okres TEXT NOT NULL,
  data_badania TEXT NOT NULL,
  opcje TEXT NOT NULL,
  pola TEXT NOT NULL,
  status TEXT NOT NULL,
  osoba TEXT NOT NULL,
  uwagi TEXT NOT NULL,
  utworzono TEXT NOT NULL,
  zmieniono TEXT NOT NULL
)`;

const INDEKS = "CREATE INDEX IF NOT EXISTS protokoly_aparat ON protokoly (aparat_id, utworzono)";

function sortujAparaty(rows) {
  return rows.slice().sort((a, b) => b.utworzono.localeCompare(a.utworzono));
}

function sortujProtokoly(rows) {
  return rows.slice().sort((a, b) => b.utworzono.localeCompare(a.utworzono));
}

export function memoryRepository(seed = { aparaty: [], protokoly: [] }) {
  const db = {
    aparaty: (seed.aparaty || []).map((row) => ({ ...row })),
    protokoly: (seed.protokoly || []).map((row) => ({
      ...row,
      opcje: row.opcje,
      pola: row.pola,
    })),
  };

  return {
    async ensure() {},
    snapshot() {
      return {
        aparaty: db.aparaty.map((row) => ({ ...row })),
        protokoly: db.protokoly.map((row) => ({ ...row, opcje: row.opcje, pola: row.pola })),
      };
    },
    async listAparaty() {
      return sortujAparaty(db.aparaty).map((row) => ({ ...row }));
    },
    async getAparat(id) {
      const row = db.aparaty.find((item) => item.id === id);
      return row ? { ...row } : null;
    },
    async insertAparat(row) {
      db.aparaty.push({ ...row });
      return { ...row };
    },
    async deleteAparat(id) {
      db.aparaty = db.aparaty.filter((item) => item.id !== id);
      db.protokoly = db.protokoly.filter((item) => item.aparat_id !== id);
    },
    async listProtokoly(aparatId) {
      return sortujProtokoly(db.protokoly.filter((item) => item.aparat_id === aparatId)).map((row) => ({
        ...row,
        opcje: row.opcje,
        pola: row.pola,
      }));
    },
    async getProtokol(id) {
      const row = db.protokoly.find((item) => item.id === id);
      return row ? { ...row, opcje: row.opcje, pola: row.pola } : null;
    },
    async insertProtokol(row) {
      db.protokoly.push({ ...row, opcje: row.opcje, pola: row.pola });
      return { ...row };
    },
    async updateProtokol(row) {
      const index = db.protokoly.findIndex((item) => item.id === row.id);
      if (index < 0) return null;
      db.protokoly[index] = { ...row, opcje: row.opcje, pola: row.pola };
      return { ...db.protokoly[index] };
    },
    async deleteProtokol(id) {
      db.protokoly = db.protokoly.filter((item) => item.id !== id);
    },
  };
}

function protokolZWiersza(row) {
  if (!row) return null;
  return {
    ...row,
    opcje: typeof row.opcje === "string" ? JSON.parse(row.opcje) : row.opcje,
    pola: typeof row.pola === "string" ? JSON.parse(row.pola) : row.pola,
  };
}

export function d1Repository(db) {
  let ready = null;
  return {
    async ensure() {
      ready ??= db
        .batch([db.prepare(APARATY), db.prepare(SCHEMA_PROTOKOLY), db.prepare(INDEKS)])
        .catch((error) => {
          ready = null;
          throw error;
        });
      return ready;
    },
    async listAparaty() {
      const { results } = await db.prepare("SELECT * FROM aparaty ORDER BY utworzono DESC").all();
      return results || [];
    },
    async getAparat(id) {
      return db.prepare("SELECT * FROM aparaty WHERE id = ?").bind(id).first();
    },
    async insertAparat(row) {
      await db
        .prepare("INSERT INTO aparaty (id, placowka, model, numer, modul, utworzono) VALUES (?, ?, ?, ?, ?, ?)")
        .bind(row.id, row.placowka, row.model, row.numer, row.modul, row.utworzono)
        .run();
      return row;
    },
    async deleteAparat(id) {
      await db.batch([
        db.prepare("DELETE FROM protokoly WHERE aparat_id = ?").bind(id),
        db.prepare("DELETE FROM aparaty WHERE id = ?").bind(id),
      ]);
    },
    async listProtokoly(aparatId) {
      const { results } = await db
        .prepare("SELECT * FROM protokoly WHERE aparat_id = ? ORDER BY utworzono DESC")
        .bind(aparatId)
        .all();
      return (results || []).map(protokolZWiersza);
    },
    async getProtokol(id) {
      const row = await db.prepare("SELECT * FROM protokoly WHERE id = ?").bind(id).first();
      return protokolZWiersza(row);
    },
    async insertProtokol(row) {
      await db
        .prepare(
          `INSERT INTO protokoly
           (id, aparat_id, okres, data_badania, opcje, pola, status, osoba, uwagi, utworzono, zmieniono)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          row.id,
          row.aparat_id,
          row.okres,
          row.data_badania,
          JSON.stringify(row.opcje),
          JSON.stringify(row.pola),
          row.status,
          row.osoba,
          row.uwagi,
          row.utworzono,
          row.zmieniono
        )
        .run();
      return row;
    },
    async updateProtokol(row) {
      const current = await db.prepare("SELECT id FROM protokoly WHERE id = ?").bind(row.id).first();
      if (!current) return null;
      await db
        .prepare(
          `UPDATE protokoly
           SET okres = ?, data_badania = ?, opcje = ?, pola = ?, status = ?, osoba = ?, uwagi = ?, zmieniono = ?
           WHERE id = ?`
        )
        .bind(
          row.okres,
          row.data_badania,
          JSON.stringify(row.opcje),
          JSON.stringify(row.pola),
          row.status,
          row.osoba,
          row.uwagi,
          row.zmieniono,
          row.id
        )
        .run();
      return row;
    },
    async deleteProtokol(id) {
      await db.prepare("DELETE FROM protokoly WHERE id = ?").bind(id).run();
    },
  };
}
