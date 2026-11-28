import { FormularioRepository } from '../../domain/port/formRepository';
import { Formulario, FormularioCompleto } from '../../domain/model/form';

/**
 * Fix B1/F2 (actualizar): actualiza un formulario completo (título + preguntas +
 * opciones) en una sola operación transaccional, igual que la creación. Antes la
 * actualización se hacía con muchas llamadas sueltas desde el cliente, así que si
 * una fallaba el formulario quedaba a medias.
 *
 * Valida lo mismo que la creación y, para los tipos que requieren opciones
 * (opción múltiple / casillas), exige al menos 2 opciones con texto. Las
 * preguntas abiertas no llevan opciones.
 *
 * No modifica el estado is_active del formulario (eso se maneja aparte); solo
 * reemplaza su contenido.
 */
export class UpdateFormularioCompleto {
  constructor(private repo: FormularioRepository) {}

  async execute(id: number, data: FormularioCompleto): Promise<Formulario> {
    const actual = await this.repo.findById(id);
    if (!actual) {
      throw new Error('El formulario no existe');
    }

    if (!data.titulo || typeof data.titulo !== 'string' || data.titulo.trim() === '') {
      throw new Error('El campo titulo es obligatorio y no puede estar vacío');
    }
    const titulo = data.titulo.trim();

    if (data.descripcion && data.descripcion.length > 500) {
      throw new Error('La descripción no puede exceder los 500 caracteres');
    }

    if (!Array.isArray(data.preguntas) || data.preguntas.length === 0) {
      throw new Error('El formulario debe tener al menos una pregunta');
    }

    // No puede haber dos formularios activos con el mismo título (excepto este).
    if (actual.is_active) {
      const existing = await this.repo.findActiveByTitle(titulo);
      if (existing && Number(existing.id_formulario) !== Number(id)) {
        throw new Error('Ya existe un formulario activo con el mismo título');
      }
    }

    // Catálogo de tipos para saber cuáles requieren opciones
    const tipos = await this.repo.findTiposPregunta();
    const nombrePorTipo = new Map(
      tipos.map((t) => [Number(t.id_tipo_pregunta), String(t.nombre).toLowerCase()])
    );

    const requiereOpciones = (nombre: string) =>
      nombre.includes('múltiple') || nombre.includes('multiple') ||
      nombre.includes('casilla') || nombre.includes('check');

    // Validar y normalizar cada pregunta
    const preguntas = data.preguntas.map((pregunta, index) => {
      const posicion = index + 1;

      if (!pregunta.texto_pregunta || pregunta.texto_pregunta.trim() === '') {
        throw new Error(`La pregunta ${posicion} no tiene texto`);
      }

      const idTipo = Number(pregunta.id_tipo_pregunta);
      if (!idTipo || !nombrePorTipo.has(idTipo)) {
        throw new Error(`La pregunta ${posicion} tiene un tipo de pregunta inválido`);
      }

      const opcionesValidas = (pregunta.opciones || [])
        .filter((o) => o.texto_opcion && o.texto_opcion.trim() !== '')
        .map((o) => ({
          texto_opcion: o.texto_opcion.trim(),
          etiqueta: o.etiqueta ?? null,
        }));

      if (requiereOpciones(nombrePorTipo.get(idTipo)!) && opcionesValidas.length < 2) {
        throw new Error(
          `La pregunta ${posicion} es de opción múltiple y debe tener al menos 2 opciones con texto`
        );
      }

      return {
        texto_pregunta: pregunta.texto_pregunta.trim(),
        id_tipo_pregunta: idTipo,
        es_obligatoria: !!pregunta.es_obligatoria,
        opciones: opcionesValidas,
      };
    });

    return this.repo.updateComplete(id, {
      titulo,
      descripcion: data.descripcion ?? null,
      is_active: actual.is_active,
      preguntas,
    });
  }
}
