import { z as zod } from "zod";
import { errorDeValidacion, faltaOTipo } from "../../utils/erroresZod.js";
import { idSchema } from "./idValidation.js";

const mensajeSchema = zod.object({
  colectivoId: idSchema("MENSAJE_COLECTIVO_REQUERIDO"),
  personaColaboradoraId: idSchema("MENSAJE_PERSONA_COLABORADORA_REQUERIDO"),
  proyectoId: idSchema("MENSAJE_PROYECTO_REQUERIDO"),
  texto: zod
    .string({ error: faltaOTipo("MENSAJE_TEXTO_REQUERIDO", "MENSAJE_TEXTO_FORMATO") })
    .min(1, "MENSAJE_TEXTO_REQUERIDO"),
});

const lecturaSchema = zod.object({
  colectivoId: idSchema("MENSAJE_COLECTIVO_REQUERIDO"),
  personaColaboradoraId: idSchema("MENSAJE_PERSONA_COLABORADORA_REQUERIDO"),
  proyectoId: idSchema("MENSAJE_PROYECTO_REQUERIDO"),
  leido: zod.boolean(),
});

/**
 * Valida el body de POST /mensajes: ids de colectivo, persona y proyecto (la conversación) y
 * texto. Quién escribe no viene en el body: sale de la cuenta logueada.
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @throws {import("../../errors/appError.js").AppError} 400 con el error del catálogo que indique zod.
 */
export const validarMensaje = (req, res, next) => {
  const resultado = mensajeSchema.safeParse(req.body);

  if (!resultado.success) {
    throw errorDeValidacion(resultado.error);
  }

  next();
};

/**
 * Valida el body de PATCH /mensajes: ids de colectivo, persona y proyecto (la conversación) y
 * `leido`. Quién lee no viene en el body: sale de la cuenta logueada.
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @throws {import("../../errors/appError.js").AppError} 400 con el error del catálogo que indique zod.
 */
export const validarLecturaDeMensajes = (req, res, next) => {
  const resultado = lecturaSchema.safeParse(req.body);
  if (!resultado.success) {
    throw errorDeValidacion(resultado.error);
  }
  next();
};
