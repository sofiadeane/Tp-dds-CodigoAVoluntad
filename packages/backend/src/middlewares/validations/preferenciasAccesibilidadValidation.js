import { z as zod } from "zod";
import { OpcionAccesibilidad } from "../../models/preferenciasAccesibilidad.js";
import { errorDeValidacion } from "../../utils/erroresZod.js";

export const preferenciasAccesibilidadSchema = zod.object({
  opciones: zod.array(
    zod.enum(Object.values(OpcionAccesibilidad), { error: "PREFERENCIAS_OPCION_INVALIDA" }),
    { error: "PREFERENCIAS_OPCIONES_REQUERIDAS" },
  ),
});

/**
 * Valida el body de PUT /preferencias/accesibilidad: { opciones: [...] } con opciones conocidas.
 * Deja en req.body solo las opciones (sin campos desconocidos).
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @throws {AppError} 400 si falta la lista o trae una opción que no existe.
 */
const validarPreferenciasAccesibilidad = (req, res, next) => {
  const resultado = preferenciasAccesibilidadSchema.safeParse(req.body ?? {});

  if (!resultado.success) {
    // Si el error es de un elemento de la lista (path = ["opciones", i]), avisamos cuál vino mal
    const [, indice] = resultado.error.issues[0].path;
    throw errorDeValidacion(resultado.error, req.body?.opciones?.[indice]);
  }

  req.body = resultado.data;
  next();
};

export default validarPreferenciasAccesibilidad;
