import { z as zod } from "zod";
import { TipoCompromiso, ModalidadColaboracion } from "../../models/proyecto.js";
import { esUrlValida } from "../../models/redSocial.js";
import { errorDeValidacion, faltaOTipo, faltaOValor } from "../../utils/erroresZod.js";

// coerce pasa el texto a Date y rechaza las fechas que no existen. true y false se descartan antes,
// porque coerce los tomaría como 1 y 0 milisegundos (o sea, 1970).
const fechaSchema = zod
  .any()
  .refine((valor) => typeof valor !== "boolean", "ARGUMENTO_INVALIDO")
  .pipe(zod.coerce.date({ error: "ARGUMENTO_INVALIDO" }));

// NUEVO: lo que antes estaba en validarPerfilData, ahora como schema de un perfil
export const perfilSchema = zod.object({
  descripcion: zod
    .string({ error: faltaOTipo("PERFIL_DESCRIPCION_REQUERIDO", "ARGUMENTO_INVALIDO") })
    .min(1, "PERFIL_DESCRIPCION_REQUERIDO"),
  habilidadesRequeridas: zod
    .array(zod.string({ error: "PERFIL_HABILIDADES_REQUERIDAS_FORMATO" }), {
      error: faltaOTipo("PERFIL_HABILIDADES_REQUERIDAS", "PERFIL_HABILIDADES_REQUERIDAS_FORMATO"),
    })
    .min(1, "PERFIL_HABILIDADES_REQUERIDAS"),
  habilidadesOpcionales: zod
    .array(zod.string({ error: "PERFIL_HABILIDADES_OPCIONALES_FORMATO" }), {
      error: "PERFIL_HABILIDADES_OPCIONALES_FORMATO",
    })
    .optional(),
  // Los mismos mínimos que exige la base (schemas/perfilSchema.js)
  horas: zod
    .number({ error: faltaOTipo("PERFIL_HORAS_REQUERIDAS", "ARGUMENTO_INVALIDO") })
    .min(0, "ARGUMENTO_INVALIDO"),
  tipoDeCompromiso: zod.enum(TipoCompromiso, {
    error: faltaOValor("PERFIL_TIPO_COMPROMISO_REQUERIDO", "PERFIL_TIPO_COMPROMISO_FORMATO"),
  }),
  modalidadDeColaboracion: zod.enum(ModalidadColaboracion, {
    error: faltaOValor("PERFIL_MODALIDAD_REQUERIDA", "PERFIL_MODALIDAD_FORMATO"),
  }),
  cantidadMaxima: zod
    .number({ error: "ARGUMENTO_INVALIDO" })
    .min(1, "ARGUMENTO_INVALIDO")
    .optional(),
});

export const urlDonacionesSchema = zod
  .string({ error: "PROYECTO_URL_DONACIONES_INVALIDA" })
  .nullable()
  .optional()
  .refine(
    (val) => {
      if (val === undefined || val === null || val === "") return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "PROYECTO_URL_DONACIONES_INVALIDA" },
  );

const proyectoSchema = zod.object({
  titulo: zod
    .string({ error: faltaOTipo("PROYECTO_TITULO_REQUERIDO", "ARGUMENTO_INVALIDO") })
    .min(1, "PROYECTO_TITULO_REQUERIDO"),
  descripcion: zod
    .string({ error: faltaOTipo("PROYECTO_DESCRIPCION_REQUERIDA", "ARGUMENTO_INVALIDO") })
    .min(1, "PROYECTO_DESCRIPCION_REQUERIDA"),
  // NUEVO: array de perfiles, con al menos uno
  perfiles: zod
    .array(perfilSchema, { error: "PROYECTO_PERFILES_REQUERIDOS" })
    .min(1, "PROYECTO_PERFILES_REQUERIDOS"),
  colectivo: zod.string({
    error: faltaOTipo("PROYECTO_COLECTIVO_REQUERIDO", "PROYECTO_COLECTIVO_FORMATO"),
  }),
  urlSistema: zod
    .string({ error: "PROYECTO_URL_SISTEMA_INVALIDA" })
    // esUrlValida y no .url(): zod usa URL.canParse, que en Node 22 llega a rechazar dominios con ñ
    .refine(esUrlValida, "PROYECTO_URL_SISTEMA_INVALIDA"),
  fechaCierre: fechaSchema.optional(),
  fechaLimiteBusqueda: fechaSchema.optional(),
  urlDonaciones: urlDonacionesSchema,
});

export const proyectoActualizacionSchema = zod
  .strictObject(
    {
      finalizado: zod.literal(true, { error: "ARGUMENTO_INVALIDO" }).optional(),
      fechaCierre: fechaSchema.nullable().optional(),
      urlDonaciones: urlDonacionesSchema,
    },
    { error: "ARGUMENTO_INVALIDO" },
  )
  .refine((datos) => Object.keys(datos).length > 0, {
    message: "ARGUMENTO_INVALIDO",
  });

/**
 * Valida el body de POST /proyectos: datos del proyecto y al menos un perfil.
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @throws {import("../../errors/appError.js").AppError} 400 con el error del catálogo que indique zod.
 */
const validarProyecto = (req, res, next) => {
  const resultado = proyectoSchema.safeParse(req.body);

  if (!resultado.success) {
    throw errorDeValidacion(resultado.error);
  }

  next();
};

/**
 * Valida el body de PATCH /proyectos/:id (solo finalizado, fechaCierre y urlDonaciones; al menos
 * uno) y reemplaza req.body por los datos parseados.
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @throws {import("../../errors/appError.js").AppError} 400 con el error del catálogo que indique zod.
 */
export const validarActualizacionProyecto = (req, res, next) => {
  const resultado = proyectoActualizacionSchema.safeParse(req.body);

  if (!resultado.success) {
    throw errorDeValidacion(resultado.error);
  }

  req.body = resultado.data;
  next();
};

export { validarActualizacionProyecto as validarActualizacion };
export default validarProyecto;
