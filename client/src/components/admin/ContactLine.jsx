// A phone, email or address with its icon, in the admin cards.
export function ContactLine({ icon: Icon, value, missing }) {
  return (
    <p className="flex items-start gap-2.5 text-sm text-foreground">
      <Icon className="mt-0.5 size-3.5 shrink-0 text-primary" />
      {value ? <span className="min-w-0 break-words">{value}</span> : <span className="text-muted-foreground">{missing}</span>}
    </p>
  );
}
