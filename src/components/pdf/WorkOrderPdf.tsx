import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { formatChargeType } from "@/lib/formatters/charge-type";
import { formatCurrencyBRL } from "@/lib/formatters/currency";
import { formatDateBR } from "@/lib/formatters/date";
import { formatWorkOrderStatus } from "@/lib/formatters/document-status";
import type { Client } from "@/types/client";
import type { CompanySettings } from "@/types/company-settings";
import type { WorkOrderWithItems } from "@/types/quote";

export type WorkOrderPdfProps = {
  company: CompanySettings | null;
  logoDataUrl?: string | null;
  workOrder: WorkOrderWithItems;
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
  osBox: {
    width: 180,
    borderWidth: 1,
    borderColor: "#dbe3ef",
    borderRadius: 6,
    padding: 10,
    backgroundColor: "#f8fafc"
  },
  osLabel: {
    fontSize: 8,
    color: "#64748b",
    textTransform: "uppercase",
    marginBottom: 2
  },
  osNumber: {
    fontSize: 16,
    fontWeight: 700,
    color: "#1d4ed8",
    marginBottom: 8
  },
  statusBadge: {
    alignSelf: "flex-start",
    marginTop: 4,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
    backgroundColor: "#dbeafe",
    color: "#1d4ed8",
    fontSize: 8,
    fontWeight: 700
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
    width: "38%"
  },
  itemEnvironment: {
    width: "14%"
  },
  itemCharge: {
    width: "14%"
  },
  itemQuantity: {
    width: "10%",
    textAlign: "right"
  },
  itemUnit: {
    width: "12%",
    textAlign: "right"
  },
  itemTotal: {
    width: "12%",
    textAlign: "right",
    fontWeight: 700
  },
  totalBox: {
    marginTop: 10,
    alignSelf: "flex-end",
    width: 200,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: "#1d4ed8",
    color: "#ffffff",
    fontSize: 11,
    fontWeight: 700
  },
  confirmation: {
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

function dateOrDash(date: string | null | undefined) {
  return date ? formatDateBR(date) : "-";
}

export function WorkOrderPdf({ company, logoDataUrl, workOrder }: WorkOrderPdfProps) {
  const client = workOrder.clients;
  const sortedItems = [...(workOrder.work_order_items ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  const footer = company?.default_footer_text || "Obrigado pela preferencia.";

  return (
    <Document author={company?.company_name ?? "PintaOS"} subject={`Ordem de Servico ${workOrder.work_order_number}`} title={`Ordem de Servico ${workOrder.work_order_number}`}>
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
          <View style={styles.osBox}>
            <Text style={styles.osLabel}>Ordem de servico</Text>
            <Text style={styles.osNumber}>{workOrder.work_order_number}</Text>
            <Text style={styles.mutedLine}>Emissao: {formatDateBR(workOrder.created_at)}</Text>
            <Text style={styles.statusBadge}>{formatWorkOrderStatus(workOrder.status)}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cliente e obra</Text>
          <View style={styles.grid}>
            <View style={[styles.panel, styles.half]}>
              <Text style={styles.title}>{valueOrDash(client?.name)}</Text>
              <Text style={styles.mutedLine}>Documento: {valueOrDash(client?.document)}</Text>
              <Text style={styles.mutedLine}>Telefone: {valueOrDash(client?.phone)}</Text>
              <Text style={styles.mutedLine}>E-mail: {valueOrDash(client?.email)}</Text>
              <Text style={styles.mutedLine}>Endereco do cliente: {clientAddress(client) || "-"}</Text>
            </View>
            <View style={[styles.panel, styles.half]}>
              <Text style={styles.sectionTitle}>Dados da obra</Text>
              <Text style={styles.mutedLine}>Endereco da obra: {valueOrDash(workOrder.work_address)}</Text>
              <Text style={styles.mutedLine}>Previsto inicio: {dateOrDash(workOrder.planned_start_date)}</Text>
              <Text style={styles.mutedLine}>Previsto termino: {dateOrDash(workOrder.planned_end_date)}</Text>
              {workOrder.real_start_date ? <Text style={styles.mutedLine}>Inicio real: {dateOrDash(workOrder.real_start_date)}</Text> : null}
              {workOrder.real_end_date ? <Text style={styles.mutedLine}>Termino real: {dateOrDash(workOrder.real_end_date)}</Text> : null}
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Resumo da OS</Text>
          <View style={styles.panel}>
            <Text style={styles.title}>{workOrder.title}</Text>
            <Text style={styles.paragraph}>{valueOrDash(workOrder.description)}</Text>
            <Text style={styles.mutedLine}>Responsavel: {valueOrDash(workOrder.responsible_name)}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Servicos a executar</Text>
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
          <View style={styles.totalBox}>
            <Text>Valor total</Text>
            <Text>{formatCurrencyBRL(workOrder.total)}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Observacoes</Text>
          <View style={styles.grid}>
            <View style={[styles.panel, styles.half]}>
              <Text style={styles.sectionTitle}>Cliente</Text>
              <Text style={styles.paragraph}>{valueOrDash(workOrder.client_notes)}</Text>
            </View>
            <View style={[styles.panel, styles.half]}>
              <Text style={styles.sectionTitle}>Equipe/tecnico</Text>
              <Text style={styles.paragraph}>{valueOrDash(workOrder.team_notes)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section} wrap={false}>
          <Text style={styles.sectionTitle}>Confirmacao de conclusao</Text>
          <View style={styles.confirmation}>
            <Text style={styles.paragraph}>
              Confirmo que os servicos descritos nesta ordem de servico foram executados conforme combinado.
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
