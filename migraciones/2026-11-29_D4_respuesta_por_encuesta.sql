-- D4 (nota 5): las respuestas se guardan por encuesta.
-- Un mismo formulario se reutiliza en varias encuestas (confirmado por el profe el 29/11/2026),
-- asi que ya respondio debe revisarse por encuesta y no por formulario.
--
-- Antes de aplicar: respaldo de la tabla respuesta.
--   mysqldump ... EXAUP respuesta > respaldo-respuesta-antes-D4.sql
-- Aplicar con: mysql --default-character-set=utf8mb4 ... EXAUP < este_archivo.sql

SET NAMES utf8mb4;

-- 1. Nueva columna
ALTER TABLE respuesta ADD COLUMN id_encuesta INT NULL AFTER id_formulario;

-- 2. Asignar la encuesta a las respuestas que ya existen:
--    la encuesta en la que el egresado estaba asignado con ese formulario (si hay varias, la primera)
UPDATE respuesta r
SET r.id_encuesta = (
  SELECT MIN(ee.id_encuesta)
  FROM encuesta_egresados ee
  INNER JOIN encuesta en ON en.id_encuesta = ee.id_encuesta
  WHERE ee.id_egresado = r.id_egresado AND en.id_formulario = r.id_formulario
)
WHERE r.id_encuesta IS NULL;

--    si el egresado no estaba asignado, la primera encuesta que usa ese formulario
UPDATE respuesta r
SET r.id_encuesta = (
  SELECT MIN(en.id_encuesta) FROM encuesta en WHERE en.id_formulario = r.id_formulario
)
WHERE r.id_encuesta IS NULL;

-- 3. Ya respondio pasa a ser por encuesta
ALTER TABLE respuesta DROP INDEX uk_egresado_formulario;
ALTER TABLE respuesta ADD UNIQUE KEY uk_egresado_encuesta (id_egresado, id_encuesta);

-- 4. Llave foranea a encuesta
ALTER TABLE respuesta ADD KEY fk_respuesta_encuesta (id_encuesta);
ALTER TABLE respuesta ADD CONSTRAINT fk_respuesta_encuesta FOREIGN KEY (id_encuesta) REFERENCES encuesta (id_encuesta);

-- Para deshacerla (solo si no hay dos respuestas del mismo egresado al mismo formulario):
--   ALTER TABLE respuesta DROP FOREIGN KEY fk_respuesta_encuesta;
--   ALTER TABLE respuesta DROP INDEX fk_respuesta_encuesta;
--   ALTER TABLE respuesta DROP INDEX uk_egresado_encuesta;
--   ALTER TABLE respuesta ADD UNIQUE KEY uk_egresado_formulario (id_egresado, id_formulario);
--   ALTER TABLE respuesta DROP COLUMN id_encuesta;
