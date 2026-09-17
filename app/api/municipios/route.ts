import { NextRequest, NextResponse } from "next/server";
import { getDrive } from "@/lib/google-drive";

const UFS_OFICIAIS = new Set([
  "AC", "AL", "AP", "AM", "BA", "CE", "DF",
  "ES", "GO", "MA", "MT", "MS", "MG", "PA",
  "PB", "PR", "PE", "PI", "RJ", "RN", "RS",
  "RO", "RR", "SC", "SP", "SE", "TO",
]);

export async function GET(request: NextRequest) {
  try {
    const uf = request.nextUrl.searchParams
      .get("uf")
      ?.trim()
      .toUpperCase();

    if (!uf || !UFS_OFICIAIS.has(uf)) {
      return NextResponse.json(
        { erro: "UF inválida." },
        { status: 400 }
      );
    }

    const raizId = process.env.DRIVE_ROOT_FOLDER_ID;

    if (!raizId) {
      throw new Error(
        "DRIVE_ROOT_FOLDER_ID não configurado."
      );
    }

    const drive = getDrive();

    // Localiza a pasta da UF
    const respostaUf = await drive.files.list({
      q: [
        `'${raizId}' in parents`,
        `name = '${uf}'`,
        `mimeType = 'application/vnd.google-apps.folder'`,
        `trashed = false`,
      ].join(" and "),
      fields: "files(id,name)",
      pageSize: 10,
    });

    const pastaUf = respostaUf.data.files?.[0];

    if (!pastaUf?.id) {
      return NextResponse.json(
        { erro: `Pasta da UF ${uf} não encontrada.` },
        { status: 404 }
      );
    }

    // Lista municípios dentro da UF
    const resposta = await drive.files.list({
      q: [
        `'${pastaUf.id}' in parents`,
        `mimeType = 'application/vnd.google-apps.folder'`,
        `trashed = false`,
      ].join(" and "),
      fields: "files(id,name)",
      orderBy: "name",
      pageSize: 1000,
    });

    const municipios = (resposta.data.files ?? [])
      .filter(
        (item) =>
          Boolean(item.id) &&
          Boolean(item.name)
      )
      .map((item) => ({
        id: item.id,
        nome: item.name,
      }));

    return NextResponse.json({
      uf,
      total: municipios.length,
      municipios,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        erro: "Não foi possível consultar os municípios.",
      },
      {
        status: 500,
      }
    );
  }
}
