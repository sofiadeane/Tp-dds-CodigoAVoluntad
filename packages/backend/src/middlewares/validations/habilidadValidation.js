import { z as zod } from "zod";
import { errorDeValidacion, faltaOTipo } from "../../utils/erroresZod.js";
import { codigoDeHabilidad } from "../../models/habilidad.js";

const habilidadSchema = zod.object({
  // zod.tipoDeDatoQueDeberiaSer({ error: faltaOTipo(CodigoSiEsteCampoNoViaja, CodigoSiViajaPeroConOtroTipoDeDato) }).min(longitudMinima, CodigoSiNoLlegaAEsaLongitud)
  titulo: zod
    .string({ error: faltaOTipo("HABILIDAD_TITULO_REQUERIDO", "ARGUMENTO_INVALIDO") })
    // El código sale del título: si no tiene letras ni números, quedaría vacío
    .refine((titulo) => codigoDeHabilidad(titulo) !== "", "HABILIDAD_TITULO_REQUERIDO"),
  descripcion: zod
    .string({ error: faltaOTipo("HABILIDAD_DESCRIPCION_REQUERIDA", "ARGUMENTO_INVALIDO") })
    .min(1, "HABILIDAD_DESCRIPCION_REQUERIDA"),
});

/**
 * Valida el body de POST /habilidades: título y descripción no vacíos.
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @throws {import("../../errors/appError.js").AppError} 400 con el error del catálogo que indique zod.
 */
const validarHabilidad = (req, res, next) => {
  const resultado = habilidadSchema.safeParse(req.body);

  // safeParse nunca tira excepción: devuelve { success: true, data } o { success: false, error }, y error.issues es el array (ordenado según el schema) de fallas encontradas
  if (!resultado.success) {
    throw errorDeValidacion(resultado.error);
  }

  next();
};

export default validarHabilidad;
