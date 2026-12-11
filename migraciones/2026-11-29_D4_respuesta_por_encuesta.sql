-- D4a (nota 5): las respuestas se guardan por encuesta. Parte 1 de 2.
-- Un mismo formulario se reutiliza en varias encuestas (confirmado por el profe el 29/11/2026).
-- Esta parte es compatible con el back que corre hoy: deja el indice viejo (id_egresado, id_formulario).
-- La parte 2 (D4b) quita ese indice y se aplica cuando el codigo nuevo ya este en produccion.
--
-- Antes de aplicar: respaldo de la tabla respuesta.
-- Aplicar con: mysql --default-character-set=utf8mb4 ... EXAUP < este_archivo.sql

SET NAMES utf8mb4;

-- 1. Nueva columna
ALTER TABLE respuesta ADD COLUMN id_encuesta INT NULL AFTER id_formulario;

-- 2. Asignar la encuesta a las respuestas que ya existen.
--    Regla: entre las encuestas con ese formulario a las que el egresado estaba asignado,
--    la mas reciente creada antes de la respuesta (no se puede contestar una encuesta que aun no existia).
UPDATE respuesta r
SET r.id_encuesta = (
  SELECT en.id_encuesta
  FROM encuesta en
  INNER JOIN encuesta_egresados ee ON ee.id_encuesta = en.id_encuesta AND ee.id_egresado = r.id_egresado
  WHERE en.id_formulario = r.id_formulario AND en.fecha_creacion <= r.fecha_respuesta
  ORDER BY en.fecha_creacion DESC, en.id_encuesta DESC
  LIMIT 1
)
WHERE r.id_encuesta IS NULL;

--    Si no hay ninguna anterior: la primera encuesta con ese formulario a la que estaba asignado
UPDATE respuesta r
SET r.id_encuesta = (
  SELECT MIN(ee.id_encuesta)
  FROM encuesta_egresados ee
  INNER JOIN encuesta en ON en.id_encuesta = ee.id_encuesta
  WHERE ee.id_egresado = r.id_egresado AND en.id_formulario = r.id_formulario
)
WHERE r.id_encuesta IS NULL;

--    Si no estaba asignado: la primera encuesta que usa ese formulario
UPDATE respuesta r
SET r.id_encuesta = (
  SELECT MIN(en.id_encuesta) FROM encuesta en WHERE en.id_formulario = r.id_formulario
)
WHERE r.id_encuesta IS NULL;

-- 3. Indice nuevo por encuesta (el viejo se quita en D4b)
ALTER TABLE respuesta ADD UNIQUE KEY uk_egresado_encuesta (id_egresado, id_encuesta);

-- 4. Llave foranea a encuesta
ALTER TABLE respuesta ADD KEY fk_respuesta_encuesta (id_encuesta);
ALTER TABLE respuesta ADD CONSTRAINT fk_respuesta_encuesta FOREIGN KEY (id_encuesta) REFERENCES encuesta (id_encuesta);

-- Para deshacerla:
--   ALTER TABLE respuesta DROP FOREIGN KEY fk_respuesta_encuesta;
--   ALTER TABLE respuesta DROP INDEX fk_respuesta_encuesta;
--   ALTER TABLE respuesta DROP INDEX uk_egresado_encuesta;
--   ALTER TABLE respuesta DROP COLUMN id_encuesta;
