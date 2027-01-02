import { agreementClauses, agreementIntro, formatSignedDate, TIERS, type AgreementTier } from "@/lib/agreement";

export type AgreementPartyView = {
  name: string;
  title: string;
  signatureData: string;
  signedAt: string;
};

function SignatureMark({ party }: { party: AgreementPartyView }) {
  if (party.signatureData.startsWith("data:image/png")) {
    return <img className="legal-signature-image" src={party.signatureData} alt="" />;
  }
  const typed = party.signatureData.startsWith("typed:") ? party.signatureData.slice(6) : party.name;
  if (typed) return <p className="legal-signature-typed">{typed}</p>;
  return <p className="legal-signature-line">By: _______________________</p>;
}

export function AgreementDocument({
  referenceId,
  effectiveDate,
  clientName,
  tier,
  provider,
  client,
  audit,
}: {
  referenceId: string;
  effectiveDate: string;
  clientName: string;
  tier: AgreementTier;
  provider?: AgreementPartyView | null;
  client?: AgreementPartyView | null;
  audit?: string;
}) {
  const selected = TIERS[tier];
  const deposit = selected.deposit.replace(" deposit", "");

  return (
    <article className="legal-document">
      <header className="legal-title-block">
        <p className="legal-kicker">Happel Digital</p>
        <h1>Service Agreement</h1>
        <p className="legal-meta">Website Build and Care Plan</p>
        <dl className="legal-meta-list">
          <div>
            <dt>Effective date</dt>
            <dd>{effectiveDate}</dd>
          </div>
          <div>
            <dt>Agreement reference</dt>
            <dd>{referenceId || "Pending"}</dd>
          </div>
        </dl>
      </header>

      <table className="legal-table legal-parties-table">
        <caption>Parties</caption>
        <thead>
          <tr>
            <th>Party</th>
            <th>Name</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Provider</td>
            <td>Wade Happel d/b/a Happel Digital, an ARTEX Data venture</td>
          </tr>
          <tr>
            <td>Client</td>
            <td>{clientName || "Pending"}</td>
          </tr>
        </tbody>
      </table>

      <p className="legal-prose">{agreementIntro()}</p>
      <p className="legal-prose">
        Contact: <a href="mailto:wade@artexdata.co">wade@artexdata.co</a>
        {" | "}
        <a href="https://artexdata.co">artexdata.co</a>
      </p>

      <table className="legal-table legal-fee-table">
        <caption>Selected package and payment schedule</caption>
        <thead>
          <tr>
            <th>Item</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{selected.label} setup</td>
            <td>{selected.setup}</td>
          </tr>
          <tr>
            <td>50% deposit</td>
            <td>{deposit}</td>
          </tr>
          <tr>
            <td>Final 50% on launch</td>
            <td>{deposit}</td>
          </tr>
          <tr>
            <td>Care Plan</td>
            <td>$90/mo starting on launch day</td>
          </tr>
        </tbody>
      </table>

      {agreementClauses().map((clause) => (
        <section className="legal-clause" key={clause.number}>
          <h2>
            {clause.number} {clause.heading}
          </h2>
          {clause.items.map((item) => (
            <p className="legal-prose" key={item.number}>
              <strong>{item.number}</strong> {item.text}
            </p>
          ))}
        </section>
      ))}

      <p className="legal-attestation">
        IN WITNESS WHEREOF, the parties have executed this Agreement as of the date set forth below.
      </p>

      <div className="legal-signature-grid">
        <section className="legal-signature-block">
          <h3>Provider</h3>
          {provider?.signedAt ? <SignatureMark party={provider} /> : <p className="legal-signature-line">By: _______________________</p>}
          <p>Name: {provider?.name || "Wade Happel"}</p>
          <p>Title: {provider?.title || "Founder & CEO, Happel Digital / ARTEX Data"}</p>
          <p>Date: {provider?.signedAt ? formatSignedDate(provider.signedAt) : "____________________"}</p>
        </section>
        <section className="legal-signature-block">
          <h3>Client</h3>
          {client?.signedAt ? <SignatureMark party={client} /> : <p className="legal-signature-line">By: _______________________</p>}
          <p>Name: {client?.name || "____________________"}</p>
          <p>Title: {client?.title || "Authorized Signer"}</p>
          <p>Date: {client?.signedAt ? formatSignedDate(client.signedAt) : "____________________"}</p>
        </section>
      </div>

      {audit ? <p className="legal-audit">{audit}</p> : null}
    </article>
  );
}
