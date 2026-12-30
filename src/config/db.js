import mysql from "mysql2/promise";
import { env } from "./env.js";

const { host, port, user, password, name } = env.db;

export const dbEnabled = Boolean(host && user && name);

const isLocalHost = ["127.0.0.1", "localhost", "::1"].includes(host);

export const pool = dbEnabled
  ? mysql.createPool({
      host,
      port,
      user,
      password,
      database: name,
      waitForConnections: true,
      connectionLimit: 5,
      decimalNumbers: true, // Hace que un DECIMAL llegue como número, no como texto
      dateStrings: true, // Hace que las fechas lleguen como "2026-12-21", no como objetos Date
      allowPublicKeyRetrieval: isLocalHost,
    })
  : null;
