import { AppError } from "../errors/appError.js";
import ErrorCatalog from "../errors/errorCatalog.js";

// zod pide el código de error con una función que recibe el problema encontrado; en
// `problema.input` está el dato que llegó. Estas dos funciones la arman según ese dato.

/**
 * Para textos, números y listas: distingue si el campo no vino o si vino con otro tipo de dato.
 * @param {string} codigoSiFalta
 * @param {string} codigoSiEsOtroTipo
 * @returns {(problema: { input?: unknown }) => string}
 */
export const faltaOTipo = (codigoSiFalta, codigoSiEsOtroTipo) => (problema) =>
  problema.input === undefined ? codigoSiFalta : codigoSiEsOtroTipo;

/**
 * Para campos con una lista de valores permitidos (enum): distingue si no vino un valor o si
 * vino uno que no está en la lista.
 * @param {string} codigoSiFalta
 * @param {string} codigoSiNoEstaEnLaLista
 * @returns {(problema: { input?: unknown }) => string}
 */
export const faltaOValor = (codigoSiFalta, codigoSiNoEstaEnLaLista) => (problema) =>
  ["string", "number"].includes(typeof problema.input) ? codigoSiNoEstaEnLaLista : codigoSiFalta;

/**
 * Pasa una validación fallida de zod al error 400 que responde la API. Mira solo el primer
 * problema: su `message` es el código del catálogo que eligió el schema. Si el schema no eligió
 * ninguno (o eligió el genérico), responde ARGUMENTO_INVALIDO con el nombre del campo.
 * @param {import("zod").ZodError} errorDeZod
 * @param {any} [dato] Lo que va en el mensaje, si el error del catálogo lo pide (ej. un máximo).
 * @returns {AppError}
 */
export function errorDeValidacion(errorDeZod, dato) {
  const { message: codigo, path } = errorDeZod.issues[0];

  if (codigo === "ARGUMENTO_INVALIDO" || !ErrorCatalog[codigo]) {
    // path es el camino hasta el campo: ["perfiles", 0, "horas"] → "perfiles.0.horas".
    // Vacío quiere decir que lo que está mal es el body entero.
    return new AppError(ErrorCatalog.ARGUMENTO_INVALIDO, 400, path.join(".") || "body");
  }

  return new AppError(ErrorCatalog[codigo], 400, dato);
}
