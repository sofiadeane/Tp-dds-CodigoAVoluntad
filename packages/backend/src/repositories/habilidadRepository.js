import { AppError } from "../errors/appError.js";
import ErrorCatalog from "../errors/errorCatalog.js";
import { HabilidadModel } from "../schemas/habilidadSchema.js";
import { esClaveDuplicada } from "./claveDuplicada.js";

/** @typedef {import("../types.js").HabilidadGuardada} HabilidadGuardada */
/** @typedef {import("../models/habilidad.js").Habilidad} Habilidad */

/** Acceso a la colección de habilidades (las precarga el equipo administrativo). */
export class HabilidadRespository {
  constructor() {
    this.model = HabilidadModel;
  }

  /**
   * Guarda una habilidad nueva.
   * @param {Habilidad} habilidad
   * @returns {Promise<import("mongoose").Document & HabilidadGuardada>} El documento de mongoose (sin lean).
   * @throws {AppError} 409 si ya hay una con el mismo código; el mensaje dice su id.
   */
  async guardar(habilidad) {
    try {
      const nuevaHabilidad = new this.model(habilidad);
      return await nuevaHabilidad.save();
    } catch (error) {
      if (!esClaveDuplicada(error, "codigo")) throw error;
      const existente = await this.obtenerPorCodigo(habilidad.codigo);
      throw new AppError(ErrorCatalog.HABILIDAD_YA_EXISTE, 409, existente?._id);
    }
  }

  /**
   * Trae todas las habilidades.
   * @returns {Promise<HabilidadGuardada[]>}
   */
  async obtenerTodas() {
    return await this.model.find().lean();
  }

  /**
   * Busca una habilidad por id.
   * @param {import("../types.js").Id} id
   * @returns {Promise<HabilidadGuardada | null>}
   */
  async obtenerPorId(id) {
    return await this.model.findById(id).lean();
  }

  /**
   * Busca una habilidad por código (título en snake_case).
   * @param {string} codigo
   * @returns {Promise<HabilidadGuardada | null>}
   */
  async obtenerPorCodigo(codigo) {
    return await this.model.findOne({ codigo }).lean();
  }

  /**
   * Trae las habilidades cuyos códigos estén en la lista.
   * @param {string[]} codigos
   * @returns {Promise<HabilidadGuardada[]>}
   */
  async obtenerPorCodigos(codigos) {
    return await this.model.find({ codigo: { $in: codigos } }).lean();
  }
}
