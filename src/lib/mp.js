// src/lib/mp.js
import { MercadoPagoConfig, PreApproval, PreApprovalPlan } from "mercadopago";


export const mpClient = new MercadoPagoConfig({
accessToken: process.env.MP_ACCESS_TOKEN,
options: { timeout: 10000 },
});


export const preapprovalApi = new PreApproval(mpClient);
export const preapprovalPlanApi = new PreApprovalPlan(mpClient);