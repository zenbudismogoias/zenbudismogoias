import "server-only";
import { MercadoPagoConfig, Order } from "mercadopago";
import { z } from "zod";

const checkoutInput = z.object({
  orderId: z.string().uuid(),
  attemptId: z.string().uuid(),
  payerEmail: z.email(),
  items: z.array(z.object({
    title: z.string().trim().min(1).max(120),
    quantity: z.number().int().min(1).max(999),
    unitPriceCents: z.number().int().positive().max(100_000_000),
  })).min(1).max(100),
});

function getOrderClient() {
  if (process.env.MERCADO_PAGO_TEST_ENABLED !== "true") {
    throw new Error("Integração de pagamento desativada.");
  }
  const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
  if (!accessToken) throw new Error("Configure as credenciais de teste do Mercado Pago no servidor.");
  // Production activation requires explicit configuration and a separate review.
  if (!accessToken.startsWith("TEST-")) throw new Error("Somente credenciais de teste são aceitas nesta etapa.");
  return new Order(new MercadoPagoConfig({ accessToken, options: { timeout: 10000 } }));
}

function decimal(cents: number) {
  return (cents / 100).toFixed(2);
}

/**
 * Internal adapter only. The input must come from a persisted order and
 * server-calculated catalog prices, never directly from a client request.
 * Reuse attemptId when retrying the same payment attempt.
 * No public endpoint calls this yet.
 */
export async function createTestCheckout(input: z.input<typeof checkoutInput>) {
  const order = checkoutInput.parse(input);
  const total = order.items.reduce((sum, item) => sum + item.quantity * item.unitPriceCents, 0);
  if (!Number.isSafeInteger(total) || total > 100_000_000) throw new Error("Valor do pedido inválido.");
  const response = await getOrderClient().create({
    body: {
      type: "online",
      processing_mode: "manual",
      external_reference: order.orderId,
      total_amount: decimal(total),
      payer: { email: order.payerEmail },
      items: order.items.map(item => ({
        title: item.title, quantity: item.quantity, unit_price: decimal(item.unitPriceCents),
      })),
    },
    requestOptions: { idempotencyKey: order.attemptId },
  });
  const url = response.checkout_url ? new URL(response.checkout_url) : null;
  if (!response.id || !url || url.protocol !== "https:" || !["www.mercadopago.com.br", "mercadopago.com.br"].includes(url.hostname)) {
    throw new Error("Resposta de checkout inválida.");
  }
  return { providerOrderId: response.id, checkoutUrl: url.href };
}

export async function getTestCheckout(providerOrderId: string) {
  const id = z.string().regex(/^[A-Za-z0-9_-]{1,100}$/).parse(providerOrderId);
  const response = await getOrderClient().get({ id });
  return { providerOrderId: response.id, externalReference: response.external_reference, status: response.status, totalAmount: response.total_amount };
}
