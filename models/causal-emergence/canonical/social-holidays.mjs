import { createSocialRecords } from "./social-common.mjs";

const { records, SCOPES, publication, study, observation, comparison, topic } = createSocialRecords();
export const SOCIAL_HOLIDAY_RECORDS = records;
export { SCOPES };

const searchLocators = [
  "Abstract and Results, Worldwide Variations in Sexual Interest, with Figures 1-3: country groups, hemispheres, solstice weeks and moving holidays",
  "Results, Trends in Holiday Moods, with Figure 4: Twitter sentiment in seven countries",
  "Discussion: cultural hypothesis, mood correlation and the stated limit on causality",
  "Methods: Google Trends data, country selection, centered calendars, birth data, ANEW scores and Twitter data"
];
publication({ id: "wood2017-holiday-moods", title: "Human Sexual Cycles are Driven by Culture and Match Collective Moods", authors: ["Ian B. Wood", "Pedro L. Varela", "Johan Bollen", "Luis M. Rocha", "Joana Gonçalves-Sá"], year: 2017,
  doi: "10.1038/s41598-017-18262-5", url: "https://www.nature.com/articles/s41598-017-18262-5", journal: "Scientific Reports", volume: "7", issue: "", pages: "17973",
  extent: "main-text-figures-legends-and-data-methods-supplement-unread", locators: searchLocators,
  limit: "The main text, the figure legends and the data sections of the Methods were read in the publisher's PDF. The supplementary tables, figures and methods, the raw search and tweet series and the eigenmood computation were not read or replayed." });
const correction = "Crossref lists one correction (10.1038/s41598-018-22522-3, 2018). Its notice was read: one country is coloured wrongly in Figure 3 and the acknowledgements are incomplete; no number used here changes.";
study({ id: "wood2017-holiday-searches", sourceId: "wood2017-holiday-moods", studyType: "primary-observation", system: "Weekly Google searches in 129 countries from 2004 to 2014, with monthly birth records where they exist",
  preparation: "Take the weekly share of searches for the word 'sex' in each country, normalized by all searches. Group countries by majority religion and hemisphere. Average the years centered on Christmas week, on the week of Eid al-Fitr, which moves through the solar year, and on each solstice; compare the deviation of each of these weeks from the yearly mean. Compare with births shifted by nine months where monthly records exist.",
  observable: "Deviation of the search share in the holiday and solstice weeks from the country's yearly mean, and monthly birth rates",
  finding: "Of 80 majority-Christian countries 80% deviate upward (z > 1) in Christmas week, in both hemispheres; of 30 majority-Muslim countries 77% do so in the week of Eid al-Fitr. The northern countries that keep Christmas in early January show no rise around 25 December, and 14% of southern countries rise at the June solstice.",
  locators: [searchLocators[0], searchLocators[2], searchLocators[3]], correctionCheck: correction,
  limitations: ["Search volume stands for interest, not behaviour; birth records exist for only four southern countries, all majority Christian, and are unreliable for most majority-Muslim ones.", "Free time, travel and media vary with the holiday week and are not separated from the holiday itself; other holidays, such as Easter and Thanksgiving, show no comparable rise."] });
study({ id: "wood2017-holiday-tweets", sourceId: "wood2017-holiday-moods", studyType: "primary-observation", system: "A 10% sample of public tweets from Argentina, Australia, Brazil, Chile, Indonesia, Turkey and the USA, 2010-2014",
  preparation: "Score tweets with a word list rated for valence, arousal and dominance, leaving out the words of holiday greetings. Describe each week by the two components of the sentiment distribution that best characterize the holiday in that country, chosen without the search data, and compare every week of the year with the holiday week.",
  observable: "Weekly distribution of tweet sentiment and its similarity to the week of Christmas or Eid al-Fitr",
  finding: "In the three countries shown in the main text, the United States and Brazil at Christmas and Indonesia at Eid al-Fitr, the distribution shifts toward happier words and away from sad ones in the holiday week; in Brazil it also shifts toward calmer words. The holiday weeks of different years lie close together. In all seven countries, weeks whose mood resembles the holiday week have more of the searches studied in the same article (R2 of at least 0.38 for Christmas and 0.34 for Eid al-Fitr).",
  locators: [searchLocators[1], searchLocators[2], searchLocators[3]], correctionCheck: correction,
  limitations: ["The shift itself is shown for three countries; the other four are in the unread supplement. Words in public posts stand for mood, and the word list was translated only into Spanish and Portuguese.", "The components are chosen to characterize the holiday, so the test is their repetition across years and countries, not a prediction made in advance. The authors state that causality needs further study."] });
