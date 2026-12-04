import './DiscoveryHeader.css';

export default function DiscoveryHeader({ icon: Icon, eyebrow, title, description, actions }) {
  return (
    <header className="discovery-header">
      <span className="discovery-header__icon" aria-hidden="true">
        <Icon size={22} strokeWidth={1.8} />
      </span>
      <div className="discovery-header__copy">
        <span className="discovery-header__eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {actions && <div className="discovery-header__actions">{actions}</div>}
    </header>
  );
}
