"use client";

import { useCallback, useEffect, useState } from "react";
import {
  jsonBody,
  platformRequest,
  PlatformError,
  resultList,
} from "@/lib/platform/client";
import type {
  BillingPlan,
  CreditPackage,
  CreditWallet,
  PaymentTransaction,
} from "@/lib/platform/types";

interface Subscription {
  id: string;
  plan: BillingPlan;
  provider: string;
  status: string;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
}

interface CheckoutResult {
  transaction: PaymentTransaction;
  checkout_url: string;
  provider: string;
  sandbox: boolean;
  message: string;
}

interface Earning {
  id: string;
  movie_title: string;
  amount: string;
  currency: string;
  status: string;
  created_at: string;
}

interface EarningsResult {
  balances: Record<string, string>;
  earnings: Earning[];
}

interface Payout {
  id: string;
  amount: string;
  currency: string;
  payout_method_reference: string;
  status: string;
  review_note: string;
  created_at: string;
}

function safeCheckoutUrl(value: string): string | null {
  try {
    const url = new URL(value, window.location.origin);
    return ["http:", "https:"].includes(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}

export function BillingHub() {
  const [plans, setPlans] = useState<BillingPlan[]>([]);
  const [packages, setPackages] = useState<CreditPackage[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [wallet, setWallet] = useState<CreditWallet | null>(null);
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [earnings, setEarnings] = useState<EarningsResult | null>(null);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const core = await Promise.all([
      platformRequest<unknown>("billing/plans?page_size=50"),
      platformRequest<unknown>("credits/packages?page_size=50"),
      platformRequest<Subscription | null>("billing/subscription"),
      platformRequest<CreditWallet>("credits/wallet"),
      platformRequest<unknown>("billing/transactions?page_size=50"),
    ]);
    setPlans(resultList(core[0]));
    setPackages(resultList(core[1]));
    setSubscription(core[2]);
    setWallet(core[3]);
    setTransactions(resultList(core[4]));
    const creatorData = await Promise.allSettled([
      platformRequest<EarningsResult>("creators/me/earnings"),
      platformRequest<unknown>("creators/me/payouts?page_size=50"),
    ]);
    if (creatorData[0].status === "fulfilled")
      setEarnings(creatorData[0].value);
    if (creatorData[1].status === "fulfilled")
      setPayouts(resultList(creatorData[1].value));
    setLoading(false);
  }, []);

  useEffect(() => {
    void load().catch((reason: unknown) => {
      setError(
        reason instanceof PlatformError
          ? reason.message
          : "Billing information could not be loaded.",
      );
      setLoading(false);
    });
  }, [load]);

  async function checkout(
    purpose: "subscription" | "credits",
    productId: string,
    label: string,
  ) {
    if (
      !window.confirm(
        `Continue to checkout for ${label}? Access is granted only after verified payment confirmation.`,
      )
    )
      return;
    setError("");
    setNotice("");
    try {
      const value = await platformRequest<CheckoutResult>("billing/checkout", {
        method: "POST",
        ...jsonBody({
          purpose,
          product_id: productId,
          provider: "sandbox",
          idempotency_key: crypto.randomUUID(),
        }),
      });
      const checkoutUrl = safeCheckoutUrl(value.checkout_url);
      setNotice(
        `${value.message}${value.sandbox ? " Development sandbox checkout." : ""}`,
      );
      if (checkoutUrl) window.location.assign(checkoutUrl);
      await load();
    } catch (reason) {
      setError(
        reason instanceof PlatformError
          ? reason.message
          : "Checkout could not be created.",
      );
    }
  }

  async function cancelSubscription() {
    if (!window.confirm("Schedule this subscription for cancellation?")) return;
    try {
      setSubscription(
        await platformRequest<Subscription>("billing/subscription/cancel", {
          method: "POST",
          ...jsonBody({}),
        }),
      );
    } catch (reason) {
      setError(
        reason instanceof PlatformError
          ? reason.message
          : "The subscription could not be cancelled.",
      );
    }
  }

  async function requestPayout(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await platformRequest("creators/me/payouts", {
        method: "POST",
        ...jsonBody({
          amount: String(form.get("amount") ?? ""),
          currency: String(form.get("currency") ?? "").toUpperCase(),
          payout_method_reference: String(form.get("method") ?? "").trim(),
        }),
      });
      event.currentTarget.reset();
      await load();
    } catch (reason) {
      setError(
        reason instanceof PlatformError
          ? reason.message
          : "The payout request could not be submitted.",
      );
    }
  }

  if (loading)
    return (
      <main className="platform-page">
        <div className="platform-state">Loading billing and credits…</div>
      </main>
    );

  return (
    <main className="platform-page">
      <header className="platform-hero">
        <span className="eyebrow">ACCOUNT VALUE</span>
        <h1>Plans, credits & earnings</h1>
        <p>
          Prices, balances, entitlements, and payment state always come from
          Django.
        </p>
      </header>
      {error ? (
        <div className="form-error" role="alert">
          {error}
        </div>
      ) : null}
      {notice ? (
        <div className="platform-notice" role="status">
          {notice}
        </div>
      ) : null}
      <section className="platform-section">
        <div className="platform-section__heading">
          <div>
            <span className="eyebrow">SUBSCRIPTION</span>
            <h2>Your plan</h2>
          </div>
        </div>
        {subscription ? (
          <article className="billing-current platform-panel">
            <div>
              <strong>{subscription.plan.name}</strong>
              <span className="status-pill">{subscription.status}</span>
            </div>
            <p>
              {subscription.current_period_end
                ? `Current period ends ${new Date(subscription.current_period_end).toLocaleDateString()}.`
                : "No current period date supplied."}
            </p>
            <button
              className="button button--secondary"
              disabled={subscription.cancel_at_period_end}
              onClick={() => void cancelSubscription()}
            >
              {subscription.cancel_at_period_end
                ? "Cancellation scheduled"
                : "Cancel subscription"}
            </button>
          </article>
        ) : (
          <div className="platform-empty">No active subscription.</div>
        )}
        <div className="plan-grid">
          {plans.map((plan) => (
            <article className="plan-card" key={plan.id}>
              <span className="eyebrow">{plan.billing_interval}</span>
              <h3>{plan.name}</h3>
              <strong>
                {plan.price} {plan.currency}
              </strong>
              <ul>
                {plan.benefits.map((benefit) => (
                  <li key={benefit}>{benefit}</li>
                ))}
              </ul>
              <button
                className="button button--primary"
                onClick={() =>
                  void checkout("subscription", plan.id, plan.name)
                }
              >
                Choose plan
              </button>
            </article>
          ))}
        </div>
      </section>
      <section className="platform-section" id="ai-credits">
        <div className="platform-section__heading">
          <div>
            <span className="eyebrow">AI CREDITS</span>
            <h2>
              {wallet?.available_credits ?? 0} available ·{" "}
              {wallet?.reserved_credits ?? 0} reserved
            </h2>
          </div>
        </div>
        <div className="credit-grid">
          {packages.map((item) => (
            <article className="credit-card" key={item.id}>
              <h3>{item.name}</h3>
              <strong>{item.credit_amount} credits</strong>
              <p>
                {item.price} {item.currency}
              </p>
              <small>{item.expiration_terms}</small>
              <button
                className="button button--primary"
                onClick={() => void checkout("credits", item.id, item.name)}
              >
                Buy credits
              </button>
            </article>
          ))}
        </div>
      </section>
      <section className="platform-section">
        <div className="platform-section__heading">
          <h2>Payment history</h2>
        </div>
        <div className="transaction-list">
          {transactions.map((item) => (
            <article key={item.id}>
              <div>
                <strong>{item.purpose}</strong>
                <span>{new Date(item.created_at).toLocaleDateString()}</span>
              </div>
              <div>
                <strong>
                  {item.amount} {item.currency}
                </strong>
                <span className={`status-pill status-pill--${item.status}`}>
                  {item.status}
                </span>
              </div>
            </article>
          ))}
          {!transactions.length ? (
            <div className="platform-empty">No payment transactions.</div>
          ) : null}
        </div>
      </section>
      {earnings ? (
        <section className="platform-section">
          <div className="platform-section__heading">
            <div>
              <span className="eyebrow">CREATOR FINANCE</span>
              <h2>Earnings & payouts</h2>
            </div>
          </div>
          <div className="balance-grid">
            {Object.entries(earnings.balances).map(([key, value]) => (
              <article key={key}>
                <span>{key.replaceAll("_", " ")}</span>
                <strong>{value}</strong>
              </article>
            ))}
          </div>
          <form className="payout-form platform-panel" onSubmit={requestPayout}>
            <h3>Request a payout</h3>
            <input
              name="amount"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Amount"
              required
            />
            <input
              name="currency"
              maxLength={3}
              placeholder="Currency, e.g. USD"
              required
            />
            <input
              name="method"
              minLength={4}
              placeholder="Payout method reference"
              required
            />
            <button className="button button--primary">
              Submit for review
            </button>
          </form>
          <div className="transaction-list">
            {payouts.map((item) => (
              <article key={item.id}>
                <div>
                  <strong>
                    {item.amount} {item.currency}
                  </strong>
                  <span>{item.payout_method_reference}</span>
                </div>
                <span className={`status-pill status-pill--${item.status}`}>
                  {item.status}
                </span>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
