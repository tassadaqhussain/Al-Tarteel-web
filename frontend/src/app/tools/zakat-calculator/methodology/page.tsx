import Link from '@/components/i18n/LocaleLink';
import { ToolContentLayout } from '@/components/tools-content/ToolContentLayout';
import { NISAB_STANDARDS, ZAKAT_RATE } from '@/lib/tools/zakat';
import { TOOL_PAGES, toolMetadata } from '@/lib/seo/tools';

export const revalidate = 86400;
export const metadata = toolMetadata('zakat-methodology');

export default async function ZakatMethodologyPage() {
  return (
    <ToolContentLayout pageKey="zakat-methodology">
      <p>
        These are the rules implemented in the{' '}
        <Link href={TOOL_PAGES['zakat-calculator'].path}>zakat calculator</Link>. They are published so
        you can check them. They have <strong>not</strong> been reviewed by a qualified scholar, and
        scholars differ on several points below.
      </p>
      <h2>Rules applied</h2>
      <ul>
        <li>
          <strong>Rate:</strong> {(ZAKAT_RATE * 100).toFixed(1)}% of net zakatable wealth.
        </li>
        <li>
          <strong>Nisab by gold:</strong> {NISAB_STANDARDS.classical.gold} g of pure gold (classical standard) or{' '}
          {NISAB_STANDARDS.common.gold} g (commonly used standard).
        </li>
        <li>
          <strong>Nisab by silver:</strong> {NISAB_STANDARDS.classical.silver} g of pure silver (classical standard) or{' '}
          {NISAB_STANDARDS.common.silver} g (commonly used standard).
        </li>
        <li>
          <strong>Your choices:</strong> you choose the weight standard (classical is the default) and whether
          to use the gold or silver basis. Scholars and institutions differ, so use the one your scholar follows.
        </li>
        <li>
          <strong>Lunar year:</strong> wealth must have been held above nisab for one lunar year. You confirm
          this; it is never assumed.
        </li>
        <li>
          <strong>Counted:</strong> cash, bank balances, gold and silver adjusted for purity, trade inventory and
          receivables, money lent that is expected back, shares and funds at market value, property held for
          sale, and other wealth you enter.
        </li>
        <li>
          <strong>Personal-use jewellery:</strong> a setting you control, included by default.
        </li>
        <li>
          <strong>Deductions:</strong> only debts and bills that fall due within the coming year.
        </li>
      </ul>
      <h2>Not covered</h2>
      <p>
        Agricultural produce, livestock, mining and buried treasure, zakat al-fitr, and pension or
        endowment structures. The tool states this rather than guessing.
      </p>
      <h2>Data and prices</h2>
      <p>
        Gold and silver prices are supplied by you. Nothing is fetched on your behalf, and no price is
        invented. If a needed price is missing the result is marked incomplete.
      </p>
      <h2>Review status and corrections</h2>
      <p>
        No scholar has reviewed these rules, and this page does not claim any endorsement. We will
        record a reviewer here only once a real, named review has taken place. To report a problem, use
        the <Link href="/contact">contact page</Link>.
      </p>
    </ToolContentLayout>
  );
}
