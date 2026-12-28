import { FAQ, FeatureGrid, Pricing } from './MarketingReference'
import './section-examples.css'

export function FeatureGridDemo() {
  return (
    <section className="section-demo section-demo--workflow" data-w9="marketing">
      <div className="section-demo-copy">
        <h3 className="section-demo-title">From template to running app</h3>
        <p className="section-demo-lede">Choose a template, select a server and check the result.</p>
        <p className="section-demo-note">Sample data. Each step shows what changed.</p>
      </div>
      <div className="section-demo-ledger">
        <FeatureGrid
          features={[
            {
              title: '1. Choose a template',
              body: (
                <span className="section-demo-step">
                  Review the app and version before setup. <code>PostgreSQL 17</code>
                </span>
              ),
            },
            {
              title: '2. Select a server',
              body: (
                <span className="section-demo-step">
                  Confirm a connected server such as <code>web-01</code> before deployment.
                </span>
              ),
            },
            {
              title: '3. Check the result',
              body: (
                <span className="section-demo-step">
                  Inspect CPU usage or retry a failed health check from the same row.
                </span>
              ),
            },
          ]}
        />
      </div>
    </section>
  )
}

export function PricingDemo() {
  return (
    <section className="section-demo section-demo--plans" data-w9="marketing">
      <h3 className="section-demo-title">Compare sample plans</h3>
      <p className="section-demo-lede">Prices cover the Websoft9 workspace only. Hosting is separate.</p>
      <Pricing
        plans={[
          {
            name: 'One server',
            price: 'USD 10 / month',
            action: <span className="section-demo-plan-action">Single project workspace</span>,
          },
          {
            name: 'Three servers',
            price: 'USD 30 / month',
            action: (
              <span className="section-demo-plan-action">Separate web, data and automation hosts</span>
            ),
          },
        ]}
      />
      <p className="section-demo-note">Illustrative prices. No purchase or payment is available.</p>
    </section>
  )
}

export function FaqDemo() {
  return (
    <section className="section-demo section-demo--faq" data-w9="marketing">
      <div className="section-demo-copy">
        <h3 className="section-demo-title">What are the limits?</h3>
        <p className="section-demo-lede">
          Check prerequisites and support boundaries before choosing a plan or starting a deployment.
        </p>
      </div>
      <div className="section-demo-faq">
        <FAQ
          items={[
            {
              question: 'Can I use my own server?',
              answer:
                'Yes. Connect a server you manage before deployment. This example uses sample servers and does not reach your infrastructure.',
            },
            {
              question: 'What does the sample price include?',
              answer:
                'The workspace only. Hosting and third-party services are separate, and no payment is taken in this example.',
            },
            {
              question: 'How do I recover from a failed deployment?',
              answer:
                'Filter applications by Failed, open the management view and inspect the health check. Retry from the same row after the cause is clear.',
            },
          ]}
        />
      </div>
    </section>
  )
}
