import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { memoryRepository } from "./testy-store.js";

export function fileRepository(file) {
  mkdirSync(dirname(file), { recursive: true });
  const seed = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { aparaty: [], protokoly: [] };
  const repo = memoryRepository(seed);
  const save = () => writeFileSync(file, JSON.stringify(repo.snapshot(), null, 2));
  return {
    ensure: () => repo.ensure(),
    listAparaty: () => repo.listAparaty(),
    getAparat: (id) => repo.getAparat(id),
    listProtokoly: (id) => repo.listProtokoly(id),
    getProtokol: (id) => repo.getProtokol(id),
    async insertAparat(row) {
      const saved = await repo.insertAparat(row);
      save();
      return saved;
    },
    async deleteAparat(id) {
      await repo.deleteAparat(id);
      save();
    },
    async insertProtokol(row) {
      const saved = await repo.insertProtokol(row);
      save();
      return saved;
    },
    async updateProtokol(row) {
      const saved = await repo.updateProtokol(row);
      save();
      return saved;
    },
    async deleteProtokol(id) {
      await repo.deleteProtokol(id);
      save();
    },
  };
}
