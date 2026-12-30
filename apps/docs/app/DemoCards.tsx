import './demo-cards.css'

type Demo = {
  title: string
  description: string
  href: string
  image: string
  alt: string
}

const demos: Demo[] = [
  {
    title: 'Landing page demo',
    description:
      'Compare apps and sample plans, then carry the selected template into the Product UI console.',
    href: '/landing/',
    image: '/demos/landing-page.png',
    alt: 'Preview of the marketing landing page with its hero and product workspace',
  },
]

export function DemoCards() {
  return (
    <div className="demo-cards">
      {demos.map((demo) => (
        <article className="demo-card" key={demo.href}>
          <img src={demo.image} alt={demo.alt} width={1200} height={750} />
          <div className="demo-card-body">
            <h2>
              <a href={demo.href}>{demo.title}</a>
            </h2>
            <p>{demo.description}</p>
          </div>
        </article>
      ))}
    </div>
  )
}
