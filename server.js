import "dotenv/config";
import express from "express";
import mysql from "mysql2/promise";
import path from "node:path";
import { fileURLToPath } from "node:url";
import databaseConfig from "./db.config.js";

const app = express();
const port = Number(process.env.PORT || 3000);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const pool = mysql.createPool({
  ...databaseConfig,
  waitForConnections: true,
  connectionLimit: databaseConfig.connectionLimit || 10,
  dateStrings: true
});

const maxEventNameLength = 50;
const maxGroupNameLength = 20;

app.use(express.json());
app.use(express.static(__dirname));

function validateEvent(body) {
  const event = {
    name: String(body.name || "").trim(),
    plan_date: String(body.plan_date || "").trim(),
    plan_time: String(body.plan_time || "").trim(),
    group_name: String(body.group_name || "").trim(),
    description: String(body.description || "").trim()
  };

  if (!event.name || !event.plan_date || !event.plan_time || !event.group_name) {
    return { error: "name, plan_date, plan_time, group_name은 필수입니다." };
  }
  if (event.name.length > maxEventNameLength) {
    return { error: `일정 이름은 ${maxEventNameLength}자 이내여야 합니다.` };
  }
  if (event.group_name.length > maxGroupNameLength) {
    return { error: `그룹 이름은 ${maxGroupNameLength}자 이내여야 합니다.` };
  }
  return { event };
}

app.get("/api/events", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, name, plan_date, plan_time, group_name, description FROM events ORDER BY plan_date ASC, plan_time ASC, id ASC"
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

app.post("/api/events", async (req, res, next) => {
  try {
    const { event, error } = validateEvent(req.body);
    if (error) {
      res.status(400).send(error);
      return;
    }

    const [result] = await pool.execute(
      "INSERT INTO events (name, plan_date, plan_time, group_name, description) VALUES (?, ?, ?, ?, ?)",
      [event.name, event.plan_date, event.plan_time, event.group_name, event.description]
    );
    const [rows] = await pool.execute(
      "SELECT id, name, plan_date, plan_time, group_name, description FROM events WHERE id = ?",
      [result.insertId]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    next(error);
  }
});

app.put("/api/events/:id", async (req, res, next) => {
  try {
    const { event, error } = validateEvent(req.body);
    if (error) {
      res.status(400).send(error);
      return;
    }

    const [result] = await pool.execute(
      "UPDATE events SET name = ?, plan_date = ?, plan_time = ?, group_name = ?, description = ? WHERE id = ?",
      [event.name, event.plan_date, event.plan_time, event.group_name, event.description, req.params.id]
    );
    if (result.affectedRows === 0) {
      res.status(404).send("일정을 찾을 수 없습니다.");
      return;
    }

    const [rows] = await pool.execute(
      "SELECT id, name, plan_date, plan_time, group_name, description FROM events WHERE id = ?",
      [req.params.id]
    );
    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
});

app.delete("/api/events/:id", async (req, res, next) => {
  try {
    const [result] = await pool.execute("DELETE FROM events WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      res.status(404).send("일정을 찾을 수 없습니다.");
      return;
    }
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).send("서버 오류가 발생했습니다.");
});

app.listen(port, () => {
  console.log(`Monthly planner server running at http://localhost:${port}`);
});
