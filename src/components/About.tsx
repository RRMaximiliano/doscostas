import { courses } from "../content";
import { resetProgress } from "../store";

export function About() {
  return (
    <article className="about">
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
          from about 50 to a few hundred, and community and university programs are teaching it to children and new
          adult speakers. The Nawat lessons here follow Salvadoran Nawat, the closest living form of the Nicarao
          language.
        </p>
      </section>

      <section>
        <h2>Where the lessons come from</h2>
        <p>Every sentence in the target languages comes from an openly licensed source. Nothing is made up.</p>
        <ul>
          {Object.values(courses).map((c) => (
            <li key={c.language}>
              <strong>{c.name}:</strong> <a href={c.courseSource.url}>{c.courseSource.title}</a>, {c.courseSource.license}.{" "}
              {c.courseSource.note}
            </li>
          ))}
        </ul>
        <p>
          Each lesson page ends with the exact page revision it was built from. These lesson texts are shared under the
          same license, CC BY-SA 4.0.
        </p>
      </section>

      <section>
        <h2>What is missing</h2>
        <ul>
          <li>Audio. Neither source has recordings. Good places to listen are the Pipil Living Dictionary for Nawat and recordings in the AILLA archive for Miskito.</li>
          <li>Nawat beyond the basics. Alan R. King's course <em>Timumachtikan Nawat</em> goes much further, but it has no clear open license, so it isn't copied here.</li>
          <li>A Nicarao heritage unit, with place names and words from <em>El Güegüense</em>, once a sourced word list is assembled.</li>
        </ul>
      </section>

      <section>
        <h2>Your progress</h2>
        <p>
          Your review deck is saved in this browser only. Clearing site data, or switching to another browser or
          device, starts it over.
        </p>
        <button
          type="button"
          className="secondary"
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
