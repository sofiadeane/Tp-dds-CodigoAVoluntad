// Código con el que Mongo avisa que un guardado choca con un índice único
const CODIGO_CLAVE_DUPLICADA = 11000;

/**
 * Indica si Mongo rechazó un guardado porque otro documento ya tiene ese valor en `campo`.
 * Conviene mirar el rechazo y no preguntar antes si ya existe: entre la pregunta y el guardado
 * puede entrar otro pedido igual (por ejemplo, un doble clic).
 * @param {any} error Lo que lanzó mongoose al guardar.
 * @param {string} campo Campo con índice único.
 * @returns {boolean}
 */
export function esClaveDuplicada(error, campo) {
  // keyPattern es el índice que chocó, por ejemplo { codigo: 1 }
  return error.code === CODIGO_CLAVE_DUPLICADA && error.keyPattern?.[campo] !== undefined;
}
