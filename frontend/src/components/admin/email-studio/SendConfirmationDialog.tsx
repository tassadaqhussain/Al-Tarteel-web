'use client';

import { Send } from 'lucide-react';
import { Btn, Modal } from './common';

export function SendConfirmationDialog({
  open,
  onClose,
  onConfirm,
  busy,
  count,
  subject,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  busy: boolean;
  count: number;
  subject: string;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Send to ${count} ${count === 1 ? 'recipient' : 'recipients'}?`}
      description="Each person gets their own message. Sending cannot be undone."
      footer={
        <>
          <Btn onClick={onClose}>Keep as draft</Btn>
          <Btn variant="primary" busy={busy} onClick={onConfirm}>
            <Send aria-hidden /> Send to {count}
          </Btn>
        </>
      }
    >
      <p className="text-sm text-ink-2">
        Subject: <strong dir="auto">{subject}</strong>
      </p>
    </Modal>
  );
}
