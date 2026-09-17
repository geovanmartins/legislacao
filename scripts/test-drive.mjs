import fs from "node:fs";
import { google } from "googleapis";

const credentials = JSON.parse(
  fs.readFileSync("credentials.json", "utf8")
);

const token = JSON.parse(
  fs.readFileSync("token.json", "utf8")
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

const drive = google.drive({
  version: "v3",
  auth,
});

const nomeRaiz = "Legislação - Valorização - MEC";

const raiz = await drive.files.list({
  q: [
    `'root' in parents`,
    `name = '${nomeRaiz}'`,
    `mimeType = 'application/vnd.google-apps.folder'`,
    `trashed = false`,
  ].join(" and "),
  fields: "files(id,name)",
});

if (!raiz.data.files?.length) {
  console.log("Pasta raiz não encontrada.");
  process.exit(1);
}

const pasta = raiz.data.files[0];

console.log("Pasta encontrada:");
console.log(pasta.name);
console.log("ID:", pasta.id);

const filhos = await drive.files.list({
  q: [
    `'${pasta.id}' in parents`,
    `mimeType = 'application/vnd.google-apps.folder'`,
    `trashed = false`,
  ].join(" and "),
  fields: "files(id,name)",
  orderBy: "name",
  pageSize: 100,
});

console.log("\nPastas encontradas:");
for (const item of filhos.data.files ?? []) {
  console.log("-", item.name);
}

console.log(
  "\nTotal:",
  filhos.data.files?.length ?? 0
);
