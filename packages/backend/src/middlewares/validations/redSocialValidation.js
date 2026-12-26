import { z as zod } from "zod";
import { TipoRedSocial, esUrlValida } from "../../models/redSocial.js";
import { faltaOTipo, faltaOValor } from "../../utils/erroresZod.js";

export const redSocialSchema = zod.object({
  tipo: zod.preprocess(
    (valor) => (typeof valor === "string" ? valor.trim().toLowerCase() : valor),
    zod.enum(TipoRedSocial, {
      error: faltaOValor("RED_SOCIAL_TIPO_REQUERIDO", "RED_SOCIAL_TIPO_INVALIDO"),
    }),
  ),
  url: zod
    .string({ error: faltaOTipo("RED_SOCIAL_URL_REQUERIDA", "RED_SOCIAL_URL_INVALIDA") })
    .trim()
    .min(1, "RED_SOCIAL_URL_REQUERIDA")
    .refine((val) => esUrlValida(val), {
      message: "RED_SOCIAL_URL_INVALIDA",
    }),
});

export const redesSocialesArraySchema = zod
  .array(redSocialSchema, { error: "RED_SOCIAL_FORMATO" })
  .refine(
    (redes) => {
      const tipos = redes.map((r) =>
        typeof r.tipo === "string" ? r.tipo.trim().toLowerCase() : r.tipo,
      );
      return new Set(tipos).size === tipos.length;
    },
    { message: "RED_SOCIAL_TIPO_DUPLICADO" },
  );
