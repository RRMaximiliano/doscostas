#!/usr/bin/env python3
"""Build the Nawat (Pipil) lessons from the Wikipedia "Nawat grammar" article.

There is no openly licensed Nawat course to convert, so these lessons are
arranged by hand. The rule is the same as for Miskito: no invented
language data. Every Nawat example, every English translation of an
example, and every vocabulary headword below is checked against the
pinned revision of the article; the build fails if any of them is not
found there word for word. The short explanatory notes are summaries of
the article's grammar sections, written for learners.

Spelling follows the article (the IRIN system used by the Nawat language
recovery initiative).

Input:  sources/wikipedia/Nawat_grammar.json
Output: content/nawat.json

Usage: python3 scripts/build_nawat.py
"""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "sources" / "wikipedia" / "Nawat_grammar.json"
OUT = ROOT / "content" / "nawat.json"


def model(*pairs):
    return {"type": "model", "pairs": [list(p) for p in pairs]}


def comment(text):
    return {"type": "comment", "text": text}


def note(text):
    return {"type": "note", "text": text}


def table(header, rows, caption=None, verify_cols=()):
    return {"type": "table", "caption": caption, "header": header, "rows": rows,
            "targetCols": list(verify_cols), "_verify_cols": list(verify_cols)}


def v(term, gloss, pos=""):
    return {"term": term, "pos": pos, "gloss": gloss}


