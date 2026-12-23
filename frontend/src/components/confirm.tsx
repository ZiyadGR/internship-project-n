"use client";
import { useMutation } from "@tanstack/react-query";
import { Actions, Feedback, Modal } from "./ui";
import type { MessageKey } from "@/lib/i18n";
import { useSession } from "./session";

export function Confirm({
  close,
  title,
  description,
  action,
  success,
  run,
  done,
  danger = true,
}: {
  close: () => void;
  title: string;
  description: string;
  action: string;
  success: MessageKey;
  done?: () => void;
  run: () => Promise<void>;
  danger?: boolean;
}) {
  const { notify } = useSession();
  const mutation = useMutation({ mutationFn: run });
  return (
    <Modal title={title} busy={mutation.isPending} close={close}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!mutation.isPending)
            mutation.mutate(undefined, {
              onSuccess: () => {
                notify(success);
                close();
                done?.();
              },
            });
        }}
      >
        <p data-private>{description}</p>
        <Feedback error={mutation.error} />
        <Actions
          cancel={close}
          busy={mutation.isPending}
          submit={action}
          danger={danger}
        />
      </form>
    </Modal>
  );
}
