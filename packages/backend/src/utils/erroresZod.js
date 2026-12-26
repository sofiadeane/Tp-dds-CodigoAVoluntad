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
