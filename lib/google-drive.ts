import fs from "node:fs";
import path from "node:path";
import { google } from "googleapis";

const credentialsPath = path.join(process.cwd(), "credentials.json");
const tokenPath = path.join(process.cwd(), "token.json");

export function getDrive() {
  const credentials = JSON.parse(
    fs.readFileSync(credentialsPath, "utf8")
  );

  const token = JSON.parse(
    fs.readFileSync(tokenPath, "utf8")
  );

  const config = credentials.installed ?? credentials.web;

  const auth = new google.auth.OAuth2(
    config.client_id,
    config.client_secret,
    config.redirect_uris?.[0]
  );

  auth.setCredentials({
    access_token: token.access_token ?? token.token,
    refresh_token: token.refresh_token,
    scope: Array.isArray(token.scopes)
      ? token.scopes.join(" ")
      : token.scope,
    token_type: token.token_type ?? "Bearer",
    expiry_date: token.expiry
      ? Date.parse(token.expiry)
      : undefined,
  });

  return google.drive({
    version: "v3",
    auth,
  });
}
