import { NextResponse } from "next/server";
import { getDrive } from "@/lib/google-drive";

const UFS_OFICIAIS = new Set([
  "AC", "AL", "AP", "AM", "BA", "CE", "DF",
  "ES", "GO", "MA", "MT", "MS", "MG", "PA",
  "PB", "PR", "PE", "PI", "RJ", "RN", "RS",
  "RO", "RR", "SC", "SP", "SE", "TO",
]);

export async function GET() {
  try {
    const drive = getDrive();

    const raizId = process.env.DRIVE_ROOT_FOLDER_ID;

    if (!raizId) {
      throw new Error("DRIVE_ROOT_FOLDER_ID não configurado.");
    }

    const resposta = await drive.files.list({
      q: [
        `'${raizId}' in parents`,
        `mimeType = 'application/vnd.google-apps.folder'`,
        `trashed = false`,
      ].join(" and "),
      fields: "files(id,name)",
      orderBy: "name",
      pageSize: 100,
    });

    const ufs = (resposta.data.files ?? [])
      .filter(
        (item) =>
          item.name &&
          item.id &&
          UFS_OFICIAIS.has(item.name)
      )
      .map((item) => ({
        id: item.id,
        sigla: item.name,
      }));

    return NextResponse.json({
      total: ufs.length,
      ufs,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        erro: "Não foi possível consultar o Google Drive.",
      },
      {
        status: 500,
      }
    );
  }
}
