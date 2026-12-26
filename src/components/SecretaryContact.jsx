import { secretary } from "../data";

export default function SecretaryContact() {
  if (!secretary.name) return <p>Secretary contact to be added</p>;
  return (
    <div className="space-y-1">
      <p className="font-semibold">{secretary.name}</p>
      <p>Secretary, Sports Committee</p>
      {secretary.phone && (
        <a className="block hover:underline" href={`tel:${secretary.phone.replace(/\s/g, "")}`}>
          {secretary.phone}
        </a>
      )}
      {secretary.email && (
        <a className="block break-all hover:underline" href={`mailto:${secretary.email}`}>
          {secretary.email}
        </a>
      )}
    </div>
  );
}
