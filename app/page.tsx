"use client";

import { useEffect, useState } from "react";

type Uf = {
  id: string;
  sigla: string;
};

type Municipio = {
  id: string;
  nome: string;
};

type Arquivo = {
  id: string;
  nome: string;
  mimeType: string;
  tamanho: number | null;
  linkDrive: string | null;
  criadoEm: string | null;
  atualizadoEm: string | null;
};

type Categoria = {
  categoria: string;
  total: number;
  arquivos: Arquivo[];
};

type Resultado = {
  uf: string;
  municipio: string;
  total: number;
  categorias: Categoria[];
};

function formatarTamanho(bytes: number | null) {
  if (!bytes) return "";

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function extensao(nome: string) {
  const partes = nome.split(".");

  if (partes.length < 2) {
    return "ARQUIVO";
  }

  return partes.at(-1)?.toUpperCase() ?? "ARQUIVO";
}

export default function Home() {
  const [ufs, setUfs] = useState<Uf[]>([]);
  const [municipios, setMunicipios] = useState<Municipio[]>([]);

  const [uf, setUf] = useState("");
  const [municipio, setMunicipio] = useState("");

  const [resultado, setResultado] =
    useState<Resultado | null>(null);

  const [carregandoMunicipios, setCarregandoMunicipios] =
    useState(false);

  const [buscando, setBuscando] =
    useState(false);

  const [erro, setErro] =
    useState("");

  useEffect(() => {
    async function carregarUfs() {
      try {
        const resposta = await fetch("/api/ufs");
        const dados = await resposta.json();

        setUfs(dados.ufs ?? []);
      } catch {
        setErro(
          "Não foi possível carregar os estados."
        );
      }
    }

    carregarUfs();
  }, []);

  async function trocarUf(novaUf: string) {
    setUf(novaUf);
    setMunicipio("");
    setMunicipios([]);
    setResultado(null);
    setErro("");

    if (!novaUf) {
      return;
    }

    setCarregandoMunicipios(true);

    try {
      const resposta = await fetch(
        `/api/municipios?uf=${encodeURIComponent(
          novaUf
        )}`
      );

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          dados.erro ??
            "Erro ao carregar municípios."
        );
      }

      setMunicipios(
        dados.municipios ?? []
      );
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Erro ao carregar municípios."
      );
    } finally {
      setCarregandoMunicipios(false);
    }
  }

  async function buscar() {
    if (!uf || !municipio) {
      return;
    }

    setBuscando(true);
    setResultado(null);
    setErro("");

    try {
      const resposta = await fetch(
        `/api/documentos?uf=${encodeURIComponent(
          uf
        )}&municipio=${encodeURIComponent(
          municipio
        )}`
      );

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          dados.erro ??
            "Erro ao consultar documentos."
        );
      }

      setResultado(dados);
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Erro ao consultar documentos."
      );
    } finally {
      setBuscando(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f4f7fb] text-slate-950">
      <section className="border-b border-slate-200/80 bg-[radial-gradient(circle_at_top_left,_#edf5ff_0%,_#ffffff_42%,_#ffffff_100%)]">
        <div className="mx-auto max-w-7xl px-6 py-14 md:py-16">
          <span className="inline-flex rounded-full border border-blue-100 bg-blue-50/80 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#245b8f]">
            Acervo legislativo
          </span>

          <h1 className="mt-5 text-3xl font-semibold tracking-[-0.035em] text-[#172033] md:text-[42px] md:leading-[1.08]">
            Legislação - Valorização
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-500 md:text-[15px]">
            Consulte planos de carreira,
            PCCR e demais normativos
            organizados por estado e município.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-9 md:py-10">
        <div className="rounded-[24px] border border-slate-200/80 bg-white p-5 shadow-[0_18px_55px_-35px_rgba(15,23,42,0.28)] md:p-7">
          <div className="grid gap-5 md:grid-cols-[190px_1fr_auto]">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Estado
              </label>

              <select
                value={uf}
                onChange={(event) =>
                  trocarUf(event.target.value)
                }
                className="h-12 w-full rounded-2xl border border-slate-200 bg-[#fbfcfe] px-4 text-sm font-medium text-slate-700 outline-none transition duration-200 hover:border-slate-300 focus:border-[#356f9f] focus:bg-white focus:ring-4 focus:ring-blue-50"
              >
                <option value="">
                  Selecione
                </option>

                {ufs.map((item) => (
                  <option
                    key={item.id}
                    value={item.sigla}
                  >
                    {item.sigla}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Município
              </label>

              <select
                value={municipio}
                disabled={
                  !uf ||
                  carregandoMunicipios
                }
                onChange={(event) => {
                  setMunicipio(
                    event.target.value
                  );
                  setResultado(null);
                }}
                className="h-12 w-full rounded-2xl border border-slate-200 bg-[#fbfcfe] px-4 text-sm font-medium text-slate-700 outline-none transition duration-200 hover:border-slate-300 disabled:bg-slate-100 disabled:text-slate-400 focus:border-[#356f9f] focus:bg-white focus:ring-4 focus:ring-blue-50"
              >
                <option value="">
                  {carregandoMunicipios
                    ? "Carregando..."
                    : "Selecione o município"}
                </option>

                {municipios.map((item) => (
                  <option
                    key={item.id}
                    value={item.nome}
                  >
                    {item.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={buscar}
                disabled={
                  !uf ||
                  !municipio ||
                  buscando
                }
                className="h-12 w-full rounded-2xl bg-[#183b59] px-7 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(24,59,89,0.8)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#22557f] disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none md:w-auto"
              >
                {buscando
                  ? "Buscando..."
                  : "Buscar documentos"}
              </button>
            </div>
          </div>
        </div>

        {erro && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
            {erro}
          </div>
        )}

        {resultado && (
          <div className="mt-10">
            <div className="mb-7 flex flex-col justify-between gap-3 border-b border-slate-200 pb-6 md:flex-row md:items-end">
              <div>
                <p className="text-sm font-medium text-blue-700">
                  {resultado.uf}
                </p>

                <h2 className="mt-1 text-2xl font-semibold tracking-[-0.025em] text-[#172033]">
                  {resultado.municipio}
                </h2>
              </div>

              <p className="text-sm text-slate-500">
                {resultado.total}{" "}
                {resultado.total === 1
                  ? "documento encontrado"
                  : "documentos encontrados"}
              </p>
            </div>

            {resultado.total === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <p className="font-medium text-slate-700">
                  Nenhum documento encontrado.
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Não existem arquivos disponíveis
                  para este município.
                </p>
              </div>
            ) : (
              <div className="space-y-8">
                {resultado.categorias.map(
                  (grupo) => (
                    <section
                      key={grupo.categoria}
                    >
                      <div className="mb-3 flex items-center gap-3">
                        <h3 className="text-lg font-semibold tracking-[-0.015em] text-[#172033]">
                          {grupo.categoria}
                        </h3>

                        <span className="rounded-full bg-[#eaf1f7] px-2.5 py-1 text-[11px] font-bold text-[#365d7a]">
                          {grupo.total}
                        </span>
                      </div>

                      <div className="overflow-hidden rounded-[22px] border border-slate-200/80 bg-white shadow-[0_14px_40px_-32px_rgba(15,23,42,0.28)]">
                        {grupo.arquivos.map(
                          (arquivo, index) => (
                            <div
                              key={arquivo.id}
                              className={`flex flex-col gap-4 p-5 transition duration-200 hover:bg-[#f8fafc] md:flex-row md:items-center md:justify-between ${
                                index !== 0
                                  ? "border-t border-slate-100"
                                  : ""
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-3">
                                  <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-[#49657c]">
                                    {extensao(
                                      arquivo.nome
                                    )}
                                  </span>

                                  <p className="truncate text-sm font-semibold text-slate-800">
                                    {arquivo.nome}
                                  </p>
                                </div>

                                {arquivo.tamanho && (
                                  <p className="mt-2 text-xs text-slate-400">
                                    {formatarTamanho(
                                      arquivo.tamanho
                                    )}
                                  </p>
                                )}
                              </div>

                              {arquivo.linkDrive && (
                                <a
                                  href={
                                    arquivo.linkDrive
                                  }
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-[13px] font-semibold text-[#284d69] shadow-sm transition duration-200 hover:border-[#284d69] hover:bg-[#284d69] hover:text-white"
                                >
                                  Visualizar
                                </a>
                              )}
                            </div>
                          )
                        )}
                      </div>
                    </section>
                  )
                )}
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
