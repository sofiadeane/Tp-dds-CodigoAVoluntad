import { z as zod } from "zod";
import { errorDeValidacion, faltaOTipo } from "../../utils/erroresZod.js";
import { idSchema } from "./idValidation.js";

export const valoracionSchema = zod.object({
  colaboracionId: idSchema("VALORACION_COLABORACION_ID_INVALIDO"),
  puntaje: zod
    .number({ error: faltaOTipo("VALORACION_PUNTAJE_REQUERIDO", "VALORACION_PUNTAJE_FORMATO") })
    .int("VALORACION_PUNTAJE_FORMATO")
    .min(1, "VALORACION_PUNTAJE_RANGO")
    .max(5, "VALORACION_PUNTAJE_RANGO"),

  comentario: zod
    .string({ error: "VALORACION_COMENTARIO_FORMATO" })
    .trim()
    .max(500, "VALORACION_COMENTARIO_LARGO")
    .optional()
    .nullable(),
});

/**
 * Valida el body de POST /valoraciones (colaboración, puntaje 1 a 5 y comentario opcional)
 * y reemplaza req.body por los datos parseados. Quién valora no viene en el body: sale de la
 * cuenta logueada (si mandan `evaluador`, zod lo descarta).
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @throws {import("../../errors/appError.js").AppError} 400 con el error del catálogo que indique zod.
 */
export const validarValoracion = (req, res, next) => {
  const resultado = valoracionSchema.safeParse(req.body);

  if (!resultado.success) {
    throw errorDeValidacion(resultado.error);
  }

  req.body = resultado.data;
  next();
};

export default validarValoracion;
