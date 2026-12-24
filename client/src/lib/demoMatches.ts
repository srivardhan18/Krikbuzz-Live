export type DemoBatter = {
  name: string;
  dismissal: string;
  runs?: number;
  balls?: number;
  fours?: number;
  sixes?: number;
  strikeRate?: string;
};

export type DemoBowler = {
  name: string;
  overs: string;
  maidens: number;
  runs: number;
  wickets: number;
  economy: string;
};

export type DemoInnings = {
  team: string;
  bowlingTeam: string;
  score: number;
  wickets: number;
  overs: string;
  runRate: string;
  extras: string;
  fallOfWickets: string[];
  batting: DemoBatter[];
  bowling: DemoBowler[];
};

export type DemoMatch = {
  id: string;
  competition: string;
  date: string;
  venue: string;
  format: string;
  toss: string;
  playerOfTheMatch: string;
  team1: string;
  score1: string;
  team2: string;
  score2: string;
  result: string;
  innings: [DemoInnings, DemoInnings];
};

export const DEMO_RESULTS: DemoMatch[] = [
  {
    id: "ipl-2025-final",
    competition: "IPL 2025 · Final",
    date: "June 3, 2025",
    venue: "Narendra Modi Stadium, Ahmedabad",
    format: "T20",
    toss: "Punjab Kings won the toss and elected to field",
    playerOfTheMatch: "Krunal Pandya",
    team1: "Royal Challengers Bengaluru",
    score1: "190/9 (20 overs)",
    team2: "Punjab Kings",
    score2: "184/7 (20 overs)",
    result: "Royal Challengers Bengaluru won by 6 runs",
    innings: [
      {
        team: "Royal Challengers Bengaluru",
        bowlingTeam: "Punjab Kings",
        score: 190,
        wickets: 9,
        overs: "20.0",
        runRate: "9.50",
        extras: "9 (w 9)",
        fallOfWickets: [
          "18/1 Phil Salt (1.4)",
          "56/2 Mayank Agarwal (6.2)",
          "96/3 Rajat Patidar (10.5)",
          "131/4 Virat Kohli (14.5)",
          "167/5 Liam Livingstone (16.5)",
          "171/6 Jitesh Sharma (17.4)",
          "188/7 Romario Shepherd (19.2)",
          "189/8 Krunal Pandya (19.4)",
          "190/9 Bhuvneshwar Kumar (19.6)",
        ],
        batting: [
          { name: "Phil Salt", dismissal: "c Iyer b Jamieson", runs: 16, balls: 9, fours: 2, sixes: 1, strikeRate: "177.77" },
          { name: "Virat Kohli", dismissal: "c & b Omarzai", runs: 43, balls: 35, fours: 3, sixes: 0, strikeRate: "122.85" },
          { name: "Mayank Agarwal", dismissal: "c Arshdeep b Chahal", runs: 24, balls: 18, fours: 2, sixes: 1, strikeRate: "133.33" },
          { name: "Rajat Patidar", dismissal: "lbw b Jamieson", runs: 26, balls: 16, fours: 1, sixes: 2, strikeRate: "162.50" },
          { name: "Liam Livingstone", dismissal: "lbw b Jamieson", runs: 25, balls: 15, fours: 0, sixes: 2, strikeRate: "166.66" },
          { name: "Jitesh Sharma", dismissal: "b Vyshak", runs: 24, balls: 10, fours: 2, sixes: 2, strikeRate: "240.00" },
          { name: "Romario Shepherd", dismissal: "lbw b Arshdeep", runs: 17, balls: 9, fours: 1, sixes: 1, strikeRate: "188.88" },
          { name: "Krunal Pandya", dismissal: "c Iyer b Arshdeep", runs: 4, balls: 5, fours: 0, sixes: 0, strikeRate: "80.00" },
          { name: "Bhuvneshwar Kumar", dismissal: "c Arya b Arshdeep", runs: 1, balls: 2, fours: 0, sixes: 0, strikeRate: "50.00" },
          { name: "Yash Dayal", dismissal: "not out", runs: 1, balls: 1, fours: 0, sixes: 0, strikeRate: "100.00" },
          { name: "Josh Hazlewood", dismissal: "did not bat" },
        ],
        bowling: [
          { name: "Arshdeep Singh", overs: "4.0", maidens: 0, runs: 40, wickets: 3, economy: "10.00" },
          { name: "Kyle Jamieson", overs: "4.0", maidens: 0, runs: 48, wickets: 3, economy: "12.00" },
          { name: "Azmatullah Omarzai", overs: "4.0", maidens: 0, runs: 35, wickets: 1, economy: "8.75" },
          { name: "Vijaykumar Vyshak", overs: "4.0", maidens: 0, runs: 30, wickets: 1, economy: "7.50" },
          { name: "Yuzvendra Chahal", overs: "4.0", maidens: 0, runs: 37, wickets: 1, economy: "9.25" },
        ],
      },
      {
        team: "Punjab Kings",
        bowlingTeam: "Royal Challengers Bengaluru",
        score: 184,
        wickets: 7,
        overs: "20.0",
        runRate: "9.20",
        extras: "11 (lb 8, w 3)",
        fallOfWickets: [
          "43/1 Priyansh Arya (4.6)",
          "72/2 Prabhsimran Singh (8.3)",
          "79/3 Shreyas Iyer (9.4)",
          "98/4 Josh Inglis (12.1)",
          "136/5 Nehal Wadhera (16.2)",
          "142/6 Marcus Stoinis (16.4)",
          "145/7 Azmatullah Omarzai (17.2)",
        ],
        batting: [
          { name: "Priyansh Arya", dismissal: "c Salt b Hazlewood", runs: 24, balls: 19, fours: 4, sixes: 0, strikeRate: "126.31" },
          { name: "Prabhsimran Singh", dismissal: "c Kumar b Krunal", runs: 26, balls: 22, fours: 0, sixes: 2, strikeRate: "118.18" },
          { name: "Josh Inglis", dismissal: "c Livingstone b Krunal", runs: 39, balls: 23, fours: 1, sixes: 4, strikeRate: "169.56" },
          { name: "Shreyas Iyer", dismissal: "c Jitesh b Shepherd", runs: 1, balls: 2, fours: 0, sixes: 0, strikeRate: "50.00" },
          { name: "Nehal Wadhera", dismissal: "c Krunal b Kumar", runs: 15, balls: 18, fours: 0, sixes: 1, strikeRate: "83.33" },
          { name: "Shashank Singh", dismissal: "not out", runs: 61, balls: 30, fours: 3, sixes: 6, strikeRate: "203.33" },
          { name: "Marcus Stoinis", dismissal: "c Dayal b Kumar", runs: 6, balls: 2, fours: 0, sixes: 1, strikeRate: "300.00" },
          { name: "Azmatullah Omarzai", dismissal: "c sub (Bhandage) b Dayal", runs: 1, balls: 2, fours: 0, sixes: 0, strikeRate: "50.00" },
          { name: "Kyle Jamieson", dismissal: "not out", runs: 0, balls: 2, fours: 0, sixes: 0, strikeRate: "0.00" },
          { name: "Vijaykumar Vyshak", dismissal: "did not bat" },
          { name: "Arshdeep Singh", dismissal: "did not bat" },
        ],
        bowling: [
          { name: "Bhuvneshwar Kumar", overs: "4.0", maidens: 0, runs: 38, wickets: 2, economy: "9.50" },
          { name: "Yash Dayal", overs: "3.0", maidens: 0, runs: 18, wickets: 1, economy: "6.00" },
          { name: "Josh Hazlewood", overs: "4.0", maidens: 0, runs: 54, wickets: 1, economy: "13.50" },
          { name: "Krunal Pandya", overs: "4.0", maidens: 0, runs: 17, wickets: 2, economy: "4.25" },
          { name: "Suyash Sharma", overs: "2.0", maidens: 0, runs: 19, wickets: 0, economy: "9.50" },
          { name: "Romario Shepherd", overs: "3.0", maidens: 0, runs: 30, wickets: 1, economy: "10.00" },
        ],
      },
    ],
  },
  {
    id: "t20-world-cup-2024-final",
    competition: "ICC Men's T20 World Cup 2024 · Final",
    date: "June 29, 2024",
    venue: "Kensington Oval, Bridgetown",
    format: "T20 International",
    toss: "India won the toss and elected to bat",
    playerOfTheMatch: "Virat Kohli",
    team1: "India",
    score1: "176/7 (20 overs)",
    team2: "South Africa",
    score2: "169/8 (20 overs)",
    result: "India won by 7 runs",
    innings: [
      {
        team: "India",
        bowlingTeam: "South Africa",
        score: 176,
        wickets: 7,
        overs: "20.0",
        runRate: "8.80",
        extras: "7 (nb 1, w 6)",
        fallOfWickets: [
          "23/1 Rohit Sharma (1.4)",
          "23/2 Rishabh Pant (1.6)",
          "34/3 Suryakumar Yadav (4.3)",
          "106/4 Axar Patel (13.3)",
          "163/5 Virat Kohli (18.5)",
          "174/6 Shivam Dube (19.4)",
          "176/7 Ravindra Jadeja (19.6)",
        ],
        batting: [
          { name: "Rohit Sharma", dismissal: "c Klaasen b Maharaj", runs: 9, balls: 5, fours: 2, sixes: 0, strikeRate: "180.00" },
          { name: "Virat Kohli", dismissal: "c Rabada b Jansen", runs: 76, balls: 59, fours: 6, sixes: 2, strikeRate: "128.81" },
          { name: "Rishabh Pant", dismissal: "c de Kock b Maharaj", runs: 0, balls: 2, fours: 0, sixes: 0, strikeRate: "0.00" },
          { name: "Suryakumar Yadav", dismissal: "c Klaasen b Rabada", runs: 3, balls: 4, fours: 0, sixes: 0, strikeRate: "75.00" },
          { name: "Axar Patel", dismissal: "run out (de Kock)", runs: 47, balls: 31, fours: 1, sixes: 4, strikeRate: "151.61" },
          { name: "Shivam Dube", dismissal: "c Miller b Nortje", runs: 27, balls: 16, fours: 3, sixes: 1, strikeRate: "168.75" },
          { name: "Hardik Pandya", dismissal: "not out", runs: 5, balls: 2, fours: 1, sixes: 0, strikeRate: "250.00" },
          { name: "Ravindra Jadeja", dismissal: "c Maharaj b Nortje", runs: 2, balls: 2, fours: 0, sixes: 0, strikeRate: "100.00" },
          { name: "Kuldeep Yadav", dismissal: "did not bat" },
          { name: "Arshdeep Singh", dismissal: "did not bat" },
          { name: "Jasprit Bumrah", dismissal: "did not bat" },
        ],
        bowling: [
          { name: "Marco Jansen", overs: "4.0", maidens: 0, runs: 49, wickets: 1, economy: "12.25" },
          { name: "Keshav Maharaj", overs: "3.0", maidens: 0, runs: 23, wickets: 2, economy: "7.66" },
          { name: "Kagiso Rabada", overs: "4.0", maidens: 0, runs: 36, wickets: 1, economy: "9.00" },
          { name: "Aiden Markram", overs: "2.0", maidens: 0, runs: 16, wickets: 0, economy: "8.00" },
          { name: "Anrich Nortje", overs: "4.0", maidens: 0, runs: 26, wickets: 2, economy: "6.50" },
          { name: "Tabraiz Shamsi", overs: "3.0", maidens: 0, runs: 26, wickets: 0, economy: "8.66" },
        ],
      },
      {
        team: "South Africa",
        bowlingTeam: "India",
        score: 169,
        wickets: 8,
        overs: "20.0",
        runRate: "8.45",
        extras: "9 (b 1, lb 4, nb 1, w 3)",
        fallOfWickets: [
          "7/1 Reeza Hendricks (1.3)",
          "12/2 Aiden Markram (2.3)",
          "70/3 Tristan Stubbs (8.5)",
          "106/4 Quinton de Kock (12.3)",
          "151/5 Heinrich Klaasen (16.1)",
          "156/6 Marco Jansen (17.4)",
          "161/7 David Miller (19.1)",
          "168/8 Kagiso Rabada (19.5)",
        ],
        batting: [
          { name: "Reeza Hendricks", dismissal: "b Bumrah", runs: 4, balls: 5, fours: 1, sixes: 0, strikeRate: "80.00" },
          { name: "Quinton de Kock", dismissal: "c Kuldeep b Arshdeep", runs: 39, balls: 31, fours: 4, sixes: 1, strikeRate: "125.80" },
          { name: "Aiden Markram", dismissal: "c Pant b Arshdeep", runs: 4, balls: 5, fours: 1, sixes: 0, strikeRate: "80.00" },
          { name: "Tristan Stubbs", dismissal: "b Axar", runs: 31, balls: 21, fours: 3, sixes: 1, strikeRate: "147.61" },
          { name: "Heinrich Klaasen", dismissal: "c Pant b Hardik", runs: 52, balls: 27, fours: 2, sixes: 5, strikeRate: "192.59" },
          { name: "David Miller", dismissal: "c Suryakumar b Hardik", runs: 21, balls: 17, fours: 1, sixes: 1, strikeRate: "123.52" },
          { name: "Marco Jansen", dismissal: "b Bumrah", runs: 2, balls: 4, fours: 0, sixes: 0, strikeRate: "50.00" },
          { name: "Keshav Maharaj", dismissal: "not out", runs: 2, balls: 7, fours: 0, sixes: 0, strikeRate: "28.57" },
          { name: "Kagiso Rabada", dismissal: "c Suryakumar b Hardik", runs: 4, balls: 3, fours: 1, sixes: 0, strikeRate: "133.33" },
          { name: "Anrich Nortje", dismissal: "not out", runs: 1, balls: 1, fours: 0, sixes: 0, strikeRate: "100.00" },
          { name: "Tabraiz Shamsi", dismissal: "did not bat" },
        ],
        bowling: [
          { name: "Arshdeep Singh", overs: "4.0", maidens: 0, runs: 20, wickets: 2, economy: "5.00" },
          { name: "Jasprit Bumrah", overs: "4.0", maidens: 0, runs: 18, wickets: 2, economy: "4.50" },
          { name: "Axar Patel", overs: "4.0", maidens: 0, runs: 49, wickets: 1, economy: "12.25" },
          { name: "Kuldeep Yadav", overs: "4.0", maidens: 0, runs: 45, wickets: 0, economy: "11.25" },
          { name: "Hardik Pandya", overs: "3.0", maidens: 0, runs: 20, wickets: 3, economy: "6.66" },
          { name: "Ravindra Jadeja", overs: "1.0", maidens: 0, runs: 12, wickets: 0, economy: "12.00" },
        ],
      },
    ],
  },
];
