import Link from '@/components/i18n/LocaleLink';
import { ToolContentLayout } from '@/components/tools-content/ToolContentLayout';
import { TOOL_PAGES, toolMetadata } from '@/lib/seo/tools';

export const revalidate = 86400;
export const metadata = toolMetadata('inheritance-methodology');

export default async function InheritanceMethodologyPage() {
  return (
    <ToolContentLayout pageKey="inheritance-methodology">
      <p>
        These are the rules implemented in the{' '}
        <Link href={TOOL_PAGES['inheritance-calculator'].path}>inheritance calculator</Link>, restated
        from its source so you can check them. They have <strong>not</strong> been reviewed by a
        qualified scholar, and schools differ on some points. Take any real case to a scholar.
      </p>
      <h2>Scope</h2>
      <p>
        One generation of each relation; the classical fixed-share (ashab al-furud) and residuary
        (&apos;asaba) rules, exclusion (hajb), awl and radd. Arithmetic uses exact fractions.
      </p>
      <h2>Estate</h2>
      <p>
        Net estate = assets minus funeral costs and debts. A bequest is capped at one third of the net
        estate; the rest is divided among the heirs.
      </p>
      <h2>Shares applied</h2>
      <ul>
        <li><strong>Husband:</strong> one half, or one quarter with a descendant.</li>
        <li><strong>Wives:</strong> share one quarter, or one eighth with a descendant.</li>
        <li><strong>Father:</strong> one sixth with a male descendant; one sixth plus the residue with only female descendants; the residue with no descendant.</li>
        <li><strong>Mother:</strong> one sixth with a descendant or two or more siblings, otherwise one third. With a spouse and father only, one third of what remains after the spouse&apos;s share (Umariyyatayn).</li>
        <li><strong>Daughters:</strong> one half (one) or two thirds (two or more) when there is no son; with sons, the residue is split 2:1.</li>
        <li><strong>Son&apos;s children:</strong> blocked by a son. Son&apos;s daughters take one half or two thirds with no daughter, one sixth with one daughter, are blocked by two or more daughters, and share the residue 2:1 when a son&apos;s son is present.</li>
        <li><strong>Full siblings:</strong> blocked by a son, son&apos;s son or father. Brothers take the residue (2:1 with sisters); sisters alone take one half or two thirds; with daughters or son&apos;s daughters they take the residue.</li>
        <li><strong>Paternal siblings:</strong> blocked by a son, son&apos;s son, father, a full brother, or full sisters who take the residue. Sisters are blocked by two or more full sisters, and take one sixth with exactly one full sister.</li>
        <li><strong>Maternal siblings:</strong> blocked by any descendant or the father; one sixth (one) or one third (two or more, shared equally).</li>
      </ul>
      <h2>Awl and radd</h2>
      <p>
        When fixed shares add up to more than the whole, they are reduced proportionally (awl). When
        no residuary heir exists, the surplus returns to the fixed-share heirs except the spouse
        (schools differ on this).
      </p>
      <h2>Refused, never guessed</h2>
      <p>
        Grandfathers and grandmothers who are not clearly excluded, other relatives when nobody in the
        calculator is a residuary heir, the Mushtaraka (Himariyya) case, an estate with only a spouse
        and no other heir, and an empty family. The calculator says so and refers you to a scholar.
      </p>
      <h2>Review status and corrections</h2>
      <p>
        No scholar has reviewed these rules and this page claims no endorsement. A reviewer will be
        named here only after a real review. To report a problem, use the{' '}
        <Link href="/contact">contact page</Link>.
      </p>
    </ToolContentLayout>
  );
}
