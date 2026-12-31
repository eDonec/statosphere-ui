const links = ["Overview", "Projects", "Invoices", "Customers", "Reports", "Team", "Billing", "Settings"];
const sections = ["Getting started", "Your first project", "Inviting people", "Roles and access", "Invoices", "Exports", "Notifications", "Security", "Backups", "Limits"];
const steps = ["Open the settings of the project", "Choose who can see it", "Save the changes", "Tell the team about it"];
const cards = ["Revenue", "Orders", "Visitors", "Returns", "Open tickets", "New customers", "Late invoices", "Active seats"];
const rows = Array.from({ length: 40 }, (_, index) => ({ id: `INV-${1000 + index}`, who: `Customer ${index + 1}`, state: ["Paid", "Open", "Late"][index % 3], sum: `$${(index * 37) % 900}.00` }));
const columns = ["Product", "Company", "Help", "Legal"];

export function Above() {
  return (
    <header class="border-b">
      <nav class="mx-auto flex h-14 max-w-5xl items-center gap-6 px-6 text-sm">
        <a href="#top" class="font-semibold">
          Acme
        </a>
        <ul class="flex gap-4">
          {links.map((link) => (
            <li key={link}>
              <a href="#top" class="text-muted-foreground hover:text-foreground">
                {link}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

export function Below() {
  return (
    <>
      <div data-below="" class="mx-auto max-w-5xl space-y-10 px-6 py-10">
        <ul class="grid grid-cols-4 gap-4">
          {cards.map((card, index) => (
            <li key={card} class="rounded-xl border p-4">
              <h3 class="text-sm font-medium">{card}</h3>
              <p class="text-2xl font-semibold">{(index + 3) * 127}</p>
              <p class="text-xs text-muted-foreground">Compared with last month</p>
            </li>
          ))}
        </ul>
        {sections.map((section) => (
          <section key={section} class="space-y-3">
            <h2 class="text-xl font-semibold">{section}</h2>
            <p class="leading-7">
              Everything about this part is in <a href="#top">the handbook</a>. It explains <strong>what each option does</strong>, when to change it, and who gets a message when you do.
            </p>
            <ol class="list-decimal space-y-1 pl-6">
              {steps.map((step) => (
                <li key={step}>
                  {step} <code class="rounded bg-muted px-1 text-sm">settings</code>
                </li>
              ))}
            </ol>
            <p class="text-sm text-muted-foreground">Changes are live within a minute. You can take them back for thirty days.</p>
          </section>
        ))}
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b text-left">
              <th class="p-2">Invoice</th>
              <th class="p-2">Customer</th>
              <th class="p-2">State</th>
              <th class="p-2 text-right">Sum</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} class="border-b hover:bg-muted/50">
                <td class="p-2 font-medium">{row.id}</td>
                <td class="p-2">{row.who}</td>
                <td class="p-2">{row.state}</td>
                <td class="p-2 text-right">{row.sum}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <footer class="border-t">
        <div class="mx-auto grid max-w-5xl grid-cols-4 gap-6 px-6 py-10 text-sm">
          {columns.map((column) => (
            <div key={column} class="space-y-2">
              <h4 class="font-medium">{column}</h4>
              <ul class="space-y-1">
                {links.map((link) => (
                  <li key={link}>
                    <a href="#top" class="text-muted-foreground hover:text-foreground">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </footer>
    </>
  );
}
