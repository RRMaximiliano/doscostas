import { courses } from "../content";
import { plates } from "../plates";
import { resetProgress } from "../store";
import { Plate } from "./Plate";

export function About() {
  return (
    <article className="page about">
      <h1>About these lessons</h1>

      <section>
        <h2>Two languages, two coasts</h2>
        <p>
          <strong>Miskito</strong> (Miskitu) is spoken on Nicaragua's Caribbean coast and along the Coco River into
          Honduras. It is the country's most widely spoken Indigenous language.
        </p>
        <p>
          <strong>Nawat</strong> (also Náhuat or Pipil) was the language of the Nicarao on the Pacific side, around
          Rivas, Masaya and Ometepe. It died out in Nicaragua in the late 1800s. Nicarao words survive in place names,
          in everyday Nicaraguan Spanish and in the play <em>El Güegüense</em>. The same language is still spoken in
          western El Salvador, mostly by elders in Santo Domingo de Guzmán. Estimates of fluent native speakers range
          from about 50 to a few hundred, and community and university programs teach it to children and new adult
          speakers. The Nawat lessons here follow Salvadoran Nawat, the closest living form of the Nicarao language.
        </p>
      </section>

      <section>
        <h2>Where the lessons come from</h2>
        <p>Every sentence in Miskito and Nawat comes from an openly licensed source. Nothing is made up.</p>
        <ul>
          {Object.values(courses).map((c) => (
            <li key={c.language}>
              <strong>{c.name}:</strong> <a href={c.courseSource.url}>{c.courseSource.title}</a>, {c.courseSource.license}.{" "}
              {c.courseSource.note}
            </li>
          ))}
        </ul>
        <p>Each lesson ends with the exact page revision it was built from. The lesson texts are shared under CC BY-SA 4.0.</p>
      </section>

      <section>
        <h2>What is missing</h2>
        <ul>
          <li>
            Audio. Neither source has recordings. For listening, try the Pipil Living Dictionary for Nawat and the AILLA
            archive's Miskitu collection.
          </li>
          <li>
            Nawat beyond the basics. Alan R. King's course <em>Timumachtikan Nawat</em> goes much further, but it has no
            clear open license, so it isn't copied here.
          </li>
          <li>A Nicarao heritage unit with place names and words from <em>El Güegüense</em>, once a sourced word list exists.</li>
        </ul>
      </section>

      <section>
        <h2>The images</h2>
        <p>
          The Pacific plates show stone sculptures from Zapatera and Ometepe islands in Lake Nicaragua, drawn for Carl
          Bovallius's <em>Nicaraguan Antiquities</em> (1886). The Caribbean plates are 18th- and 19th-century charts of
          the Mosquito Shore. All are in the public domain and come from Wikimedia Commons.
        </p>
        <ul className="credits">
          {plates.map((p) => (
            <li key={p.id}>
              <a href={p.commons}>
                <Plate framing={{ id: p.id }} variant="credit" caption={false} />
                <span className="credit-text">
                  <span>{p.caption}</span>
                  <span className="plate-credit">
                    {p.artist}, {p.date}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Your progress</h2>
        <p>
          Your review deck is saved in this browser only. Clearing site data, or switching browser or device, starts it
          over.
        </p>
        <button
          type="button"
          className="button button-quiet"
          onClick={() => {
            if (confirm("Delete your review deck and all progress in this browser?")) resetProgress();
          }}
        >
          Delete all progress
        </button>
      </section>
    </article>
  );
}
