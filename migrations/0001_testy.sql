CREATE TABLE IF NOT EXISTS aparaty (
  id TEXT PRIMARY KEY,
  placowka TEXT NOT NULL,
  model TEXT NOT NULL,
  numer TEXT NOT NULL,
  modul TEXT NOT NULL,
  utworzono TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS protokoly (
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
);

CREATE INDEX IF NOT EXISTS protokoly_aparat ON protokoly (aparat_id, utworzono);
