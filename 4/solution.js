import { createPool, sql } from "slonik";
import { databaseUrl } from "./database.js";

// BEGIN (write your solution here)
export default async (user, roomNumber, price) => {
  const pool = await createPool(databaseUrl);

  try {
    await pool.transaction(async (transaction) => {
      const { id: userId } = await transaction.one(sql.unsafe`
        INSERT INTO users (username, phone)
        VALUES (${user.username}, ${user.phone})
        RETURNING id
      `);

      const room = await transaction.maybeOne(sql.unsafe`
        SELECT id FROM rooms
        WHERE room_number = ${roomNumber} AND status = 'free'
        FOR UPDATE
      `);

      if (room === null) {
        throw new Error(`Room ${roomNumber} is not available`);
      }

      await transaction.query(sql.unsafe`
        UPDATE rooms
        SET status = 'reserved'
        WHERE id = ${room.id}
      `);

      await transaction.query(sql.unsafe`
        INSERT INTO orders (user_id, room_id, price)
        VALUES (${userId}, ${room.id}, ${price})
      `);
    });
  } finally {
    await pool.end();
  }
};
// END