import "./styles.css";

const LINKS = [
  {
    href: "https://www.linkedin.com/in/arissafram/",
    label: "LinkedIn",
  },
  {
    href: "https://github.com/arissafram",
    label: "Github",
  },
  {
    href: "https://medium.com/@arissafram",
    label: "Medium",
  },
  {
    href: "https://www.strava.com/athletes/61215365",
    label: "Strava",
  },
];

const Links = () => {
  return (
    <ul className="links">
      {LINKS.map((link) => (
        <li className="link" key={link.href}>
          <a href={link.href} rel="noopener noreferrer" target="_blank">
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  );
};

export default Links;
