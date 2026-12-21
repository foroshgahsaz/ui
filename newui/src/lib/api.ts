import { createOrder, getCatalog, getOrder, matchCreditRoutes } from '@/lib/creditSales';

type InvokeArgs = {
  url: string;
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  data?: Record<string, unknown>;
};

export const client = {
  apiCall: {
    invoke: async (args: InvokeArgs) => {
      await delay(120);

      if (args.url === '/api/v1/credit-sales/catalog' && args.method === 'GET') {
        return { data: getCatalog() };
      }

      if (args.url === '/api/v1/credit-sales/match' && args.method === 'POST') {
        const body = args.data as {
          product_id: number;
          employment: string;
          monthly_budget: number | null;
          has_credit: boolean;
          credit_amount: number | null;
          credit_ref: string | null;
        };
        return { data: matchCreditRoutes(body) };
      }

      if (args.url === '/api/v1/credit-sales/orders' && args.method === 'POST') {
        const body = args.data as {
          product_id: number;
          plan_id: number;
          employment: string;
          credit_ref: string;
          credit_amount: number;
        };
        try {
          return { data: createOrder(body) };
        } catch (err) {
          throw wrapError(err);
        }
      }

      if (args.url.startsWith('/api/v1/credit-sales/orders/') && args.method === 'GET') {
        const code = decodeURIComponent(args.url.replace('/api/v1/credit-sales/orders/', ''));
        try {
          return { data: getOrder(code) };
        } catch (err) {
          throw wrapError(err);
        }
      }

      throw wrapError({ detail: 'درخواست پشتیبانی نمی‌شود.' });
    },
  },
};

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function wrapError(err: unknown): Error & { data?: { detail?: string } } {
  const detail =
    err && typeof err === 'object' && 'detail' in err && typeof (err as { detail: unknown }).detail === 'string'
      ? (err as { detail: string }).detail
      : 'خطای ناشناخته';
  const error = new Error(detail) as Error & { data?: { detail?: string } };
  error.data = { detail };
  return error;
}