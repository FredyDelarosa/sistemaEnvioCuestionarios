import { Formulario, FormularioCompleto, TipoPreguntaRef } from '../model/form';

// B11: filtros para listar formularios
export type BusquedaFormularios = { activo?: boolean; q?: string; page: number; limit: number };

export interface FormularioRepository {
  create(data: Omit<Formulario, 'id_formulario' | 'fecha_creacion'>): Promise<Formulario>;

  // Fix B1: crea el formulario con todas sus preguntas y opciones en una sola
  // transacción (si algo falla, no queda nada a medias) y asigna el orden.
  createComplete(data: FormularioCompleto): Promise<Formulario>;

  // Fix B1/F2 (actualizar): reemplaza el contenido del formulario (preguntas y
  // opciones) en una sola transacción, igual que createComplete. No cambia
  // is_active.
  updateComplete(id: number, data: FormularioCompleto): Promise<Formulario>;

  // Catálogo de tipos de pregunta (para validar cuáles requieren opciones).
  findTiposPregunta(): Promise<TipoPreguntaRef[]>;
  update(id: number, data: Partial<Formulario>): Promise<Formulario>;
  delete(id: number): Promise<void>;
  findById(id: number): Promise<Formulario | null>;
  findAll(): Promise<Formulario[]>;
  search(opciones: BusquedaFormularios): Promise<{ data: Formulario[]; total: number }>;
  findActiveByTitle(title: string): Promise<Formulario | null>;

  // Asociación con preguntas (pivot formulacion_pregunta)
  addQuestion(formularioId: number, preguntaId: number, orden: number): Promise<void>;
  removeQuestion(formularioId: number, preguntaId: number): Promise<void>;
  isQuestionAssociated(formularioId: number, preguntaId: number): Promise<boolean>;
  getQuestionsByForm(formularioId: number): Promise<Array<{ id_pregunta: number; orden: number }>>;
  countFormsByQuestionId(preguntaId: number): Promise<number>;

  // Validaciones de orden
  hasDuplicateOrder(formularioId: number, orden: number): Promise<boolean>;
  getMaxOrder(formularioId: number): Promise<number | null>;

  // Comprobaciones adicionales
  formHasEncuestaActive(formularioId: number): Promise<boolean>;
  formHasEncuesta(formularioId: number): Promise<boolean>;
  formHasRespuesta(formularioId: number): Promise<boolean>;
  preguntaExists(preguntaId: number): Promise<boolean>;

  getQuestionsWithOptionsByFormId(formularioId: number): Promise<any[]>;
  
  // Método para obtener preguntas formateadas para el endpoint público
  getQuestionsFormattedForPublic(formularioId: number): Promise<Array<{
    id: string;
    tipo: string;
    texto: string;
    es_obligatoria: boolean;
    orden: number;
    opciones: Array<{ id: string; valor: string }>;
  }>>;
}
