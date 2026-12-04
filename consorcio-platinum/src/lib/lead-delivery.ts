const endpoint = "https://gestao-sites-two.vercel.app/api/leads/forms/hirayama-corretora";
const formId = "contato_consorcio_hirayama";
const campaignKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];

export interface LeadData {
  nome: string;
  email: string;
  telefone?: string;
  empresa?: string;
  cargo?: string;
  mensagem?: string;
  quantidadeCartoes?: string;
  principalDor?: string;
  tipoConsorcio?: string;
  principalObjetivo?: string;
  origem?: string;
  metadata?: Record<string, unknown>;
}

export function leadFields(lead: LeadData, page?: URL, referrer?: string) {
  const fields: Record<string, string> = {
    nome: lead.nome,
    email: lead.email,
    origem: lead.origem || "formulario_site",
    page_path: page?.pathname || "/consorcio/",
  };
  const metadata = lead.metadata;
  const inputs = {
    telefone: lead.telefone,
    empresa: lead.empresa,
    cargo: lead.cargo,
    mensagem: lead.mensagem,
    quantidade_cartoes: lead.quantidadeCartoes,
    principal_dor: lead.principalDor,
    tipo_consorcio: lead.tipoConsorcio,
    principal_objetivo: lead.principalObjetivo,
    tipo_imovel: metadata?.tipoImovel,
    valor_desejado: metadata?.valorDesejado,
    regiao: metadata?.regiao,
    tipo_veiculo: metadata?.tipoVeiculo,
    novo_ou_usado: metadata?.novoOuUsado,
    valor_aproximado: metadata?.valorAproximado,
    prazo_desejado: metadata?.prazoDesejado,
    objetivo_investimento: metadata?.objetivoInvestimento,
    material: metadata?.material,
    product: metadata?.product,
    channel: metadata?.channel,
  };
  for (const [key, value] of Object.entries(inputs)) {
    if (typeof value === "string" && value.trim()) fields[key] = value;
  }
  for (const key of campaignKeys) {
    const value = page?.searchParams.get(key)?.trim();
    if (value) fields[key] = value.slice(0, 120);
  }
  if (referrer) {
    try {
      const address = new URL(referrer);
      if (address.protocol === "https:" || address.protocol === "http:") fields.referrer_domain = address.hostname;
    } catch { /* A reference is optional. */ }
  }
  return fields;
}

export function createLeadSender(request = fetch) {
  let attempt: { signature: string; id: string } | undefined;
  return async (fields: Record<string, string>) => {
    const signature = JSON.stringify(fields);
    if (attempt?.signature !== signature) attempt = { signature, id: crypto.randomUUID() };
    const response = await request(endpoint, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ formId, submissionId: attempt.id, fields }),
    });
    if (!response.ok || (await response.json().catch(() => null))?.accepted !== true) return false;
    attempt = undefined;
    return true;
  };
}
