import './diagram.css';

function Diagram({ label, layout, children }) {
  return <figure className="diagram" role="img" aria-label={label}><div className={'diagram-' + layout}>{children}</div></figure>;
}

function Machine({ name, note }) {
  return <div className="diagram-node"><b>{name}</b>{note && <small>{note}</small>}</div>;
}

function Middle({ name, note }) {
  return <div className="diagram-node diagram-middle"><b>{name}</b>{note && <small>{note}</small>}</div>;
}

// `kind` is what the line means: an attempt, a talk with a Tailscale server, or the working direct path.
function Wire({ kind = 'attempt', heads = 'end', above, below, blocked }) {
  return (
    <div className={'diagram-wire is-' + kind + (blocked ? ' is-blocked' : '')}>
      {above && <small className="diagram-above">{above}</small>}
      <i className={'diagram-line has-' + heads} />
      {below && <small className="diagram-below">{below}</small>}
    </div>
  );
}

const Both = ({ children }) => <div className="diagram-pair">{children}</div>;

export function BlockedCall() {
  return (
    <Diagram layout="chain" label="Your PC sends a request through your router, and the remote's router blocks it">
      <Machine name="Your PC" note="192.168.1.20" />
      <Wire />
      <Middle name="Your router" />
      <Wire blocked heads="none" above={<>Blocked: <span>{'"I don\'t know you"'}</span></>} />
      <Middle name="Remote's router" />
      <Wire kind="nothing" heads="none" />
      <Machine name="Remote" note="10.0.0.15" />
    </Diagram>
  );
}

export function Coordination() {
  return (
    <Diagram layout="chain" label="Both machines exchange public keys and addresses with the coordination server">
      <Machine name="Your PC" note="100.64.0.1" />
      <Wire kind="server" heads="both" above="keys, addresses and access rules" />
      <Middle name="Coordination server" note="the phone book" />
      <Wire kind="server" heads="both" above="keys, addresses and access rules" />
      <Machine name="Remote" note="100.64.0.2" />
    </Diagram>
  );
}

export function OutsideAddress() {
  return (
    <Diagram layout="chain" label="The remote asks a helper server for its outside address and is told 203.0.113.10 door 41641">
      <Machine name="Remote" />
      <Both><Wire /><Wire kind="server" heads="start" /></Both>
      <Middle name="Its router" />
      <Both>
        <Wire above={'"Where am I calling from?"'} />
        <Wire kind="server" heads="start" below={'"203.0.113.10, door 41641"'} />
      </Both>
      <Middle name="Helper server" />
    </Diagram>
  );
}

function BetweenRouters({ title, outer, outerBack, middle }) {
  return (
    <div className="diagram-stage">
      <p>{title}</p>
      <div className="diagram-chain">
        <Machine name="Your PC" />{outer}<Middle name="Your router" />{middle}<Middle name="Remote's router" />{outerBack}<Machine name="Remote" />
      </div>
    </div>
  );
}

export function HolePunch() {
  const open = <Wire kind="direct" heads="both" />;
  return (
    <Diagram layout="stages" label="First both machines send outward, then both routers allow traffic in both directions">
      <BetweenRouters title="First, both send out" outer={<Wire />} outerBack={<Wire heads="start" />}
        middle={<Both><Wire /><Wire heads="start" /></Both>} />
      <BetweenRouters title="Now both routers let the other side in" outer={open} middle={open} outerBack={open} />
    </Diagram>
  );
}

export function Envelope() {
  return (
    <Diagram layout="envelope" label="SSH data is inside a packet to the 100.x address, which is inside an encrypted packet to the public address">
      <b>Outside: what the internet sees</b><small>To 203.0.113.10, door 41641</small>
      <div className="diagram-locked">
        <b>Locked by Tailscale</b><small>To 100.64.0.2</small>
        <div className="diagram-node"><b>Your SSH command or file</b></div>
      </div>
    </Diagram>
  );
}

export function RelayThenDirect() {
  return (
    <Diagram layout="relay" label="Your PC and the remote start through the relay and move to the direct path once it works">
      <div className="diagram-detour"><i /><Middle name="Relay server" note="used until direct works" /><i /></div>
      <div className="diagram-row">
        <Machine name="Your PC" />
        <Wire kind="direct" heads="both" below="Direct path, once it works" />
        <Machine name="Remote" />
      </div>
    </Diagram>
  );
}

function Nat({ title, label, kind, doors }) {
  return (
    <figure className="diagram" role="img" aria-label={label}>
      <div className="diagram-stage">
        <p>{title}</p>
        <div className="diagram-nat">
          <Machine name="Your PC" />
          <Wire />
          <Middle name="Router" />
          <div className="diagram-doors">
            <Wire kind={kind} above={'door ' + doors[0]} /><Middle name="Helper server" />
            <Wire kind={kind} above={'door ' + doors[1]} /><Machine name="Remote" />
          </div>
        </div>
      </div>
    </figure>
  );
}

export const NormalNat = () => (
  <Nat title="Normal NAT: same door" kind="direct" doors={[50000, 50000]}
    label="A normal NAT uses door 50000 for both the helper server and the remote" />
);

export const StrictNat = () => (
  <Nat title="Strict NAT: a different door each time" kind="attempt" doors={[50000, 61234]}
    label="A strict NAT uses door 50000 for the helper server and door 61234 for the remote" />
);
