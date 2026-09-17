import { NextRequest, NextResponse } from "next/server";
import { getDrive } from "@/lib/google-drive";

const UFS_OFICIAIS = new Set([
  "AC", "AL", "AP", "AM", "BA", "CE", "DF",
  "ES", "GO", "MA", "MT", "MS", "MG", "PA",
  "PB", "PR", "PE", "PI", "RJ", "RN", "RS",
  "RO", "RR", "SC", "SP", "SE", "TO",
]);

function escaparDrive(valor: string) {
  return valor
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'");
}

export async function GET(request: NextRequest) {
  try {
    const uf = request.nextUrl.searchParams
      .get("uf")
      ?.trim()
      .toUpperCase();

    const municipio = request.nextUrl.searchParams
      .get("municipio")
      ?.trim();

    if (!uf || !UFS_OFICIAIS.has(uf)) {
      return NextResponse.json(
        { erro: "UF inválida." },
        { status: 400 }
      );
    }

    if (!municipio) {
      return NextResponse.json(
        { erro: "Município não informado." },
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

    // --------------------------------------------------
    // LOCALIZA A UF
    // --------------------------------------------------

    const respostaUf = await drive.files.list({
      q: [
        `'${raizId}' in parents`,
        `name = '${escaparDrive(uf)}'`,
        `mimeType = 'application/vnd.google-apps.folder'`,
        `trashed = false`,
      ].join(" and "),
      fields: "files(id,name)",
      pageSize: 10,
    });

    const pastaUf = respostaUf.data.files?.[0];

    if (!pastaUf?.id) {
      return NextResponse.json(
        { erro: `UF ${uf} não encontrada.` },
        { status: 404 }
      );
    }

    // --------------------------------------------------
    // LOCALIZA O MUNICÍPIO
    // --------------------------------------------------

    const respostaMunicipio = await drive.files.list({
      q: [
        `'${pastaUf.id}' in parents`,
        `name = '${escaparDrive(municipio)}'`,
        `mimeType = 'application/vnd.google-apps.folder'`,
        `trashed = false`,
      ].join(" and "),
      fields: "files(id,name)",
      pageSize: 10,
    });

    const pastaMunicipio =
      respostaMunicipio.data.files?.[0];

    if (!pastaMunicipio?.id) {
      return NextResponse.json(
        {
          erro: `Município ${municipio} não encontrado em ${uf}.`,
        },
        { status: 404 }
      );
    }

    // --------------------------------------------------
    // LOCALIZA PCCR E NORMATIVOS
    // --------------------------------------------------

    const respostaCategorias =
      await drive.files.list({
        q: [
          `'${pastaMunicipio.id}' in parents`,
          `mimeType = 'application/vnd.google-apps.folder'`,
          `trashed = false`,
        ].join(" and "),
        fields: "files(id,name)",
        pageSize: 100,
      });

    const categorias =
      respostaCategorias.data.files ?? [];

    const resultado = [];

    for (const categoria of categorias) {
      if (
        !categoria.id ||
        !categoria.name ||
        !["PCCR", "Normativos"].includes(
          categoria.name
        )
      ) {
        continue;
      }

      const respostaArquivos =
        await drive.files.list({
          q: [
            `'${categoria.id}' in parents`,
            `trashed = false`,
          ].join(" and "),
          fields:
            "files(id,name,mimeType,size,webViewLink,createdTime,modifiedTime)",
          orderBy: "name",
          pageSize: 1000,
        });

      const arquivos =
        (respostaArquivos.data.files ?? []).map(
          (arquivo) => ({
            id: arquivo.id,
            nome: arquivo.name,
            mimeType: arquivo.mimeType,
            tamanho: arquivo.size
              ? Number(arquivo.size)
              : null,
            linkDrive:
              arquivo.webViewLink ?? null,
            criadoEm:
              arquivo.createdTime ?? null,
            atualizadoEm:
              arquivo.modifiedTime ?? null,
          })
        );

      resultado.push({
        categoria: categoria.name,
        total: arquivos.length,
        arquivos,
      });
    }

    const totalArquivos = resultado.reduce(
      (total, grupo) =>
        total + grupo.total,
      0
    );

    return NextResponse.json({
      uf,
      municipio,
      total: totalArquivos,
      categorias: resultado,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        erro: "Não foi possível consultar os documentos.",
      },
      { status: 500 }
    );
  }
}
