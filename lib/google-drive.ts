import fs from "node:fs";
import path from "node:path";
import { google } from "googleapis";

export function getDrive() {
  let clientId = process.env.GOOGLE_CLIENT_ID;
  let clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  let refreshToken = process.env.GOOGLE_REFRESH_TOKEN;

  // Ambiente local: continua usando os arquivos existentes
  if (!clientId || !clientSecret || !refreshToken) {
    const credentialsPath = path.join(
      process.cwd(),
      "credentials.json"
    );

    const tokenPath = path.join(
      process.cwd(),
      "token.json"
    );

    const credentials = JSON.parse(
      fs.readFileSync(credentialsPath, "utf8")
    );

    const token = JSON.parse(
      fs.readFileSync(tokenPath, "utf8")
    );

    const config =
      credentials.installed ?? credentials.web;

    clientId = config.client_id;
    clientSecret = config.client_secret;
    refreshToken = token.refresh_token;
  }

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error(
      "Credenciais do Google Drive não configuradas."
    );
  }

  const auth = new google.auth.OAuth2(
    clientId,
    clientSecret
  );

  auth.setCredentials({
    refresh_token: refreshToken,
  });

  return google.drive({
    version: "v3",
    auth,
  });
}