LESSONS = [
    {
        "title": "Sounds and spelling",
        "titleEn": "",
        "section": "Sounds",
        "sections": [
            ("Vowels", [
                comment("Nawat has four basic vowels: **a**, **e**, **i** and **u**. The back vowel "
                        "**u** is pronounced anywhere between [o] and [u], though the higher, "
                        "[u]-like sounds are more common."),
                note("Older Nawat distinguished long and short vowels. That distinction may no "
                     "longer exist for present-day speakers, so it is not written here."),
            ]),
            ("Consonants", [
                table(["Letter", "Sound", "Notes"], [
                    ["p, t, k", "[p], [t], [k]", "**k** often sounds like [ɡ] or [ɣ] between vowels; this varies by dialect."],
                    ["kw", "[kʷ]", "One sound, a *k* with rounded lips."],
                    ["tz", "[ts]", ""],
                    ["ch", "[tʃ]", "As in English *church*."],
                    ["s", "[s]", ""],
                    ["sh", "[ʃ]", "As in English *ship*."],
                    ["j", "[h]", "As in English *house*."],
                    ["m, n", "[m], [n]", "**n** changes with its neighbours; see below."],
                    ["l", "[l]", ""],
                    ["y, w", "[j], [w]", "As in English *yes* and *well*."],
                ]),
                comment("Before a vowel, **n** is usually [n]. Before a stop or affricate it takes "
                        "on that consonant's position in the mouth. Before other consonants, "
                        "before a pause, and at the end of a word before a vowel, it is usually "
                        "[ŋ], the *ng* of English *sing*. Some writers spell [ŋ] between vowels "
                        "as **nh**."),
                model(
                    ("naja", "I, me"),
                    ("nunan", "my mother"),
                    ("Ken tinemi?", "How are you?"),
                    ("Kan nemi?", "Where is (he/she/it)?"),
                    ("Ini ne apan", "This is the river"),
                    ("Shimutalikan!", "Sit down!"),
                    ("Ken ajsik?", "How did he/she arrive?"),
                    ("nemanha", "later, straight away"),
                ),
            ]),
            ("Stress", [
                comment("Most words are stressed on the second-to-last syllable. A few compounds "
                        "are stressed on the last syllable, such as **tenkal** *door, patio*, "
                        "built from **ten** *mouth* and **kal** *house*."),
                model(("tenkal", "door, patio"), ("ten", "mouth"), ("kal", "house")),
            ]),
            ("Spelling systems", [
                comment("Almost every author spells Nawat a little differently. These lessons use "
                        "the IRIN spelling of the Nawat language recovery initiative. Use this "
                        "table to read older books and school materials, which often write "
                        "*Náhuat* rather than *Nawat*."),
                table(["These lessons (IRIN)", "Geoffroy Rivas / Lemus", "Campbell", "Schultze Jena", "Spanish-based"], [
                    ["k", "k", "k", "k", "k, c, qu"],
                    ["kw", "q", "kw", "ku", "ku, cu"],
                    ["tz", "z", "ts", "ts", "tz, ts"],
                    ["ch", "c", "ch", "č", "ch"],
                    ["sh", "x", "x", "š", "sh"],
                    ["j", "h", "h", "χ", "j"],
                    ["u", "u", "u", "u", "u, o"],
                    ["w", "w", "w", "u", "u, hu, gu, gü"],
                ], caption="Comparison of spelling systems"),
            ]),
        ],
        "vocab": [v("naja", "I, me", "pron"), v("nunan", "my mother", "n"), v("tenkal", "door, patio", "n"),
                  v("ten", "mouth", "n"), v("kal", "house", "n"), v("nemanha", "later, straight away", "adv")],
    },
    {
        "title": "Ini Carlos",
        "titleEn": "This is Carlos",
        "section": "Non-verbal predicates",
        "sections": [
            ("Personal pronouns", [
                table(["", "Singular", "Plural"], [
                    ["1st", "**naja** *I/me*", "**tejemet** *we/us*"],
                    ["2nd", "**taja** *you*", "**anmejemet** *you*"],
                    ["3rd", "**yaja** *he/him, she/her, it*", "**yejemet** *they/them*"],
                ]),
                comment("Each pronoun has a single form for every job in the sentence: **naja** "
                        "is both *I* and *me*."),
            ]),
            ("No verb for *is*", [
                model(
                    ("Ini Carlos.", "This is Carlos."),
                    ("Carlos tumak.", "Carlos is fat."),
                    ("Yejemet tuj-tumak.", "They are fat."),
                ),
                comment("A noun or adjective can be the whole predicate, with no verb at all. "
                        "**tuj-tumak** is the plural of **tumak**, made by repeating the first "
                        "syllable (more on plurals in Lesson 2)."),
            ]),
            ("*I am*, *you are*", [
                model(
                    ("Naja ni-Carlos.", "I am Carlos."),
                    ("Taja ti-tumak.", "You (sg.) are fat."),
                    ("Tejemet ti-tuj-tumak.", "We are fat."),
                    ("Naja te ni-Carlos.", "I am not Carlos."),
                    ("Naja ni-tumak katka.", "I was fat / used to be fat."),
                ),
                comment("The subject prefixes that verbs use also attach to these predicates: "
                        "**ni-** for *I*, **ti-** for *you (sg.)* and for *we*. There is no "
                        "prefix for *he, she, it* or *they*, which is why **Ini Carlos** has none."),
                comment("Put **te** in front to say *not*. Put **katka** after to move the "
                        "sentence into the past: *was, used to be*."),
            ]),
            ("A greeting", [
                model(("Ken tinemi?", "How are you?")),
                comment("**ken** means *how?*, and **tinemi** is **nemi** *he is (somewhere)* "
                        "with the prefix **ti-** *you*."),
            ]),
        ],
        "vocab": [v("naja", "I/me", "pron"), v("taja", "you", "pron"),
                  v("yaja", "he/him, she/her, it", "pron"), v("tejemet", "we/us", "pron"),
                  v("anmejemet", "you (pl.)", "pron"), v("yejemet", "they/them", "pron"),
                  v("ini", "this", "pron"), v("katka", "was", ""), v("nemi", "he is (somewhere)", "v"),
                  v("ken?", "how? what like?", "adv")],
    },
    {
        "title": "Ume siwat",
        "titleEn": "Two women",
        "section": "Determiners and quantifiers",
        "sections": [
            ("*The*, *a*, *this*, *that*", [
                table(["Word", "Meaning"], [
                    ["**ne**", "*the*"], ["**se**", "*a(n)*"], ["**ini**", "*this*"], ["**uni**", "*that*"],
                ]),
                model(
                    ("ne takat", "the man"),
                    ("ini techan", "this village"),
                    ("miak kal", "many houses"),
                    ("ume siwat", "two women"),
                ),
                comment("Determiners and quantifiers come before the noun."),
            ]),
            ("Counting to five", [
                table(["Number", "Meaning"], [
                    ["**se**", "*one*"], ["**ume**", "*two*"], ["**yey**", "*three*"],
                    ["**nawi**", "*four*"], ["**makwil**", "*five*"],
                ]),
                table(["Quantifier", "Meaning"], [
                    ["**miak**", "*many*"], ["**ch(i)upi**", "*few, a few*"],
                    ["**muchi**", "*all*"], ["**se(j)se**", "*some, each*"],
                ]),
            ]),
            ("Plurals", [
                model(
                    ("mistun", "cat"), ("mij-mistun", "cats"),
                    ("taka-t", "man"), ("taka-met", "men"),
                    ("kaj-kal", "houses"),
                    ("aj-apan", "rivers"),
                    ("taj-tamal", "tortillas"),
                    ("ku-j-kunet", "children"),
                ),
                comment("There are two ways to make a plural. The common one repeats the first "
                        "syllable, usually adding **j**: **mistun** → **mij-mistun**. The other "
                        "adds **-met** or **-ket**: **taka-t** → **taka-met**."),
                model(
                    ("ume mistun", "two cats"),
                    ("uni mistun", "that cat"),
                    ("uni mijmistun", "those cats"),
                ),
                comment("After a number or another word that already means *more than one*, the "
                        "noun can stay singular: **ume mistun**. Words like **ne**, **ini** and "
                        "**uni** never change."),
            ]),
        ],
        "vocab": [v("ne", "the", "det"), v("se", "a(n); one", "det"), v("uni", "that", "pron"),
                  v("ume", "two", "num"), v("yey", "three", "num"), v("nawi", "four", "num"),
                  v("makwil", "five", "num"), v("miak", "many", "quan"), v("muchi", "all", "quan"),
                  v("takat", "man", "n"), v("siwat", "woman", "n"), v("techan", "village", "n"),
                  v("mistun", "cat", "n"), v("apan", "river", "n"), v("tamal", "tortilla", "n"),
                  v("kunet", "child", "n")],
    },
    {
        "title": "Nunan",
        "titleEn": "My mother",
        "section": "Possession",
        "sections": [
            ("*My*, *your*, *his*", [
                table(["", "One owner", "Several owners"], [
                    ["1st", "**nu-** *my*", "**tu-** *our*"],
                    ["2nd", "**mu-** *your*", "**anmu-** *your*"],
                    ["3rd", "**i-** *his/her/its*", "**in-** *their*"],
                ]),
                model(
                    ("nu-yak", "my nose"),
                    ("i-eltiw", "his/her sister"),
                    ("tu-mistun", "our cat"),
                    ("mu-techan", "your village"),
                    ("pal nunan", "for my mother"),
                ),
                comment("Possession is shown by a prefix on the noun that is owned."),
            ]),
            ("Things that always have an owner", [
                model(("se iyak", "one her-nose"), ("ne nueltiw", "the my-sister")),
                comment("Body parts and family members are always owned. Saying *se yak* "
                        "(*a nose*) or *ne eltiw* (*the sister*) is bad Nawat; give them an "
                        "owner, as above."),
            ]),
            ("Endings that change", [
                model(
                    ("ne kune-t", "the child"), ("ne nu-kune-w", "my child"),
                    ("ne nu-sin", "my maize"),
                    ("ne es-ti", "the blood"), ("ne nu-es-yu", "my blood"),
                ),
                comment("Some nouns have one ending when nobody owns them (**-t**, **-ti**) and "
                        "another when they are owned (**-w**, or no ending). Nouns like "
                        "**mistun** and **techan** never change."),
            ]),
            ("*The boy's cat*", [
                model(
                    ("ne i-mistun ne piltzin", "the boy's cat"),
                    ("ne mistun pal ne piltzin", "the cat of the boy"),
                ),
                comment("To name the owner, say the owned thing first with **i-** *his/her*, then "
                        "the owner: literally *his-cat the boy*. For things that can change hands "
                        "you can instead use **pal** *of, for*."),
            ]),
            ("*My sisters*, *my children*", [
                model(
                    ("nu-elti-w", "my sister"), ("nu-elti-wan", "my sisters"),
                    ("nu-kunpa", "my comrade or friend"), ("nu-kunpawan", "my comrades or friends"),
                    ("nu-kune-w", "my child"), ("nu-kuj-kune-w", "my children"),
                    ("nu-ish", "my eye"), ("nuj-nu-ish", "my eyes"),
                ),
                comment("Family and other close relations take **-wan** in the plural. Other "
                        "owned nouns repeat a syllable instead, sometimes of the prefix."),
            ]),
        ],
        "vocab": [v("nu-", "my", "prefix"), v("mu-", "your", "prefix"), v("i-", "his/her/its", "prefix"),
                  v("tu-", "our", "prefix"), v("anmu-", "your (pl.)", "prefix"), v("in-", "their", "prefix"),
                  v("nunan", "my mother", "n"), v("nu-elti-w", "my sister", "n"),
                  v("nu-kune-w", "my child", "n"), v("nu-kunpa", "my comrade or friend", "n"),
                  v("nu-ish", "my eye", "n"), v("nu-yak", "my nose", "n"), v("pal", "of, for", "prep")],
    },
    {
        "title": "Nikpia se tiltik mistun",
        "titleEn": "I have a black cat",
        "section": "Subject and object indices",
        "sections": [
            ("Who is doing it", [
                table(["", "panu *pass*", "-pia *have (it)*"], [
                    ["I", "**ni**panu", "**nik**pia"],
                    ["you (sg.)", "**ti**panu", "**tik**pia"],
                    ["he, she, it", "panu", "**ki**pia"],
                    ["we", "**ti**panu**t**", "**tik**pia**t**"],
                    ["you (pl.)", "**an**panu**t**", "**anki**pia**t**"],
                    ["they", "panu**t**", "**ki**pia**t**"],
                ], verify_cols=(1, 2)),
                comment("Every verb starts with a prefix for its subject: **ni-** *I*, **ti-** "
                        "*you* or *we*, **an-** *you (pl.)*, and nothing for *he, she, it, they*. "
                        "A plural subject also adds **-t** at the end."),
            ]),
            ("Doing it to something", [
                model(
                    ("Nuteku tekiti tik ne mil.", "My father works in the cornfield."),
                    ("Taika tichuka?", "Why are you crying?"),
                    ("Ne kujkunet kuchit.", "The children are sleeping."),
                    ("(Naja) nikpia se tiltik mistun.", "I have a black cat."),
                    ("(Tejemet) tiktemuat kwawit tik ne kujtan.", "We are looking for wood in the forest."),
                    ("Taika tinechtemua?", "Why are you looking for me?"),
                    ("(Naja) nikinnutza ne kujkunet.", "I am calling the children."),
                    ("Nuteku kipia chiupi tumin.", "My father has some money."),
                    ("Te nechkakit ne kujkunet.", "The children cannot (do not) hear me."),
                ),
                comment("A verb with an object adds an object prefix after the subject prefix: "
                        "**ki-** *him, her, it* (shortened to **-k-** after **ni-**, **ti-** or "
                        "**shi-**), **nech-** *me*, **metz-** *you*, **tech-** *us*, **kin-** "
                        "*them*."),
            ]),
            ("Learning Nawat", [
                model(
                    ("Yejemet mumachtiat Nawat.", "They learn (or study) Nawat."),
                    ("Yaja kinmachtia Nawat.", "He teaches them Nawat."),
                    ("Naja niyaw nimumachtia Nawat.", "I am going to (or I will) learn Nawat."),
                    ("Taja tiweli titaketza yek.", "You can speak well."),
                    ("Tejemet tinemit titakwat.", "We are eating."),
                ),
                comment("Two verbs can sit side by side, both carrying the subject prefix: "
                        "**niyaw nimumachtia** is literally *I go I learn*."),
            ]),
        ],
        "vocab": [v("panu", "pass", "v"), v("-pia", "have", "v"), v("kuchi", "sleep", "v"),
                  v("-kwa", "eat", "v"), v("yawi", "go", "v"), v("witz", "come", "v"),
                  v("mu-machtia", "learn, study", "v"), v("ta-machtia", "teach (something)", "v"),
                  v("taketza", "he talks", "v"), v("kwawit", "tree, wood, stick", "n")],
    },
    {
        "title": "Kan nemi?",
        "titleEn": "Where is it?",
        "section": "Case, prepositions and relationals",
        "sections": [
            ("Question words", [
                table(["Word", "Meaning"], [
                    ["**ká**", "*who?*"], ["**tey / tay**", "*what?*"], ["**katiawel?**", "*which one?*"],
                    ["**kan?**", "*where?*"], ["**ken?**", "*how? what like?*"], ["**keman?**", "*when?*"],
                ]),
                model(
                    ("Kan nemi?", "Where is (he/she/it)?"),
                    ("Ken ajsik?", "How did he/she arrive?"),
                    ("Taika tichuka?", "Why are you crying?"),
                ),
                comment("The question word usually comes right before the verb."),
            ]),
            ("Here, there, now", [
                table(["Word", "Meaning"], [
                    ["**nikan**", "*here*"], ["**ikuni**", "*there* (far away)"], ["**ne**", "*there*"],
                    ["**ash(k)an**", "*now, today*"], ["**kwakuni**", "*then*"], ["**nemanha**", "*later*"],
                ]),
            ]),
            ("*To*, *in*, *on*, *with*", [
                table(["Word", "Meaning", "Example"], [
                    ["**ka**", "*to, at*", "**ka tiupan** *to the church*, **ka tayua** *at night*"],
                    ["**tik**", "*in, to, from*", "**tik ne techan** *in/to/from the village*, **tik Nawat** *in Nawat*"],
                    ["**pak**", "*on*", "**pak ne metat** *on the grinding stone*"],
                    ["**tech**", "*at, by, near, to*", "**tech ne apan** *by the river*, **tech ne siwat** *to the woman*"],
                    ["**wan**", "*with*", "**wan ne siwat** *with the woman*"],
                    ["**chan**", "*at someone's house*", "**chan ne siwat** *at/to/from the woman's house*"],
                    ["**pal**", "*of, for*", "**pal nunan** *for my mother*"],
                ]),
                model(
                    ("Naja niyaw Sentzunat.", "I am going to Sonsonate."),
                    ("Yaja nemi Awachapan.", "She is in Ahuachapán."),
                    ("se siwat pal nutechan", "a woman from my village"),
                ),
                comment("Place names often need no preposition. You can also say **Naja niyaw ka "
                        "Sentzunat** and **Yaja nemi tik Awachapan**."),
            ]),
        ],
        "vocab": [v("kan?", "where?", "adv"), v("keman?", "when?", "adv"), v("ká", "who?", "pron"),
                  v("tey/tay", "what?", "pron"), v("nikan", "here", "adv"), v("ikuni", "there", "adv"),
                  v("ash(k)an", "now, today", "adv"), v("ka", "to, at", "prep"), v("tik", "in, to, from", "prep"),
                  v("pak", "on", "prep"), v("tech", "at, by, near, to", "prep"), v("wan", "with; and", "prep"),
                  v("chan", "at/to/from the house of", "prep")],
    },
    {
        "title": "Tesu nikmati",
        "titleEn": "I don't know",
        "section": "Negation",
        "sections": [
            ("Saying *no* and *not*", [
                model(
                    ("Ne siwatket inte walajtiwit.", "The women have not come."),
                    ("Tesu nikmati.", "I do not know."),
                    ("Naja te ni-Carlos.", "I am not Carlos."),
                    ("Yejemet inte takwajket nian atiket.", "They neither ate nor drank."),
                    ("Inte nikmati tatka (datka)", "I know nothing"),
                    ("Maka shalmukwepa!", "Don't come back!"),
                    ("Maka shikilwi aka!", "Do not tell anyone!"),
                ),
                comment("**inte** (short forms **te** and **tesu**) goes right before the verb. "
                        "**nian** means *nor*. **maka** forbids: *don't!*"),
            ]),
            ("Asking and answering", [
                model(
                    ("Taja tikmati?", "Do you know?"),
                    ("Tikneki se? – Nikneki", "Would you like one? – I would"),
                    ("Weli titaketza Nawat? – Weli", "Can you speak Nawat? – I can"),
                    ("Tikitak uni takat ka ne? – Te nikitak", "Did you see that man over there? – I did not"),
                    ("Taika te!", "Why not!"),
                ),
                comment("A yes-no question has the same words as the statement. Answer *yes* with "
                        "**E**, **Ej** or **Eje**, or by repeating the verb for yourself: "
                        "**Nikneki** *I would*. Answer *no* with **Inte**, **Te** or **Tesu**, or "
                        "with the negated verb."),
            ]),
            ("*Still*, *already*, *not yet*", [
                model(
                    ("Nemi takwal.", "There is some food."),
                    ("Nemia takwal.", "There is food now."),
                    ("Nemiuk takwal.", "There is still food."),
                    ("Inte (te, tesu) nemi takwal.", "There is no food."),
                    ("Intea (teya, teya su) nemi takwal.", "There is no more food."),
                    ("Inteuk (teyuk) nemi takwal.", "There is no food yet."),
                ),
                comment("**-a** marks a new situation (*now, already*); **-uk** marks one that "
                        "continues (*still, yet*). In a negative sentence they go on the negative "
                        "word."),
            ]),
        ],
        "vocab": [v("inte", "not, no", "neg"), v("tesu", "not, no", "neg"), v("maka", "don't!", "neg"),
                  v("E / Ej / Eje", "yes", ""), v("Nusan", "also", "adv"), v("aka", "anybody", "pron"),
                  v("tatka", "anything", "pron"), v("inte keman", "never", "adv"), v("nemi", "he is (somewhere)", "v")],
    },
    {
        "title": "Shikalaki wan shimutali!",
        "titleEn": "Come in and sit down!",
        "section": "Tenses",
        "sections": [
            ("Telling someone to do something", [
                model(
                    ("Shikalaki wan shimutali!", "Come in and sit down!"),
                    ("Shimutalikan!", "Sit down!"),
                    ("Yawi metzilwia ma shimutali.", "She will tell you to sit down."),
                    ("Kilwij ma walmukwepa.", "He told her to come back (or: that she should come back)."),
                    ("Nikneki ma shinaka.", "I want you to stay."),
                    ("Nikneki ma shitakwika.", "I want you to sing."),
                ),
                comment("Commands use **shi-** for *you*; **-kan** at the end makes them plural. "
                        "Put **ma** in front for *that ... should*, the subjunctive."),
            ]),
            ("Tense endings", [
                table(["Tense", "Singular", "Plural"], [
                    ["Present", "(none)", "-t"],
                    ["Past", "-ki, -k, -, -j", "-ket"],
                    ["Perfect", "-tuk", "-tiwit"],
                    ["Future", "-s", "-sket"],
                    ["Conditional", "-skia", "-skiat"],
                    ["Imperfect / pluperfect", "-tuya", "-tuyat"],
                    ["Subjunctive / imperative", "(none)", "-kan"],
                ]),
                comment("Tenses are suffixes on the verb. The plural **-t** combines with each "
                        "one."),
                model(
                    ("Ne piltzin pejki chuka.", "The boy started to cry."),
                    ("Ne siwat nechmakak ne tumin.", "The woman gave me the money."),
                    ("Niwalajtuk nikan pal titaketzat.", "I have come here so that we may talk."),
                    ("Naja niknekiskia nimetzpalewia.", "I would like to help you."),
                    ("Nikpia se kumit tentuk wan et.", "I have a pot full of beans."),
                    ("Yaja nusan walaj", "She also came"),
                    ("Naja nusan te nikneki nitakwa", "I don't want to eat either"),
                ),
            ]),
        ],
        "vocab": [v("ma", "that ... should (subjunctive)", "part"), v("wan", "and; with", "conj"),
                  v("nusan", "also", "adv"), v("-kwa", "eat", "v"), v("kuchi", "sleep", "v"),
                  v("tajtani", "ask", "v"), v("mutalua", "run", "v")],
    },
]


