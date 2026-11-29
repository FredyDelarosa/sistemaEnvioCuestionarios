-- D4b (nota 5): las respuestas se guardan por encuesta. Parte 2 de 2.
-- Aplicar SOLO cuando el codigo nuevo (que guarda id_encuesta al responder) ya este en produccion.
-- Requiere haber aplicado antes 2026-11-29_D4_respuesta_por_encuesta.sql (D4a).
--
-- Antes de aplicar: respaldo de la tabla respuesta.
-- Aplicar con: mysql --default-character-set=utf8mb4 ... EXAUP < este_archivo.sql

SET NAMES utf8mb4;

-- 1. Asignar la encuesta a las respuestas que entraron con el codigo viejo (id_encuesta vacio), con la misma regla de D4a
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

UPDATE respuesta r
SET r.id_encuesta = (
  SELECT MIN(ee.id_encuesta)
  FROM encuesta_egresados ee
  INNER JOIN encuesta en ON en.id_encuesta = ee.id_encuesta
  WHERE ee.id_egresado = r.id_egresado AND en.id_formulario = r.id_formulario
)
WHERE r.id_encuesta IS NULL;

-- 2. Quitar el indice viejo: desde aqui, un mismo formulario se puede contestar en varias encuestas
ALTER TABLE respuesta DROP INDEX uk_egresado_formulario;

-- Para deshacerla (solo si no hay dos respuestas del mismo egresado al mismo formulario):
--   ALTER TABLE respuesta ADD UNIQUE KEY uk_egresado_formulario (id_egresado, id_formulario);
