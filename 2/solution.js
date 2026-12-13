import { createPool, sql } from "slonik";
import { databaseUrl } from "./database.js";

// BEGIN (write your solution here)
export default async (articles) => {
  const pool = await createPool(databaseUrl);

  try {
    const ids = [];

    for (const { title, description } of articles) {
      const { id } = await pool.one(sql.unsafe`
        INSERT INTO articles (title, description)
        VALUES (${title}, ${description})
        RETURNING id
      `);
      ids.push(id);
    }

    return ids;
  } finally {
    await pool.end();
  }
};
// END