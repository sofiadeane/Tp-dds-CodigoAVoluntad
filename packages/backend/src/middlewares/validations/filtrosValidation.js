import { z as zod } from "zod";
import { EstadoDeProyecto, ModalidadColaboracion } from "../../models/proyecto.js";
import { errorDeValidacion } from "../../utils/erroresZod.js";

/** Largo máximo de ?busqueda (alcanza y sobra para un título o un nombre). */
export const LARGO_MAXIMO_BUSQUEDA = 100;

// Un parámetro que viene vacío (?estado=) cuenta como que no vino: el filtro no se aplica
const vacioComoAusente = (valor) => (valor === "" ? undefined : valor);

// Si el parámetro viene repetido (?habilidad=a&habilidad=b) Express lo arma como array y
// zod lo rechaza con el mismo código que un valor inválido
const opcional = (schema) => zod.preprocess(vacioComoAusente, schema.optional());

const busqueda = opcional(
  zod
    .string({ error: "FILTRO_BUSQUEDA_INVALIDA" })
    .trim()
    .max(LARGO_MAXIMO_BUSQUEDA, "FILTRO_BUSQUEDA_INVALIDA")
    // \0 es el carácter nulo (%00 en la URL): Mongo no lo acepta en una búsqueda
    .refine((texto) => !texto.includes("\0"), "FILTRO_BUSQUEDA_INVALIDA"),
);

const habilidad = opcional(zod.string({ error: "FILTRO_HABILIDAD_INVALIDA" }));

const filtrosDeProyectosSchema = zod.object({
  busqueda,
  habilidad,
  estado: opcional(
    zod.enum(Object.values(EstadoDeProyecto), { error: "FILTRO_ESTADO_PROYECTO_INVALIDO" }),
  ),
  modalidad: opcional(
    zod.enum(Object.values(ModalidadColaboracion), { error: "FILTRO_MODALIDAD_INVALIDA" }),
  ),
});

const filtrosDeColaboradorasSchema = zod.object({
  busqueda,
  habilidad,
  // En la query todo llega como texto: "true" / "false" se pasan a booleano
  aceptaMensajes: opcional(
    zod
      .enum(["true", "false"], { error: "FILTRO_ACEPTA_MENSAJES_INVALIDO" })
      .transform((valor) => valor === "true"),
  ),
});

// Arma el middleware: valida la query con el schema y deja los filtros en req.filtros.
// Los que no vinieron quedan en undefined (el repositorio los ignora).
function validarQueryCon(schema) {
  return (req, res, next) => {
    const resultado = schema.safeParse(req.query);

    if (!resultado.success) {
      throw errorDeValidacion(resultado.error, LARGO_MAXIMO_BUSQUEDA);
    }

    req.filtros = resultado.data;
    next();
  };
}

/**
 * Valida los filtros opcionales de GET /proyectos (?busqueda, ?estado, ?modalidad, ?habilidad).
 * Sale con `req.filtros` cargado.
 * @throws {AppError} 400 FILTRO_* si alguno es inválido.
 */
export const validarFiltrosDeProyectos = validarQueryCon(filtrosDeProyectosSchema);

/**
 * Valida los filtros opcionales de GET /colaboradoras (?busqueda, ?habilidad, ?aceptaMensajes).
 * Sale con `req.filtros` cargado.
 * @throws {AppError} 400 FILTRO_* si alguno es inválido.
 */
export const validarFiltrosDeColaboradoras = validarQueryCon(filtrosDeColaboradorasSchema);
