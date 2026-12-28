import '../../packages/styles/theme.css'
import { Button } from '../../packages/ui/index'
export default function Page() {
  return (
    <main data-w9="marketing">
      <section className="w9-hero">
        <h1>Websoft9</h1>
        <p>Deploy your first application.</p>
        <Button asChild>
          <a href="https://www.websoft9.com/">Websoft9</a>
        </Button>
      </section>
    </main>
  )
}
