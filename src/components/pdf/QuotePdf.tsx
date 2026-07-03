import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import React from "react";
import { formatChargeType } from "@/lib/formatters/charge-type";
import { formatCurrencyBRL } from "@/lib/formatters/currency";
import { formatDateBR } from "@/lib/formatters/date";
import type { Client } from "@/types/client";
import type { CompanySettings } from "@/types/company-settings";
import type { QuoteWithItems } from "@/types/quote";

export type QuotePdfProps = {
  company: CompanySettings | null;
  logoDataUrl?: string | null;
  quote: QuoteWithItems;
};

const styles = StyleSheet.create({
  page: {
    padding: 32,
    fontFamily: "Helvetica",
    fontSize: 9,
    color: "#0f172a",
    backgroundColor: "#ffffff"
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#dbe3ef",
    paddingBottom: 18,
    marginBottom: 18
  },
  companyBlock: {
    flex: 1,
    flexDirection: "row",
    gap: 12
  },
  logo: {
    width: 58,
    height: 58,
    objectFit: "contain",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 6,
    padding: 4
  },
  logoFallback: {
    width: 58,
    height: 58,
    borderWidth: 1,
    borderColor: "#dbe3ef",
    borderRadius: 6,
    backgroundColor: "#f8fafc",
    alignItems: "center",
    justifyContent: "center"
  },
  logoFallbackText: {
    fontSize: 16,
    fontWeight: 700,
    color: "#1d4ed8"
  },
  companyName: {
    fontSize: 15,
    fontWeight: 700,
    color: "#0f172a",
    marginBottom: 4
  },
  mutedLine: {
    color: "#475569",
    lineHeight: 1.35
  },
  quoteBox: {
    width: 170,
    borderWidth: 1,
    borderColor: "#dbe3ef",
    borderRadius: 6,
    padding: 10,
    backgroundColor: "#f8fafc"
  },
  quoteLabel: {
    fontSize: 8,
    color: "#64748b",
    textTransform: "uppercase",
    marginBottom: 2
  },
  quoteNumber: {
    fontSize: 16,
    fontWeight: 700,
    color: "#1d4ed8",
    marginBottom: 8
  },
  section: {
    marginBottom: 14
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: 700,
    color: "#0f172a",
    marginBottom: 7,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0"
  },
  grid: {
    flexDirection: "row",
    gap: 12
  },
  half: {
    flex: 1
  },
  panel: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 6,
    padding: 10,
    backgroundColor: "#ffffff"
  },
  title: {
    fontSize: 14,
    fontWeight: 700,
    marginBottom: 6
  },
  paragraph: {
    color: "#334155",
    lineHeight: 1.45
  },
  table: {
    borderWidth: 1,
    borderColor: "#dbe3ef",
    borderRadius: 6,
    overflow: "hidden"
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#0f172a",
    color: "#ffffff",
    fontSize: 8,
    fontWeight: 700
  },
  tableRow: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    minHeight: 30
  },
  tableCell: {
    padding: 6,
    lineHeight: 1.35
  },
  itemDescription: {
    width: "34%"
  },
  itemEnvironment: {
    width: "13%"
  },
  itemCharge: {
    width: "13%"
  },
  itemQuantity: {
    width: "10%",
    textAlign: "right"
  },
  itemUnit: {
    width: "14%",
    textAlign: "right"
  },
  itemTotal: {
    width: "16%",
    textAlign: "right",
    fontWeight: 700
  },
  totalsWrap: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "flex-end"
  },
  totalsBox: {
    width: 220,
    borderWidth: 1,
    borderColor: "#dbe3ef",
    borderRadius: 6,
    overflow: "hidden"
  },
  totalLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0"
  },
  grandTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: "#1d4ed8",
    color: "#ffffff",
    fontSize: 11,
    fontWeight: 700
  },
  acceptance: {
    borderWidth: 1,
    borderColor: "#dbe3ef",
    borderRadius: 6,
    padding: 10,
    marginTop: 4
  },
  signatures: {
    flexDirection: "row",
    gap: 18,
    marginTop: 24
  },
  signatureBox: {
    flex: 1,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: "#94a3b8",
    textAlign: "center",
    color: "#475569"
  },
  footer: {
    position: "absolute",
    left: 32,
    right: 32,
    bottom: 20,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    color: "#64748b",
    fontSize: 8,
    textAlign: "center"
  }
});

function valueOrDash(value: string | number | null | undefined) {
  return value === null || value === undefined || value === "" ? "-" : String(value);
}

function companyAddress(company: CompanySettings | null) {
  return [company?.address, company?.city, company?.state, company?.zip_code].filter(Boolean).join(" - ");
}

function clientAddress(client: Client | null | undefined) {
  return [client?.address, client?.city, client?.state, client?.zip_code].filter(Boolean).join(" - ");
}

function initials(name: string | null | undefined) {
  const parts = (name || "PO").trim().split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "PO";
}

