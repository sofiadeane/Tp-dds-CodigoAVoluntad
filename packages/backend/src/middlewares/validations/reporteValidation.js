import { z as zod } from "zod";
import { TipoReporte } from "../../models/reporte.js";
import { errorDeValidacion, faltaOTipo } from "../../utils/erroresZod.js";

/** Largo máximo de la descripción (alcanza para contar qué pasó, sin pegar un log entero). */
export const LARGO_MAXIMO_DESCRIPCION_REPORTE = 2000;

// Un campo opcional que llega vacío ("") cuenta como que no vino
const vacioComoAusente = (valor) =>
  typeof valor === "string" && valor.trim() === "" ? undefined : valor;

const reporteSchema = zod.object({
  tipo: zod.enum(Object.values(TipoReporte), { error: "REPORTE_TIPO_INVALIDO" }),
  descripcion: zod
    .string({ error: faltaOTipo("REPORTE_DESCRIPCION_REQUERIDA", "ARGUMENTO_INVALIDO") })
    .trim()
    .min(1, "REPORTE_DESCRIPCION_REQUERIDA")
    .max(LARGO_MAXIMO_DESCRIPCION_REPORTE, "REPORTE_DESCRIPCION_MUY_LARGA"),
  pantalla: zod.preprocess(
    vacioComoAusente,
    zod.string({ error: "ARGUMENTO_INVALIDO" }).trim().max(300, "ARGUMENTO_INVALIDO").optional(),
  ),
  correo: zod.preprocess(
    vacioComoAusente,
    zod
      .string({ error: "REPORTE_CORREO_INVALIDO" })
      .trim()
      .email("REPORTE_CORREO_INVALIDO")
      .optional(),
  ),
});

/**
 * Valida el body de POST /reportes: tipo, descripción y, opcionales, pantalla y correo.
 * Deja en req.body los datos limpios (sin espacios de más y sin campos desconocidos).
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @throws {AppError} 400 con el error del catálogo que indique zod.
 */
const validarReporte = (req, res, next) => {
  const resultado = reporteSchema.safeParse(req.body);

  if (!resultado.success) {
    // El error de descripción muy larga dice cuál es el máximo
    throw errorDeValidacion(resultado.error, LARGO_MAXIMO_DESCRIPCION_REPORTE);
  }

  req.body = resultado.data;
  next();
};

export default validarReporte;
