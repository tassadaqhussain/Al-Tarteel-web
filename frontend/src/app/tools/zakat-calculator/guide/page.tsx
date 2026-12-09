import Link from '@/components/i18n/LocaleLink';
import { ToolContentLayout } from '@/components/tools-content/ToolContentLayout';
import { TOOL_PAGES, toolMetadata } from '@/lib/seo/tools';

export const revalidate = 86400;
export const metadata = toolMetadata('zakat-guide');

export default async function ZakatGuidePage() {
  return (
    <ToolContentLayout pageKey="zakat-guide">
      <p>
        This guide explains what to enter in the <Link href={TOOL_PAGES['zakat-calculator'].path}>zakat
        calculator</Link> and how it reads your answers. The exact rules it applies are listed on the{' '}
        <Link href={TOOL_PAGES['zakat-methodology'].path}>methodology page</Link>.
      </p>
      <h2>1. Choose the nisab basis</h2>
      <p>
        Nisab is the minimum amount of wealth above which zakat applies. The calculator lets you
        choose a gold or a silver nisab. Silver gives the lower threshold, and is the more cautious
        choice for the payer. You can also pick the weight standard: classical (87.48 g gold, 612.36 g silver) or the commonly used rounded figures (85 g, 595 g). Scholars differ on which to use for cash and trade goods, so ask a
        scholar if you are unsure.
      </p>
      <h2>2. Enter gold and silver prices yourself</h2>
      <p>
        The calculator never invents a metal price. You enter the price per gram in your currency;
        until you do, the result is shown as incomplete rather than guessed.
      </p>
      <h2>3. Add what you own</h2>
      <ul>
        <li>Cash in hand, bank balances and digital wallets.</li>
        <li>Gold and silver, entered by weight and purity (karat for gold, parts per thousand for silver).</li>
        <li>Business inventory, trade receivables and business cash.</li>
        <li>Shares and funds at market value, and property held for sale.</li>
        <li>Money you have lent that you expect to be repaid, and other zakatable wealth.</li>
      </ul>
      <h2>4. Personal-use jewellery</h2>
      <p>
        Schools of thought differ on whether jewellery worn for personal use is zakatable. The
        calculator makes this a setting you control. It is included by default, which is the more
        cautious choice.
      </p>
      <h2>5. Deduct debts due within the year</h2>
      <p>
        Only debts and bills falling due in the coming year are deducted, and you decide what to
        enter in that section.
      </p>
      <h2>6. Confirm the lunar year</h2>
      <p>
        Zakat is due when your wealth has stayed above nisab for a full lunar year. The calculator
        asks you to confirm this and never assumes it. If you have not, it shows what zakat would be
        once the year is complete.
      </p>
      <h2>What the calculator does not cover</h2>
      <p>
        Agricultural produce, livestock, mining and buried treasure, zakat al-fitr, and pension or
        endowment structures are not calculated, and the tool says so rather than guessing.
      </p>
      <h2>Your privacy</h2>
      <p>
        The calculation happens in your browser. Amounts are not sent to QuranPilot or to analytics
        and never appear in the page address.
      </p>
    </ToolContentLayout>
  );
}