observation({ id: "holiday-interest-follows-calendar", name: "The yearly peak follows the holiday, not the season", studyId: "wood2017-holiday-searches",
  statement: "The yearly peak in the searches studied falls in Christmas week in most majority-Christian countries north and south of the equator, and in the week of Eid al-Fitr in most majority-Muslim countries, although that week moves through the seasons. Countries that keep Christmas in January show no peak in late December. The peak follows the date that a population keeps, not the season." });
observation({ id: "holiday-mood-shift", name: "Shift of public mood in the holiday week", studyId: "wood2017-holiday-tweets",
  statement: "In the week of Christmas in the United States and Brazil, and of Eid al-Fitr in Indonesia, public posts shift toward happier words, and the same shift returns with the holiday from year to year. The measurement is of words in public posts, not of the feelings of individuals." });

const giftLocators = [
  "Pages 1306-1307: survey of 110 adults on Christmas 1978 and the inventory of gifts",
  "Pages 1308-1316: the unwritten rules and the conformity with each of them, with Table 1",
  "Pages 1316-1322: discussion of enforcement without visible means"
];
publication({ id: "caplow1984-christmas-rules", title: "Rule Enforcement Without Visible Means: Christmas Gift Giving in Middletown", authors: ["Theodore Caplow"], year: 1984,
  doi: "10.1086/228017", url: "https://www.journals.uchicago.edu/doi/10.1086/228017", journal: "American Journal of Sociology", volume: "89", issue: "6", pages: "1306-1323",
  extent: "main-text-tables-partly-legible", locators: giftLocators,
  limit: "The complete text was read in an archived copy of the journal pages; the cells of Table 1 are only partly legible there and are used only as the text reports them. The interviews and the gift inventory were not reanalysed." });
study({ id: "caplow1984-middletown-christmas", sourceId: "caplow1984-christmas-rules", studyType: "primary-observation", system: "A random sample of 110 adults in Muncie, Indiana (Middletown), interviewed early in 1979 about Christmas 1978",
  preparation: "Ask each respondent how the household kept the previous Christmas and list every gift given and received. Infer from the uniformities which rules are followed, and look for any statement, authority or sanction that would enforce them.",
  observable: "Share of households and gifts that conform to each inferred rule, and the respondents' own awareness of the rule",
  finding: "Of 77 married respondents with children who were at home for Christmas, 76 put up a tree. Gifts to parents, children, spouses and the spouses of parents and children were given in about 90% of cases. More than nine-tenths of the gifts were handed over at gatherings. Respondents took these acts for voluntary, and the study found no agent that enforces the rules and no customary disapproval of those who neglect them.",
  limitations: ["One American town and one Christmas, reported from memory; the rules are inferred by the author from uniform behaviour.", "Nobody in the sample kept the holiday without these rules, so the study does not show whether the holiday would last without them."] });
observation({ id: "christmas-unwritten-rules", name: "Christmas rules kept without enforcement", studyId: "caplow1984-middletown-christmas",
  statement: "In one American town almost everyone kept the same unwritten rules of Christmas, such as who puts up a tree and who must receive a gift, although nobody enforced them and few knew that they were following rules. The author compares them with the rules of a language." });

