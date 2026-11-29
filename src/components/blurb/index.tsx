import "./styles.css";

const Blurb = () => {
  return (
    <section className="blurb-container">
      <p className="paragraph">
        AI-native
        <br />
        fullstack
        <br />
        product
        <br />
        engineer.
      </p>
      <p className="paragraph">
        Brooklyn-based, building products end to end across web and mobile.
        Using AI to improve how we build and ship. Soft spot for old internet
        aesthetic.
      </p>
      <p className="paragraph">
        Currently supporting{" "}
        <a className="link" href="https://play.underdogsports.com/vgwg/ybhlkyip">Underdog Rips</a>,
        building fun things on my own time, and adding to a
        collection of useless domains.
      </p>
      <p className="paragraph">
        JavaScript/TypeScript, React, React Native, Expo, Node.js, Rails,
        Storybook.
      </p>
    </section>
  );
};

export default Blurb;
