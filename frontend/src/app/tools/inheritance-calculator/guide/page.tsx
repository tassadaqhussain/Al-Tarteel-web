import Link from '@/components/i18n/LocaleLink';
import { ToolContentLayout } from '@/components/tools-content/ToolContentLayout';
import { TOOL_PAGES, toolMetadata } from '@/lib/seo/tools';

export const revalidate = 86400;
export const metadata = toolMetadata('inheritance-guide');

export default async function InheritanceGuidePage() {
  return (
    <ToolContentLayout pageKey="inheritance-guide">
      <p>
        This guide explains what to enter in the{' '}
        <Link href={TOOL_PAGES['inheritance-calculator'].path}>inheritance calculator</Link> and how
        to read the result. The rules it applies are listed on the{' '}
        <Link href={TOOL_PAGES['inheritance-methodology'].path}>methodology page</Link>.
      </p>
      <h2>1. Work out the estate</h2>
      <p>
        The calculator starts from the net estate: assets minus funeral costs and debts. A bequest
        (wasiyya) is capped at one third of the net estate, and the remainder is divided among the
        heirs. Entering amounts is optional; without them you still see each heir&apos;s fraction.
      </p>
      <h2>2. Enter the heirs who survive the person</h2>
      <p>
        Enter how many of each relation are alive: husband or wives, father, mother, sons, daughters,
        a son&apos;s children, full, paternal and maternal siblings. Only one generation of each relation
        is covered.
      </p>
      <h2>3. Read the result and the steps</h2>
      <p>
        Each heir gets an exact fraction, with the rule that produced it. Notes appear when a share
        was reduced proportionally (awl), when a surplus was returned to the heirs (radd), or when a
        bequest was capped. Some heirs receive nothing because another heir excludes them; the steps
        say so.
      </p>
      <h2>4. When the calculator refuses</h2>
      <p>
        It will not guess. It stops and tells you to consult a scholar for grandfathers and
        grandmothers who are not clearly excluded, other relatives when nobody in the calculator is a
        residuary heir, the Mushtaraka case, an estate with only a spouse and no other heir, and an
        empty family.
      </p>
      <h2>Your privacy</h2>
      <p>
        Everything is computed in your browser. The heirs and amounts you enter are not sent to
        QuranPilot or to analytics and never appear in the page address.
      </p>
    </ToolContentLayout>
  );
}
