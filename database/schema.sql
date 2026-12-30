-- Base de datos, tablas, trigger, procedimientos y usuario de la app.
-- Ejecutar con el usuario administrador (root) en HeidiSQL.

CREATE DATABASE IF NOT EXISTS pomodoro_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE pomodoro_db;

-- Tablas

CREATE TABLE IF NOT EXISTS presets (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  device_id CHAR(36) NOT NULL,
  name VARCHAR(60) NOT NULL,
  focus_time DECIMAL(6,2) NOT NULL,
  break_time DECIMAL(6,2) NOT NULL,
  max_cycles TINYINT UNSIGNED NOT NULL,
  long_break_time DECIMAL(6,2) NOT NULL,
  source ENUM('manual','local','groq') NOT NULL DEFAULT 'manual',
  explanation VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_presets_device_name (device_id, name)
);

CREATE TABLE IF NOT EXISTS sessions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  device_id CHAR(36) NOT NULL,
  preset_id INT UNSIGNED NULL,
  focus_minutes DECIMAL(6,2) NOT NULL,
  completed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_sessions_device_date (device_id, completed_at),
  CONSTRAINT fk_sessions_preset FOREIGN KEY (preset_id)
    REFERENCES presets (id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS daily_stats (
  device_id CHAR(36) NOT NULL,
  day DATE NOT NULL,
  pomodoros INT UNSIGNED NOT NULL DEFAULT 0,
  focus_minutes DECIMAL(10,2) NOT NULL DEFAULT 0,
  PRIMARY KEY (device_id, day)
);

-- Trigger y procedimientos

DELIMITER //

DROP TRIGGER IF EXISTS trg_sessions_after_insert//
DROP PROCEDURE IF EXISTS sp_registrar_sesion//
DROP PROCEDURE IF EXISTS sp_estadisticas//

CREATE TRIGGER trg_sessions_after_insert
AFTER INSERT ON sessions
FOR EACH ROW
BEGIN
  INSERT INTO daily_stats (device_id, day, pomodoros, focus_minutes)
  VALUES (NEW.device_id, DATE(NEW.completed_at), 1, NEW.focus_minutes)
  ON DUPLICATE KEY UPDATE
    pomodoros = pomodoros + 1,
    focus_minutes = focus_minutes + NEW.focus_minutes;
END//

CREATE PROCEDURE sp_registrar_sesion(
  IN p_device_id CHAR(36),
  IN p_preset_id INT UNSIGNED,
  IN p_focus_minutes DECIMAL(6,2)
)
BEGIN
  IF p_focus_minutes IS NULL OR p_focus_minutes <= 0 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Los minutos de enfoque deben ser mayores que 0';
  END IF;

  INSERT INTO sessions (device_id, preset_id, focus_minutes)
  VALUES (p_device_id, p_preset_id, p_focus_minutes);

  SELECT LAST_INSERT_ID() AS session_id;
END//

CREATE PROCEDURE sp_estadisticas(IN p_device_id CHAR(36))
BEGIN
  -- Resultado 1: totales
  SELECT
    COALESCE(SUM(pomodoros), 0) AS total_pomodoros,
    COALESCE(SUM(focus_minutes), 0) AS total_focus_minutes
  FROM daily_stats
  WHERE device_id = p_device_id;

  -- Resultado 2: últimos 7 días
  SELECT day, pomodoros, focus_minutes
  FROM daily_stats
  WHERE device_id = p_device_id
    AND day >= CURDATE() - INTERVAL 6 DAY
  ORDER BY day;
END//

DELIMITER ;

-- Usuario de la aplicación (cambia la contraseña; no la subas a Git)

CREATE USER IF NOT EXISTS 'pomodoro_app'@'localhost' IDENTIFIED BY 'cambia_esta_clave';
GRANT SELECT, INSERT, UPDATE, DELETE, EXECUTE ON pomodoro_db.* TO 'pomodoro_app'@'localhost';