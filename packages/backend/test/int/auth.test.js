import request from "supertest";
import { generateKeyPairSync } from "node:crypto";
import { app } from "./utils/app.js";
import { usarBaseDeDatos } from "../utils/db.js";
import { tokenDe } from "./utils/auth.js";

usarBaseDeDatos();

const pedirEstado = (token) =>
  request(app).get("/auth/estado").set("Authorization", `Bearer ${token}`);

// Cualquiera puede armar un token que diga "soy admin"; lo que no puede es firmarlo con la clave
// privada de Keycloak. Los dos tests usan el mismo token y solo cambia la clave con que se firma:
// así, si el segundo recibe 401, es por la firma y no por otro motivo.
describe("Firma del token (HTTP)", () => {
  test("acepta un token de admin firmado con la clave de Keycloak", async () => {
    // Preparación
    const token = tokenDe({ roles: ["admin"] });

    // Ejecución
    const respuesta = await pedirEstado(token);

    // Validación
    expect(respuesta.status).toBe(200);
    expect(respuesta.body.rol).toBe("adm");
  });

  test("responde 401 a un token de admin firmado con otra clave", async () => {
    // Preparación: un par de claves propio, como el que podría generar cualquiera
    const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
    const clavePrivada = privateKey.export({ format: "pem", type: "pkcs8" });
    const tokenFalsificado = tokenDe({ roles: ["admin"], clavePrivada });

    // Ejecución
    const respuesta = await pedirEstado(tokenFalsificado);

    // Validación
    expect(respuesta.status).toBe(401);
    expect(respuesta.body.rol).toBeUndefined();
  });
});
