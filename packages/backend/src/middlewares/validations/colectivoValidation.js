import { z as zod } from "zod";
import { AppError } from "../../errors/appError.js";
import ErrorCatalog from "../../errors/errorCatalog.js";
import { UBICACION_VALIDA, TipoColectivo } from "../../models/colectivo.js";
import { redesSocialesArraySchema } from "./redSocialValidation.js";
import { faltaOTipo, faltaOValor } from "../../utils/erroresZod.js";

export const colectivoSchema = zod.object({
  nombre: zod
    .string({ error: faltaOTipo("COLECTIVO_NOMBRE_REQUERIDO", "ARGUMENTO_INVALIDO") })
    .min(1, "COLECTIVO_NOMBRE_REQUERIDO"),
  descripcion: zod
    .string({ error: faltaOTipo("COLECTIVO_DESCRIPCION_REQUERIDA", "ARGUMENTO_INVALIDO") })
    .min(1, "COLECTIVO_DESCRIPCION_REQUERIDA"),
  tipoDeColectivo: zod.enum(TipoColectivo, {
    error: faltaOValor("COLECTIVO_TIPO_REQUERIDO", "COLECTIVO_TIPO_INVALIDO"),
  }),
  // Obligatoria al crear (la base la exige) y siempre uno de los valores de UBICACION_VALIDA
  ubicacion: zod
    .string({ error: "COLECTIVO_UBICACION_INVALIDA" })
    .refine((ubicacion) => UBICACION_VALIDA.has(ubicacion), "COLECTIVO_UBICACION_INVALIDA"),
  proyectos: zod.array(zod.string()).optional(),
  redesSociales: redesSocialesArraySchema.optional(),
});

/**
 * Valida el body de POST /colectivos con colectivoSchema y deja en req.body las redes
 * sociales ya normalizadas.
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @throws {import("../../errors/appError.js").AppError} 400 con el error del catálogo que indique zod.
 */
const validarColectivo = (req, res, next) => {
  const resultado = colectivoSchema.safeParse(req.body);

  if (!resultado.success) {
    const codigo = resultado.error.issues[0].message;
    throw new AppError(ErrorCatalog[codigo], 400);
  }

  if (resultado.data.redesSociales !== undefined) {
    req.body.redesSociales = resultado.data.redesSociales;
  }

  next();
};

/**
 * Valida el body de PATCH /colectivos/:id (todos los campos opcionales, pero al menos uno)
 * y reemplaza req.body por los datos parseados.
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @throws {import("../../errors/appError.js").AppError} 400 con el error del catálogo que indique zod.
 */
export const validarActualizacionColectivo = (req, res, next) => {
  const schemaActualizacion = colectivoSchema.partial();
  const resultado = schemaActualizacion.safeParse(req.body);

  if (!resultado.success) {
    const codigo = resultado.error.issues[0].message;
    throw new AppError(ErrorCatalog[codigo], 400);
  }

  if (Object.keys(resultado.data).length === 0) {
    throw new AppError(ErrorCatalog.ARGUMENTO_INVALIDO, 400);
  }

  req.body = resultado.data;
  next();
};

export { validarColectivo };
export default validarColectivo;
