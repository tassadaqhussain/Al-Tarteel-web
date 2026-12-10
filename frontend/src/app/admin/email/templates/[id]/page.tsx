import { EmailTemplateEditor } from '@/components/admin/email-studio/EmailTemplateEditor';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <EmailTemplateEditor id={(await params).id} />;
}