const melaLocators = [
  "Abstract and Setting: the Magh Mela and its month-long pilgrims",
  "Methods: participants, attrition, procedure and measures",
  "Results: well-being and symptoms of ill-health, Table 1 and Figure 2"
];
publication({ id: "tewari2012-mela-wellbeing", title: "Participation in Mass Gatherings Can Benefit Well-Being: Longitudinal and Control Data from a North Indian Hindu Pilgrimage Event", authors: ["Shruti Tewari", "Sammyh Khan", "Nick Hopkins", "Narayanan Srinivasan", "Stephen Reicher"], year: 2012,
  doi: "10.1371/journal.pone.0047291", url: "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0047291", journal: "PLoS ONE", volume: "7", issue: "10", pages: "e47291",
  extent: "abstract-introduction-methods-and-results-of-the-publisher-pdf", locators: melaLocators,
  limit: "The abstract, introduction, methods and results were read in the publisher's PDF; the discussion was not used and the questionnaire data were not reanalysed." });
study({ id: "tewari2012-magh-mela", sourceId: "tewari2012-mela-wellbeing", studyType: "primary-observation", system: "416 pilgrims who stayed for the whole month of the 2011 Magh Mela at Allahabad and 127 comparable villagers who did not attend",
  preparation: "Interview both groups orally at home one month before the yearly festival and one month after it, with the same five-point questions on well-being and symptoms of ill-health. Compare the change between the groups, with age, gender, caste, marital status and education as covariates.",
  observable: "Self-reported well-being and symptoms of ill-health before and after the festival",
  finding: "Mean well-being rose from 3.35 to 3.62 among the pilgrims and stayed at 3.30 among the others (interaction F(1,533) = 6.23, p = .013). Symptoms of ill-health fell from 2.04 to 1.66 among the pilgrims and from 2.16 to 1.96 among the others (interaction p = .04).",
  limitations: ["Attendance was chosen, not assigned, so the pilgrims may differ from the others in ways that were not measured; 31% of the first sample was lost.", "One festival, one year and self-report; belief, company, travel and the shared date are not separated."] });
observation({ id: "festival-wellbeing-rise", name: "Well-being before and after a yearly festival", studyId: "tewari2012-magh-mela",
  statement: "People who spent the month of a yearly Hindu festival together reported higher well-being a month after it than a month before it, while comparable villagers who stayed at home reported no change. The comparison is not a randomized one." });

comparison({ id: "soc:holiday-date-versus-season", candidate: "The yearly peak follows the holiday that a population keeps.", alternative: "The yearly peak follows the season, so it moves by half a year between the hemispheres and does not depend on religion.", sourceIds: ["wood2017-holiday-moods"],
  discriminator: "Compare hemispheres that share a holiday, countries that keep Christmas in December or in January, and a holiday that moves through the solar year.", result: "specified-alternative-disfavored",
  limit: "The comparison concerns searches and, in few countries, births. It does not show which part of the holiday acts, and it says nothing on how the date of a holiday was first chosen.", assumptions: ["Majority religion stands for the holiday that a country keeps.", "The search share is comparable between weeks of one country."], claimIds: ["C-soc-holiday-interest-follows-calendar"] });

const finding = (id) => ({ nodeId: `soc:${id}`, claimIds: [`C-soc-${id}`] });
topic({ name: "Holidays and Collective Observances", slug: "holidays-scope",
  scope: "A holiday is an observance that a group keeps together on a date its members expect one another to keep. Christmas and New Year are instances of it, not separate arisings. The scope is represented here by the unwritten rules of one town's Christmas, the public mood and searches of holiday weeks in many countries, and well-being before and after one yearly festival. A replaceable naming convention from a laboratory stands beside them as the simplest form of a shared agreement. These sources describe how holidays are kept and what goes with them; none of them observes a holiday arising.",
  evidence: [finding("christmas-unwritten-rules"), finding("holiday-interest-follows-calendar"), finding("holiday-mood-shift"), finding("festival-wellbeing-rise"), finding("naming-convention-transition")],
  unresolved: ["Find a holiday that lost its shared date and record whether it lasted; the known reforms of the working week and the surveys of weekends concern ordinary days off, not holidays.", "Keep the origin of a particular date, such as 25 December or 1 January, open until its historical sources are read."] });
