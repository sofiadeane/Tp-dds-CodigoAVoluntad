import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import { KID_DE_PRUEBA } from "../../setup/keycloakDePrueba.js";

/**
 * Firma un token como lo haría Keycloak, con la clave del JWKS de prueba (globalSetup).
 * @param {{ keycloakId?: string, roles?: string[], clavePrivada?: string }} datos
 *   `clavePrivada` solo se pasa para falsificar un token: el resto queda igual al de Keycloak.
 * @returns {string}
 */
export function tokenDe({
  keycloakId = randomUUID(),
  roles = [],
  clavePrivada = process.env.KEYCLOAK_TEST_PRIVATE_KEY,
} = {}) {
  return jwt.sign({ sub: keycloakId, realm_access: { roles } }, clavePrivada, {
    algorithm: "RS256",
    keyid: KID_DE_PRUEBA,
    issuer: process.env.KEYCLOAK_ISSUER,
    expiresIn: "1h",
  });
}

/**
 * Header Authorization para actuar como esa colaboradora o colectivo (creados con keycloackId).
 * @param {{ keycloackId: string }} cuenta
 * @returns {{ Authorization: string }}
 */
export function authDe(cuenta) {
  return { Authorization: `Bearer ${tokenDe({ keycloakId: cuenta.keycloackId })}` };
}

/**
 * Header Authorization de alguien del equipo administrativo (rol admin de Keycloak).
 * @returns {{ Authorization: string }}
 */
export function authAdmin() {
  return { Authorization: `Bearer ${tokenDe({ roles: ["admin"] })}` };
}

/**
 * Header Authorization de un usuario de Keycloak que todavía no tiene cuenta en la plataforma.
 * @param {string} [keycloakId]
 * @returns {{ Authorization: string }}
 */
export function authSinCuenta(keycloakId) {
  return { Authorization: `Bearer ${tokenDe({ keycloakId })}` };
}
