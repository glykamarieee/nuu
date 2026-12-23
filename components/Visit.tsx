import { cafe, fullAddress } from "@/data/cafe";
import { OpenStatus } from "./Chrome";
import { CopyButton } from "./CopyButton";
import { MapCard } from "./MapCard";
import { Rise } from "./Rise";

export function Visit() {
  return <section className="visit" data-tone="light"><div className="facts">
    <h2 ><Rise>Find us in Mactan</Rise></h2>
    <dl>
      <div><dt>Address</dt><dd>{cafe.street}<br />{cafe.area}<br /><CopyButton text={`${cafe.name}, ${fullAddress}`} label="Copy address" /></dd></div>
      <div><dt>Hours</dt><dd>Every day, 8AM to 12AM. Last orders at 11PM.<br /><OpenStatus /></dd></div>
      <div><dt>Contact</dt><dd><a href={cafe.phoneLink}>{cafe.phone}</a><br /><a href={`mailto:${cafe.email}`}>{cafe.email}</a><br />Messenger: {cafe.messenger}</dd></div>
      <div><dt>Pets</dt><dd>Welcome inside in a carrier, bag or stroller, with you watching them.</dd></div>
    </dl>
    <a className="btn" href={cafe.directions} target="_blank" rel="noopener">Get directions</a>
  </div><MapCard /></section>;
}
