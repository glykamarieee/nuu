import { cafe, fullAddress } from "@/data/cafe";
import { OpenStatus } from "./Chrome";
import { CopyButton } from "./CopyButton";
import { MapCard } from "./MapCard";

export function Visit({ as: H = "h2" }: { as?: "h1" | "h2" }) {
  return <section className="visit"><MapCard /><div className="facts">
    <H className="!text-[clamp(2.4rem,5vw,4.4rem)]">Find us in Kalikasan District</H>
    <dl>
      <div><dt>Address</dt><dd>{cafe.street}<br />{cafe.area}<br /><CopyButton text={`${cafe.name}, ${fullAddress}`} label="Copy address" /></dd></div>
      <div><dt>Hours</dt><dd>Every day, 8AM to 12AM. Last orders at 11PM.<br /><b><OpenStatus /></b></dd></div>
      <div><dt>Contact</dt><dd><a href={cafe.phoneLink}>{cafe.phone}</a><br /><a href={`mailto:${cafe.email}`}>{cafe.email}</a><br />Messenger: {cafe.messenger}</dd></div>
      <div><dt>Bringing a pet?</dt><dd>They&apos;re welcome inside in a carrier, bag or stroller, with you watching them.</dd></div>
    </dl>
    <a className="btn" href={cafe.directions} target="_blank" rel="noopener">Get directions</a>
  </div></section>;
}
