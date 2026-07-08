import type { Contact } from '@/src/types';

interface ContactCardProps {
  contact: Contact;
  onRemove: (contact: Contact) => void;
}

const ContactCard = ({ contact, onRemove }: ContactCardProps) => {
  return (
    <article className="box-geometric flex items-center gap-4 p-5">
      <span className="material-symbols-outlined text-2xl text-primary" aria-hidden="true">
        {contact.icon}
      </span>
      <div className="flex flex-1 flex-col gap-1">
        <h3 className="text-sm font-bold uppercase tracking-wide text-secondary">
          {contact.name}
        </h3>
        <span className="text-[10px] font-bold uppercase tracking-widest text-secondary/60 font-mono">
          {contact.protocol}
        </span>
      </div>
      <button
        type="button"
        onClick={() => onRemove(contact)}
        className="flex items-center justify-center border-2 border-secondary p-2 text-secondary transition-colors hover:bg-secondary hover:text-background cursor-pointer rounded-none"
        aria-label={`Remove ${contact.name} from priority contacts`}
      >
        <span className="material-symbols-outlined text-base" aria-hidden="true">delete</span>
      </button>
    </article>
  );
};

export default ContactCard;