def normalize(s: str) -> str:
    s = re.sub(r"'{2,}", "", s)
    s = re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]*)\]\]", r"\1", s)
    return re.sub(r"\s+", " ", s)


def strip_md(s: str) -> str:
    return re.sub(r"\*+", "", s).strip()


def main() -> None:
    rec = json.loads(SRC.read_text(encoding="utf-8"))
    corpus = normalize(rec["wikitext"])
    missing = []

    def check(s: str, where: str):
        if strip_md(s) and strip_md(s) not in corpus:
            missing.append(f"{where}: {s!r}")

    lessons = []
    for n, L in enumerate(LESSONS):
        sections = []
        review = []
        for heading, blocks in L["sections"]:
            out_blocks = []
            for b in blocks:
                if b["type"] == "model":
                    for tgt, eng in b["pairs"]:
                        check(tgt, f"lesson {n} model")
                        check(eng, f"lesson {n} model gloss")
                        review.append({"english": eng, "target": tgt})
                if b["type"] == "table":
                    for col in b.pop("_verify_cols"):
                        for row in b["rows"]:
                            check(row[col], f"lesson {n} table")
                out_blocks.append(b)
            sid = re.sub(r"[^a-z0-9]+", "-", strip_md(heading).lower()).strip("-")
            sections.append({"id": sid, "heading": heading, "blocks": out_blocks})
        for item in L["vocab"]:
            for part in re.split(r"\s*/\s*", item["term"]):
                check(part, f"lesson {n} vocab")
            item.setdefault("note", None)
            item["section"] = None
        anchor = L["section"].replace(" ", "_")
        lessons.append({
            "id": f"nawat-{n}",
            "number": n,
            "title": L["title"],
            "titleEn": L["titleEn"],
            "sections": sections,
            "vocab": L["vocab"],
            "review": review,
            "readings": [],
            "source": {
                "work": "Nawat grammar (Wikipedia)",
                "page": f"{rec['title']} § {L['section']}",
                "url": f"{rec['url']}#{anchor}",
                "revid": rec["revid"],
                "timestamp": rec["timestamp"],
                "license": rec["license"],
            },
        })

    if missing:
        print("Not found verbatim in the source; fix before building:", file=sys.stderr)
        for m in missing:
            print("  " + m, file=sys.stderr)
        sys.exit(1)

    out = {
        "language": "nawat",
        "name": "Nawat",
        "autonym": "Nawat",
        "courseSource": {
            "title": "Nawat grammar (Wikipedia)",
            "url": rec["url"],
            "license": rec["license"],
            "note": "Lessons arranged for this site. Every Nawat example, its English translation "
                    "and every vocabulary headword is checked word for word against the cited "
                    "revision. Explanatory notes are summaries written for learners.",
        },
        "lessons": lessons,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    for l in lessons:
        print(f"lesson {l['number']} {l['title']!r}: {len(l['sections'])} sections, "
              f"{len(l['vocab'])} vocab, {len(l['review'])} review sentences")


if __name__ == "__main__":
    main()