export function QuotePdf({ company, logoDataUrl, quote }: QuotePdfProps) {
  const client = quote.clients;
  const sortedItems = [...(quote.quote_items ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  const footer = company?.default_footer_text || "Obrigado pela preferencia.";

  return (
    <Document author={company?.company_name ?? "PintaOS"} subject={`Orcamento ${quote.quote_number}`} title={`Orcamento ${quote.quote_number}`}>
      <Page size="A4" style={styles.page} wrap>
        <View style={styles.header} fixed>
          <View style={styles.companyBlock}>
            {logoDataUrl ? (
              <Image src={logoDataUrl} style={styles.logo} />
            ) : (
              <View style={styles.logoFallback}>
                <Text style={styles.logoFallbackText}>{initials(company?.company_name)}</Text>
              </View>
            )}
            <View>
              <Text style={styles.companyName}>{valueOrDash(company?.company_name)}</Text>
              <Text style={styles.mutedLine}>Responsavel: {valueOrDash(company?.responsible_name)}</Text>
              <Text style={styles.mutedLine}>WhatsApp: {valueOrDash(company?.phone)}</Text>
              <Text style={styles.mutedLine}>E-mail: {valueOrDash(company?.email)}</Text>
              {companyAddress(company) ? <Text style={styles.mutedLine}>{companyAddress(company)}</Text> : null}
            </View>
          </View>
          <View style={styles.quoteBox}>
            <Text style={styles.quoteLabel}>Orcamento</Text>
            <Text style={styles.quoteNumber}>{quote.quote_number}</Text>
            <Text style={styles.mutedLine}>Emissao: {formatDateBR(quote.issue_date)}</Text>
            <Text style={styles.mutedLine}>Validade: {quote.valid_until ? formatDateBR(quote.valid_until) : "-"}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dados do cliente</Text>
          <View style={styles.grid}>
            <View style={[styles.panel, styles.half]}>
              <Text style={styles.title}>{valueOrDash(client?.name)}</Text>
              <Text style={styles.mutedLine}>Documento: {valueOrDash(client?.document)}</Text>
              <Text style={styles.mutedLine}>Telefone: {valueOrDash(client?.phone)}</Text>
              <Text style={styles.mutedLine}>E-mail: {valueOrDash(client?.email)}</Text>
              <Text style={styles.mutedLine}>Endereco: {clientAddress(client) || "-"}</Text>
            </View>
            <View style={[styles.panel, styles.half]}>
              <Text style={styles.sectionTitle}>Dados da obra</Text>
              <Text style={styles.mutedLine}>Endereco: {valueOrDash(quote.work_address)}</Text>
              <Text style={styles.mutedLine}>Prazo estimado: {valueOrDash(quote.estimated_duration)}</Text>
              <Text style={styles.mutedLine}>Inicio estimado: {quote.estimated_start_date ? formatDateBR(quote.estimated_start_date) : "-"}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Resumo</Text>
          <View style={styles.panel}>
            <Text style={styles.title}>{quote.title}</Text>
            <Text style={styles.paragraph}>{valueOrDash(quote.description)}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Itens do orcamento</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader} fixed>
              <Text style={[styles.tableCell, styles.itemDescription]}>Descricao</Text>
              <Text style={[styles.tableCell, styles.itemEnvironment]}>Local</Text>
              <Text style={[styles.tableCell, styles.itemCharge]}>Cobranca</Text>
              <Text style={[styles.tableCell, styles.itemQuantity]}>Qtd.</Text>
              <Text style={[styles.tableCell, styles.itemUnit]}>Valor un.</Text>
              <Text style={[styles.tableCell, styles.itemTotal]}>Total</Text>
            </View>
            {sortedItems.map((item, index) => (
              <View key={item.id ?? index} style={styles.tableRow} wrap={false}>
                <Text style={[styles.tableCell, styles.itemDescription]}>
                  {item.description}
                  {item.material_included ? "\nMaterial incluso" : ""}
                  {item.notes ? `\nObs.: ${item.notes}` : ""}
                </Text>
                <Text style={[styles.tableCell, styles.itemEnvironment]}>{valueOrDash(item.environment)}</Text>
                <Text style={[styles.tableCell, styles.itemCharge]}>{formatChargeType(item.charge_type)}</Text>
                <Text style={[styles.tableCell, styles.itemQuantity]}>{Number(item.quantity).toLocaleString("pt-BR")}</Text>
                <Text style={[styles.tableCell, styles.itemUnit]}>{formatCurrencyBRL(item.unit_price)}</Text>
                <Text style={[styles.tableCell, styles.itemTotal]}>{formatCurrencyBRL(item.total)}</Text>
              </View>
            ))}
          </View>
          <View style={styles.totalsWrap}>
            <View style={styles.totalsBox}>
              <View style={styles.totalLine}>
                <Text>Subtotal</Text>
                <Text>{formatCurrencyBRL(quote.subtotal)}</Text>
              </View>
              <View style={styles.totalLine}>
                <Text>Desconto</Text>
                <Text>{formatCurrencyBRL(quote.discount_amount)}</Text>
              </View>
              <View style={styles.totalLine}>
                <Text>Acrescimo</Text>
                <Text>{formatCurrencyBRL(quote.surcharge_amount)}</Text>
              </View>
              <View style={styles.grandTotal}>
                <Text>Total final</Text>
                <Text>{formatCurrencyBRL(quote.total)}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Condicoes e observacoes</Text>
          <View style={styles.grid}>
            <View style={[styles.panel, styles.half]}>
              <Text style={styles.sectionTitle}>Pagamento</Text>
              <Text style={styles.paragraph}>{valueOrDash(quote.payment_terms || company?.default_payment_terms)}</Text>
            </View>
            <View style={[styles.panel, styles.half]}>
              <Text style={styles.sectionTitle}>Observacoes</Text>
              <Text style={styles.paragraph}>{valueOrDash(quote.client_notes)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section} wrap={false}>
          <Text style={styles.sectionTitle}>Aceite</Text>
          <View style={styles.acceptance}>
            <Text style={styles.paragraph}>
              Declaro estar de acordo com os servicos, valores e condicoes descritos neste orcamento.
            </Text>
            <View style={styles.signatures}>
              <Text style={styles.signatureBox}>Assinatura do cliente</Text>
              <Text style={styles.signatureBox}>Assinatura do responsavel</Text>
            </View>
          </View>
        </View>

        <Text
          fixed
          style={styles.footer}
          render={({ pageNumber, totalPages }) => `${footer} | Pagina ${pageNumber} de ${totalPages}`}
        />
      </Page>
    </Document>
  );
}
