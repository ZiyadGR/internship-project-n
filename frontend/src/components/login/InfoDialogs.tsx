import { Icon } from "./icons";

export const messages = {
  sso: {
    title: "Company single sign-on",
    text: "This preview isn’t connected to OCP’s identity provider. For employee access, use the SSO link provided by your IT team.",
  },
  help: {
    title: "Need help accessing the portal?",
    text: "Contact your internal OCP IT service desk for account access, password resets, or help with company single sign-on.",
  },
};

export type MessageId = keyof typeof messages;

export function openDialog(id: MessageId) {
  (document.getElementById(`dialog-${id}`) as HTMLDialogElement).showModal();
}

export default function InfoDialogs() {
  return (
    <>
      {Object.entries(messages).map(([id, message]) => (
        <dialog
          className="info-dialog"
          id={`dialog-${id}`}
          key={id}
          aria-labelledby={`title-${id}`}
        >
          <form method="dialog">
            <button className="close-dialog" aria-label="Close">
              <Icon name="close" />
            </button>
          </form>
          <h2 id={`title-${id}`}>{message.title}</h2>
          <p>{message.text}</p>
          <form method="dialog">
            <button className="submit">Got it</button>
          </form>
        </dialog>
      ))}
    </>
  );
}
