import request from "supertest";
import express from "express";
import { jest } from "@jest/globals";
import { app } from "./utils/app.js";
import { usarBaseDeDatos } from "../utils/db.js";
import { armarEscenario, idInexistente } from "../utils/escenarios.js";
import { buildApp } from "../../src/app.js";
import ErrorCatalog from "../../src/errors/errorCatalog.js";
import { authAdmin, authDe, authSinCuenta } from "./utils/auth.js";
import { usarHcaptchaSimulado } from "./utils/captcha.js";

// Lo que vale para toda la API: un pedido mal armado es un error de quien lo manda (4xx), y el
// 500 queda solo para las fallas nuestras. Los casos de cada campo están en el test de su recurso.
usarBaseDeDatos();
usarHcaptchaSimulado();

// Quién hace cada pedido: arma el header Authorization a partir del escenario
const cualquiera = () => ({});
const sinCuenta = () => authSinCuenta();
const colectivo = (e) => authDe(e.colectivo);
const persona = (e) => authDe(e.persona);
const admin = () => authAdmin();

// Todas las rutas que reciben un cuerpo en JSON. El body se valida antes de buscar el recurso, así
// que para :id alcanza con uno que no existe.
const RUTAS_CON_CUERPO = [
  ["post", "/habilidades", cualquiera],
  ["post", "/reportes", cualquiera],
  ["post", "/colectivos", sinCuenta],
  ["post", "/colaboradoras", sinCuenta],
  ["put", "/preferencias/accesibilidad", sinCuenta],
  ["patch", "/colectivos/:colectivoId", colectivo],
  ["patch", "/colaboradoras/:personaId", persona],
  ["post", "/proyectos", colectivo],
  ["patch", "/proyectos/:id", colectivo],
  ["post", "/proyectos/:id/perfiles", colectivo],
  ["patch", "/proyectos/:id/perfiles/:id", colectivo],
  ["post", "/proyectos/:id/logros", colectivo],
  ["patch", "/proyectos/:id/logros/:id", colectivo],
  ["post", "/proyectos/:id/perfiles/:id/postulaciones", persona],
  ["patch", "/postulaciones/:id", colectivo],
  ["post", "/mensajes", colectivo],
  ["patch", "/mensajes", persona],
  ["post", "/valoraciones", persona],
  ["post", "/colaboraciones/:id/denuncia", persona],
  ["patch", "/admin/denuncias/:id/estado", admin],
  ["patch", "/admin/reportes/:id/estado", admin],
];

describe("Datos inválidos (HTTP)", () => {
  test.each(RUTAS_CON_CUERPO)(
    "%s %s responde 400 si el cuerpo falta o no es un objeto",
    async (metodo, ruta, quien) => {
      // Preparación
      const e = await armarEscenario();
      const url = ruta
        .replace(":colectivoId", e.colectivoId)
        .replace(":personaId", e.personaId)
        .replaceAll(":id", idInexistente());

      // Ejecución
      const sinCuerpo = await request(app)[metodo](url).set(quien(e));
      const conLista = await request(app)[metodo](url).set(quien(e)).send([]);

      // Validación
      for (const respuesta of [sinCuerpo, conLista]) {
        expect(respuesta.status).toBe(400);
        expect(respuesta.body.message).not.toContain("undefined");
      }
    },
  );

  test("el error dice qué campo está mal, también adentro de una lista", async () => {
    // Preparación
    const e = await armarEscenario();

    // Ejecución
    const respuesta = await request(app)
      .patch(`/colaboradoras/${e.personaId}`)
      .set(authDe(e.persona))
      .send({ contactos: [{ tipo: "email", valor: "ada@mail.test" }, "no-es-un-contacto"] });

    // Validación
    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({
      code: ErrorCatalog.ARGUMENTO_INVALIDO.code,
      message: "El argumento contactos.1 es inválido",
    });
  });

  describe("pedidos que Express no puede leer", () => {
    const postHabilidad = () =>
      request(app).post("/habilidades").set("Content-Type", "application/json");

    test.each([
      ["400 si el JSON está mal escrito", 400, () => postHabilidad().send('{ "titulo": ')],
      ["413 si el cuerpo es enorme", 413, () => postHabilidad().send({ titulo: "x".repeat(2e5) })],
      [
        "415 si viene comprimido en un formato desconocido",
        415,
        () => postHabilidad().set("Content-Encoding", "zzz").send("{}"),
      ],
      ["400 si la URL está mal codificada", 400, () => request(app).get("/habilidades/%E0")],
    ])("responde %s", async (_caso, status, pedir) => {
      // Ejecución
      const respuesta = await pedir();

      // Validación
      expect(respuesta.status).toBe(status);
      expect(respuesta.body.code).toBe("ERR-VAL-009");
    });
  });

  // La contracara: si el error es nuestro, tiene que seguir siendo un 500 y no contar detalles
  test.each([
    ["un error común", new Error("clave de la base: 1234")],
    ["un error con statusCode 503", Object.assign(new Error("caído"), { statusCode: 503 })],
    ["otro servicio nos respondió 401", Object.assign(new Error("clave mala"), { status: 401 })],
  ])("una falla interna (%s) sigue respondiendo 500", async (_caso, error) => {
    // Preparación
    const registro = jest.spyOn(console, "error").mockImplementation(() => {});
    const rutaRota = express.Router().get("/rota", () => {
      throw error;
    });

    // Ejecución
    const respuesta = await request(buildApp([rutaRota])).get("/rota");

    // Validación
    expect(respuesta.status).toBe(500);
    expect(respuesta.body).toEqual(ErrorCatalog.ERROR_INTERNO);
    expect(registro).toHaveBeenCalledWith(error);
  });
});
