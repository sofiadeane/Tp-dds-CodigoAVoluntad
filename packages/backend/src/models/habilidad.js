import Lodash from "lodash";

/**
 * Código de una habilidad: su título en snake_case. Queda vacío si no tiene letras ni números.
 * @param {string} titulo
 * @returns {string}
 */
export const codigoDeHabilidad = (titulo) => Lodash.snakeCase(titulo);

/**
 * Habilidad de desarrollo (la precarga el equipo administrativo). Su código es el título
 * normalizado en snake_case: "Desarrollo Web React" → "desarrollo_web_react".
 */
export class Habilidad {
  /**
   * @param {string} titulo
   * @param {string} descripcion
   */
  constructor(titulo, descripcion) {
    /** @type {string | null} */
    this.id = null;
    this.titulo = titulo;
    this.codigo = codigoDeHabilidad(titulo);
    this.descripcion = descripcion;
  }
}
